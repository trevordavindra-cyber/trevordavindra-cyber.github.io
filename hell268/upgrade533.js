/* __HL533__ v19.230 ONE BRAIN v2: every ask lane answers with the trained brain
   - askOmni / askCloudStream / askCloud / askUnfiltered all route local: no relays, no outside models, no delegation
   - gate v3: one-word non-answers (like "for") count as fumbles, honest note instead of raw noise
   - stale relay copy in feed lines swept to one-brain wording */
(function () {
  'use strict';
  function feed(msg) { try { console.log('[HL533] ' + msg); } catch (e) {} }

  function isCodeAsk(q) {
    return /\b(code|script|function|python|javascript|js|html|css|program|regex|api)\b/i.test(String(q || ''));
  }
  function isGarbage(q, raw) {
    var s = String(raw == null ? '' : raw).replace(/^illuminati ai:\s*/i, '').replace(/^frontier \([^)]*\):\s*/i, '').trim();
    if (!s || s.length < 3) return true;
    if (s.indexOf('```') > -1) { var L2 = (s.match(/[A-Za-z]/g) || []).length; return L2 / s.length < 0.3; }
    var score = 0;
    var letters = (s.match(/[A-Za-z]/g) || []).length;
    if (letters / s.length < 0.55) score += 2;
    if (/%date|%name|\\name\"|\"\"\"/.test(s)) score += 2;
    if (!isCodeAsk(q) && /(\bdef \b|\breturn None\b|\bclass \w+\b|\bimport \w+\b|\bself\.\w+\b|\bprint\(|console\.log)/i.test(s)) return true;
    var ids = (!isCodeAsk(q) && (s.match(/\b\w+_\w+(?:_\w+)*\b/g) || [])) || [];
    if (ids.length >= 2) score += 2;
    if (((s.match(/"/g) || []).length % 2) === 1) score += 1;
    if (/\b(\w{3,}) \1\b/.test(s) && s.length < 200) score += 1;
    if (s.length < 25 && !/^(yes|no|ok|okay|sure|hi|hey|hello|done|thanks|42)\b/i.test(s)) score += 1;
    return score >= 3;
  }
  function codeSalad(s) {
    var t = String(s || '');
    if (!t) return false;
    if (t.indexOf('```') > -1 || t.indexOf('~~~') > -1) return false;
    var codeish = /\bdef |\bclass |\breturn\b|\bself\.|\bfunction\b|\bvar \b|\bconst \b|\bimport \b|=>|\bprint\(|console\.log/.test(t);
    if (!codeish) return false;
    var flags = 0, m;
    m = t.match(/\(/g); var op = m ? m.length : 0;
    m = t.match(/\)/g); var cp = m ? m.length : 0;
    m = t.match(/\[/g); var ob = m ? m.length : 0;
    m = t.match(/\]/g); var cb = m ? m.length : 0;
    if (op !== cp) flags++;
    if (ob !== cb) flags++;
    if (/[=:]\s*'(?=[a-z])/.test(t)) flags++;
    if (/\b(for|if|while)\s+(not|and|or|None|True|False)\b/.test(t)) flags++;
    if (/[a-z]{3,}[A-Z]{2,}[a-z]*[(]/.test(t)) flags++;
    if (/\bisin\b|\bself\._[A-Z]{2,}\(/.test(t)) flags++;
    return flags >= 2;
  }
  function tiny(s) {
    var t = String(s || '').replace(/^illuminati ai:\s*/i, '').trim();
    if (t.length >= 25) return false;
    if (/^[\d\s.,:+\-*/()=^%]+$/.test(t)) return false;
    if (/^(yes|no|ok|okay|sure|hi|hey|hello|done|thanks|true|false|maybe|later|got it|will do)\b/i.test(t)) return false;
    var words = t.split(/\s+/).filter(Boolean).length;
    return words <= 1;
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
  function good(q, t) { return !!t && !isGarbage(q, t) && !tiny(t) && !codeSalad(t); }
  function stripPref(s) { return String(s || '').replace(/^illuminati ai:\s*/i, '').trim(); }
  var NOTE = "(my local brain fumbled that one. i don't reach outside for answers anymore, so try a shorter or simpler ask and i'll take another run at it)";
  function finish(q, ans, name) {
    return Promise.resolve(ans).then(function (a) {
      var t = stripPref(a);
      if (good(q, t)) return a;
      feed(name + ': first pass was noise, local retry runs');
      return localAsk(q, 48).then(function (a2) {
        if (good(q, a2)) { feed('local retry landed'); return 'ILLUMINATI AI: ' + a2; }
        feed('brain fumbled an open ask, honest note instead');
        return 'ILLUMINATI AI: ' + NOTE;
      });
    });
  }
  function wrapKeep(prev, name) {
    return function (q) {
      var qq = String(q == null ? '' : q);
      var p;
      try { p = Promise.resolve(prev.call(this, qq)); } catch (e) { p = Promise.resolve(null); }
      return finish(qq, p, name);
    };
  }
  function wrapLocal(name) {
    return function (q) {
      var qq = String(q == null ? '' : q);
      return finish(qq, localAsk(qq, 72).then(function (a) { return a ? 'ILLUMINATI AI: ' + a : null; }), name);
    };
  }
  var LANES = { askOmni: 'keep', askCloudStream: 'local', askCloud: 'local', askUnfiltered: 'local' };
  var n = 0;
  (function install() {
    var i, f, any = false, all = true;
    for (i = 0; i < 4; i++) {
      f = ['askOmni', 'askCloudStream', 'askCloud', 'askUnfiltered'][i];
      if (typeof window[f] === 'function') any = true; else all = false;
    }
    if (!all) { if (n++ < 240 && any) return setTimeout(install, 500); if (!any) { feed('no ask lanes found, gate install skipped'); return; } }
    for (i = 0; i < 4; i++) {
      f = ['askOmni', 'askCloudStream', 'askCloud', 'askUnfiltered'][i];
      if (typeof window[f] !== 'function') continue;
      var w = (LANES[f] === 'keep') ? wrapKeep(window[f], f) : wrapLocal(f);
      try { Object.defineProperty(window, f, { value: w, writable: true, configurable: true }); }
      catch (e) { try { window[f] = w; } catch (e2) {} }
    }
    feed('one brain v2: every lane answers with the trained brain only, gate v3 catches one-word noise');
  })();

  if (typeof document !== 'undefined') {
    function sweep() {
      if (!document.body) { setTimeout(sweep, 400); return; }
      try {
        var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false), t, nd;
        while ((nd = w.nextNode())) {
          t = nd.nodeValue || '';
          if (t.indexOf('fusing all raw brains') > -1 || t.indexOf('routing through relay') > -1) nd.nodeValue = 'the trained brain answers this alone';
        }
      } catch (e) {}
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sweep); else sweep();
    setInterval(sweep, 2000);
  }
})();
