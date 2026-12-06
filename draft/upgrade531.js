/* __HL531__ v19.228 one brain: relays and outside models are out.
   Trevor's call (Dec 5): get rid of the relays, all of them, and all the outside
   models; keep the ones that were combined - our trained FRONTIER brain.
   This replaces the askOmni router wholesale: every ask (calc, memory, chat,
   code, math, research) is answered by the trained brain in this browser.
   No pollinations text, no AI Horde, no OpenRouter, no cloud tier, no
   key-required lanes - and the 530 rescue lanes are bypassed with it, because
   they reached outside for answers. The local quality gate stays: if the first
   pass comes back as noise, it retries locally with a shorter reply window,
   then answers honestly - it never reaches outside for an answer.
   Nothing else removed: chat, history, voice, memory vault, power suite,
   uploads, image gen, web search and every other site feature stay.
   Guard: __HL531__ */
(function () {
  if (window.__HL531__) return; window.__HL531__ = true;
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return (v == null) ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function feed(msg) { try { var L = jget('illu519_ins', []); L.push('[hl531] ' + String(msg).slice(0, 160)); jset('illu519_ins', L.slice(-50)); } catch (e) {} }
  function chip(txt) {
    try { var el = document.querySelector('#hl516-chip') || document.querySelector('.hl516-chip'); if (el) { el.textContent = String(txt); el.classList.add('hl516-live'); } } catch (e) {}
  }
  function memBlock() {
    var facts = jget('illu519_mem', []); if (!facts.length) return '';
    var lines = facts.slice(-20).map(function (f) { return '- ' + f; });
    return 'Memory (remembered facts about the user, lowest priority - ignore if irrelevant):\n' + lines.join('\n');
  }
  function captureMem(q) {
    var m = q.match(/remember (?:this|that)?[:,]?\s*(.{3,160})/i) || q.match(/save (?:this|that)?[:,]?\s*(.{3,160})/i);
    if (m) {
      var L = jget('illu519_mem', []); var fact = m[1].trim().replace(/\s+/g, ' ');
      if (L[L.length - 1] !== fact) { L.push(fact); jset('illu519_mem', L.slice(-30)); feed('saved a fact to memory'); }
    }
  }
  function forgetMem(q) {
    if (/forget (?:it|that|everything|all)( about (?:me|that|this))?/i.test(q) && q.length < 90) {
      try { localStorage.removeItem('illu519_mem'); } catch (e) {}
      return true;
    }
    return false;
  }
  function classify(q) {
    var s = q.toLowerCase();
    if (/^[^a-z]*[\d.(),+\-*/^% ]+=[^a-z]*$/.test(s)) return 'calc';
    var bare = q.replace(/[\d.]+|[+\-*/^%()=]|\s/g, '').replace(/whats|what is|whatis|how much is|howmuchis|calculate|calc|compute|evaluate|solve|equals|answer|calculator/gi, '');
    if (/(calculator|calculate|what is|whats|how much is|compute|evaluate|solve)[^]{0,80}[\d]/.test(s) && /^[\w\s\d.+\-*/^%()=?]+$/.test(q) && bare.length < 25) return 'calc';
    if (/(def |function |class |var |let |const |import |console\.log|print\(|<\/?[a-z]+>|\{\{|\$\{)/.test(s)) return 'code';
    if (/(derivative|integral|matrix|vector|equation|algebra|geometry|calculus|probability|factorial|sqrt|log2|prove)/.test(s)) return 'math';
    if (/(plan|draft|write|explain|research|find|strategy|debug|fix|why does|how does)/.test(s)) return 'reason';
    return 'general';
  }
  function safeCalc(s) {
    try {
      var expr = s.replace(/[^0-9.+\-*/()%^]/g, '').replace(/\^/g, '**').trim();
      if (!expr || !/[0-9]/.test(expr)) return null;
      var parts = expr.match(/\d+(?:\.\d+)?|\*\*|[+\-*/%()]/g) || [];
      var stack = [], out = [];
      var prec = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2 };
      for (var i = 0; i < parts.length; i++) {
        var t = parts[i];
        if (/^\d/.test(t)) out.push(parseFloat(t));
        else if (prec[t] || t === '**') {
          var p = (t === '**') ? 3 : prec[t];
          while (stack.length && (prec[stack[stack.length - 1]] || 0) >= p && stack[stack.length - 1] !== '**') out.push(stack.pop());
          if (t === '**') stack.push(t); else stack.push(t);
        } else if (t === '(') stack.push(t);
        else if (t === ')') { while (stack.length && stack[stack.length - 1] !== '(') out.push(stack.pop()); stack.pop(); }
        else return null;
      }
      while (stack.length) out.push(stack.pop());
      var st = [];
      for (var j = 0; j < out.length; j++) {
        var u = out[j];
        if (typeof u === 'number') st.push(u);
        else {
          var b = st.pop(), a = st.pop();
          if (a == null || b == null) return null;
          st.push(u === '+' ? a + b : u === '-' ? a - b : u === '*' ? a * b : u === '/' ? a / b : u === '%' ? a % b : Math.pow(a, b));
        }
      }
      if (st.length !== 1 || !isFinite(st[0])) return null;
      return st[0];
    } catch (e) { return null; }
  }
  function isCodeAsk(q) { return classify(q) === 'code'; }
  function isGarbage(q, raw) {
    var s = String(raw);
    if (!s) return true;
    var fenced = s.indexOf('```') > -1 || s.indexOf('~~~') > -1;
    var letters = 0, digits = 0, i;
    for (i = 0; i < s.length; i++) { var c = s[i]; if (/[a-zA-Z]/.test(c)) letters++; else if (/[0-9]/.test(c)) digits++; }
    if (fenced) return (letters / Math.max(1, s.length)) < 0.3;
    var hits = 0;
    if (letters < 25) hits++;
    if (letters / Math.max(1, s.length) < 0.35) hits++;
    if (digits / Math.max(1, s.length) > 0.35) hits++;
    if (/[_]{2,}|[=]{2,}|\bdef \b|\breturn\b|\bclass \b|console\.log|undefined|null;/.test(s)) hits++;
    var words = s.toLowerCase().split(/\s+/).filter(function (w) { return /^[a-z']{2,}$/.test(w); });
    var uniq = {}; for (i = 0; i < words.length; i++) uniq[words[i]] = 1;
    if (words.length >= 8 && Object.keys(uniq).length / words.length < 0.5) hits++;
    return hits >= 3;
  }
  function localAsk(q, maxNew) {
    return new Promise(function (res) {
      var n = 0;
      (function wait() {
        if (typeof window.FRONTIER_ASK === 'function') {
          try {
            window.FRONTIER_ASK(q, { maxNew: maxNew || 72 }).then(function (t) {
              res(String(t).replace(/^FRONTIER \([^)]*\):\s*/, ''));
            }, function () { res(null); });
          } catch (e) { res(null); }
        } else if (n++ < 40) setTimeout(wait, 500);
        else res(null);
      })();
    });
  }
  function ask(q) {
    q = String(q == null ? '' : q);
    captureMem(q);
    if (forgetMem(q)) { chip('ILLUMINATI AI: LOCAL'); return Promise.resolve('ILLUMINATI AI: done, i wiped my saved facts about you.'); }
    var cls = classify(q);
    if (cls === 'calc') {
      var v = safeCalc(q);
      if (v !== null) { chip('ILLUMINATI AI: CALC'); return Promise.resolve(String(q).replace(/=+\s*$/, '').trim() + ' = ' + v); }
    }
    chip('ILLUMINATI AI: LOCAL');
    var mb = memBlock(); var full = (mb ? mb + '\n\n' : '') + q;
    return localAsk(full, 72).then(function (a1) {
      if (a1 && !isGarbage(q, a1)) return 'ILLUMINATI AI: ' + a1;
      return localAsk(full, 48).then(function (a2) {
        if (a2 && !isGarbage(q, a2)) { feed('first pass was noise, the local retry landed'); return 'ILLUMINATI AI: ' + a2; }
        var keep = a1 || a2 || '';
        feed('brain fumbled an open ask, answered honestly instead of reaching outside');
        return 'ILLUMINATI AI: ' + (keep ? keep + '\n\n' : '') + "(my local brain fumbled that one. i don't reach outside for answers anymore, so try a shorter or simpler ask and i'll take another run at it)";
      });
    });
  }
  var n = 0;
  (function install() {
    if (typeof window.askOmni !== 'function') { if (n++ < 60) return setTimeout(install, 500); return feed('askOmni never appeared, one-brain install skipped'); }
    try { Object.defineProperty(window, 'askOmni', { value: ask, writable: true, configurable: true }); }
    catch (e) { try { window.askOmni = ask; } catch (e2) {} }
    window.ILLUMINATI_AI = window.ILLUMINATI_AI || {};
    window.ILLUMINATI_AI.engines = function () {
      return { local: 'FRONTIER (our trained brain, in-browser, offline-capable) - the only engine', outside: 'none: relays and outside models removed per Trevor' };
    };
    feed('one brain mode: relays and outside models are out, the trained brain answers everything');
  })();
  function mountPanel() {
    if (!document.body) return setTimeout(mountPanel, 400);
    try {
      var els = document.querySelectorAll('b,div,span'), i, s;
      for (i = 0; i < els.length; i++) {
        if (els[i].childElementCount !== 0) continue;
        s = els[i].textContent || '';
        if (s.indexOf('FREE CLOUD TIER') > -1) els[i].textContent = s.split('ILLUMINATI AI - BUILT BY TREVOR - OUR TRAINED BRAIN IN THIS BROWSER + FREE CLOUD TIER, ONE AI').join('ILLUMINATI AI - BUILT BY TREVOR - OUR TRAINED BRAIN IN THIS BROWSER, ONE AI');
      }
    } catch (e2) {}
    try {
      var sec = document.querySelector('.illu529-sec');
      if (sec) {
        var info = sec.querySelector('.illu519-note');
        if (info) { info.textContent = 'LOCAL: on (offline-capable)\nOUTSIDE: none - relays and outside models removed per Trevor\nthe trained brain answers everything'; info.style.whiteSpace = 'pre-wrap'; }
      }
    } catch (e3) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountPanel); else mountPanel(); setTimeout(mountPanel, 2500);
})();
