/* __HL529__ v19.226 omni core: the unified orchestrator. One AI for the user: a router that
   classifies every ask (calculator, code, math, reasoning, summarize, general) and picks the tier.
   LOCAL: FRONTIER (our trained brain, live in this browser, offline-capable) stays the primary
   engine for general chat so replies stay instant and work with no internet. CLOUD: the free
   open-weight GPT-OSS relay joins for hard asks (code / math / reasoning / summarize) when the
   device is online, with its real free-tier cooldown honored (about 45s per IP), horde as a
   fallback lane, and automatic local fallback the moment anything fails. Shared intelligence:
   the power suite's memory and instructions now reach BOTH engines, and "remember that ..." is
   captured automatically. Optional deep check (collab): a second independent pass reviews hard
   answers before they're finalized. Engine state shows in the status chip and the POWER panel.
   Nothing removed: chat, history, lanes, guards, fleet, power suite, every existing feature stays. */
(function () {
  if (window.__HL529__) return; window.__HL529__ = true;
  function jget(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e2) {} }
  var K = { last: 'illu529_lastcloud', collab: 'illu529_collab', fails: 'illu529_fails' };
  function feed(msg) { try { if (typeof window.feed === 'function') window.feed('ILLUMINATI AI :: ' + msg, 'live'); } catch (e0) {} try { console.log('[hl529] ' + msg); } catch (e1) {} }

  /* ---------- shared intelligence: the same memory and instructions both engines see ---------- */
  function memList() { var m = jget('illu519_mem', []); return Array.isArray(m) ? m : []; }
  function instructions() { try { var v = jget('illu519_ins', ''); return String(v || '').trim(); } catch (e) { return ''; } }
  function memBlock(compact) {
    var parts = [], ins = instructions();
    if (ins) parts.push('USER INSTRUCTIONS (always apply): ' + ins);
    var mem = memList();
    if (mem.length) parts.push('KNOWN FACTS ABOUT THE USER: ' + mem.slice(compact ? -12 : -40).join(' | '));
    return parts.join('\n');
  }
  function captureMem(q) {
    var s = String(q || ''), low = s.toLowerCase(), add = [], mem = memList();
    var rm = s.match(/(?:remember(?: that)?|don['\u2019]?t forget)[\s:,]+(.{3,160})/i);
    if (rm) add.push(rm[1].trim());
    var nm = s.match(/\bmy name is\s+([A-Za-z][\w'-]{1,30})/i); if (nm) add.push('user name: ' + nm[1]);
    var lk = s.match(/\bi (?:really )?(?:love|like)\s+([\w][\w\s'-]{2,60})/i); if (lk) add.push('user likes: ' + lk[1].trim());
    var cl = s.match(/\bi (?:hate|dislike|can['\u2019]?t stand)\s+([\w][\w\s'-]{2,60})/i); if (cl) add.push('user dislikes: ' + cl[1].trim());
    var wr = s.match(/\bi (?:work|study)\s+(?:at|for|as)\s+([\w][\w\s'-]{2,60})/i); if (wr) add.push('user work: ' + wr[1].trim());
    if (!add.length) return 0;
    var n = 0;
    add.forEach(function (f) { var fl = f.toLowerCase(); if (fl && !mem.some(function (x) { return String(x).toLowerCase() === fl; })) { mem.push(f); n++; } });
    if (n) jset('illu519_mem', mem.slice(-100));
    return n;
  }
  function forgetMem(q) {
    var low = String(q || '').toLowerCase();
    if (/forget (everything|it all|all of it)|clear (your )?memory|wipe (your )?memory/.test(low)) { jset('illu519_mem', []); return true; }
    return false;
  }

  /* ---------- classifier ---------- */
  function classify(q) {
    var s = String(q == null ? '' : q);
    if (/^\s*[\d\s+\-*/().^%]+\s*=\s*\??\s*$/.test(s) && /[+\-*/^%]/.test(s) && /\d/.test(s)) return 'calc';
    if (/^\s*(?:calc(?:ulate)?|what(?:'s| is))\s+[\d\s+\-*/().^%]+\s*\??\s*$/i.test(s)) return 'calc';
    if (/```|\bfunction\b|\bdef \b|\bimport \b|\bvar \b|\blet \b|\bconsole\.\b|\bdebug\b|\bstack ?trace\b|\bexception\b|\berror\b|\bscript\b|\bjavascript\b|\bpython\b|\bregex\b|\bsql\b|\bapi\b|\bhtml\b|\bcss\b|\breact\b|\bunity\b|\blua\b/i.test(s) && s.length > 12) return 'code';
    if (/\b(solve|calculate|equation|derivative|integral|probability|algebra|geometry|percent(?:age)?|factorial|logarithm|matrix)\b/i.test(s) || /\d+\s*[\^+\-*/%]\s*\d+/.test(s)) return 'math';
    if (/\b(summari[sz]e|tl;?dr|condense|shorten this|key points)\b/i.test(s)) return 'summarize';
    if (/\b(why|explain|reason|proof|analyze|compare|versus|vs\.?|strategy|trade-?off|decide between|think about|walk me through|step by step)\b/i.test(s) || s.length > 240) return 'reason';
    return 'general';
  }
  var HARD = { code: 1, math: 1, reason: 1, summarize: 1 };
  var ROLE = {
    code: 'You are the coding specialist of a unified AI. Give correct, complete, runnable code with brief notes. Never truncate.',
    math: 'You are the math specialist of a unified AI. Work clearly, show the key steps, double-check the final number.',
    reason: 'You are the reasoning specialist of a unified AI. Think it through step by step, then give one clear conclusion.',
    summarize: 'You are the summarization specialist of a unified AI. Produce a faithful, concise summary that keeps the key facts.'
  };

  /* ---------- cloud tier: free open-weight GPT-OSS relay, cooldown honored ---------- */
  var GAP = 45000;
  function lastCloud() { return Number(jget(K.last, 0)) || 0; }
  function budgetOk() { return Date.now() - lastCloud() >= GAP; }
  function markCloud() { jset(K.last, Date.now()); }
  function fails() { return Number(jget(K.fails, 0)) || 0; }
  function bumpFail() { var f = fails() + 1; jset(K.fails, f); return f; }
  function resetFails() { jset(K.fails, 0); }

  function xhr(method, url, body, timeout, headers) {
    return new Promise(function (res, rej) {
      try {
        var x = new XMLHttpRequest();
        x.open(method, url, true);
        x.timeout = timeout;
        if (headers) Object.keys(headers).forEach(function (h) { try { x.setRequestHeader(h, headers[h]); } catch (e) {} });
        x.onload = function () { res({ status: x.status, text: x.responseText }); };
        x.onerror = function () { rej(new Error('network')); };
        x.ontimeout = function () { rej(new Error('timeout')); };
        if (body != null) x.send(body); else x.send();
      } catch (e) { rej(e); }
    });
  }
  function relayOnce(user, sys) {
    var msgs = [];
    if (sys) msgs.push({ role: 'system', content: sys });
    msgs.push({ role: 'user', content: String(user || '') });
    return xhr('POST', 'https://text.pollinations.ai/openai', JSON.stringify({ model: 'openai', messages: msgs, private: true }), 40000, { 'Content-Type': 'application/json' })
      .then(function (r) {
        if (r.status === 402) throw new Error('free limit');
        if (r.status !== 200) throw new Error('http ' + r.status);
        var d = null; try { d = JSON.parse(r.text); } catch (e) { throw new Error('bad json'); }
        var c = d && d.choices && d.choices[0] && d.choices[0].message ? d.choices[0].message.content : '';
        if (!c || String(c).trim().length < 2) throw new Error('empty');
        return String(c);
      });
  }
  function hordeOnce(user, sys) {
    var prompt = (sys ? sys + '\n\n' : '') + String(user || '');
    return xhr('POST', 'https://aihorde.net/api/v2/generate/text/async', JSON.stringify({ prompt: prompt, params: { max_length: 512, max_context_length: 1024 } }), 30000, { 'Content-Type': 'application/json', 'apikey': '0000000000' })
      .then(function (r) {
        if (r.status !== 200) throw new Error('horde ' + r.status);
        var j = null; try { j = JSON.parse(r.text); } catch (e) { throw new Error('bad json'); }
        var id = j && j.id; if (!id) throw new Error('no id');
        return new Promise(function (res, rej) {
          var tries = 0, poll = null;
          var t = setTimeout(function () { if (poll) clearInterval(poll); rej(new Error('horde timeout')); }, 42000);
          poll = setInterval(function () {
            tries++;
            xhr('GET', 'https://aihorde.net/api/v2/generate/text/status/' + id, null, 15000)
              .then(function (r2) {
                var s = null; try { s = JSON.parse(r2.text); } catch (e) { s = null; }
                if (s && s.done) { clearInterval(poll); clearTimeout(t); var txt = ''; try { txt = s.generations[0].text; } catch (e2) {} txt && String(txt).trim().length > 1 ? res(String(txt)) : rej(new Error('horde empty')); }
                else if (tries > 20) { clearInterval(poll); clearTimeout(t); rej(new Error('horde slow')); }
              })
              ['catch'](function () { if (tries > 20) { clearInterval(poll); clearTimeout(t); rej(new Error('horde fail')); } });
          }, 2000);
        });
      });
  }
  function cloudAsk(user, sys) {
    try { if (navigator.onLine === false) return Promise.reject(new Error('offline')); } catch (e0) {}
    if (!budgetOk()) return Promise.reject(new Error('cooldown'));
    markCloud();
    return relayOnce(user, sys)['catch'](function () { bumpFail(); return hordeOnce(user, sys); });
  }

  /* ---------- local tier: FRONTIER, our trained brain, augmented with shared memory ---------- */
  function localAsk(q) {
    var mb = memBlock(true);
    var pre = mb ? mb + '\n\n' : '';
    return new Promise(function (res) {
      var n = 0;
      (function wait() {
        if (typeof window.FRONTIER_ASK === 'function') {
          try { window.FRONTIER_ASK(pre + q, { maxNew: 72 }).then(function (t) { res('ILLUMINATI AI: ' + String(t).replace(/^FRONTIER \([^)]*\):\s*/, '')); }, function () { res('ILLUMINATI AI: my local brain hiccupped on that one, try again'); }); }
          catch (e) { res('my local brain hiccupped on that one, try again'); }
        } else if (n++ < 40) setTimeout(wait, 500);
        else res('local brain still loading, ask again in a few seconds');
      })();
    });
  }

  /* ---------- deep check: an independent second pass on hard answers (opt-in) ---------- */
  function waitBudget(ms) {
    var end = Date.now() + (ms || 95000);
    return new Promise(function (res) {
      (function p() { if (budgetOk() || Date.now() > end) return res(); setTimeout(p, 2000); })();
    });
  }
  function collabCheck(q, ans) {
    return waitBudget().then(function () {
      if (!budgetOk()) return ans;
      var rev = 'Review the ANSWER below against the QUESTION for real factual, math or logic errors. If it is correct, reply with exactly OK. If it has an error, reply with a one-line correction. Do not rewrite the answer.\nQUESTION: ' + q + '\nANSWER: ' + ans;
      markCloud();
      return relayOnce(rev, 'You are a strict independent reviewer.').then(function (r) {
        var t = String(r).trim();
        if (/^ok\b/i.test(t) || t.length > 400) return ans;
        return ans + '\n\n[CROSS-CHECK] ' + t;
      })['catch'](function () { return ans; });
    });
  }

  /* ---------- calculator: pure arithmetic answered locally, instantly ---------- */
  function safeCalc(s) {
    var t = String(s).replace(/[xX\u00d7]/g, '*').replace(/\u00f7/g, '/').replace(/\^/g, '**').replace(/=/g, '').trim();
    if (!/^[0-9+\-*/().\s%]+$/.test(t.replace(/\*\*/g, '*'))) return null;
    if (t.length > 120) return null;
    try { var v = Function('"use strict";return (' + t + ')')(); if (typeof v === 'number' && isFinite(v)) return Math.round(v * 1e6) / 1e6; } catch (e) {}
    return null;
  }

  /* ---------- engine chip + honest banner ---------- */
  function chip(txt) {
    try {
      var d = document.getElementById('illu-fr-chip');
      if (d) { d.textContent = txt; setTimeout(function () { if (d && d.textContent === txt) d.textContent = 'ILLUMINATI AI'; }, 6000); }
    } catch (e) {}
  }
  function unifyBanner() {
    try {
      var els = document.querySelectorAll('b,div,span'), i, s;
      for (i = 0; i < els.length; i++) {
        if (els[i].childElementCount !== 0) continue;
        s = els[i].textContent || '';
        if (s.indexOf('NO OUTSIDE AI') > -1) els[i].textContent = s.split('FRONTIER LIVE - OUR TRAINED MODEL RUNS IN THIS BROWSER - NO OUTSIDE AI').join('ILLUMINATI AI - BUILT BY TREVOR - OUR TRAINED BRAIN IN THIS BROWSER + FREE CLOUD TIER, ONE AI');
        else if (s === 'FRONTIER ONLY') els[i].textContent = 'ILLUMINATI AI';
      }
    } catch (e2) {}
  }

  /* ---------- the one brain: the router ---------- */
  function install() {
    var fn = function (q) {
      q = String(q == null ? '' : q);
      captureMem(q);
      if (forgetMem(q)) { chip('ILLUMINATI AI: LOCAL'); return Promise.resolve('ILLUMINATI AI: done, i wiped my saved facts about you. they stay deleted until you tell me new ones.'); }
      var cls = classify(q);
      if (cls === 'calc') {
        var v = safeCalc(q);
        if (v !== null) { chip('ILLUMINATI AI: CALC'); return Promise.resolve(String(q).replace(/=+\s*$/, '').trim() + ' = ' + v); }
      }
      var online = true; try { online = navigator.onLine !== false; } catch (e1) {}
      if (online && HARD[cls] && fails() < 3) {
        var sys = (ROLE[cls] ? ROLE[cls] + '\n' : '') + memBlock();
        chip('ILLUMINATI AI: CLOUD');
        return cloudAsk(q, sys).then(function (a) {
          resetFails(); chip('ILLUMINATI AI: CLOUD+LOCAL');
          var out = 'ILLUMINATI AI: ' + String(a).trim();
          if (jget(K.collab, false) && HARD[cls]) return collabCheck(q, out);
          return out;
        })['catch'](function () { chip('ILLUMINATI AI: LOCAL'); return localAsk(q); });
      }
      chip('ILLUMINATI AI: LOCAL');
      return localAsk(q);
    };
    try { Object.defineProperty(window, 'askOmni', { value: fn, writable: true, configurable: true }); }
    catch (e) { try { window.askOmni = fn; } catch (e2) {} }
    window.ILLUMINATI_AI = {
      name: 'ILLUMINATI AI', made_by: 'Trevor',
      classify: classify,
      engines: function () {
        return {
          local: 'FRONTIER (our trained brain, in-browser, always available, offline-capable)',
          cloud: 'GPT-OSS via free relay (hard asks, online, honors the ~45s free-tier cooldown, ' + (fails() < 3 ? 'healthy' : 'backing off after failures') + ')',
          horde: 'AI Horde fallback lane (free, anonymous)',
          key_required: 'Qwen / DeepSeek / Gemma tiers need a free OpenRouter key; they stay dormant until a key is configured, the router never calls them blind',
          collab: !!jget(K.collab, false),
          cooldown_ms_left: Math.max(0, GAP - (Date.now() - lastCloud())),
          memory_facts: memList().length
        };
      }
    };
  }
  install();

  /* ---------- panel section: engine status + collab toggle, inside the existing POWER panel ---------- */
  function mountPanel() {
    if (!document.body) return setTimeout(mountPanel, 400);
    unifyBanner();
    var panel = document.querySelector('.illu519-panel');
    if (!panel) return setTimeout(mountPanel, 800);
    if (panel.querySelector('.illu529-sec')) return;
    var sec = document.createElement('div'); sec.className = 'illu519-sec illu529-sec';
    var h4 = document.createElement('h4'); h4.textContent = 'ILLUMINATI AI (UNIFIED ENGINES)'; sec.appendChild(h4);
    var info = document.createElement('div'); info.className = 'illu519-note';
    function render() {
      var e = window.ILLUMINATI_AI.engines();
      info.textContent = 'LOCAL: on (offline-capable)\nCLOUD: ' + (e.cooldown_ms_left > 0 ? 'cooldown ' + Math.ceil(e.cooldown_ms_left / 1000) + 's left' : 'ready') + ' (' + (fails() < 3 ? 'healthy' : 'backing off') + ')\nFALLBACK: horde lane\nKEY-REQUIRED (dormant): qwen, deepseek, gemma\nMEMORY: ' + e.memory_facts + ' facts (edit in MEMORY section above)';
      info.style.whiteSpace = 'pre-wrap';
    }
    render();
    sec.appendChild(info);
    var row = document.createElement('div'); row.className = 'illu519-row';
    var deepBtn = document.createElement('button'); deepBtn.className = 'illu519-btn';
    function paintDeep() { var on = !!jget(K.collab, false); deepBtn.textContent = 'DEEP CHECK: ' + (on ? 'ON' : 'OFF'); deepBtn.className = 'illu519-btn' + (on ? '' : ' off'); }
    deepBtn.onclick = function () { var on = !jget(K.collab, false); jset(K.collab, on); paintDeep(); feed('deep check ' + (on ? 'on: hard answers get an independent second pass (adds up to a minute)' : 'off')); render(); };
    paintDeep();
    var testBtn = document.createElement('button'); testBtn.className = 'illu519-btn'; testBtn.textContent = 'ENGINE STATUS';
    testBtn.onclick = function () { render(); feed(JSON.stringify(window.ILLUMINATI_AI.engines())); };
    row.appendChild(deepBtn); row.appendChild(testBtn); sec.appendChild(row);
    var note = document.createElement('div'); note.className = 'illu519-note';
    note.textContent = 'one AI, two tiers: instant local brain for chat, free cloud specialists for hard asks, auto-fallback both ways. offline mode runs fully local. pocketpal ai (free llama.cpp app) stays a manual option for an extra offline model: it has no public api, so it cannot be called automatically.';
    note.style.whiteSpace = 'pre-wrap';
    sec.appendChild(note);
    panel.appendChild(sec);
    feed('ILLUMINATI AI online: local brain primary, cloud tier for hard asks, shared memory to both');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountPanel);
  else mountPanel();
})();
