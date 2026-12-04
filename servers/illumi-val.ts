/* ILLUMINATI val (val.town free tier): one live server URL per val.
   POST /  {model?, messages:[...]} -> relay chat. GET / -> health. */
export default async function(req: Request): Promise<Response> {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "*",
  };
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method === "GET") {
    return Response.json({ ok: true, server: "illumi-val", fleet: "ILLUMINATI" }, { headers: cors });
  }
  if (req.method !== "POST") return Response.json({ error: "not_found" }, { status: 404, headers: cors });
  let body: any = null;
  try { body = await req.json(); } catch { return Response.json({ error: "bad_request" }, { status: 400, headers: cors }); }
  if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
    return Response.json({ error: "bad_request" }, { status: 400, headers: cors });
  }
  const models = ["openai", "openai-fast"];
  let last = 0;
  for (const m of models) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 22000);
    try {
      const r = await fetch("https://text.pollinations.ai/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, model: m, private: true }),
        signal: ctl.signal,
      });
      clearTimeout(t);
      if (r.ok) return new Response(await r.text(), { status: r.status, headers: { ...cors, "Content-Type": "application/json" } });
      last = r.status;
    } catch { clearTimeout(t); last = 0; }
    if (last === 429) await new Promise((r) => setTimeout(r, 5000));
  }
  return Response.json({ error: "relay_busy", upstream_status: last }, { status: last === 402 || last === 429 ? 429 : 502, headers: cors });
}
