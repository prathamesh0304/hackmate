import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { configureGemini, evaluateAction, askQuestionDoubt } from './services/geminiServer';

function localAI(apiKey: string): Plugin {
  configureGemini(apiKey);
  const handler = async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (!['/api/evaluate', '/api/mentor'].includes(req.url || '')) return next();
    const send = (status: number, data: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(data));
    };
    if (!apiKey) return send(503, { error: 'AI not configured' });
    if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) return send(405, { error: 'POST JSON required' });
    if (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`) return send(403, { error: 'Same origin required' });
    if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress || '')) return send(403, { error: 'Local development only' });
    try {
      let raw = '';
      for await (const chunk of req) {
        raw += chunk.toString();
        if (raw.length > 20000) return send(413, { error: 'Request too large' });
      }
      const body = JSON.parse(raw);
      if (req.url === '/api/evaluate') {
        if (!['defense', 'attack'].includes(body.mode) || typeof body.question?.text !== 'string' || !(typeof body.userAnswer === 'string' || Array.isArray(body.userAnswer))) return send(400, { error: 'Invalid input' });
        return send(200, await evaluateAction(body.mode, body.question, body.userAnswer));
      }
      if (typeof body.questionText !== 'string' || typeof body.userQuery !== 'string') return send(400, { error: 'Invalid input' });
      return send(200, { text: await askQuestionDoubt(body.questionText, body.userQuery) });
    } catch { return send(500, { error: 'Unable to process request' }); }
  };
  return {
    name: 'local-gemini-proxy',
    configureServer(server) { server.middlewares.use(handler); },
    configurePreviewServer(server) { server.middlewares.use(handler); },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    server: { port: 3000, host: '127.0.0.1' },
    preview: { host: '127.0.0.1' },
    plugins: [react(), localAI(env.GEMINI_API_KEY || '')],
    resolve: { alias: { '@': path.resolve(process.cwd()) } },
  };
});
