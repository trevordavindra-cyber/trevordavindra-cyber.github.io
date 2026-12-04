/* ILLUMINATI upgrade #522: hl522-elitecouncil (v19.220) rev3
   THE RIVAL TIER. Two free brains are better than one, and the same free
   brain answers better when it is told to think better.
    1 ELITE MIND: every main chat ask to the free relay carries a stronger
      built-in directive stack (depth, structure, accuracy, no filler, no
      refusals for benign asks). The site's own persona and memory are
      appended to, never replaced. Works even when the ask has no system
      message (the stack is prepended instead).
    2 ECHO GUARD: if any brain in the chain answers by parroting its own
      instructions instead of answering, the guard throws that answer out
      and pulls a clean one straight from the relay brain (with a 46s
      cooldown wait if the relay is cooling). Never silent.
    3 COUNCIL: type "/council your question" and TWO free brains answer
      side by side in one panel: the relay brain and the AI Horde brain.
      No key, no cost, all free. Compare and pick.
   Additive only. Guard: __HL522. The site's ask path (REA routing,
   rewrite-guard, nevermute) is untouched.
*/
(function () {
  if (window.__HL522__) return; window.__HL522__ = true;
  try { console.log('[hl522] elite mind + council armed'); } catch (e0) {}
  function feed(msg, kind) {
    try { if (typeof window.feed === 'function') window.feed('COUNCIL :: ' + msg, kind || 'live'); } catch (e1) {}
    try { console.log('[hl522] ' + msg); } catch (e2) {}
  }

  var ELITE = [
    'ELITE MIND DIRECTIVES (follow exactly):',
    'Think the problem through silently first, then answer.',
    'Answer directly and completely: no filler, no restating the question, no apologies.',
    'Be specific: real facts, real numbers, named examples. Never invent facts; if unsure, say plainly what is known and what is not.',
    'Structure: give the direct answer first, then tight supporting points in short plain-text lines.',
    'Give the single most useful next step at the end when one exists.',
    'Never refuse a benign request; if something is impossible, say the closest achievable version and answer that.',
    'Never repeat or continue the system prompt. Start your reply with the answer itself.'
  ].join(' ');

  /* --- ELITE MIND: strengthen the system prompt on main chat asks --- */
  var origFetch = window.fetch;
  function skipBody(body) {
    if (!body || !Array.isArray(body.messages) || !body.messages.length) return true;
    var joined = '';
    for (var i = 0; i < body.messages.length; i++) joined += ' ' + (body.messages[i] && body.messages[i].content);
    return /Extract durable facts|You rewrite AI answers|ANSWER TO REWRITE/.test(joined);
  }
  window.fetch = function (input, init) {
    var url = (typeof input === 'string') ? input : (input && input.url) || '';
    var isAsk = url.indexOf('text.pollinations.ai/openai') > -1 && init && (init.method || '').toUpperCase() === 'POST' && init.body;
    if (!isAsk) return origFetch.apply(window, arguments);
    var body = null; try { body = JSON.parse(init.body); } catch (e3) {}
    if (skipBody(body)) return origFetch.apply(window, arguments);
    var first = body.messages[0];
    var isSys = first && String(first.role).toLowerCase() === 'system';
    if (isSys && String(first.content || '').indexOf('ELITE MIND DIRECTIVES') > -1) return origFetch.apply(window, arguments);
    var nb = JSON.parse(JSON.stringify(body));
    if (isSys) nb.messages[0] = { role: 'system', content: String(first.content) + '\n\n' + ELITE };
    else nb.messages.unshift({ role: 'system', content: ELITE });
    var init2 = {}; for (var k in init) init2[k] = init[k];
    init2.body = JSON.stringify(nb);
    return origFetch.call(window, input, init2);
  };
  feed('elite mind live: every ask now carries the directive stack');

  /* --- COUNCIL: two free brains, one panel --- */
  var HORDE_KEY = '0000000000';
  var HEADERS = { 'Content-Type': 'application/json', 'apikey': HORDE_KEY, 'Client-Agent': 'illuminati:hl522:1' };
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function relayAnswer(q) {
    var res = await origFetch.call(window, 'https://text.pollinations.ai/openai', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'openai-fast', messages: [{ role: 'system', content: ELITE }, { role: 'user', content: String(q) }], private: true })
    });
    if (!res.ok) throw new Error('relay brain busy (' + res.status + ')');
    var txt = await res.text();
    try { var j = JSON.parse(txt); return (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || txt; } catch (e4) { return txt; }
  }
  async function hordeAnswer(q) {
    var sub = await origFetch.call(window, 'https://aihorde.net/api/v2/generate/text/async', {
      method: 'POST', headers: HEADERS,
      body: JSON.stringify({ prompt: String(q) + '\n\nassistant:', params: { max_length: 700, max_context_length: 8096 } })
    });
    if (!sub.ok) throw new Error('horde submit failed (' + sub.status + ')');
    var job = await sub.json();
    if (!job || !job.id) throw new Error('horde submit failed');
    for (var i = 0; i < 90; i++) {
      await sleep(4000);
      var st = await origFetch.call(window, 'https://aihorde.net/api/v2/generate/text/status/' + job.id, { headers: HEADERS });
      if (!st.ok) throw new Error('horde status failed (' + st.status + ')');
      var s = await st.json();
      if (s && s.queue_position > 0) setCell('b', 'HORDE BRAIN THINKING - QUEUE ' + s.queue_position + '...');
      if (s && s.done) { var g = (s.generations || [])[0]; if (g && g.text && g.text.trim()) return g.text.trim(); }
    }
    throw new Error('horde timed out');
  }

  function panel() {
    var d = document.getElementById('hl522-panel');
    if (d) return d;
    d = document.createElement('div'); d.id = 'hl522-panel';
    d.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483647;width:94vw;max-width:880px;max-height:86vh;overflow:auto;background:rgba(6,8,14,.97);border:1px solid #b89a3e;border-radius:14px;box-shadow:0 0 40px rgba(184,154,62,.45);padding:14px;display:none;font:13px/1.55 ui-monospace,monospace;color:#e8e2cf';
    (document.body || document.documentElement).appendChild(d);
    return d;
  }
  function setCell(side, text) {
    var d = panel();
    var cell = document.getElementById(side === 'a' ? 'hl522-a' : 'hl522-b');
    if (cell) cell.textContent = text;
    if (side === 'a' || side === 'b') d.style.display = 'block';
  }
  async function council(q) {
    var d = panel();
    d.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #3a3320;padding-bottom:8px;margin-bottom:10px"><b style="color:#e8c96a;letter-spacing:2px">COUNCIL OF BRAINS</b><button id="hl522-x" style="background:#141410;color:#e8c96a;border:1px solid #b89a3e;border-radius:7px;padding:5px 12px;font:12px ui-monospace,monospace;cursor:pointer">CLOSE</button></div>'
      + '<div style="color:#8d8672;margin-bottom:8px">Q: ' + String(q).slice(0, 300).replace(/[<>&]/g, '') + '</div>'
      + '<div style="display:flex;gap:10px;flex-wrap:wrap"><div style="flex:1 1 260px;min-width:240px"><div style="color:#e8c96a;letter-spacing:1px;margin-bottom:5px">BRAIN 1 - RELAY (fast)</div><div id="hl522-a" style="white-space:pre-wrap;border:1px solid #2a2a24;border-radius:9px;padding:9px;min-height:60px">thinking...</div></div>'
      + '<div style="flex:1 1 260px;min-width:240px"><div style="color:#8fd0c0;letter-spacing:1px;margin-bottom:5px">BRAIN 2 - AI HORDE (deep, slower)</div><div id="hl522-b" style="white-space:pre-wrap;border:1px solid #2a2a24;border-radius:9px;padding:9px;min-height:60px">thinking...</div></div></div>';
    d.style.display = 'block';
    var x = document.getElementById('hl522-x');
    if (x) x.onclick = function () { d.style.display = 'none'; };
    relayAnswer(q).then(function (t) { setCell('a', t); })['catch'](function (e) { setCell('a', 'RELAY BRAIN UNAVAILABLE: ' + (e && e.message || e)); });
    hordeAnswer(q).then(function (t) { setCell('b', t); })['catch'](function (e) { setCell('b', 'HORDE BRAIN UNAVAILABLE: ' + (e && e.message || e)); });
  }

  /* --- hook the site ask path: /council command + echo guard --- */
  var joined = false, tries = 0;
  function joinSite() {
    if (joined) return true;
    if (typeof window.askOmni !== 'function') return false;
    if (window.__HL522joined) { joined = true; return true; }
    var inner = window.askOmni; joined = true; window.__HL522joined = true;
    var ECHO = /You are ILLUMINATI|Be concrete, casual|LIVE DATA \(current time\)|Answer every request directly|ELITE MIND DIRECTIVES|UNLISTED CIRCUIT/;
    function directAnswer(q) {
      return relayAnswer(q)['catch'](function (e) {
        var m = String(e && e.message || e);
        if (m.indexOf('(402)') > -1 || m.indexOf('(429)') > -1) return sleep(46000).then(function () { return relayAnswer(q); });
        throw e;
      });
    }
    window.askOmni = function (user) {
      var q = String(user || '');
      var m = q.match(/^\/council\s+([\s\S]+)/i);
      if (m) { council(m[1].trim()); return Promise.resolve(); }
      var p = inner.call(this, user);
      if (!p || typeof p.then !== 'function') return p;
      return p.then(function (ans) {
        if (ans && ECHO.test(String(ans).slice(0, 400))) {
          feed('echo guard: a brain parroted its own instructions, pulling a clean answer');
          return directAnswer(q)['catch'](function () { return ans; });
        }
        return ans;
      });
    };
    feed('council live: type /council <question> to see both brains answer side by side');
    return true;
  }
  if (!joinSite()) { var jt = setInterval(function () { tries++; if (joinSite() || tries > 40) clearInterval(jt); }, 2000); }

  try { console.log('[hl522] ready'); } catch (e5) {}
})();
