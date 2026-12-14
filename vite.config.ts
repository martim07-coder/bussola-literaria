import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalSize = 0;

    req.on('data', (chunk: Buffer) => {
      totalSize += chunk.length;
      if (totalSize > 100_000) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });

    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function localApiMiddleware(mode: string): Plugin {
  return {
    name: 'local-api-middleware',
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), '');
      if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
      }
      if (env.GEMINI_MODEL && !process.env.GEMINI_MODEL) {
        process.env.GEMINI_MODEL = env.GEMINI_MODEL;
      }

      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0];
        if (!url || (!url.startsWith('/api/health') && !url.startsWith('/api/analyze'))) {
          next();
          return;
        }

        if (url === '/api/health') {
          if (req.method !== 'GET') {
            sendJson(res, 405, { ok: false, error: 'Método não permitido.' });
            return;
          }
          sendJson(res, 200, {
            ok: true,
            aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
          });
          return;
        }

        if (url === '/api/analyze') {
          if (req.method !== 'POST') {
            sendJson(res, 405, { ok: false, error: 'Método não permitido.' });
            return;
          }

          try {
            const body = (await readJsonBody(req)) as { answers?: unknown };
            const mod = await server.ssrLoadModule('/api/_lib/analyzeService.ts');
            const result = await mod.analyzeResponses(body?.answers);
            sendJson(res, result.status, result.body);
          } catch (error) {
            const message =
              error instanceof Error && error.message === 'Invalid JSON'
                ? 'O pedido enviado não está num formato JSON válido.'
                : 'Ocorreu um erro interno ao processar o questionário.';
            const status =
              error instanceof Error && error.message === 'Invalid JSON' ? 400 : 500;
            sendJson(res, status, { ok: false, error: message });
          }
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localApiMiddleware(mode)],
}));
