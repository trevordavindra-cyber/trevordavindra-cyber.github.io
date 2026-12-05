/* __HL534__ v19.232 ONE BRAIN gate v4
   - live slip caught on hell431: "if ():/DBDOD_LOIZE__NI_NG = {}/return NUL_TTT_LIVSL,/_STRE"
     passed gate v3 (bare "return", double-underscore glue, empty condition all missed)
   - gate v4 adds: bare return, double-underscore glue, ALLCAPS_UNDERSCORE tokens,
     empty condition if(), empty literal = {} -> honest note instead of raw noise */
(function () {
  'use strict';
  function feed(msg) { try { console.log('[HL534] ' + msg); } catch (e) {} }
  var NOTE = "(my local brain fumbled that one. i don't reach outside for answers anymore, so try a shorter or simpler ask and i'll take another run at it)";
  var PREF = /^illuminati ai:\s*/i;
  function stripPref(s) { return String(s == null ? '' : s).replace(PREF, '').trim(); }
  function isCodeAsk(q) {
    var s = String(q == null ? '' : q).toLowerCase();
    return /code|script|function|def |class |python|javascript|html|css|sql|java|c\+\+|program|debug|error|syntax|api|regex|loop|array|variable/.test(s);
  }
  function isGarbage(q, raw) {
    var s = String(raw == null ? '' : raw).replace(/^frontier \([^)]*\):\s*/i, '').trim();
    if (!s) return true;
    var fenced = s.indexOf('```') > -1 || s.indexOf('~~~') > -1;
    var letters = 0, digits = 0, i, c;
    for (i = 0; i < s.length; i++) { c = s[i]; if (/[a-zA-Z]/.test(c)) letters++; else if (/[0-9]/.test(c)) digits++; }
    if (fenced) return (letters / Math.max(1, s.length)) < 0.3;
    if (s.length < 3) return true;
    if (letters / Math.max(1, s.length) < 0.55 && letters < 20) return true;
    if (!isCodeAsk(q)) {
      if (/\breturn\b/.test(s)) return true;
      if (/[A-Za-z]{2,}__|__[A-Za-z]{2,}/.test(s)) return true;
      if (/\b[A-Z]{3,}_[A-Z_]{2,}\b/.test(s)) return true;
      if (/if \(\s*\)/.test(s)) return true;
      if (/=\s*\{\s*\}/.test(s)) return true;
      if (/\bdef \b|\bclass \b|console\.log|%date%|%name%/.test(s)) return true;
    }
    return false;
  }
  function tiny(t) {
    var s = String(t == null ? '' : t).trim();
    if (s.length >= 25) return false;
    if (/^[\d\s.,:+\-*/()=^%]+$/.test(s)) return false;
    var wl = /^(yes|no|ok|okay|sure|hi|hey|hello|done|thanks|thank you|true|false|maybe|later|got it|will do|ill do it|i will|loading|ready)$/i;
    return !wl.test(s);
  }
  function good(q, raw) {
    var t = stripPref(raw);
    if (!t) return false;
    if (isGarbage(q, t)) return false;
    if (tiny(t)) return false;
    return true;
  }
  var n = 0;
  (function install() {
    if (typeof window.askOmni !== 'function') { if (n++ < 240) return setTimeout(install, 500); feed('askOmni never appeared, gate v4 skipped'); return; }
    var prev = window.askOmni;
    function ask(q) {
      return Promise.resolve(prev(q)).then(function (a) {
        var t = stripPref(a);
        if (good(q, t)) return 'ILLUMINATI AI: ' + t;
        feed('gate v4 caught noise, honest note instead');
        return 'ILLUMINATI AI: ' + NOTE;
      }, function () { return 'ILLUMINATI AI: ' + NOTE; });
    }
    try { Object.defineProperty(window, 'askOmni', { value: ask, writable: true, configurable: true }); }
    catch (e) { try { window.askOmni = ask; } catch (e2) {} }
    window.ILLUMINATI_ONE_ASK = ask;
    feed('gate v4 armed: bare return, underscore glue, empty conditions caught');
  })();
})();
