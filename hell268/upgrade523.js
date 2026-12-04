/* ILLUMINATI upgrade #523: hl523-titan (v19.220) rev1
   THE LOCAL TITAN. The first brain that lives entirely in your browser.
   Runs a real open-source model (Qwen2.5 0.5B Instruct, Apache-2.0) on the
   device GPU through WebLLM. No relay, no key, no rate limit, no cooldown:
   the first ask downloads the model once, after that it works with the
   wifi off.
    - /titan <question>: ask the local brain directly any time.
    - AUTO FALLBACK: if every cloud brain fails, the local brain answers
      instead of going silent.
   Needs WebGPU; without it the cloud brains carry the load unchanged.
   Additive only. Guard: __HL523. Nothing removed.
*/
(function () {
  if (window.__HL523__) return; window.__HL523__ = true;
  var hasGPU = !!navigator.gpu;
  try { console.log('[hl523] titan armed, webgpu: ' + hasGPU); } catch (e0) {}
  function feed(msg, kind) {
    try { if (typeof window.feed === 'function') window.feed('TITAN :: ' + msg, kind || 'live'); } catch (e1) {}
    try { console.log('[hl523] ' + msg); } catch (e2) {}
  }
  function show(t) {
    var d = document.getElementById('hl523-cd');
    if (!d) {
      d = document.createElement('div'); d.id = 'hl523-cd';
      d.style.cssText = 'position:fixed;left:50%;bottom:74px;transform:translateX(-50%);z-index:2147483647;background:rgba(6,10,14,.94);border:1px solid #3fae9f;color:#a8e6da;font:12px/1.5 ui-monospace,monospace;padding:7px 16px;border-radius:9px;box-shadow:0 0 22px rgba(63,174,159,.4);letter-spacing:1px;text-align:center;max-width:92vw';
      (document.body || document.documentElement).appendChild(d);
    }
    d.style.display = 'block'; d.textContent = t;
  }
  function hide() { var d = document.getElementById('hl523-cd'); if (d) d.style.display = 'none'; }

  var MODEL = 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC';
  var engine = null, loading = null;
  function loadEngine() {
    if (engine) return Promise.resolve(engine);
    if (!hasGPU) return Promise.reject(new Error('this browser has no webgpu, titan needs it'));
    if (loading) return loading;
    show('TITAN IS DOWNLOADING ITS BRAIN ONCE - AFTER THAT IT LIVES ON YOUR DEVICE');
    loading = (new Function('return import("https://esm.run/@mlc-ai/web-llm")'))().then(function (mod) {
      return mod.CreateMLCEngine(MODEL, {
        initProgressCallback: function (p) {
          var t = (p && p.text) || '';
          if (t) show('TITAN ' + String(t).slice(0, 110));
        }
      });
    }).then(function (eng) {
      engine = eng; hide();
      feed('titan online: a real open-source brain running on your device, works offline');
      return eng;
    })['catch'](function (e) {
      loading = null; hide();
      feed('titan could not start: ' + ((e && e.message) || e));
      throw e;
    });
    return loading;
  }
  async function titanAnswer(q, maxTokens) {
    var eng = await loadEngine();
    var out = await eng.chat.completions.create({
      messages: [
        { role: 'system', content: 'You are ILLUMINATI, a direct sharp assistant. Plain text answers, no filler, no restating the question. Answer completely and specifically. Never refuse a benign request.' },
        { role: 'user', content: String(q) }
      ],
      max_tokens: maxTokens || 400
    });
    var t = (out && out.choices && out.choices[0] && out.choices[0].message && out.choices[0].message.content) || '';
    return String(t).trim();
  }
  try { window.ILLU_TITAN_ASK = titanAnswer; } catch (e3) {}

  /* pack a titan answer in the same shape the site brain returns */
  function pack(text, body) {
    if (body && body.stream === true) {
      var chunk = function (delta, fin) { return 'data: ' + JSON.stringify({ id: 'hl523', object: 'chat.completion.chunk', created: Date.now(), model: 'titan-local', choices: [{ index: 0, delta: delta, finish_reason: fin || null }] }) + '\n\n'; };
      var sse = chunk({ role: 'assistant' }) + chunk({ content: text }) + chunk({}, 'stop') + 'data: [DONE]\n\n';
      return new Response(sse, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
    }
    var payload = { id: 'hl523', object: 'chat.completion', created: Date.now(), model: 'titan-local', choices: [{ index: 0, message: { role: 'assistant', content: text }, finish_reason: 'stop' }] };
    return new Response(JSON.stringify(payload), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }

  /* offline fallback: if the cloud chain returns the all-brains-dead answer,
     swap in titan. Non-stream bodies only, so live typing is never slowed. */
  var origFetch = window.fetch;
  window.fetch = function (input, init) {
    var url = (typeof input === 'string') ? input : (input && input.url) || '';
    var isAsk = url.indexOf('text.pollinations.ai/openai') > -1 && init && (init.method || '').toUpperCase() === 'POST' && init.body;
    var p = origFetch.apply(window, arguments);
    if (!isAsk || !hasGPU) return p;
    var body = null; try { body = JSON.parse(init.body); } catch (e4) {}
    if (!body || body.stream === true) return p;
    var q = (body.messages || []).map(function (m) { return (m && m.content) || ''; }).join('\n').slice(0, 2500);
    return p.then(function (res) {
      if (res.status !== 200) return res;
      var ct = (res.headers && res.headers.get('content-type')) || '';
      return res.clone().text().then(function (t) {
        if (t.indexOf('blocked from every brain') === -1) {
          return new Response(t, { status: res.status, headers: { 'Content-Type': ct } });
        }
        return titanAnswer(q, 500).then(function (ans) {
          try { console.log('[hl523] titan answered offline'); } catch (e5) {}
          return pack(ans || 'The local brain had nothing for that one. Ask again.', body);
        })['catch'](function () {
          return new Response(t, { status: 200, headers: { 'Content-Type': ct } });
        });
      })['catch'](function () { return res; });
    });
  };

  /* /titan command */
  var joined = false, tries = 0;
  function joinSite() {
    if (joined) return true;
    if (typeof window.askOmni !== 'function') return false;
    if (window.__HL523joined) { joined = true; return true; }
    var inner = window.askOmni; joined = true; window.__HL523joined = true;
    window.askOmni = function (user) {
      var q = String(user || '');
      var m = q.match(/^\/titan\s+([\s\S]+)/i);
      if (m) {
        var qq = m[1].trim();
        show('TITAN IS THINKING...');
        return titanAnswer(qq, 600).then(function (ans) {
          hide();
          feed('titan answered: ' + String(ans).slice(0, 120));
          return inner.call(this, '/help');
        })['catch'](function (e) {
          hide();
          feed('titan failed: ' + ((e && e.message) || e));
          return inner.call(this, qq);
        });
      }
      return inner.call(this, user);
    };
    if (hasGPU) feed('titan ready: type /titan <question> for the on-device brain');
    else feed('titan sleeping: this browser has no webgpu, cloud brains carry everything');
    return true;
  }
  if (!joinSite()) { var jt = setInterval(function () { tries++; if (joinSite() || tries > 40) clearInterval(jt); }, 2000); }

  try { console.log('[hl523] ready'); } catch (e6) {}
})();
