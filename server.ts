import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const MAX_PROMPT_LENGTH = 1000;
const MIN_PROMPT_LENGTH = 2;

function sanitizeServerText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

interface ScopedContextPayload {
  equipment?: unknown[];
  maintenances?: unknown[];
  documents?: unknown[];
  trainings?: unknown[];
  risks?: unknown[];
  checklist?: unknown[];
}

function buildSafeContextSummary(
  clientName: string,
  rawContext: unknown
): string {
  const ctx: ScopedContextPayload =
    rawContext && typeof rawContext === 'object'
      ? (rawContext as ScopedContextPayload)
      : {};

  const capList = (arr: unknown, limit = 40): string[] => {
    if (!Array.isArray(arr)) return [];
    return arr
      .slice(0, limit)
      .map((item) => sanitizeServerText(JSON.stringify(item), 240))
      .filter(Boolean);
  };

  const payload = {
    estabelecimento: clientName || 'Unidade ativa',
    equipamentos: capList(ctx.equipment),
    manutencoes: capList(ctx.maintenances),
    documentos: capList(ctx.documents),
    treinamentos: capList(ctx.trainings),
    riscos: capList(ctx.risks),
    checklist: capList(ctx.checklist),
  };

  return JSON.stringify(payload);
}

async function handleGeminiProxy(req: Request, res: Response): Promise<void> {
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

  const body = req.body as Record<string, unknown> | undefined;
  const prompt = sanitizeServerText(body?.prompt, MAX_PROMPT_LENGTH);
  if (prompt.length < MIN_PROMPT_LENGTH) {
    res.status(400).json({
      error: 'Informe uma pergunta válida com pelo menos 2 caracteres.',
    });
    return;
  }

  const clientName = sanitizeServerText(body?.clientName, 160);
  const contextJson = buildSafeContextSummary(clientName, body?.context);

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

async function startServer(): Promise<void> {
  const app = express();

  app.disable('x-powered-by');
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '64kb' }));
  app.use(
    (err: Error, _req: Request, res: Response, next: NextFunction): void => {
      if (err instanceof SyntaxError && 'body' in err) {
        res.status(400).json({ error: 'Corpo da requisição JSON inválido.' });
        return;
      }
      next(err);
    }
  );

  app.all('/api/gemini', handleGeminiProxy);

  const distDir = path.resolve(__dirname, 'dist');
  const isProduction =
    process.env.NODE_ENV === 'production' &&
    fs.existsSync(path.resolve(distDir, 'index.html'));

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    process.stdout.write(`Server listening on http://${HOST}:${PORT}\n`);
  });
}

startServer();
