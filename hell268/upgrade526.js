/* __HL526__ v19.223 frontier takeover: every relay endpoint now answers from FRONTIER, the model we trained, running in this browser. No cloud brain, no forge, no pool can reply anymore: their fetches are served locally by our weights. Research tools (search, wiki, news) and the image forge keep working as before. */
(function () {
  if (window.__HL526__) return; window.__HL526__ = true;
  var prevFetch = window.fetch ? window.fetch.bind(window) : null;
  var hordeAns = {};
  function isBrain(u) {
    return /text\.pollinations\.ai|aihorde\.net/i.test(u);
  }
  function stripPrefix(t) { return String(t).replace(/^FRONTIER \([^)]*\):\s*/, ''); }
  function extractUser(bodyText) {
    try {
      var j = JSON.parse(bodyText);
      if (j && typeof j.prompt === 'string') {
        var p = j.prompt, i = p.lastIndexOf('User: ');
        if (i > -1) { var e = p.indexOf('ILLUMINATI:', i); if (e > i) p = p.slice(i + 6, e); }
        return p.trim();
      }
      if (j && Array.isArray(j.messages)) {
        for (var k = j.messages.length - 1; k >= 0; k--) {
          if (j.messages[k] && j.messages[k].role === 'user' && j.messages[k].content) {
            var c = String(j.messages[k].content);
            var ri = c.indexOf('ANSWER TO REWRITE:');
            if (ri > -1) return '\x00PASS' + c.slice(ri + 18).trim();
            var qi = c.indexOf('Extract durable facts');
            if (qi > -1) return '\x00FACTS';
            return c.trim();
          }
        }
      }
    } catch (e) {}
    return '';
  }
  function ask(q) {
    return window.FRONTIER_ASK(q, { maxNew: 64 }).then(function (t) { return { ok: true, text: stripPrefix(t) }; })
      .catch(function (e) { return { ok: false, text: 'FRONTIER brain error: ' + String(e && e.message || e) }; });
  }
  function jsonResp(obj) {
    return new Response(JSON.stringify(obj), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  function sseResp(text) {
    var enc = new TextEncoder(), i = 0, step = 6;
    var rs = new ReadableStream({
      start: function (c) {
        function push() {
          if (i >= text.length) { c.enqueue(enc.encode('data: [DONE]\n\n')); c.close(); return; }
          var chunk = text.slice(i, i + step); i += step;
          c.enqueue(enc.encode('data: ' + JSON.stringify({ choices: [{ delta: { content: chunk } }] }) + '\n\n'));
          setTimeout(push, 40);
        }
        push();
      }
    });
    return new Response(rs, { status: 200, headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' } });
  }
  window.fetch = function (input, init) {
    var u = (typeof input === 'string') ? input : (input && input.url) || String(input || '');
    if (!prevFetch || !isBrain(u) || !window.FRONTIER_ASK) return prevFetch ? prevFetch(input, init) : Promise.reject(new Error('no fetch'));
    var body = (init && typeof init.body === 'string') ? init.body : '';
    var method = (init && init.method) || 'GET';
    /* horde model listing: show only ours */
    if (u.indexOf('aihorde.net/api/v2/status/models') > -1) {
      return Promise.resolve(jsonResp([{ id: 'frontier-v3', name: 'FRONTIER v3 (trained by the Order)', status: 'operational' }]));
    }
    /* horde async ticket */
    if (u.indexOf('/generate/text/async') > -1) {
      var q = extractUser(body), tid = 'fr_' + Date.now() + '_' + Math.floor(Math.random() * 9999);
      hordeAns[tid] = '';
      ask(q).then(function (r) { hordeAns[tid] = r.text; });
      return Promise.resolve(jsonResp({ id: tid }));
    }
    /* horde status poll */
    if (u.indexOf('/generate/text/status/') > -1) {
      var idp = u.split('/generate/text/status/')[1] || '', ans = hordeAns[idp] || '';
      return Promise.resolve(jsonResp({ generations: ans ? [{ text: ans }] : [], finished: ans ? 1 : 0 }));
    }
    /* text.pollinations.ai plain GET fallback */
    if (u.indexOf('text.pollinations.ai/openai') < 0) {
      var p2 = u.split('text.pollinations.ai/')[1] || '';
      try { p2 = decodeURIComponent(p2.split('?')[0]); } catch (e2) {}
      var iu = p2.lastIndexOf('User: ');
      if (iu > -1) { var ie = p2.indexOf('ILLUMINATI:', iu); if (ie > iu) p2 = p2.slice(iu + 6, ie); }
      return ask(p2.trim()).then(function (r) { return new Response(r.text, { status: 200, headers: { 'Content-Type': 'text/plain' } }); });
    }
    /* text.pollinations.ai/openai POST: stream or json */
    var q3 = extractUser(body), stream = body.indexOf('"stream":true') > -1;
    return ask(q3).then(function (r) {
      var text = r.text;
      if (text.indexOf('\x00PASS') === 0) text = text.slice(5);
      if (text === '\x00FACTS') return jsonResp({ choices: [{ message: { content: '[]' } }] });
      if (stream) return sseResp(text);
      return jsonResp({ choices: [{ message: { content: text } }] });
    });
  };
  /* retire the stale loading chip an older upgrade left behind */
  function cleanChips() {
    try {
      var els = document.querySelectorAll('div'), i;
      for (i = 0; i < els.length; i++) {
        if (els[i].id !== 'illu-fr-chip' && els[i].childElementCount === 0 && els[i].textContent === 'FRONTIER LOADING') els[i].style.display = 'none';
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cleanChips); else cleanChips();
})();
