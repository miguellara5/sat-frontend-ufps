// Proxy de /api hacia el gateway del backend (equivale al rewrite de Vercel).
// Variable opcional en Cloudflare Pages: API_TARGET
const DEFAULT_TARGET = 'https://gateway.sat.dev.0025600.xyz';

export async function onRequest({ request, env }) {
  const incoming = new URL(request.url);
  const base = env.API_TARGET || DEFAULT_TARGET;
  const target = new URL(incoming.pathname + incoming.search, base);
  return fetch(new Request(target.toString(), request));
}
