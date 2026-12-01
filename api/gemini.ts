import { GoogleGenAI } from '@google/genai';

const MAX_PROMPT_LENGTH = 1000;
const MIN_PROMPT_LENGTH = 2;

function sanitizeText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function buildSafeContextSummary(
  clientName: string,
  rawContext: unknown
): string {
  const ctx =
    rawContext && typeof rawContext === 'object'
      ? (rawContext as Record<string, unknown>)
      : {};

  const capList = (arr: unknown, limit = 40): string[] => {
    if (!Array.isArray(arr)) return [];
    return arr
      .slice(0, limit)
      .map((item) => sanitizeText(JSON.stringify(item), 240))
      .filter(Boolean);
  };

  return JSON.stringify({
    estabelecimento: clientName || 'Unidade ativa',
    equipamentos: capList(ctx.equipment),
    manutencoes: capList(ctx.maintenances),
    documentos: capList(ctx.documents),
    treinamentos: capList(ctx.trainings),
    riscos: capList(ctx.risks),
    checklist: capList(ctx.checklist),
  });
}

interface VercelRequest {
  method?: string;
  body?: unknown;
}

interface VercelResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelResponse;
  json: (payload: Record<string, unknown>) => void;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Método não permitido. Utilize POST.' });
    return;
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (
    !apiKey ||
    apiKey === 'sua_chave_aqui' ||
    apiKey === 'MY_GEMINI_API_KEY'
  ) {
    res.status(500).json({
      error:
        'Chave de API do Gemini não configurada no servidor (variável GEMINI_API_KEY).',
    });
    return;
  }

  let parsedBody: Record<string, unknown> = {};
  if (typeof req.body === 'string') {
    try {
      parsedBody = JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      res.status(400).json({ error: 'Corpo da requisição JSON inválido.' });
      return;
    }
  } else if (req.body && typeof req.body === 'object') {
    parsedBody = req.body as Record<string, unknown>;
  }

  const prompt = sanitizeText(parsedBody.prompt, MAX_PROMPT_LENGTH);
  if (prompt.length < MIN_PROMPT_LENGTH) {
    res.status(400).json({
      error: 'Informe uma pergunta válida com pelo menos 2 caracteres.',
    });
    return;
  }

  const clientName = sanitizeText(parsedBody.clientName, 160);
  const contextJson = buildSafeContextSummary(clientName, parsedBody.context);

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const systemInstruction = [
      'Você é o Assistente de Gestão e Conformidade (RDC nº 509/2021) da VBR MANUTENCAO E REPARACAO DE MAQUINAS E EQUIPAMENTOS INDUSTRIAIS LTDA.',
      'Responda exclusivamente em português do Brasil, de forma objetiva e em texto simples (sem HTML).',
      'Baseie suas respostas somente nos dados estruturados da unidade fornecidos no contexto.',
      'Se alguma informação não estiver nos dados fornecidos, informe claramente que não consta nos registros desta unidade.',
    ].join(' ');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Contexto da unidade:\n${contextJson}\n\nPergunta do usuário:\n${prompt}`,
      config: {
        systemInstruction,
        temperature: 0.2,
        maxOutputTokens: 900,
      },
    });

    const text = (response.text || '').trim();
    if (!text) {
      res.status(502).json({
        error: 'O serviço de IA retornou uma resposta vazia.',
      });
      return;
    }

    res.status(200).json({ text });
  } catch {
    res.status(502).json({
      error: 'Não foi possível processar a consulta junto ao serviço de IA.',
    });
  }
}
