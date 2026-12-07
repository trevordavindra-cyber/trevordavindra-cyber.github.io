/* upgrade541 v1 — CODE DETECT V2 (v19.263)
   Q6 found it: the fuse machinery rewrites the chat row and strips the code fences
   before the panel scans, so upgrade539 saw no code. 541 catches code BY CONTENT,
   even with the fences gone, and renders its own gold panel with a copy button.
   Never touches a row 539 already handled. Client-side only, no relays. */
(function () {
  var CSS = '.hl541-cp{margin:10px 0;border:1px solid rgba(212,175,55,.45);border-radius:6px;background:rgba(0,0,0,.35);overflow:hidden}' +
    '.hl541-cp-h{display:flex;justify-content:space-between;align-items:center;padding:5px 10px;background:rgba(212,175,55,.10)}' +
    '.hl541-lang{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#d4af37}' +
    '.hl541-copy{cursor:pointer;padding:3px 10px;font-size:10px;letter-spacing:.10em;text-transform:uppercase;color:#d4af37;background:transparent;border:1px solid rgba(212,175,55,.45);border-radius:4px}' +
    '.hl541-cp-b{margin:0;padding:10px;overflow-x:auto;max-height:340px;color:#cfc9a8;font:12px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre;text-align:left}';
  function injectStyle() {
    if (!document.getElementById('hl541-style')) {
      var st = document.createElement('style'); st.id = 'hl541-style'; st.textContent = CSS;
      document.head.appendChild(st);
    }
  }
  function log(m) { try { console.log('[HL541] ' + m); } catch (e) {} }

  /* markers: first hit wins; text from the hit to the end of the intro prose is code */
  var LUA = /\b(local\s+\w+\s*=\s*game|local\s+function|Players\s*:\s*GetService|game\s*:\s*GetService)/;
  var PY = /\b(def\s+\w+\s*\(|import\s+\w+|from\s+\w+\s+import\s)/m;
  var JS = /\b(const\s+\w+\s*=\s*(require|new)|function\s+\w+\s*\(|document\.(getElementById|querySelector)|addEventListener\s*\()/;
  var HTML = /<!doctype\s+html|<html[\s>]/i;
  function findCode(t) {
    var m;
    if ((m = HTML.exec(t))) return { lang: 'html', code: t.slice(m.index) };
    if ((m = LUA.exec(t))) return { lang: 'lua', code: t.slice(m.index) };
    if ((m = PY.exec(t))) return { lang: 'python', code: t.slice(m.index) };
    if ((m = JS.exec(t))) return { lang: 'javascript', code: t.slice(m.index) };
    return null;
  }
  /* the intro prose may bleed into the captured start (e.g. a sentence ending right
     before the code); cut it at the last sentence end before a first-line keyword */
  function trimIntro(c) {
    var nl = c.indexOf('\n');
    var first = nl === -1 ? c : c.slice(0, nl);
    var p = first.lastIndexOf('. ');
    if (p > 0 && p < 220 && /\b(local|const|let|var|function|def|import|<)/.test(first.slice(p + 2))) {
      return { lang: c.lang || '', code: (nl === -1 ? '' : '\n') + first.slice(p + 2) + (nl === -1 ? '' : c.slice(nl)) };
    }
    return c;
  }
  function grabText(row) {
    var q = row.querySelector('.lbody') || row;
    return q.textContent || '';
  }
  function render(row) {
    if (row.dataset.p541) return;
    if (row.querySelector('.hl539-cp') || row.querySelector('.hl541-cp')) { row.dataset.p541 = '1'; return; }
    var txt = grabText(row);
    if (!txt || txt.length < 80) return;
    var hit = findCode(txt);
    if (!hit) return;
    hit = trimIntro(hit);
    var body = hit.code.replace(/\n?COPY\s*REGEN\s*SPEAK\s*PIN\s*\d{1,2}:\d{2}\s*[AP]M\s*$/i, '').trimEnd();
    if (body.length < 40) return;
    var cp = document.createElement('div'); cp.className = 'hl541-cp';
    var h = document.createElement('div'); h.className = 'hl541-cp-h';
    var lg = document.createElement('span'); lg.className = 'hl541-lang'; lg.textContent = hit.lang + ' - detected by content';
    var cb = document.createElement('button'); cb.className = 'hl541-copy'; cb.type = 'button';
    cb.setAttribute('aria-label', 'copy the code'); cb.textContent = 'COPY';
    h.appendChild(lg); h.appendChild(cb);
    var pre = document.createElement('pre'); pre.className = 'hl541-cp-b';
    pre.textContent = body;
    cp.appendChild(h); cp.appendChild(pre);
    (row.querySelector('.lbody') || row).appendChild(cp);
    cb.addEventListener('click', function () {
      try {
        navigator.clipboard.writeText(body).then(function () { cb.textContent = 'COPIED'; },
          function () { cb.textContent = 'SELECT+COPY'; });
      } catch (e) { cb.textContent = 'SELECT+COPY'; }
    });
    row.dataset.p541 = '1';
    log('code detected by content, panel rendered (' + hit.lang + ', ' + body.length + ' chars)');
  }
  function scan() {
    try {
      var rows = document.querySelectorAll('div.imp');
      for (var i = 0; i < rows.length; i++) render(rows[i]);
    } catch (e) {}
  }
  var pending = null;
  function arm() {
    injectStyle();
    scan();
    try {
      new MutationObserver(function () {
        if (!pending) pending = setTimeout(function () { pending = null; scan(); }, 300);
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) { log('watcher failed: ' + e.message); }
    log('code detect v2 armed');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', arm);
  } else { arm(); }
  log('loaded, code detect v2 waiting');
})();
