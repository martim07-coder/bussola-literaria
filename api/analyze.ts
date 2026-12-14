import type { IncomingMessage, ServerResponse } from 'node:http';
import { analyzeResponses } from './_lib/analyzeService.js';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

async function parseBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body);
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Método não permitido. Utiliza POST.' });
    return;
  }

  try {
    const payload = (await parseBody(req)) as { answers?: unknown };
    const result = await analyzeResponses(payload?.answers);
    res.status(result.status).json(result.body);
  } catch (error) {
    const isSyntaxError = error instanceof SyntaxError;
    res.status(isSyntaxError ? 400 : 500).json({
      ok: false,
      error: isSyntaxError
        ? 'O corpo do pedido não está num formato JSON válido.'
        : 'Ocorreu um erro inesperado ao analisar as respostas.',
    });
  }
}
