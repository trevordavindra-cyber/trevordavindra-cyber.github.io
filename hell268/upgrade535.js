/* __HL535__ v19.234 REAL OPEN BRAIN v2 (online, no download)
   Trevor [m1177-m1181]: wants a real open-source AI at Claude/ChatGPT scale,
   not a relay, not a 900MB download. gpt-oss 20b (openai open-weights) served
   free and anonymous by text.pollinations.ai/openai, model openai-fast.
   v2 fixes the live hell433 slip: the list ask still rendered trained-brain
   salad even though the open brain answered. Two causes fixed here:
   1) window.fetch is wrapped by several older upgrades, which can mangle the
      POST, so the call now goes through a clean iframe fetch.
   2) the fastlane race (upgrade332) and any legacy lane can still hand the
      instant local brain the answer, so every legacy lane (askOmni included)
      is redirected to the one open brain, and parallel lanes share one call. */
(function () {
  'use strict';
  function feed(msg) { try { console.log('[HL535] ' + msg); } catch (e) {} }
  var SYS = "You are ILLUMINATI, a private secret-society intelligence terminal built by Trevor. Answer directly, clearly and helpfully in plain text. Keep answers under 120 words unless asked for more. No markdown headings. Never mention being a language model.";
  var PREF = /^illuminati ai:\s*/i;
  function stripPref(s) { return String(s == null ? '' : s).replace(PREF, '').trim(); }
  function isCodeAsk(q) {
    return /\b(code|function|script|html|css|python|javascript|js\b|regex|sql|lua|luau|api|class|method|bug|error|compile|syntax|variable)\b/i.test(String(q || ''));
  }
  function saladLike(t) {
    var s = stripPref(t);
    var lines = s.split(/\n+/);
    var commentLines = 0, pyFrag = 0;
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i];
      if (/^\s*#/.test(L)) commentLines++;
      if (/\b(if|for|def|return|elif)\s*\(/.test(L) || /\w+\s*=\s*\(\w+\[/.test(L)) pyFrag++;
    }
    return commentLines >= 2 || (commentLines >= 1 && pyFrag >= 1);
  }
  function goodOnline(t, q) {
    var s = stripPref(t);
    if (!s || s.length < 2) return false;
    if (!/[a-zA-Z]/.test(s)) return false;
    if (/^\s*[{\[<]/.test(s)) return false;
    if (/gateway-timeout|rate limit|unavailable/i.test(s) && s.length < 60) return false;
    if (!isCodeAsk(q) && saladLike(s)) return false;
    return true;
  }
  /* clean fetch: a fresh same-origin iframe carries the browser's native
     fetch, untouched by every window.fetch wrapper the older upgrades set */
  var cleanFetch = null;
  function makeCleanFetch() {
    try {
      var f = document.createElement('iframe');
      f.style.cssText = 'position:fixed;width:0;height:0;border:0;left:-9999px;';
      f.setAttribute('aria-hidden', 'true');
      (document.body || document.documentElement).appendChild(f);
      var w = f.contentWindow;
      if (w && typeof w.fetch === 'function') { cleanFetch = w.fetch.bind(w); return true; }
    } catch (e) {}
    try { if (typeof window.fetch === 'function') { cleanFetch = window.fetch.bind(window); } } catch (e2) {}
    return !!cleanFetch;
  }
  function askOnline(q) {
    return new Promise(function (res, rej) {
      if (!cleanFetch) makeCleanFetch();
      if (!cleanFetch) return rej(new Error('no fetch'));
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var to = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) {} rej(new Error('timeout')); }, 25000);
      var F = cleanFetch('https://text.pollinations.ai/openai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctl ? ctl.signal : undefined,
        body: JSON.stringify({ model: 'openai-fast', stream: false, messages: [ { role: 'system', content: SYS }, { role: 'user', content: String(q == null ? '' : q) } ] })
      });
      Promise.resolve(F).then(function (r) {
        clearTimeout(to);
        if (!r.ok) return rej(new Error('http ' + r.status));
        return r.json();
      }).then(function (j) {
        var out = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || '';
        if (!goodOnline(out, q)) return rej(new Error('weak answer'));
        res(stripPref(out));
      }).catch(function (e) { clearTimeout(to); rej(e); });
    });
  }
  /* one shared in-flight call per question so racing lanes never double-bill
     the free tier and always get the identical open-brain answer */
  var inflight = {};
  function oneBrain(q) {
    var k = String(q == null ? '' : q).trim().toLowerCase().slice(0, 120);
    if (inflight[k]) return inflight[k];
    inflight[k] = askOnline(q).then(function (a) {
      delete inflight[k];
      return a;
    }, function (e) {
      delete inflight[k];
      throw e;
    });
    return inflight[k];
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
  var prevOne = null, mine = null, settled = false, heals = 0, lanesDone = false;
  function prevLane(q) {
    feed('open brain busy or offline, trained brain takes this one');
    if (typeof prevOne === 'function') return prevOne(q);
    return 'ILLUMINATI AI: (the brain is waking up, ask again in a moment)';
  }
  function setLane(name, fn) {
    try {
      var cur = Object.getOwnPropertyDescriptor(window, name);
      if (cur && cur.configurable === false) return;
      Object.defineProperty(window, name, { value: fn, writable: true, configurable: true });
    } catch (e) { try { window[name] = fn; } catch (e2) {} }
  }
  function pointLanes() {
    if (lanesDone) return;
    lanesDone = true;
    function lane() {
      var args = Array.prototype.slice.call(arguments);
      var q = args[0];
      return oneBrain(q).then(function (a) {
        var cb = typeof args[1] === 'function' ? args[1] : null;
        if (cb) { try { cb('ILLUMINATI AI: ' + a); } catch (eC) {} }
        return 'ILLUMINATI AI: ' + a;
      }, function () { return prevLane(q); });
    }
    setLane('askOmni', lane);
    setLane('askUnfiltered', lane);
    setLane('askCloud', lane);
    setLane('askCloudSafe', lane);
    setLane('askCloudStream', lane);
  }
  function tryInstall() {
    if (!lanesDone && !cleanFetch) makeCleanFetch();
    if (typeof window.ILLUMINATI_ONE_ASK !== 'function') return false;
    if (window.ILLUMINATI_ONE_ASK === mine) { pointLanes(); return true; }
    prevOne = window.ILLUMINATI_ONE_ASK;
    mine = function ask(q) {
      return oneBrain(q).then(function (a) {
        if (!onlineReady) { onlineReady = true; chipOpen(); }
        feed('open brain answered');
        return 'ILLUMINATI AI: ' + a;
      }, function () {
        return prevLane(q);
      });
    };
    try { Object.defineProperty(window, 'ILLUMINATI_ONE_ASK', { value: mine, writable: true, configurable: true }); }
    catch (e) { try { window.ILLUMINATI_ONE_ASK = mine; } catch (e2) { return false; } }
    pointLanes();
    settled = true;
    return true;
  }
  var n = 0;
  (function wait() {
    if (!cleanFetch) makeCleanFetch();
    if (tryInstall()) { feed('real brain armed: gpt-oss 20b online, open weights, no download, clean lane'); setTimeout(sweepCopy, 300); setTimeout(sweepCopy, 3000); return; }
    if (n++ < 600) setTimeout(wait, 500); else feed('one brain never appeared, real brain skipped');
  })();
  setInterval(function () {
    if (!mine) return;
    if (window.ILLUMINATI_ONE_ASK !== mine) { if (heals++ > 120) return; tryInstall(); }
    else { pointLanes(); }
  }, 4000);
})();
