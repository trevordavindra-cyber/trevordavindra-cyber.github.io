/* ILLUMINATI node server (render.com free tier or any node host).
   One service = one live server URL. Free tier spins down when idle;
   the fleet upgrade keeps it warm by racing it. */
const http = require('http');
const RELAY = 'https://text.pollinations.ai/openai';
const MODELS = ['openai', 'openai-fast'];
const TMO = 22000;
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': '*'
};
function json(res, obj, status) {
  res.writeHead(status || 200, Object.assign({ 'Content-Type': 'application/json' }, CORS));
  res.end(JSON.stringify(obj));
}
function relayOnce(payload) {
  let settled = false;
  const done = function (v) { if (!settled) { settled = true; resolve(v); } };
  return new Promise(function (resolve) {
    const data = JSON.stringify(payload);
    const req = require('https').request(RELAY, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }, timeout: TMO }, function (r) {
      let t = '';
      r.on('data', function (c) { t += c; });
      r.on('end', function () { done({ status: r.statusCode, text: t, ok: r.statusCode >= 200 && r.statusCode < 300 }); });
    });
    req.on('timeout', function () { req.destroy(); done({ status: 0, text: '', ok: false }); });
    req.on('error', function () { done({ status: 0, text: '', ok: false }); });
    req.write(data); req.end();
  });
}
const server = http.createServer(async function (req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }
  if (url.pathname === '/health') return json(res, { ok: true, server: 'illumi-node', fleet: 'ILLUMINATI' });
  if (url.pathname !== '/v1/chat' || req.method !== 'POST') return json(res, { error: 'not_found' }, 404);
  let body = '';
  let over = false;
  req.on('data', function (c) { body += c; if (body.length > 262144) { over = true; req.destroy(); } });
  req.on('end', async function () {
    if (over) return json(res, { error: 'too_large' }, 413);
    let parsed = null;
    try { parsed = JSON.parse(body); } catch (e) { return json(res, { error: 'bad_request' }, 400); }
    if (!parsed || !Array.isArray(parsed.messages) || parsed.messages.length === 0) return json(res, { error: 'bad_request' }, 400);
    let last = 0;
    for (const m of MODELS) {
      const out = await relayOnce(Object.assign({}, parsed, { model: m, private: true }));
      if (out.ok) { res.writeHead(out.status, Object.assign({ 'Content-Type': 'application/json' }, CORS)); return res.end(out.text); }
      last = out.status;
      if (last === 429) await new Promise(function (r) { setTimeout(r, 5000); });
    }
    json(res, { error: 'relay_busy', upstream_status: last }, last === 402 || last === 429 ? 429 : 502);
  });
});
server.listen(process.env.PORT || 3000);
