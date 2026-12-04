/* ILLUMINATI upgrade #513: hl513-menu (v19.212)
   THE ASK: "Start upgrading the website" - quick-action menu.
   MENU button in the left dock opens a small action sheet:
   swarm panel, memory vault, copy last reply, and export report (a .txt
   with the swarm stats, call log and pinned vault facts). Every action
   runs on this device, nothing is uploaded anywhere.
   Guard: __HL513 */
(function () {
  if (window.__HL513) return; window.__HL513 = true;
  var css = document.createElement('style'); css.id = 'hl513-css';
  css.textContent =
    '.hlx-menu{position:fixed;left:56px;top:50%;transform:translateY(-50%);z-index:2147483360;display:none;flex-direction:column;gap:6px;background:rgba(7,7,13,.9);border:1px solid rgba(0,229,255,.33);border-radius:10px;padding:10px;font:12px monospace;box-shadow:0 0 16px rgba(0,229,255,.2)}' +
    '.hlx-menu.open{display:flex}' +
    '.hlx-mi{background:#0a0a14;color:#cfefff;border:1px solid rgba(0,229,255,.27);border-radius:6px;padding:8px 12px;font:12px monospace;cursor:pointer;text-align:left;white-space:nowrap}' +
    '.hlx-mi:hover{border-color:#7df9ff;color:#7df9ff}';
  (document.head || document.documentElement).appendChild(css);
  var menu = document.createElement('div'); menu.className = 'hlx-menu'; menu.id = 'hlx-menu';
  menu.innerHTML =
    '<button class="hlx-mi" data-act="swarm">SWARM PANEL</button>' +
    '<button class="hlx-mi" data-act="vault">MEMORY VAULT</button>' +
    '<button class="hlx-mi" data-act="copy">COPY LAST REPLY</button>' +
    '<button class="hlx-mi" data-act="export">EXPORT REPORT</button>' +
    '<button class="hlx-mi" data-act="close">CLOSE</button>';
  function mount() {
    if (!document.getElementById('hlx-menu')) {
      (document.body || document.documentElement).appendChild(menu);
      var dock = document.getElementById('hlx-dock');
      if (dock) {
        var b = document.createElement('button'); b.className = 'hlx-fab'; b.id = 'hlx-fab-menu'; b.textContent = 'MENU'; b.title = 'Quick actions';
        b.addEventListener('click', function () { menu.classList.toggle('open'); });
        dock.appendChild(b);
      }
    }
  }
  function lastReplyText() {
    var S = window.__HL_SWARM || {};
    var txt = S.lastReply || '';
    if (window.__HL_EXTRACT_REPLY) { var e = window.__HL_EXTRACT_REPLY(txt); if (e) return e; }
    return txt.slice(0, 2000);
  }
  menu.addEventListener('click', function (ev) {
    var act = ev.target && ev.target.getAttribute ? ev.target.getAttribute('data-act') : null;
    if (!act) return;
    if (act === 'swarm') { menu.classList.remove('open'); if (window.__HL_SWARM_TOGGLE) window.__HL_SWARM_TOGGLE(); }
    else if (act === 'vault') { menu.classList.remove('open'); if (window.__HL_VAULT_TOGGLE) window.__HL_VAULT_TOGGLE(); }
    else if (act === 'copy') {
      var t = lastReplyText();
      if (t && navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(function () { if (window.__HL_TOAST) window.__HL_TOAST('last reply copied'); }, function () { if (window.__HL_TOAST) window.__HL_TOAST('copy blocked'); }); }
      else if (window.__HL_TOAST) window.__HL_TOAST(t ? 'no clipboard access' : 'no reply yet');
    } else if (act === 'export') {
      var S = window.__HL_SWARM || { stats: {}, log: [] };
      var out = 'ILLUMINATI swarm report - ' + new Date().toISOString() + '\n\n';
      for (var k in S.stats) { var st = S.stats[k]; out += st.name + ': ' + st.hits + ' calls, ok ' + st.ok + ', err ' + st.err + ', last ' + st.msLast + 'ms, best ' + st.msBest + 'ms\n'; }
      out += '\nCALL LOG\n';
      for (var i = 0; i < (S.log || []).length; i++) { var L = S.log[i]; out += new Date(L.t).toISOString() + ' ' + L.brain + ' status ' + L.status + ' ' + L.ms + 'ms\n'; }
      try {
        var v = JSON.parse(localStorage.getItem('hl_mem_vault_v1') || '[]');
        if (v.length) { out += '\nPINNED FACTS\n'; for (var j = 0; j < v.length; j++) out += '- ' + v[j].text + '\n'; }
      } catch (e2) {}
      var blob = new Blob([out], { type: 'text/plain' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'illuminati-report.txt';
      document.body.appendChild(a); a.click(); setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 800);
      menu.classList.remove('open');
      if (window.__HL_TOAST) window.__HL_TOAST('report exported');
    } else if (act === 'close') { menu.classList.remove('open'); }
  });
  var n = 0; var t2 = setInterval(function () { n++; if (document.getElementById('hlx-dock') || n > 50) { clearInterval(t2); mount(); } }, 200);
  try { console.log('[hl513] quick menu online: swarm, vault, copy, export'); } catch (e3) {}
})();
