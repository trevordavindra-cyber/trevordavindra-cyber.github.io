/* hl521-nevermute v19.218 — the AI never goes silent again.
   Real problem found Dec 4: the free brain (text.pollinations.ai) rate-limits by IP
   (about 1 reply per 45s, 402 FREE_LIMIT after). When your IP is limited the ask died
   silently in STANDBY forever — that is why the AI "would not respond".
   Fix: never mute. On 402/429 show a live countdown and auto-retry up to 3x, on 5xx
   quick-retry, then fall back to the second brain (AI Horde, anonymous) and stream
   its answer in. Rewrite-guard (hl516) and refusal-retry (hl517) flows untouched. */
(function(){
  if (window.__HL521__) return; window.__HL521__ = true;
  console.log('[hl521] nevermute online: no more silent standby');
  function banner(){
    var d = document.getElementById('hl521-cd');
    if (!d){
      d = document.createElement('div'); d.id = 'hl521-cd';
      d.style.cssText = 'position:fixed;left:50%;bottom:74px;transform:translateX(-50%);z-index:2147483647;background:rgba(8,10,16,.94);border:1px solid #b89a3e;color:#e8c96a;font:12px/1.5 ui-monospace,monospace;padding:7px 16px;border-radius:9px;box-shadow:0 0 22px rgba(184,154,62,.4);display:none;letter-spacing:1px;text-align:center;max-width:92vw';
      (document.body || document.documentElement).appendChild(d);
    }
    return d;
  }
  function showCd(t){ var d = banner(); d.style.display = 'block'; d.textContent = t; }
  function hideCd(){ var d = document.getElementById('hl521-cd'); if (d) d.style.display = 'none'; }
  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  var origFetch = window.fetch;
  var HORDE_KEY = '0000000000';
  var HEADERS = { 'Content-Type': 'application/json', 'apikey': HORDE_KEY, 'Client-Agent': 'illuminati:hl521:1' };

  async function hordeAnswer(body){
    var msgs = (body && body.messages) || [];
    var q = msgs.map(function(m){ return m.role + ': ' + m.content; }).join('\n\n').slice(0, 4000);
    showCd('THE EYE RESTS — OLD BRAIN BUSY. WAKING THE SECOND BRAIN (AI HORDE)…');
    var sub = await fetch('https://aihorde.net/api/v2/generate/text/async', { method: 'POST', headers: HEADERS, body: JSON.stringify({ prompt: q + '\n\nassistant:', params: { max_length: 700, max_context_length: 8096 } }) });
    if (!sub.ok) throw new Error('horde submit failed ' + sub.status);
    var job = await sub.json();
    if (!job || !job.id) throw new Error('horde submit failed');
    for (var i = 0; i < 90; i++){
      await sleep(4000);
      var st = await fetch('https://aihorde.net/api/v2/generate/text/status/' + job.id, { headers: HEADERS });
      if (!st.ok) throw new Error('horde status failed ' + st.status);
      var s = await st.json();
      if (s && s.queue_position > 0) showCd('SECOND BRAIN THINKING — QUEUE POSITION ' + s.queue_position + '…');
      if (s && s.done){
        var g = (s.generations || [])[0];
        if (g && g.text && g.text.trim()) return g.text.trim();
      }
    }
    throw new Error('horde timeout');
  }

  function pack(text, body){
    if (body && body.stream === true){
      var chunk = function(delta, fin){ return 'data: ' + JSON.stringify({ id: 'hl521', object: 'chat.completion.chunk', created: Date.now(), model: 'horde-fallback', choices: [{ index: 0, delta: delta, finish_reason: fin || null }] }) + '\n\n'; };
      var sse = chunk({ role: 'assistant' }) + chunk({ content: text }) + chunk({}, 'stop') + 'data: [DONE]\n\n';
      return new Response(sse, { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
    }
    var payload = { id: 'hl521', object: 'chat.completion', created: Date.now(), model: 'horde-fallback', choices: [{ index: 0, message: { role: 'assistant', content: text }, finish_reason: 'stop' }] };
    return new Response(JSON.stringify(payload), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }

  window.fetch = function(input, init){
    var url = (typeof input === 'string') ? input : (input && input.url) || '';
    var isAsk = url.indexOf('text.pollinations.ai/openai') > -1 && init && (init.method || '').toUpperCase() === 'POST' && init.body && init.body.indexOf('ANSWER TO REWRITE') === -1;
    if (!isAsk) return origFetch.apply(window, arguments);
    if (input && typeof input !== 'string' && input.clone) { try { input = input.clone(); } catch (e) {} }
    var body = null;
    try { body = JSON.parse(init.body); } catch (e) {}
    return (async function(){
      for (var attempt = 1; attempt <= 3; attempt++){
        try {
          var res = await origFetch.call(window, input, init);
          if (res.status === 402 || res.status === 429){
            if (attempt < 3){
              for (var s = 45; s > 0; s--){ showCd('FREE BRAIN COOLING DOWN — AUTO-RETRYING IN ' + s + 's'); await sleep(1000); }
              continue;
            }
            break;
          }
          if (res.status >= 500 && attempt < 3){ showCd('BRAIN GLITCHED — QUICK RETRY ' + (attempt + 1) + '/3…'); await sleep(3000); continue; }
          hideCd();
          return res;
        } catch (err){
          if (attempt < 3){ showCd('CONNECTION DROPPED — RETRYING (' + attempt + '/3)…'); await sleep(4000); }
        }
      }
      try {
        var text = await hordeAnswer(body);
        hideCd();
        console.log('[hl521] second brain answered');
        return pack(text, body);
      } catch (e2){
        hideCd();
        showCd('EVERY BRAIN IS UNREACHABLE RIGHT NOW — TRY AGAIN IN A MINUTE');
        setTimeout(hideCd, 20000);
        return pack('The eye is blocked from every brain right now. Wait a minute and ask again.', body);
      }
    })();
  };
})();
