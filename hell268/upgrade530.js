/* __HL530__ v19.227 quality gate: open asks never come back as word salad again.
   Root cause found live Dec 5: a general ask ("list everything you can do") routes to the
   local FRONTIER brain (tiny model), which answered with token salad. The router had no
   quality gate on the local tier: garbage only got caught for CLOUD rewrites (hl516), never
   for the brain's own output. This adds the missing gate without removing anything:
   wrap window.askOmni; if the answer is garbage, rescue it through the free lanes
   (pollinations relay, then the AI Horde); if those are down too, keep the local answer
   and append an honest note. Good answers are never touched. Guard: __HL530 */
(function () {
  if (window.__HL530__) return; window.__HL530__ = true;
  function jget(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e2) {} }
  function feed(msg) { try { if (typeof window.feed === 'function') window.feed('ILLUMINATI AI :: ' + msg, 'live'); } catch (e0) {} try { console.log('[hl530] ' + msg); } catch (e1) {} }
  function chip(txt) { try { var d = document.getElementById('illu-fr-chip'); if (d) { d.textContent = txt; setTimeout(function () { if (d && d.textContent === txt) d.textContent = 'ILLUMINATI AI'; }, 6000); } } catch (e) {} }
  function memBlock() {
    var parts = [];
    try { var ins = JSON.parse(localStorage.getItem('illu519_ins') || '""'); if (ins) parts.push('USER INSTRUCTIONS (always apply): ' + ins); } catch (e) {}
    try { var mem = JSON.parse(localStorage.getItem('illu519_mem') || '[]'); if (Array.isArray(mem) && mem.length) parts.push('KNOWN FACTS ABOUT THE USER: ' + mem.slice(-12).join(' | ')); } catch (e2) {}
    return parts.join('\n');
  }
  /* ---------- the garbage detector (conservative: good answers are never touched) ---------- */
  function isCodeAsk(q) { return /```|\bfunction\b|\bdef \b|\bimport \b|\bvar \b|\blet \b|\bconsole\.\b|\bdebug\b|\bexception\b|\berror\b|\bscript\b|\bjavascript\b|\bpython\b|\bregex\b|\bsql\b|\bapi\b|\bhtml\b|\bcss\b|\breact\b|\bunity\b|\blua\b/i.test(String(q || '')) && String(q).length > 12; }
  function isGarbage(q, raw) {
    var s = String(raw == null ? '' : raw).replace(/^illuminati ai:\s*/i, '').replace(/^frontier \([^)]*\):\s*/i, '').trim();
    if (!s || s.length < 3) return true;
    if (s.indexOf('```') > -1) { var L2 = (s.match(/[A-Za-z]/g) || []).length; return L2 / s.length < 0.3; }
    var score = 0;
    var letters = (s.match(/[A-Za-z]/g) || []).length;
    if (letters / s.length < 0.55) score += 2;
    if (/%date|%name|\\name"|"""/.test(s)) score += 2;
    if (!isCodeAsk(q) && /(\bdef \b|\breturn None\b|\bclass \w+\b|\bimport \w+\b|\bself\.\w+\b|\bprint\()/i.test(s)) score += 2;
    var ids = (!isCodeAsk(q) && (s.match(/\b\w+_\w+(?:_\w+)*\b/g) || [])) || [];
    if (ids.length >= 2) score += 2;
    if (((s.match(/"/g) || []).length % 2) === 1) score += 1;
    if (/\b(\w{3,}) \1\b/.test(s) && s.length < 200) score += 1;
    if (s.length < 25 && !/^(yes|no|ok|okay|sure|hi|hey|hello|done|thanks|42)\b/i.test(s)) score += 1;
    return score >= 3;
  }
  /* ---------- free rescue lanes (own copies: upgrade529's helpers are closure-private) ---------- */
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
  /* ---------- the rescue ---------- */
  function rescue(q, raw) {
    try { if (navigator.onLine === false) return Promise.resolve(raw); } catch (e0) {}
    chip('ILLUMINATI AI: CLOUD RESCUE');
    var sys = 'You are ILLUMINATI AI, built by Trevor. Answer the user directly, clearly and helpfully.\n' + memBlock();
    return relayOnce(q, sys)['catch'](function () { return hordeOnce(q, sys); }).then(function (a) {
      var out = String(a).trim();
      if (isGarbage(q, out)) throw new Error('rescue also garbage');
      jset('illu530_fails', 0); chip('ILLUMINATI AI: CLOUD');
      feed('local brain fumbled an open ask, the free cloud tier answered instead');
      return 'ILLUMINATI AI: ' + out;
    })['catch'](function () {
      chip('ILLUMINATI AI: LOCAL');
      feed('rescue lanes busy, keeping the local answer with an honest note');
      return raw + '\n\n(my local brain fumbled that one and the free cloud lanes are busy right now, ask again in a minute)';
    });
  }
  /* ---------- the ask itself failed: rescue on rejection, else rethrow (audit fix) ---------- */
  function rescueRejected(q, err) {
    try { if (navigator.onLine === false) throw err; } catch (e0) { throw err; }
    var sys = 'You are ILLUMINATI AI, built by Trevor. Answer the user directly, clearly and helpfully.\n' + memBlock();
    return relayOnce(q, sys)['catch'](function () { return hordeOnce(q, sys); }).then(function (a) {
      var out = String(a).trim();
      if (isGarbage(q, out)) throw err;
      chip('ILLUMINATI AI: CLOUD');
      feed('the engine errored on an ask, the free cloud tier answered instead');
      return 'ILLUMINATI AI: ' + out;
    }, function () { throw err; });
  }

  /* ---------- wrap the router ---------- */
  var n = 0;
  (function wrap() {
    var prev = (typeof window.askOmni === 'function') ? window.askOmni : null;
    if (!prev) { if (n++ < 60) return setTimeout(wrap, 500); return feed('askOmni never appeared, gate not armed'); }
    if (window.__HL530_ORIG__) return; window.__HL530_ORIG__ = prev;
    window.askOmni = function (q) {
      try {
        var p = prev(q);
        return Promise.resolve(p).then(function (ans) {
          var raw = String(ans == null ? '' : ans);
          if (String(q || '').trim().length < 2) return raw;
          if (!isGarbage(q, raw)) return raw;
          return rescue(q, raw);
        }, function (err) {
          return rescueRejected(q, err);
        });
      } catch (e) { return prev(q); }
    };
    feed('quality gate armed: open asks that come back as salad get rescued by the free cloud tier');
  })();
})();
