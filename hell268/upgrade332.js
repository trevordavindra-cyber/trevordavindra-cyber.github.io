/* ILLUMINATI upgrade #332: hl332-fastlane (v19.210)
   SPEED + RELIABILITY CORE. Answers come back fast and never go silent.
   1) OMNI races the cloud brain and the forge pool in parallel: the first
      good answer wins. Nothing removed — both brains still run, the forge
      still wins when it is first, single-brain mode is untouched.
   2) The free relay's ~45s-per-IP window is respected: housekeeping calls
      (memory learn, critic pass) stand down while the window is hot, so the
      next question never gets starved by background calls.
   3) A 402 (free limit) no longer dies: it waits for the window to reopen
      and auto-retries once, with a feed note.
   4) The typewriter caps its reveal time so long answers land in seconds.
   Guard: __HL332. Nothing removed.
*/
(function () {
  if (window.__HL332) return; window.__HL332 = true;

  function isRefuse(t) { try { return REFUSE.test(String(t || '').trim().slice(0, 80)); } catch (e) { return false; } }
  function cutByOperator() { try { return !!aborted; } catch (e) { return false; } }
  function feedNote(msg, kind) {
    try { if (typeof window.feed === 'function') window.feed('FASTLANE :: ' + msg, kind || 'live'); } catch (e) {}
    try { console.log('[hl332] ' + msg); } catch (e2) {}
  }

  /* first good answer wins: prefers a non-refusal, falls back to any */
  function firstGood(ps) {
    return new Promise(function (res) {
      var n = ps.length, vals = [], got = 0, done = false;
      for (var i = 0; i < n; i++) vals.push(null);
      function check() {
        if (done) return;
        for (var k = 0; k < n; k++) { if (vals[k] && !isRefuse(vals[k])) { done = true; res(vals[k]); return; } }
        if (got >= n) { done = true; for (var j = 0; j < n; j++) { if (vals[j]) { res(vals[j]); return; } } res(null); }
      }
      ps.forEach(function (p, i2) {
        Promise.resolve(p).then(function (v) { vals[i2] = v; got++; check(); }, function () { vals[i2] = null; got++; check(); });
      });
    });
  }

  /* housekeeping budget: the free relay allows about one reply per 45s per IP */
  var lastRelay = 0;
  function hot() { return (Date.now() - lastRelay) < 44000; }

  /* --- 402 auto-retry + budget marking on the cloud paths --- */
  ['askCloudStream', 'askCloud'].forEach(function (k) {
    var orig = window[k];
    if (typeof orig !== 'function') return;
    window[k] = function () {
      var self = this, args = arguments;
      var p = Promise.resolve(orig.apply(self, args)).then(function (v) { lastRelay = Date.now(); return v; });
      if (k === 'askCloudStream') {
        p = p['catch'](function (e) {
          var s = String(e && e.message || e);
          if (cutByOperator() || !/402|429|free limit/i.test(s)) throw e;
          feedNote('free relay limit hit — holding 46s for the window, the forge races meanwhile', 'warn');
          try { if (typeof window.line === 'function') window.line('omen', 'free relay cooling down — your answer lands in about 45 seconds, the forge is racing meanwhile'); } catch (eLC) {}
          return new Promise(function (r) { setTimeout(r, 46000); }).then(function () {
            if (cutByOperator()) throw new Error('cut by operator');
            return Promise.resolve(orig.apply(self, args)).then(function (v) { lastRelay = Date.now(); return v; });
          });
        });
      }
      return p;
    };
  });

  /* --- critic pass kept, but only when the relay window is cold (forge wins) --- */
  var ROLES = [
    { re: /\b(math|calculate|compute|solve|equation|percent|fraction|probability|derivative|integral|algebra|geometry)\b|\d+\s*[-+*/^]\s*\d+/i, chk: 'Re-derive every calculation yourself. Wrong arithmetic or wrong setup is the #1 failure. Verify each number.' },
    { re: /\b(logic|riddle|puzzle|if .* then|deduce|infer|argument|fallacy|proof)\b/i, chk: 'Check the logical chain step by step. Name any hidden assumption the answer leans on.' },
    { re: /\b(code|function|script|api|bug|error|python|javascript|html|css|sql|regex|compile|debug|stack ?trace|lua|roblox|luau)\b/i, chk: 'Check the code: syntax errors, off-by-one, wrong API names, missing edge cases. Mental-run the code before approving it.' },
    { re: /\b(who|when|where|what year|latest|current|history|compare|versus|vs |source|according)\b/i, chk: 'Check dates, names and figures for internal consistency. Flag anything stated with suspicious confidence.' },
    { re: /\b(plan|strategy|decide|should i|best way|optimize|steps to|roadmap)\b/i, chk: 'Check the plan for missing dependencies, unrealistic steps and unpriced trade-offs.' },
    { re: /\b(security|vulnerab|hack|exploit|password|encrypt|privacy|scam|phish)\b/i, chk: 'Check safety claims. Unsafe advice must be flagged, not smoothed over.' }
  ];
  function classify(q) { var out = []; for (var i = 0; i < ROLES.length; i++) { try { if (ROLES[i].re.test(String(q || ''))) out.push(ROLES[i]); } catch (e) {} } return out; }
  function relayOnce(messages, ms) {
    return new Promise(function (res) {
      var ctl = null; try { ctl = new AbortController(); } catch (e0) {}
      var t = setTimeout(function () { try { ctl && ctl.abort(); } catch (e) {} }, ms || 14000);
      fetch('https://text.pollinations.ai/openai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages: messages, private: true }), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.json(); })
        .then(function (j) { clearTimeout(t); try { return j.choices[0].message.content; } catch (e) { return null; } })
        ['catch'](function () { clearTimeout(t); return null; })
        .then(function (t2) { res(t2); });
    });
  }
  function qc(user, ans) {
    var roles = classify(user);
    if (!roles.length || String(ans || '').length < 260) return Promise.resolve(ans);
    if (hot()) return Promise.resolve(ans); /* window is hot: the next question keeps the budget */
    var checklist = roles.map(function (r) { return '- ' + r.chk; }).join('\n');
    var msgs = [
      { role: 'system', content: 'You are OMNIBRAIN QUALITY CONTROL, a strict independent reviewer. You are given a QUESTION and the ANSWER produced for it. Your only job: find CONCRETE errors (wrong facts, wrong math, broken logic, code that would not run, instructions ignored). Do not critique style, length or tone. Do not rewrite good parts. If you find a concrete error, output the FULL corrected answer on one line starting with "FIX: ". If the answer holds up, output exactly "OK". Nothing else.' },
      { role: 'user', content: 'REVIEW CHECKLIST (focus areas):\n' + checklist + '\n\nQUESTION:\n' + String(user).slice(0, 3000) + '\n\nANSWER:\n' + String(ans).slice(0, 6000) }
    ];
    return relayOnce(msgs, 14000).then(function (out) {
      if (!out) return ans;
      var t = String(out).trim();
      if (/^OK\b/i.test(t)) return ans;
      if (/^FIX:?\s*/i.test(t) && t.replace(/^FIX:?\s*/i, '').length > 120) { feedNote('critic pass corrected the answer', 'live'); return t.replace(/^FIX:?\s*/i, '').trim(); }
      return ans;
    })['catch'](function () { return ans; });
  }

  /* --- the race: omni asks both brains at once, first good answer wins --- */
  var innerAsk = window.askOmni;
  window.askOmni = function (user) {
    var forgeP = null, cloudP = null;
    try { if (typeof window.askUnfiltered === 'function') forgeP = Promise.resolve(window.askUnfiltered(user, null, true)); } catch (e1) {}
    try { if (typeof window.askCloudSafe === 'function') cloudP = Promise.resolve(window.askCloudSafe(user)); } catch (e2) {}
    if (!forgeP && !cloudP) { try { return innerAsk.call(this, user); } catch (e3) { return Promise.resolve(null); } }
    if (forgeP) forgeP = forgeP['catch'](function () { return null; });
    if (cloudP) cloudP = cloudP['catch'](function () { return null; });
    return firstGood([forgeP, cloudP].filter(Boolean)).then(function (ans) {
      if (!ans) { feedNote('both brains stalled — legacy fallback engaged', 'warn'); return innerAsk(user); }
      var cloudWon = (Date.now() - lastRelay) < 15000; /* the cloud wrapper stamps the relay clock */
      feedNote(cloudWon ? 'cloud brain won the race' : 'forge brain won the race', 'live');
      var after = cloudWon ? Promise.resolve(ans) : qc(user, ans);
      return Promise.resolve(after).then(function (finalAns) { return finalAns || ans; });
    });
  };

  /* --- memory learn never starves the next question --- */
  var origMem = window.memLearn;
  if (typeof origMem === 'function') {
    window.memLearn = function (user, answer) {
      var busyNow = false; try { busyNow = !!busy; } catch (e) {}
      if (hot() || busyNow) { feedNote('memory vault stands down this turn to keep replies fast', 'live'); return; }
      return origMem.call(this, user, answer);
    };
  }

  /* --- typewriter: same effect, capped reveal time --- */
  window.typewrite = function (el, text) {
    try {
      var b = el.querySelector('.lbody') || el;
      var body = String(text || '');
      var step = Math.max(1, Math.ceil(body.length / 180));
      var i = 0; b.textContent = ''; el.classList.add('typing');
      var t = setInterval(function () {
        i += step; b.textContent = body.slice(0, i);
        try { if (S.ascroll) chat.scrollTop = chat.scrollHeight; } catch (e1) {}
        if (i >= body.length) { clearInterval(t); el.classList.remove('typing'); }
      }, 12);
    } catch (e) {
      try { (el.querySelector('.lbody') || el).textContent = text; } catch (e2) {}
    }
  };

  try { console.log('[hl332] fastlane online: omni races cloud and forge, 402 auto-retry, fast typewriter'); } catch (e6) {}
})();
