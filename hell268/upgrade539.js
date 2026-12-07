/* upgrade539 v1 — CODE PANEL IN THE CHAT (v19.261)
   Trevor: when the one brain writes code, the chat shows it as a real code
   panel, not plain text: language tag, syntax highlighting, one-tap COPY.
   Pure client-side, no relays, no network, no model calls.
   - fenced blocks (```lang ... ```) become panels,
   - fenceless code answers (the combine brain answers in plain text) are
     detected by code-line density and become one panel,
   - the row's textContent stays byte-for-byte the answer text, so the
     combine machinery (upgrade536) keeps reading and patching it untouched;
     every external rewrite is re-detected and re-rendered. */
(function () {
  'use strict';
  if (window.__HL539__) return; window.__HL539__ = 1;
  function log(m) { try { console.log('[HL539] ' + m); } catch (e) {} }

  var CSS = '.hl539-cp{margin:10px 0;border:1px solid rgba(212,175,55,.35);border-radius:8px;background:#0b0b0d;overflow:hidden;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}' +
    '.hl539-cp-h{display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:rgba(212,175,55,.10);border-bottom:1px solid rgba(212,175,55,.25);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#d4af37}' +
    '.hl539-lang::before{content:attr(data-lang)}' +
    '.hl539-copy{cursor:pointer;padding:3px 12px;border:1px solid rgba(212,175,55,.45);border-radius:5px;background:transparent;color:#d4af37;font-size:10px;letter-spacing:.08em;text-transform:uppercase}' +
    '.hl539-copy::before{content:"COPY"}' +
    '.hl539-copy[data-done="1"]::before{content:"COPIED"}' +
    '.hl539-copy:active{background:rgba(212,175,55,.2)}' +
    '.hl539-cp-b{margin:0;padding:10px 12px;overflow-x:auto;font-size:12.5px;line-height:1.55;color:#e8e2d0;white-space:pre;tab-size:4}' +
    '.hl539-txt{white-space:pre-wrap}' +
    '.hl539-k{color:#d4af37}.hl539-s{color:#8fbf7f}.hl539-c{color:#6f6f61;font-style:italic}.hl539-n{color:#c98f5f}';
  try {
    if (!document.getElementById('hl539-style')) {
      var st = document.createElement('style'); st.id = 'hl539-style'; st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }
  } catch (e) {}

  var KW = {
    lua: 'and|break|do|else|elseif|end|false|for|function|goto|if|in|local|nil|not|or|repeat|return|then|true|until|while',
    javascript: 'async|await|break|case|catch|class|const|continue|default|delete|do|else|export|extends|finally|for|function|if|import|in|instanceof|let|new|null|of|return|static|switch|this|throw|true|false|try|typeof|undefined|var|void|while|yield',
    python: 'and|as|assert|async|await|break|class|continue|def|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|None|not|or|pass|raise|return|True|try|while|with|yield',
    generic: 'function|return|if|else|for|while|var|let|const|local|end|then|def|class|import|from|new|this|self|true|false|null|nil'
  };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function guessLang(code) {
    var c = String(code);
    if (/--|Instance\.new|game\.|workspace\.|LocalPlayer|\blocal\b/.test(c)) return 'lua';
    if (/\bdef \w+|import \w+|print\(/.test(c)) return 'python';
    if (/function |=>|const |let |var |console\./.test(c)) return 'javascript';
    return 'code';
  }
  function highlight(code, lang) {
    var kw = KW[lang] || KW.generic;
    var re = new RegExp('(--[^\\n]*|//[^\\n]*|#[^\\n]*)|("(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\')|(\\b\\d+(?:\\.\\d+)?\\b)|\\b(' + kw + ')\\b', 'g');
    var out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      if (m[1]) out += '<span class="hl539-c">' + esc(m[1]) + '</span>';
      else if (m[2]) out += '<span class="hl539-s">' + esc(m[2]) + '</span>';
      else if (m[3]) out += '<span class="hl539-n">' + esc(m[3]) + '</span>';
      else out += '<span class="hl539-k">' + esc(m[4]) + '</span>';
      last = m.index + m[0].length;
    }
    out += esc(code.slice(last));
    return out;
  }
  function parse(text) {
    text = String(text);
    var segs = [], fence = /```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g, m, last = 0;
    while ((m = fence.exec(text))) {
      if (m.index > last) segs.push({ t: 'txt', body: text.slice(last, m.index) });
      segs.push({ t: 'code', lang: (m[1] || '').toLowerCase() || guessLang(m[2]), body: m[2].replace(/\n$/, '') });
      last = m.index + m[0].length;
    }
    if (last < text.length) segs.push({ t: 'txt', body: text.slice(last) });
    if (segs.length === 1 && segs[0].t === 'txt') {
      /* fenceless: the plain-text brain often ships code without fences */
      var lines = segs[0].body.split('\n');
      var n = 0, firstCode = -1;
      for (var i = 0; i < lines.length; i++) {
        if (/^\s*(--|\/\/|#|local |function |end\b|if |for |while |return |game\.|workspace\.|Instance\.new|const |let |var |def |class )/.test(lines[i])) { if (firstCode < 0) firstCode = i; n++; }
      }
      if (n >= 5) {
        var pre = lines.slice(0, firstCode).join('\n');
        var body = lines.slice(firstCode).join('\n').replace(/\n+$/, '');
        segs = [];
        if (pre.trim()) segs.push({ t: 'txt', body: pre });
        segs.push({ t: 'code', lang: guessLang(body), body: body });
      }
    }
    return segs;
  }
  function render(row) {
    var b = row.querySelector('.lbody');
    if (!b) return;
    var text = b.textContent;
    if (!text || text.length < 40) return;
    if (row.dataset.cpNow === text) return;
    var segs = parse(text);
    var hasCode = false;
    for (var i = 0; i < segs.length; i++) if (segs[i].t === 'code') { hasCode = true; break; }
    if (!hasCode) { row.dataset.cpNow = text; return; }
    var frag = document.createDocumentFragment();
    for (var j = 0; j < segs.length; j++) {
      if (segs[j].t === 'txt') {
        var sp = document.createElement('span'); sp.className = 'hl539-txt';
        sp.textContent = segs[j].body; frag.appendChild(sp);
      } else {
        var cp = document.createElement('div'); cp.className = 'hl539-cp';
        var h = document.createElement('div'); h.className = 'hl539-cp-h';
        var lg = document.createElement('span'); lg.className = 'hl539-lang'; lg.setAttribute('data-lang', segs[j].lang);
        var bt = document.createElement('button'); bt.className = 'hl539-copy'; bt.setAttribute('aria-label', 'copy code'); bt.type = 'button';
        h.appendChild(lg); h.appendChild(bt); cp.appendChild(h);
        var pre = document.createElement('pre'); pre.className = 'hl539-cp-b';
        var cd = document.createElement('code'); cd.innerHTML = highlight(segs[j].body, segs[j].lang);
        pre.appendChild(cd); cp.appendChild(pre);
        frag.appendChild(cp);
      }
    }
    b.textContent = '';
    b.appendChild(frag);
    row.dataset.cpNow = text;
    if (!row.dataset.cpLogged) { row.dataset.cpLogged = '1'; log('code panel rendered in a chat row'); }
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var bt = t.closest('.hl539-copy');
    if (!bt) return;
    try {
      var cp = bt.closest('.hl539-cp');
      var code = cp ? cp.querySelector('code') : null;
      var s = code ? code.textContent : '';
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s);
      else {
        var ta = document.createElement('textarea'); ta.value = s; document.body.appendChild(ta);
        ta.select(); try { document.execCommand('copy'); } catch (e2) {} document.body.removeChild(ta);
      }
      bt.setAttribute('data-done', '1');
      setTimeout(function () { bt.removeAttribute('data-done'); }, 1500);
    } catch (e) {}
  });
  var pending = null;
  function scan() {
    pending = null;
    try {
      var rows = document.querySelectorAll('div.line.imp');
      for (var i = 0; i < rows.length; i++) { try { render(rows[i]); } catch (e) {} }
    } catch (e) {}
  }
  function armWatcher() {
    if (window.__HL539_WATCH__) return;
    window.__HL539_WATCH__ = 1;
    try {
      scan();
      new MutationObserver(function () { if (!pending) pending = setTimeout(scan, 300); }).observe(document.body, { childList: true, subtree: true, characterData: true });
      log('code panel armed');
    } catch (e) { log('watcher failed: ' + e.message); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', armWatcher);
  else armWatcher();
  log('loaded, code panel waiting');
})();
