import { GoogleGenAI } from '@google/genai';

const MAX_PROMPT_LENGTH = 1000;
const MIN_PROMPT_LENGTH = 2;

function sanitizeText(input, maxLength) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function buildSafeContextSummary(clientName, rawContext) {
  const ctx =
    rawContext && typeof rawContext === 'object' ? rawContext : {};

  const capList = (arr, limit = 40) => {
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

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify(payload),
  };
}

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: {
        Allow: 'POST',
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify({ error: 'Método não permitido. Utilize POST.' }),
    };
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (
    !apiKey ||
    apiKey === 'sua_chave_aqui' ||
    apiKey === 'MY_GEMINI_API_KEY'
  ) {
    return jsonResponse(500, {
      error:
        'Chave de API do Gemini não configurada no servidor (variável GEMINI_API_KEY).',
    });
  }

  let parsedBody = {};
  try {
    parsedBody = event.body ? JSON.parse(event.body) : {};
  } catch {
    return jsonResponse(400, { error: 'Corpo da requisição JSON inválido.' });
  }

  const prompt = sanitizeText(parsedBody.prompt, MAX_PROMPT_LENGTH);
  if (prompt.length < MIN_PROMPT_LENGTH) {
    return jsonResponse(400, {
      error: 'Informe uma pergunta válida com pelo menos 2 caracteres.',
    });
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
      return jsonResponse(502, {
        error: 'O serviço de IA retornou uma resposta vazia.',
      });
    }

    return jsonResponse(200, { text });
  } catch {
    return jsonResponse(502, {
      error: 'Não foi possível processar a consulta junto ao serviço de IA.',
    });
  }
}
