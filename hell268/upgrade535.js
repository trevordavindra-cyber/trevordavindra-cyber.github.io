/* __HL535__ v19.233 REAL OPEN BRAIN (online, no download)
   Trevor [m1177-m1181]: wants a real open-source AI at Claude/ChatGPT scale,
   not a relay, not a 900MB download. gpt-oss 20b (openai open-weights) served
   free and anonymous by text.pollinations.ai/openai, model openai-fast.
   One online brain, no racing lanes. The trained FRONTIER brain stays as
   backup when the free tier is cooling down (402) or offline. */
(function () {
  'use strict';
  function feed(msg) { try { console.log('[HL535] ' + msg); } catch (e) {} }
  var SYS = "You are ILLUMINATI, a private secret-society intelligence terminal built by Trevor. Answer directly, clearly and helpfully in plain text. Keep answers under 120 words unless asked for more. No markdown headings. Never mention being a language model.";
  var PREF = /^illuminati ai:\s*/i;
  function stripPref(s) { return String(s == null ? '' : s).replace(PREF, '').trim(); }
  function goodOnline(t) {
    var s = stripPref(t);
    if (!s || s.length < 2) return false;
    if (!/[a-zA-Z]/.test(s)) return false;
    if (/^\s*[{<]/.test(s)) return false;
    if (/gateway-timeout|rate limit|unavailable/i.test(s) && s.length < 60) return false;
    return true;
  }
  var onlineReady = false;
  function chipOpen() {
    try {
      var c = document.getElementById('illu-fr-chip');
      if (c) c.textContent = 'OPEN BRAIN LIVE';
    } catch (e) {}
  }
  function sweepCopy() {
    try {
      var W = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var n, hits = 0;
      while ((n = W.nextNode())) {
        var t = n.nodeValue;
        if (!t || hits > 12) continue;
        var o = t;
        if (t.indexOf('The terminal answers with its own trained brain. Nothing leaves this browser.') > -1)
          t = t.split('The terminal answers with its own trained brain. Nothing leaves this browser.').join('The terminal answers with a real open-source AI online, backed by the trained brain in this browser.');
        else if (t.indexOf('the trained model answers everything in this browser, offline') > -1)
          t = t.split('the trained model answers everything in this browser, offline').join('a real open-source ai (gpt-oss 20b) answers online, the trained brain backs it up');
        else if (t.indexOf('retired: the trained brain answers everything') > -1)
          t = t.split('retired: the trained brain answers everything').join('live: a real open-source ai answers, trained brain as backup');
        else continue;
        if (t !== o) { n.nodeValue = t; hits++; }
      }
    } catch (e) {}
  }
  function askOnline(q) {
    return new Promise(function (res, rej) {
      var ctl = new AbortController();
      var to = setTimeout(function () { try { ctl.abort(); } catch (e) {} rej(new Error('timeout')); }, 25000);
      fetch('https://text.pollinations.ai/openai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctl.signal,
        body: JSON.stringify({ model: 'openai-fast', stream: false, messages: [ { role: 'system', content: SYS }, { role: 'user', content: String(q == null ? '' : q) } ] })
      }).then(function (r) {
        clearTimeout(to);
        if (!r.ok) return rej(new Error('http ' + r.status));
        return r.json();
      }).then(function (j) {
        var out = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || '';
        if (!goodOnline(out)) return rej(new Error('weak answer'));
        res(stripPref(out));
      }).catch(function (e) { clearTimeout(to); rej(e); });
    });
  }
  var prevOne = null, mine = null, settled = false, heals = 0;
  function tryInstall() {
    if (typeof window.ILLUMINATI_ONE_ASK !== 'function') return false;
    if (window.ILLUMINATI_ONE_ASK === mine) { settled = true; return true; }
    prevOne = window.ILLUMINATI_ONE_ASK;
    mine = function ask(q) {
      return askOnline(q).then(function (a) {
        if (!onlineReady) { onlineReady = true; chipOpen(); }
        feed('open brain answered');
        return 'ILLUMINATI AI: ' + a;
      }, function () {
        feed('open brain busy or offline, trained brain takes this one');
        if (typeof prevOne === 'function') return prevOne(q);
        return 'ILLUMINATI AI: (the brain is waking up, ask again in a moment)';
      });
    };
    try { Object.defineProperty(window, 'ILLUMINATI_ONE_ASK', { value: mine, writable: true, configurable: true }); }
    catch (e) { try { window.ILLUMINATI_ONE_ASK = mine; } catch (e2) { return false; } }
    settled = true;
    return true;
  }
  var n = 0;
  (function wait() {
    if (tryInstall()) { feed('real brain armed: gpt-oss 20b online, open weights, no download'); setTimeout(sweepCopy, 300); setTimeout(sweepCopy, 3000); return; }
    if (n++ < 600) setTimeout(wait, 500); else feed('one brain never appeared, real brain skipped');
  })();
  setInterval(function () {
    if (!mine) return;
    if (window.ILLUMINATI_ONE_ASK === mine) return;
    if (heals++ > 120) return;
    tryInstall();
  }, 4000);
})();
