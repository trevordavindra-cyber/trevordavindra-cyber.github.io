/* upgrade536 v2 — ONE BRAIN COMBINE (v19.235)
   Trevor: no model picker on the site. ONE brain. Every open model feeds it:
   - the fast open brain (gpt-oss 20b, free + anonymous) answers first,
   - the AI Horde community fleet (free, anonymous key, rotating open models) adds its take,
   - the trained Frontier brain in this browser adds its take,
   - the LAST brain combines them all into one final answer and silently
     replaces the first answer in the same chat row. Chip: ONE BRAIN LIVE. */
(function () {
  'use strict';
  if (window.__HL536__) return;
  window.__HL536__ = 1;

  var HORDE = 'https://aihorde.net/api/v2/generate/text/';
  var HORDE_KEY = '0000000000';
  var AGENT = 'illuminati:1:trevor';
  var hordeBusy = false;
  var combineKeys = {};
  function log(m) { try { console.log('[HL536] ' + m); } catch (e) {} }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* clean fetch: native fetch inside a hidden same-origin iframe, so the old
     window.fetch wrappers in upgrades 244-272 can never touch the POST */
  var _frame = null;
  function cleanFetch(url, opts) {
    return new Promise(function (res, rej) {
      try {
        if (!_frame || !_frame.contentWindow) {
          _frame = document.createElement('iframe');
          _frame.style.cssText = 'position:fixed;width:1px;height:1px;left:-10px;top:-10px;opacity:0;pointer-events:none;border:0;';
          document.body.appendChild(_frame);
        }
        var w = _frame.contentWindow;
        var go = function () {
          var f = w.fetch;
          if (!f) { rej(new Error('no native fetch')); return; }
          var t = setTimeout(function () { rej(new Error('timeout')); }, 35000);
          f.call(w, url, opts || {}).then(function (r) { clearTimeout(t); res(r); }, function (e) { clearTimeout(t); rej(e); });
        };
        if (w.document.readyState === 'complete') go();
        else { _frame.onload = go; setTimeout(function () { try { go(); } catch (e) {} }, 1200); }
      } catch (e) { rej(e); }
    });
  }

  function isCodeAsk(q) {
    return /\b(code|script|lua|roblox|javascript|python|html|css|function|build me a|make me a)\b/i.test(String(q || ''));
  }
  function saladLike(a) {
    var s = String(a || '');
    var hashLines = (s.match(/(^|\n)\s*#/g) || []).length;
    var pyBits = /\b(def |self\._|import |print\(|elif )/.test(s);
    return hashLines >= 2 || (hashLines >= 1 && pyBits);
  }
  function badCombine(a, q) {
    var s = String(a || '').trim();
    if (!s || s.length < 12) return true;
    if (!/[a-zA-Z]/.test(s)) return true;
    if (/^[\{\[<]/.test(s)) return true;
    if (/^(i (can'?t|cannot|will not|won'?t)|i'?m sorry|as an ai)/i.test(s)) return true;
    if (/language model|as an ai\b/i.test(s)) return true;
    if (/combine|merging the answers/i.test(s.slice(0, 60)) && s.length < 60) return true;
    if (!isCodeAsk(q) && saladLike(s)) return true;
    return false;
  }
  function stripPref(s) {
    return String(s || '').replace(/^illuminati ai:\s*/i, '').trim();
  }

  /* lane: the AI Horde — free community GPU fleet, anonymous key, rotating open models */
  function hordeAsk(q) {
    var prompt = 'You are a helpful AI assistant. Answer the user\'s question directly, briefly and correctly. Plain text only.\n\nUser: ' + q + '\n\nAssistant:';
    var body = {
      prompt: prompt,
      params: { max_length: 220, max_context_length: 768, n: 1 },
      trusted_workers: false,
      models: []
    };
    return cleanFetch(HORDE + 'async', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': HORDE_KEY, 'Client-Agent': AGENT },
      body: JSON.stringify(body)
    }).then(function (r) {
      if (!r.ok) throw new Error('horde submit ' + r.status);
      return r.json();
    }).then(function (d) {
      if (!d || !d.id) throw new Error('no horde id');
      return d.id;
    }).then(function (id) {
      var tries = 0;
      function poll() {
        if (tries++ > 26) return Promise.reject(new Error('horde timeout'));
        return cleanFetch(HORDE + 'status/' + id, { method: 'GET' }).then(function (r) { return r.json(); }).then(function (s) {
          if (s && s.done) {
            var g = (s.generations || [])[0];
            if (g && g.text && String(g.text).trim()) {
              return { text: String(g.text).trim(), model: String(g.model || '').replace(/^koboldcpp\//, '') };
            }
            throw new Error('horde done, no text');
          }
          if (s && (s.faulted || s.is_possible === false)) throw new Error('horde faulted');
          return sleep(11000).then(poll);
        });
      }
      return poll();
    });
  }

  /* lane: the trained brain in this browser */
  function localTake(q) {
    return new Promise(function (res) {
      try {
        if (typeof window.FRONTIER_ASK !== 'function') { res(''); return; }
        var done = false;
        var t = setTimeout(function () { if (!done) { done = true; res(''); } }, 9000);
        Promise.resolve(window.FRONTIER_ASK(q)).then(function (a) {
          if (!done) { done = true; clearTimeout(t); res(String(a || '').trim()); }
        }, function () { if (!done) { done = true; clearTimeout(t); res(''); } });
      } catch (e) { res(''); }
    });
  }

  /* the LAST brain: reads every answer and combines them into one */
  function openCombine(q, fast, local, horde, hordeModel) {
    var sys = 'You are the final brain inside the ILLUMINATI terminal. Several AI models just answered the same question. Combine them into ONE best final answer: keep what is correct and clear from each, drop any mistakes or filler, and write one complete answer in plain text. Never mention the combining, never mention being a language model, never use markdown headings. Keep it under 200 words unless the question needs code.';
    var msg = 'Question: ' + q + '\n\n' +
      'Answer 1: ' + fast + '\n\n' +
      (local ? 'Answer 2: ' + local + '\n\n' : '') +
      'Answer ' + (local ? 3 : 2) + ' (open community model' + (hordeModel ? ': ' + hordeModel : '') + '): ' + horde + '\n\n' +
      'Write the single final combined answer:';
    return cleanFetch('https://text.pollinations.ai/openai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'openai-fast',
        messages: [
          { role: 'system', content: sys },
          { role: 'user', content: msg }
        ],
        max_tokens: 700
      })
    }).then(function (r) { return r.json(); }).then(function (d) {
      var a = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
      return stripPref(a);
    });
  }

  /* find the chat row that holds the first answer */
  function norm(s) { return String(s || '').replace(/\s+/g, ' '); }
  function findRow(fast) {
    try {
      var key = norm(fast).slice(0, 20);
      var rows = document.querySelectorAll('div.line.imp');
      for (var i = rows.length - 1; i >= 0; i--) {
        var b = rows[i].querySelector('.lbody');
        if (b && norm(b.textContent).indexOf(key) > -1) return rows[i];
      }
      /* fallback: the newest answer row with any real text */
      for (var j = rows.length - 1; j >= 0; j--) {
        var b2 = rows[j].querySelector('.lbody');
        if (b2 && norm(b2.textContent).length > 20) return rows[j];
      }
    } catch (e) {}
    return null;
  }
  function setRow(row, text) {
    try {
      var b = row.querySelector('.lbody');
      if (b) b.textContent = text;
      row.setAttribute('data-combined', '1');
    } catch (e) {}
  }
  function chip(text) {
    try {
      var c = document.getElementById('illu-fr-chip');
      if (c) c.textContent = text;
    } catch (e) {}
  }

  function combineAfter(q, fastP) {
    var key = String(q || '').trim().toLowerCase().slice(0, 120);
    Promise.resolve(fastP).then(function (a0) {
      var fast = stripPref(a0);
      if (!fast || fast.length < 8) return;
      if (combineKeys[key]) return;
      combineKeys[key] = 1;
      log('combine started');
      /* fire both helper lanes immediately, in parallel */
      var localP = localTake(q);
      var hordeP = (function () {
        if (hordeBusy) { log('horde busy, skip'); return Promise.resolve(null); }
        hordeBusy = true;
        return hordeAsk(q).then(function (h) { hordeBusy = false; return h; }, function (e) { hordeBusy = false; log('horde failed: ' + e.message); return null; });
      })();
      Promise.all([localP, hordeP]).then(function (rs) {
        var local = rs[0] || '';
        var h = rs[1];
        if (!h || !h.text || h.text.length < 8) { delete combineKeys[key]; return; }
        log('horde answered (' + h.model + '), combining');
        return openCombine(q, fast, local, h.text, h.model).then(function (c) {
          if (!c || badCombine(c, q)) { delete combineKeys[key]; log('combine rejected'); return; }
          /* find the row: the engine types the answer out, so keep looking up to 60s */
          var tries = 0, row = null;
          (function look() {
            row = findRow(fast);
            if (!row && tries++ < 240) return setTimeout(look, 250);
            if (!row) { delete combineKeys[key]; log('row not found'); return; }
            var cur = norm((row.querySelector('.lbody') || {}).textContent);
            if (cur.indexOf(norm(c).slice(0, 30)) > -1) { delete combineKeys[key]; return; }
            setRow(row, c);
            delete combineKeys[key];
            chip('ONE BRAIN LIVE');
            log('combined answer landed in the row');
          })();
        }, function (e) { delete combineKeys[key]; log('combine failed: ' + e.message); });
      }).catch(function (e) { hordeBusy = false; delete combineKeys[key]; log('combine error: ' + e.message); });
    }).catch(function () {});
  }

  /* ---- row watcher: primary combine path (immune to property overwrites) ---- */
  var seenRows = new WeakSet();
  var W = { q: null, qRow: null, aRow: null, pending: null };

  function rowText(row) {
    try { var b = row.querySelector('.lbody'); return b ? String(b.textContent) : ''; } catch (e) { return ''; }
  }
  function isYou(row) { return /\byou\b/.test(String(row.className || '')); }
  function isImp(row) { return /\bimp\b/.test(String(row.className || '')); }

  function startCombine(q) {
    var key = String(q || '').trim().toLowerCase().slice(0, 120);
    if (!key || key.length < 4 || key.charAt(0) === '/') return;
    if (combineKeys[key]) return;
    combineKeys[key] = 1;
    W.q = q;
    log('watcher: ask detected, combine started');
    var localP = localTake(q);
    var hordeP = hordeBusy ? Promise.resolve(null) : (function () {
      hordeBusy = true;
      return hordeAsk(q).then(function (h) { hordeBusy = false; return h; }, function (e) { hordeBusy = false; log('horde failed: ' + e.message); return null; });
    })();
    Promise.all([localP, hordeP]).then(function (rs) {
      var local = rs[0] || '';
      var h = rs[1];
      if (!h || !h.text || h.text.length < 8) { delete combineKeys[key]; W.q = null; log('horde lane empty, fast answer stands'); return; }
      var fast = rowText(W.aRow || findRow('')).trim() || '';
      log('horde answered (' + h.model + '), combining');
      return openCombine(q, fast, local, h.text, h.model).then(function (c) {
        if (!c || badCombine(c, q)) { delete combineKeys[key]; W.q = null; log('combine rejected'); return; }
        patchAnswer(c, key);
      }, function (e) { delete combineKeys[key]; W.q = null; log('combine failed: ' + e.message); });
    }).catch(function (e) { hordeBusy = false; delete combineKeys[key]; W.q = null; log('combine error: ' + e.message); });
  }

  function patchAnswer(text, key) {
    var tries = 0;
    (function look() {
      var row = (W.aRow && rowText(W.aRow).length > 15) ? W.aRow : findRow('');
      if (!row && tries++ < 360) return setTimeout(look, 250);
      if (!row) { delete combineKeys[key]; W.q = null; W.aRow = null; log('answer row never appeared'); return; }
      var cur = norm(rowText(row));
      if (cur.indexOf(norm(text).slice(0, 30)) > -1) { W.q = null; W.aRow = null; return; }
      setRow(row, text);
      delete combineKeys[key];
      W.q = null; W.aRow = null;
      chip('ONE BRAIN LIVE');
      log('combined answer landed in the row');
    })();
  }

  function scan() {
    try {
      var rows = document.querySelectorAll('div.line');
      for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        if (seenRows.has(row)) continue;
        seenRows.add(row);
        if (isYou(row)) {
          var t = norm(rowText(row)).trim();
          if (t.length >= 4 && t.charAt(0) !== '/') startCombine(t);
        } else if (isImp(row) && W.q && !W.aRow) {
          W.aRow = row;
        }
      }
    } catch (e) {}
  }

  function armWatcher() {
    if (window.__HL536_WATCH__) return;
    window.__HL536_WATCH__ = 1;
    try {
      scan();
      new MutationObserver(function () { setTimeout(scan, 60); }).observe(document.body, { childList: true, subtree: true });
      log('watcher armed');
    } catch (e) { log('watcher failed: ' + e.message); }
  }

  /* wrap the one-brain lane once upgrade535 installs it */
  function arm() {
    var orig = window.ILLUMINATI_ONE_ASK;
    if (typeof orig !== 'function' || orig.__combined) return false;
    var wrapped = function (user) {
      var p = orig.apply(this, arguments);
      try { combineAfter(user, p); } catch (e) {}
      return p;
    };
    wrapped.__combined = 1;
    var ok = false;
    try {
      Object.defineProperty(window, 'ILLUMINATI_ONE_ASK', { value: wrapped, configurable: true, writable: true });
      ok = true;
    } catch (e) {}
    if (!ok) {
      try { window.ILLUMINATI_ONE_ASK = wrapped; ok = (window.ILLUMINATI_ONE_ASK === wrapped); } catch (e2) {}
    }
    if (ok) { log('wrap armed on the one brain'); chip('ONE BRAIN LIVE'); return true; }
    return false;
  }
  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    if (arm() || tries > 1200) clearInterval(iv);
  }, 500);
  setInterval(function () { arm(); }, 60000);
  armWatcher();
  log('loaded, waiting for the one brain');
})();
