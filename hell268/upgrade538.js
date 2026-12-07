/* upgrade538 v1 — FINAL ANSWER REPAIR (v19.258)
   Trevor: make the ILLUMINATI better at generating answers. This is the last
   layer before the user reads: when the one brain lands an answer, this pass
   cleans it up with plain string rules — no model calls, no relays, ever:
   - strips leftover "Answer N:" take labels and open-model tags,
   - strips chatbot closers ("hope this helps", "let me know if..."),
   - collapses accidentally repeated sentences,
   - drops a cut-off tail that ends mid-thought without punctuation,
   - converts markdown headings to plain text on non-code answers,
   - makes sure the answer ends with real punctuation.
   Code asks are left completely untouched: code needs its brackets. */
(function () {
  'use strict';
  if (window.__HL538__) return;
  window.__HL538__ = 1;
  function log(m) { try { console.log('[HL538] ' + m); } catch (e) {} }

  function isCodeAsk(q) {
    return /\b(code|script|lua|roblox|javascript|python|html|css|function|build me a|make me a)\b/i.test(String(q || ''));
  }

  function repair(text) {
    var t = String(text || '').trim();
    if (t.length < 60) return null;
    var before = t;

    /* 1. leftover take labels and open-model tags */
    t = t.replace(/(?:^|\n)\s*Answer\s*\d+\s*(\([^)]*\))?\s*:\s*/gi, '\n');
    t = t.replace(/\((?:koboldcpp|aphrodite|GLM-Steam|Qwen|openai-fast|text-generation-webui)\/[^)]*\)/g, '');
    t = t.replace(/^(illuminati( ai)?)\s*:\s*/i, '');

    /* 2. markdown headings become plain text (non-code answers only) */
    t = t.replace(/(^|\n)\s*#{1,6}\s*/g, '$1');

    /* 3. consecutive duplicate sentences collapse */
    var parts = t.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [t];
    var out = [], lastKey = '';
    for (var i = 0; i < parts.length; i++) {
      var s = parts[i].replace(/\s+/g, ' ').trim();
      if (!s) continue;
      var key = s.toLowerCase().replace(/[^a-z0-9 ]/g, '');
      if (key && key === lastKey) continue;
      lastKey = key;
      out.push(s);
    }
    t = out.join(' ');

    /* 4. chatbot closers go */
    t = t.replace(/\s*(?:i\s+)?(?:hope this helps|hope that helps|let me know if[^.!?]*|feel free to (?:ask|reach out)[^.!?]*)[.!?]*\s*$/i, '').trim();

    /* 5. a tail cut off mid-thought (no punctuation, under 4 words) goes */
    var m = t.match(/[^.!?]+$/);
    if (m) {
      var tail = m[0].replace(/\s+/g, ' ').trim();
      var wc = tail.split(/\s+/).filter(Boolean).length;
      if (wc < 4) t = t.slice(0, t.length - m[0].length).trim();
    }

    /* 6. real terminal punctuation */
    if (t && !/[.!?"']$/.test(t)) t += '.';

    if (!t || t.length < 60) return null;
    return t !== before ? t : null;
  }

  /* watcher: every chat answer row, cleaned the moment its text settles */
  var rows = new WeakMap();
  var lastQ = '';
  function scan() {
    try {
      var list = document.querySelectorAll('div.line.imp');
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        if (/you/.test(String(r.className || ''))) {
          var qb = r.querySelector('.lbody');
          if (qb && qb.textContent.trim()) lastQ = qb.textContent.trim();
          continue;
        }
        var b = r.querySelector('.lbody');
        if (!b) continue;
        var txt = String(b.textContent || '');
        if (txt.trim().length < 60) continue;
        if (rows.get(b) === txt) continue;
        rows.set(b, txt);
        if (isCodeAsk(lastQ)) continue;
        var fixed = repair(txt);
        if (fixed) {
          b.textContent = fixed;
          rows.set(b, fixed);
          log('answer repaired before display');
        }
      }
    } catch (e) {}
  }
  scan();
  setInterval(scan, 2500);
  log('upgrade538 v1 armed: final answer repair');
})();
