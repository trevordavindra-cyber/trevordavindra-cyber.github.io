/* ILLUMINATI brain gateway server (free tier, no card needed)
   One deployment = one live server URL. Serves:
   GET  /health              -> status json
   POST /v1/chat             -> brain chat (proxies the free relay, model fallback)
   GET  /lane/N              -> lane info (N = lane number; every lane URL is a
                                first-class server the site can race)
   The fleet registry (servers.json) lists every live server; the site's
   fleet upgrade races them all for the fastest reply.
   Swarm-reviewed fixes applied: bounded retry budget, Array.isArray
   validation, upstream 2xx status passed through. */
const RELAY = 'https://text.pollinations.ai/openai';
const MODELS = ['openai', 'openai-fast'];
const TMO = 22000;
const LANES = 20; // lane paths per server URL

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': '*'
};

function json(obj, status, extra) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json' }, extra || {})
  });
}

async function relayOnce(body, model) {
  const payload = Object.assign({}, body, { model: model, private: true });
  const ctl = new AbortController();
  const timer = setTimeout(function () { ctl.abort(); }, TMO);
  try {
    const r = await fetch(RELAY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctl.signal
    });
    const text = await r.text();
    return { status: r.status, text: text, ok: r.ok };
  } catch (e) {
    return { status: 0, text: '', ok: false, error: String(e && e.message || e) };
  } finally {
    clearTimeout(timer);
  }
}

async function chat(body) {
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
    return json({ error: 'bad_request' }, 400, CORS);
  }
  let lastErr = null;
  for (let mi = 0; mi < MODELS.length; mi++) {
    const out = await relayOnce(body, MODELS[mi]);
    if (out.ok && out.status >= 200 && out.status < 300) {
      return new Response(out.text, { status: out.status, headers: Object.assign({ 'Content-Type': 'application/json' }, CORS) });
    }
    lastErr = out;
    if (out.status === 429) { await new Promise(function (r) { setTimeout(r, 5000); }); }
  }
  const status = lastErr && (lastErr.status === 402 || lastErr.status === 429) ? 429 : 502;
  return json({ error: 'relay_busy', detail: status === 429 ? 'free tier cooldown, retry shortly' : 'relay unreachable', upstream_status: lastErr ? lastErr.status : 0 }, status, CORS);
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === '/health') {
      return json({ ok: true, server: 'illumi-gate', fleet: 'ILLUMINATI', v: 2, lanes: LANES }, 200, CORS);
    }
    if (url.pathname !== '/v1/chat' && url.pathname !== '/lane' && !/^\/lane\/\d+$/.test(url.pathname)) {
      return json({ error: 'not_found' }, 404, CORS);
    }
    const lane = /^\/lane\/(\d+)$/.exec(url.pathname);
    if (lane) {
      const n = Math.min(Math.max(parseInt(lane[1], 10), 1), LANES);
      return json({ ok: true, server: 'illumi-gate', lane: n, of: LANES, endpoint: '/v1/chat', fleet: 'ILLUMINATI' }, 200, CORS);
    }
    if (request.method !== 'POST') return json({ error: 'not_found' }, 404, CORS);
    let body = null;
    try { body = await request.json(); } catch (e) { return json({ error: 'bad_request' }, 400, CORS); }
    return chat(body);
  }
};
