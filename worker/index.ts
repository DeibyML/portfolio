/**
 * Worker entry: `/api/*` reaches this code (see run_worker_first in
 * wrangler.toml); every other path is served straight from the static assets.
 */
import { buildSystemPrompt, sanitizeChatRequest } from '../src/app/features/chat/chat-protocol';

interface Env {
  AI: { run(model: string, input: unknown): Promise<ReadableStream> };
  ASSETS: { fetch(request: Request): Promise<Response> };
}

const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

async function chat(request: Request, env: Env): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: 'bad_request' });
  }
  const req = sanitizeChatRequest(body);
  if (!req) {
    return json(400, { error: 'bad_request' });
  }
  try {
    // ponytail: no per-IP rate limit; the Workers AI free quota is the ceiling.
    // Add Turnstile or a rate-limit binding if the endpoint gets abused.
    const stream = await env.AI.run(MODEL, {
      messages: [{ role: 'system', content: buildSystemPrompt(req.lang) }, ...req.messages],
      stream: true,
      max_tokens: 400,
    });
    return new Response(stream, {
      headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store' },
    });
  } catch (error) {
    console.error('chat: AI.run failed', error);
    return json(503, { error: 'unavailable' });
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/chat') {
      return request.method === 'POST' ? chat(request, env) : json(405, { error: 'method' });
    }
    if (pathname.startsWith('/api/')) {
      return json(404, { error: 'not_found' });
    }
    return env.ASSETS.fetch(request);
  },
};
