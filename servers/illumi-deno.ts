/* ILLUMINATI deno server (deno.com/deploy free tier, no card).
   One deployment = one live server URL: https://<name>.deno.dev */
const RELAY = "https://text.pollinations.ai/openai";
const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "*",
};
function json(obj: unknown, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...CORS } });
}
async function relayOnce(body: any, model: string) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 22000);
  try {
    const r = await fetch(RELAY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, model, private: true }),
      signal: ctl.signal,
    });
    return { status: r.status, text: await r.text(), ok: r.ok };
  } catch (e) {
    return { status: 0, text: "", ok: false };
  } finally { clearTimeout(t); }
}
Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (url.pathname === "/health") return json({ ok: true, server: "illumi-deno", fleet: "ILLUMINATI" });
  if (url.pathname !== "/v1/chat" || req.method !== "POST") return json({ error: "not_found" }, 404);
  let body: any = null;
  try { body = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) return json({ error: "bad_request" }, 400);
  let last = 0;
  for (const m of ["openai", "openai-fast"]) {
    const out = await relayOnce(body, m);
    if (out.ok && out.status >= 200 && out.status < 300) {
      return new Response(out.text, { status: out.status, headers: { "Content-Type": "application/json", ...CORS } });
    }
    last = out.status;
    if (last === 429) await new Promise((r) => setTimeout(r, 5000));
  }
  return json({ error: "relay_busy", upstream_status: last }, last === 402 || last === 429 ? 429 : 502);
});
