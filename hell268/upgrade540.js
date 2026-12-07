/* upgrade540 v1 — PROTOTYPE MODE (v19.262)
   Trevor's rule (Dec 6 2026, m1263): when someone asks the AI to build them a website,
   the chat gets an OPEN PROTOTYPE button that runs the site live and clickable.
   Client-side only: no relays, no uploads, no accounts. The html block in the answer
   renders in a full-screen sandboxed iframe (srcdoc) with a CLOSE button and an
   OPEN IN NEW TAB fallback via blob URL. */
(function () {
  var CSS = '.hl540-bar{margin:10px 0;display:flex;gap:10px;align-items:center}' +
    '.hl540-open{cursor:pointer;padding:8px 16px;border:1px solid rgba(212,175,55,.55);border-radius:6px;background:rgba(212,175,55,.12);color:#d4af37;font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-family:inherit}' +
    '.hl540-open:active{background:rgba(212,175,55,.28)}' +
    '.hl540-newtab{cursor:pointer;padding:8px 12px;border:1px solid rgba(212,175,55,.30);border-radius:6px;background:transparent;color:#d4af37;font-size:11px;letter-spacing:.10em;text-transform:uppercase;font-family:inherit}' +
    '.hl540-note{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#8a8570}' +
    '.hl540-ov{position:fixed;inset:0;z-index:2147483000;background:#050506;display:flex;flex-direction:column}' +
    '.hl540-ov-h{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:#0b0b0d;border-bottom:1px solid rgba(212,175,55,.35)}' +
    '.hl540-ov-t{color:#d4af37;font-size:12px;letter-spacing:.14em;text-transform:uppercase}' +
    '.hl540-ov-x{cursor:pointer;padding:4px 14px;border:1px solid rgba(212,175,55,.45);border-radius:5px;background:transparent;color:#d4af37;font-size:11px;letter-spacing:.08em;text-transform:uppercase}' +
    '.hl540-ov-b{flex:1;border:0;width:100%;background:#fff}';
  function injectStyle() {
    if (!document.getElementById('hl540-style')) {
      var st = document.createElement('style'); st.id = 'hl540-style'; st.textContent = CSS;
      document.head.appendChild(st);
    }
  }
  function log(m) { try { console.log('[HL540] ' + m); } catch (e) {} }

  /* pull every fenced code block from a row's text */
  function blocks(t) {
    var out = [], re = /```([a-zA-Z0-9+#.]*)\n([\s\S]*?)```/g, m;
    while ((m = re.exec(t))) out.push({ lang: (m[1] || '').toLowerCase(), body: m[2] });
    return out;
  }
  function isSite(b) {
    if (b.lang.indexOf('htm') !== 0 && b.lang !== 'xml' && b.lang !== '') return false;
    var x = b.body.toLowerCase();
    return x.indexOf('<!doctype html') !== -1 || (x.indexOf('<html') !== -1 && x.indexOf('</html>') !== -1);
  }
  function grabText(row) {
    var q = row.querySelector('.lbody') || row;
    return q.textContent || '';
  }
  var SITE_ASKS = /(build|make|create|design)\b[^.?!]{0,60}(website|web ?site|web ?page|site|landing page|homepage|html page)|\/site\b|\/website\b/i;
  function askWasSite(row) {
    try { return SITE_ASKS.test(row.dataset && row.dataset.q || ''); } catch (e) { return false; }
  }

  function openProto(html) {
    try {
      var ov = document.createElement('div'); ov.className = 'hl540-ov';
      var h = document.createElement('div'); h.className = 'hl540-ov-h';
      var t = document.createElement('div'); t.className = 'hl540-ov-t'; t.textContent = 'PROTOTYPE';
      var x = document.createElement('button'); x.className = 'hl540-ov-x'; x.type = 'button';
      x.setAttribute('aria-label', 'close prototype'); x.textContent = 'CLOSE';
      h.appendChild(t); h.appendChild(x);
      var fr = document.createElement('iframe'); fr.className = 'hl540-ov-b';
      fr.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals allow-popups allow-same-origin');
      ov.appendChild(h); ov.appendChild(fr);
      document.body.appendChild(ov);
      fr.srcdoc = html;
      x.addEventListener('click', function () { try { ov.remove(); } catch (e) {} });
      return ov;
    } catch (e) { log('overlay failed: ' + e.message); }
  }

  function render(row) {
    if (row.dataset.p540) return; row.dataset.p540 = '1';
    var txt = grabText(row);
    var bs = blocks(txt);
    var site = null;
    for (var i = 0; i < bs.length; i++) { if (isSite(bs[i])) { site = bs[i]; break; } }
    if (!site) return; /* no website in this answer */
    var bar = document.createElement('div'); bar.className = 'hl540-bar';
    var b1 = document.createElement('button'); b1.className = 'hl540-open'; b1.type = 'button';
    b1.setAttribute('aria-label', 'open live prototype of the built website');
    b1.textContent = 'OPEN PROTOTYPE';
    var b2 = document.createElement('button'); b2.className = 'hl540-newtab'; b2.type = 'button';
    b2.textContent = 'NEW TAB';
    var n = document.createElement('span'); n.className = 'hl540-note'; n.textContent = 'runs live, clickable';
    bar.appendChild(b1); bar.appendChild(b2); bar.appendChild(n);
    (row.querySelector('.lbody') || row).appendChild(bar);
    b1.addEventListener('click', function () { openProto(site.body); });
    b2.addEventListener('click', function () {
      try {
        var bl = new Blob([site.body], { type: 'text/html' });
        var u = URL.createObjectURL(bl);
        window.open(u, '_blank');
      } catch (e) { openProto(site.body); }
    });
    if (!row.dataset.cp540Logged) { row.dataset.cp540Logged = '1'; log('prototype button rendered in a chat row'); }
  }

  function scan() {
    try {
      var rows = document.querySelectorAll('div.line.imp, div.imp');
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
    log('prototype mode armed');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', arm);
  } else { arm(); }
  log('loaded, prototype mode waiting');
})();
