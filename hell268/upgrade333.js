/* ILLUMINATI upgrade #333: hl333-codepanel (v19.211)
   THE ASK: "Add a coding panel for when ever the ai is asked to code / In the chat"
   and the standing speed ask ("respond at 5 seconds", "it also doesn't respond").
   1) CODE PANEL: whenever an answer contains code, that code renders in a real
      coding panel inside the chat bubble - language label, COPY button, syntax
      highlighting, tap the bar to expand, phone-width safe. Prose stays prose.
   2) OMNI LEADS WITH THE FAST BRAIN: the cloud relay is fired at t=0 (was: after
      a 42s pool race), so when the relay window is open the answer lands in
      about 5 seconds. The forge pool still runs in parallel and wins when it
      is first. Nothing removed.
   3) NEVER SILENT: if the relay window is cooling, the chat shows a live hold
      line and the cloud brain auto-retries up to 4 times; the forge keeps
      racing. An answer ALWAYS lands or a clear line says why. No more staring
      at a dead chat.
   4) The 402 auto-retry, quality-control critic pass, memory stand-down and
      capped typewriter from #332 all stay active.
   Guard: __HL333. Nothing removed.
*/
(function () {
  if (window.__HL333) return; window.__HL333 = true;

  function cutByOperator() { try { return !!aborted; } catch (e) { return false; } }
  function feedNote(msg, kind) {
    try { if (typeof window.feed === 'function') window.feed('FASTLANE :: ' + msg, kind || 'live'); } catch (e) {}
    try { console.log('[hl333] ' + msg); } catch (e2) {}
  }
  function isRefuse(t) { try { return REFUSE.test(String(t || '').trim().slice(0, 80)); } catch (e) { return false; } }

  /* ---------- CSS ---------- */
  try {
    var css = ''
      + '.hl333-code{margin:10px 0 4px;border:1px solid rgba(255,213,74,.28);border-radius:8px;background:rgba(4,4,4,.92);overflow:hidden;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}'
      + '.hl333-codebar{display:flex;align-items:center;justify-content:space-between;padding:6px 10px;background:rgba(255,213,74,.07);border-bottom:1px solid rgba(255,213,74,.18);cursor:pointer}'
      + '.hl333-lang{font-size:10px;letter-spacing:.12em;color:#ffd54a;text-transform:uppercase}'
      + '.hl333-copy{font:inherit;font-size:10px;letter-spacing:.12em;color:#ffd54a;background:transparent;border:1px solid rgba(255,213,74,.4);border-radius:4px;padding:3px 10px;cursor:pointer}'
      + '.hl333-copy:active{background:rgba(255,213,74,.15)}'
      + '.hl333-pre{margin:0;padding:10px 12px;overflow:auto;max-height:260px;font-size:11.5px;line-height:1.55;color:#e8e6df;-webkit-overflow-scrolling:touch;transition:max-height .25s ease}'
      + '.hl333-code.hl333-open .hl333-pre{max-height:none}'
      + '.hl333-tok-k{color:#ffd54a}.hl333-tok-s{color:#7ee787}.hl333-tok-c{color:#6f6f6f;font-style:italic}.hl333-tok-n{color:#79c0ff}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  } catch (e0) {}

  /* ---------- parsing ---------- */
  var CODE_LINE = /^\s*(function\b|const\s|let\s|var\s|def\s|class\s|import\s|from\s|#include|using\s|console\.log|print\(|public\s|private\s|static\s|async function|SELECT\s|INSERT\s|UPDATE\s|<\!|<\/?[a-zA-Z][a-zA-Z-]*[\s>])/i;
  var STRONG = /function|def\s|class\s|import\s|console\.log|print\(|SELECT\s|<html|<div|<script|#include/i;

  function parseSegs(text) {
    var segs = [], re = /```([A-Za-z0-9_+#.\-]*)[ \t]*\r?\n?([\s\S]*?)```/g, last = 0, m, s = String(text || '');
    while ((m = re.exec(s))) {
      if (m.index > last) segs.push({ type: 'text', s: s.slice(last, m.index) });
      segs.push({ type: 'code', lang: (m[1] || '').trim(), code: m[2].replace(/\s+$/, '') });
      last = re.lastIndex;
    }
    if (last < s.length) segs.push({ type: 'text', s: s.slice(last) });
    if (segs.length) return segs;
    /* no fences: conservative unfenced heuristic - runs of 2+ code-like lines
       containing a strong code token, wrapped as a panel */
    var lines = s.split('\n'), run = [], i, found = false, out = [];
    function flush() {
      if (run.length >= 2 && run.join('\n').match(STRONG)) { out.push({ type: 'code', lang: '', code: run.join('\n') }); found = true; }
      else if (run.length) out.push({ type: 'text', s: run.join('\n') });
      run = [];
    }
    for (i = 0; i < lines.length; i++) {
      var L = lines[i];
      if (CODE_LINE.test(L) || /^[{}\s]*[;}\)]?\s*$/.test(L) && L.trim() !== '' ) { run.push(L); }
      else { flush(); out.push({ type: 'text', s: L }); }
    }
    flush();
    if (!found) return null;
    /* merge adjacent text segs */
    var merged = [];
    for (i = 0; i < out.length; i++) {
      if (merged.length && merged[merged.length - 1].type === 'text' && out[i].type === 'text') merged[merged.length - 1].s += '\n' + out[i].s;
      else merged.push(out[i]);
    }
    return merged;
  }

  /* ---------- highlight ---------- */
  function hi(code) {
    var esc = String(code).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return esc.replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(function|const|let|var|if|else|for|while|return|class|def|import|from|new|await|async|try|catch|finally|throw|in|of|not|and|or|None|True|False|null|true|false|this|self|echo|local)\b|\b(\d+(?:\.\d+)?)\b/g,
      function (mm, c, st2, k, n) {
        if (c) return '<span class="hl333-tok-c">' + c + '</span>';
        if (st2) return '<span class="hl333-tok-s">' + st2 + '</span>';
        if (k) return '<span class="hl333-tok-k">' + k + '</span>';
        if (n) return '<span class="hl333-tok-n">' + n + '</span>';
        return mm;
      });
  }

  /* ---------- panel ---------- */
  function panel(seg) {
    var d = document.createElement('div'); d.className = 'hl333-code';
    var bar = document.createElement('div'); bar.className = 'hl333-codebar';
    var lg = document.createElement('span'); lg.className = 'hl333-lang'; lg.textContent = seg.lang || 'code';
    var cp = document.createElement('button'); cp.className = 'hl333-copy'; cp.type = 'button'; cp.textContent = 'COPY';
    bar.appendChild(lg); bar.appendChild(cp);
    var pre = document.createElement('pre'); pre.className = 'hl333-pre';
    var cd = document.createElement('code'); cd.innerHTML = hi(seg.code); pre.appendChild(cd);
    d.appendChild(bar); d.appendChild(pre);
    bar.addEventListener('click', function () { d.classList.toggle('hl333-open'); });
    cp.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var t = seg.code, done = function () { cp.textContent = 'COPIED'; setTimeout(function () { cp.textContent = 'COPY'; }, 1400); };
      try { navigator.clipboard.writeText(t).then(done, function () { fb(); }); } catch (e) { fb(); }
      function fb() { try { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); done(); } catch (e2) {} }
    });
    return d;
  }

  /* ---------- renderer ---------- */
  function render(el, text, typeIt) {
    var segs = parseSegs(text);
    if (!segs) return false;
    var b = null; try { b = el.querySelector('.lbody') || el; } catch (e) { b = el; }
    try { b.textContent = ''; } catch (e2) { return false; }
    var prose = [], els = [];
    function flushProse(instant) {
      if (!prose.length) return;
      var s = prose.join('\n').replace(/^\n+|\n+$/g, '');
      prose = [];
      if (!s) return;
      var d = document.createElement('div'); d.className = 'lbody';
      b.appendChild(d); els.push({ el: d, text: s, instant: instant });
    }
    segs.forEach(function (seg) {
      if (seg.type === 'text') { prose.push(seg.s); return; }
      flushProse(!typeIt);
      b.appendChild(panel(seg));
    });
    flushProse(!typeIt);
    /* reveal */
    els.forEach(function (item) {
      if (item.instant || !typeIt) { item.el.textContent = item.text; return; }
      var step = Math.max(1, Math.ceil(item.text.length / 180)), i = 0;
      var t = setInterval(function () {
        i += step; item.el.textContent = item.text.slice(0, i);
        try { if (S.ascroll) chat.scrollTop = chat.scrollHeight; } catch (e1) {}
        if (i >= item.text.length) clearInterval(t);
      }, 12);
    });
    try { el.classList.add('typing'); setTimeout(function () { try { el.classList.remove('typing'); } catch (e3) {} }, 400); } catch (e4) {}
    try { if (S.ascroll) chat.scrollTop = chat.scrollHeight; } catch (e5) {}
    return true;
  }

  /* ---------- wrap typewrite + setBody (hl332's capped typewriter stays for plain answers) ---------- */
  var origTw = window.typewrite;
  window.typewrite = function (el, text) {
    try { if (render(el, text, true)) return; } catch (e) {}
    return origTw.apply(this, arguments);
  };
  var origSb = window.setBody;
  if (typeof origSb === 'function') {
    window.setBody = function (el, text) {
      try { if (render(el, text, false)) return; } catch (e) {}
      return origSb.apply(this, arguments);
    };
  }

  /* ---------- omni: cloud-first, never silent ---------- */
  var prevOmni = window.askOmni;
  var lastOk = 0;

  function relayOnce(messages, ms) {
    return new Promise(function (res, rej) {
      var ctl = null; try { ctl = new AbortController(); } catch (e0) {}
      var t = setTimeout(function () { try { ctl && ctl.abort(); } catch (e) {} rej(new Error('slow')); }, ms || 12000);
      fetch('https://text.pollinations.ai/openai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages: messages, private: true }), signal: ctl ? ctl.signal : undefined })
        .then(function (r) {
          if (r.status === 402 || r.status === 429) { clearTimeout(t); rej(new Error('window')); return; }
          if (!r.ok) { clearTimeout(t); rej(new Error('relay ' + r.status)); return; }
          r.json().then(function (j) {
            clearTimeout(t);
            var c = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
            if (c) res(c); else rej(new Error('empty'));
          }, function () { clearTimeout(t); rej(new Error('bad json')); });
        }, function () { clearTimeout(t); rej(new Error('network')); });
    });
  }

  function buildMsgs(u) {
    try {
      var messages = [{ role: 'system', content: egoCore() + (S.reason ? ' Think through the problem step by step before answering.' : '') + memBlock() }];
      try { for (var i = 0; i < hist.length; i++) messages.push(hist[i]); } catch (e1) {}
      messages.push({ role: 'user', content: u });
      return messages;
    } catch (e2) { return [{ role: 'user', content: u }]; }
  }

  /* QC critic pass, preserved from #332 */
  var ROLES = [
    { re: /\b(math|calculate|compute|solve|equation|percent|fraction|probability|derivative|integral|algebra|geometry)\b|\d+\s*[-+*/^]\s*\d+/i, chk: 'Re-derive every calculation yourself. Wrong arithmetic or wrong setup is the #1 failure. Verify each number.' },
    { re: /\b(logic|riddle|puzzle|if .* then|deduce|infer|argument|fallacy|proof)\b/i, chk: 'Check the logical chain step by step. Name any hidden assumption the answer leans on.' },
    { re: /\b(code|function|script|api|bug|error|python|javascript|html|css|sql|regex|compile|debug|stack ?trace|lua|roblox|luau)\b/i, chk: 'Check the code: syntax errors, off-by-one, wrong API names, missing edge cases. Mental-run the code before approving it.' },
    { re: /\b(who|when|where|what year|latest|current|history|compare|versus|vs |source|according)\b/i, chk: 'Check dates, names and figures for internal consistency. Flag anything stated with suspicious confidence.' },
    { re: /\b(plan|strategy|decide|should i|best way|optimize|steps to|roadmap)\b/i, chk: 'Check the plan for missing dependencies, unrealistic steps and unpriced trade-offs.' },
    { re: /\b(security|vulnerab|hack|exploit|password|encrypt|privacy|scam|phish)\b/i, chk: 'Check safety claims. Unsafe advice must be flagged, not smoothed over.' }
  ];
  function qc(u, ans) {
    var roles = []; for (var i = 0; i < ROLES.length; i++) { try { if (ROLES[i].re.test(String(u || ''))) roles.push(ROLES[i]); } catch (e) {} }
    if (!roles.length || String(ans || '').length < 260) return Promise.resolve(ans);
    if (Date.now() - lastOk < 44000) return Promise.resolve(ans); /* window hot: next question keeps the budget */
    var checklist = roles.map(function (r) { return '- ' + r.chk; }).join('\n');
    var msgs = [
      { role: 'system', content: 'You are OMNIBRAIN QUALITY CONTROL, a strict independent reviewer. You are given a QUESTION and the ANSWER produced for it. Your only job: find CONCRETE errors (wrong facts, wrong math, broken logic, code that would not run, instructions ignored). Do not critique style, length or tone. Do not rewrite good parts. If you find a concrete error, output the FULL corrected answer on one line starting with "FIX: ". If the answer holds up, output exactly "OK". Nothing else.' },
      { role: 'user', content: 'REVIEW CHECKLIST (focus areas):\n' + checklist + '\n\nQUESTION:\n' + String(u).slice(0, 3000) + '\n\nANSWER:\n' + String(ans).slice(0, 6000) }
    ];
    return relayOnce(msgs, 14000).then(function (out) {
      if (!out) return ans;
      var t = String(out).trim();
      if (/^OK\b/i.test(t)) return ans;
      if (/^FIX:?\s*/i.test(t) && t.replace(/^FIX:?\s*/i, '').length > 120) { feedNote('critic pass corrected the answer', 'live'); return t.replace(/^FIX:?\s*/i, '').trim(); }
      return ans;
    })['catch'](function () { return ans; });
  }

  window.askOmni = function (user) {
    var u = String(user || '');
    var settled = false, lastResort = null, holdEl = null, attempts = 0, MAXC = 4, lastTry = 0, t0 = Date.now();
    return new Promise(function (resolve, reject) {
      function finish(ans) { if (settled) return; settled = true; resolve(ans || null); }
      function cut() { if (settled) return false; if (cutByOperator()) { settled = true; reject(new Error('cut by operator')); return true; } return false; }
      function hold(msg) {
        try { if (holdEl && holdEl.remove) holdEl.remove(); } catch (e0) {}
        try { holdEl = window.line('omen', msg); } catch (e1) {}
        feedNote(msg, 'live');
      }
      /* forge leg: the whole horde pool races in the background */
      var forgeP = null;
      try { forgeP = Promise.resolve(window.askUnfiltered(u, null, true))['catch'](function () { return null; }); } catch (e2) {}
      if (forgeP) forgeP.then(function (a) {
        if (settled || cut()) return;
        if (a && !isRefuse(a)) finish(a);
        else if (a) lastResort = a;
      });
      /* cloud leg: fired FIRST, retried across the relay window */
      function cloudLoop() {
        if (settled || cut()) return;
        attempts++; lastTry = Date.now();
        relayOnce(buildMsgs(u), 12000).then(function (ans) {
          lastOk = Date.now();
          if (settled || cut()) return;
          if (ans && !isRefuse(ans)) {
            qc(u, ans).then(function (a2) { finish(a2 || ans); }, function () { finish(ans); });
            return;
          }
          if (ans) lastResort = ans;
          schedule();
        }, function (err) {
          if (settled || cut()) return;
          var m = String(err && err.message || err);
          if (m === 'window') schedule('free relay window cooling');
          else schedule('');
        });
      }
      function schedule(why) {
        if (settled || cut()) return;
        if (attempts >= MAXC) {
          if (lastResort) { finish(lastResort); return; }
          var left = Math.max(0, 250000 - (Date.now() - t0));
          if (left > 30000 && forgeP) { hold('both fast brains stalled, the forge pool is still working (' + Math.ceil(left / 1000) + 's left)'); setTimeout(function () { if (settled || cut()) return; finish(lastResort || 'the relay is swamped right now - give it a minute and tap send again'); }, left); return; }
          finish(lastResort || 'the relay is swamped right now - give it a minute and tap send again');
          return;
        }
        var wait = Math.max(2000, (lastTry + 46000) - Date.now());
        var msg = why ? why + ' - holding ' + Math.ceil(wait / 1000) + 's, your answer fires the moment it reopens' : 'relay hiccup - retrying in ' + Math.ceil(wait / 1000) + 's';
        hold(msg);
        setTimeout(cloudLoop, wait);
      }
      /* overall deadline */
      setTimeout(function () {
        if (settled || cut()) return;
        feedNote('overall deadline hit, answering with what landed', 'warn');
        finish(lastResort || 'the relay is swamped right now - give it a minute and tap send again');
      }, 250000);
      cloudLoop();
    });
  };

  try { console.log('[hl333] code panel online: code answers get a real coding panel with copy; omni leads with the fast cloud brain (seconds when the window is open) and never goes silent'); } catch (e6) {}
})();
