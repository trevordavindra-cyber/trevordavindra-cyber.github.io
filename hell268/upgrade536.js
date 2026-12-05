/* upgrade536 — ONE BRAIN COMBINE (v19.235)
   Trevor: no model picker on the site. ONE brain. Every open model feeds it:
   - the fast open brain (gpt-oss 20b, free + anonymous) answers first,
   - the AI Horde community fleet (free, anonymous key, rotating open models: qwen3, llama, orion and more) adds its take,
   - the trained Frontier brain in this browser adds its take,
   - then the LAST brain reads all of them and combines them into one final answer,
   which silently replaces the first answer in the same chat row. Chip flips to ONE BRAIN LIVE. */
(function () {
  'use strict';
  if (window.__HL536__) return;
  window.__HL536__ = 1;

  var HORDE = 'https://aihorde.net/api/v2/generate/text/';
  var HORDE_KEY = '0000000000';
  var AGENT = 'illuminati:1:trevor';
  var hordeBusy = false;
  var combineKeys = {};
  var rowPending = null;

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
          f.call(w, url, opts || {}).then(function (r) {
            clearTimeout(t); res(r);
          }, function (e) { clearTimeout(t); rej(e); });
        };
        if (_frame.contentWindow.document.readyState === 'complete') go();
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
        if (tries++ > 24) return Promise.reject(new Error('horde timeout'));
        return cleanFetch(HORDE + 'status/' + id, { method: 'GET' }).then(function (r) { return r.json(); }).then(function (s) {
          if (s && s.done) {
            var g = (s.generations || [])[0];
            if (g && g.text && String(g.text).trim()) {
              return { text: String(g.text).trim(), model: String(g.model || '').replace(/^koboldcpp\//, '') };
            }
            throw new Error('horde done, no text');
          }
          if (s && (s.faulted || s.is_possible === false)) throw new Error('horde faulted');
          return sleep(12000).then(poll);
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
  function findRow(fast) {
    try {
      var key = fast.slice(0, 42).replace(/\s+/g, ' ');
      var rows = document.querySelectorAll('div.line.imp');
      for (var i = rows.length - 1; i >= 0; i--) {
        var b = rows[i].querySelector('.lbody');
        if (b) {
          var t = (b.textContent || '').replace(/\s+/g, ' ');
          if (t.indexOf(key) > -1) return rows[i];
        }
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
      var t0 = Date.now();
      /* wait for the engine to print the row */
      var row = null, wt = 0;
      var wv = setInterval(function () {
        wt += 250;
        row = findRow(fast);
        if (row || wt > 6000) {
          clearInterval(wv);
          if (!row) { delete combineKeys[key]; return; }
          rowPending = row;
          Promise.all([localTake(q), (function () {
            if (hordeBusy) return Promise.resolve(null);
            hordeBusy = true;
            return hordeAsk(q).then(function (h) { hordeBusy = false; return h; }, function (e) { hordeBusy = false; return null; });
          })()]).then(function (rs) {
            var local = rs[0] || '';
            var h = rs[1];
            if (!h || !h.text || h.text.length < 8) { delete combineKeys[key]; rowPending = null; return; }
            return openCombine(q, fast, local, h.text, h.model).then(function (c) {
              delete combineKeys[key]; rowPending = null;
              if (!c || badCombine(c, q)) return;
              var row2 = findRow(fast) || rowPending || row;
              if (!row2) return;
              var cur = (row2.querySelector('.lbody') || {}).textContent || '';
              if (cur.replace(/\s+/g, ' ').indexOf(c.replace(/\s+/g, ' ').slice(0, 40)) > -1) return;
              setRow(row2, c);
              chip('ONE BRAIN LIVE');
            });
          }).catch(function () { hordeBusy = false; delete combineKeys[key]; rowPending = null; });
        }
      }, 250);
    }).catch(function () {});
  }

  /* wrap the one-brain lane once upgrade535 installs it */
  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    var orig = window.ILLUMINATI_ONE_ASK;
    if (typeof orig === 'function' && !orig.__combined) {
      clearInterval(iv);
      var wrapped = function (user) {
        var p = orig.apply(this, arguments);
        try { combineAfter(user, p); } catch (e) {}
        return p;
      };
      wrapped.__combined = 1;
      try {
        Object.defineProperty(window, 'ILLUMINATI_ONE_ASK', { value: wrapped, configurable: true, writable: true });
      } catch (e) { window.ILLUMINATI_ONE_ASK = wrapped; }
      chip('ONE BRAIN LIVE');
    }
    if (tries > 1200) clearInterval(iv);
  }, 500);

  /* heal: keep the wrap alive if something redefines the lane */
  setInterval(function () {
    var cur = window.ILLUMINATI_ONE_ASK;
    if (cur && typeof cur === 'function' && !cur.__combined) {
      var orig = cur;
      var wrapped = function (user) {
        var p = orig.apply(this, arguments);
        try { combineAfter(user, p); } catch (e) {}
        return p;
      };
      wrapped.__combined = 1;
      try {
        Object.defineProperty(window, 'ILLUMINATI_ONE_ASK', { value: wrapped, configurable: true, writable: true });
      } catch (e) { window.ILLUMINATI_ONE_ASK = wrapped; }
    }
  }, 60000);
})();
