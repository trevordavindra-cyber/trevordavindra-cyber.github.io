/* ILLUMINATI upgrade #512: hl512-memoryvault (v19.212)
   THE ASK: "Start upgrading the website" - a memory vault for the AI.
   1. MEM button in the left dock opens the VAULT: pin facts the AI should
      always know. Saved on this device (localStorage), searchable, each
      fact removable. Nothing leaves the device, no new accounts, no keys.
   2. Every chat request the site already sends through its relay gets the
      pinned facts quietly attached as extra context before it leaves.
      Same endpoint, same model, same racing - the relay path is untouched.
   Guard: __HL512 */
(function () {
  if (window.__HL512) return; window.__HL512 = true;
  var KEY = 'hl_mem_vault_v1';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify(v.slice(-50))); } catch (e2) {} }
  function facts() { return load(); }
  function add(text) {
    var t = String(text || '').trim(); if (!t) return false;
    var v = load(); v.push({ id: 'f' + Date.now(), text: t.slice(0, 200), ts: Date.now() }); save(v); render(); return true;
  }
  function del(id) { save(load().filter(function (f) { return f.id !== id; })); render(); }
  window.__HL_VAULT_ADD = add;
  var of = window.fetch;
  window.fetch = function () {
    var args = Array.prototype.slice.call(arguments);
    try {
      if (!of) throw 0;
      var url = String((args[0] && args[0].url) || args[0] || '');
      var opt = args[1] || {};
      var fs = facts();
      if (/text\.pollinations\.ai/.test(url) && String(opt.method || 'GET').toUpperCase() === 'POST' && typeof opt.body === 'string' && opt.body.indexOf('"messages"') > -1 && fs.length) {
        var body = JSON.parse(opt.body);
        if (body && Array.isArray(body.messages)) {
          var ctx = '';
          for (var i = 0; i < fs.length && ctx.length < 480; i++) ctx += '- ' + fs[i].text + '\n';
          if (ctx) {
            var extra = 'Pinned memory vault facts about the user (always respect them):\n' + ctx;
            if (body.messages.length && body.messages[0] && body.messages[0].role === 'system') {
              body.messages[0].content = String(body.messages[0].content || '') + '\n' + extra;
            } else {
              body.messages.unshift({ role: 'system', content: extra });
            }
            var o2 = {}; for (var k2 in opt) o2[k2] = opt[k2]; o2.body = JSON.stringify(body);
            args[1] = o2;
            try { console.log('[hl512] vault: pinned facts attached to relay request'); } catch (eL) {}
          }
        }
      }
    } catch (e) {}
    return of.apply(this, args);
  };
  var css = document.createElement('style'); css.id = 'hl512-css';
  css.textContent =
    '.hlx-modal{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:2147483350;display:none;align-items:center;justify-content:center;padding:16px}' +
    '.hlx-modal.open{display:flex}' +
    '.hlx-card{width:min(420px,94vw);max-height:80vh;overflow:auto;background:rgba(7,7,13,.85);border:1px solid rgba(255,43,214,.33);border-radius:12px;padding:12px;font:12px/1.5 monospace;color:#cfefff;box-shadow:0 0 24px rgba(255,43,214,.2)}' +
    '.hlx-card h2{font-size:14px;letter-spacing:2px;color:#ff2bd6;margin:2px 0 10px;text-shadow:0 0 8px rgba(255,43,214,.53)}' +
    '.hlx-card textarea,.hlx-card input{width:100%;box-sizing:border-box;background:#05050a;color:#cfefff;border:1px solid rgba(0,229,255,.27);border-radius:6px;padding:8px;font:12px monospace;margin-bottom:8px}' +
    '.hlx-btn{background:#0a0a14;color:#7df9ff;border:1px solid rgba(0,229,255,.4);border-radius:6px;padding:6px 12px;font:11px monospace;cursor:pointer}' +
    '.hlx-vrow{display:flex;justify-content:space-between;gap:8px;align-items:flex-start;border:1px solid rgba(0,229,255,.13);border-radius:8px;padding:6px 8px;margin-bottom:6px;background:rgba(10,10,20,.67)}' +
    '.hlx-vdel{background:none;border:none;color:#ff5555;font:13px monospace;cursor:pointer;padding:0 4px}';
  (document.head || document.documentElement).appendChild(css);
  var modal = document.createElement('div'); modal.className = 'hlx-modal'; modal.id = 'hlx-vault-modal';
  modal.innerHTML = '<div class="hlx-card"><h2>MEMORY VAULT</h2>' +
    '<textarea id="hlx-vault-in" rows="3" placeholder="pin a fact the AI should always know..."></textarea>' +
    '<button class="hlx-btn" id="hlx-vault-add">ADD FACT</button>' +
    '<input id="hlx-vault-q" placeholder="search...">' +
    '<div id="hlx-vault-list"></div>' +
    '<div style="text-align:right;margin-top:8px"><button class="hlx-btn" id="hlx-vault-close">CLOSE</button></div></div>';
  function mount() {
    if (!document.getElementById('hlx-vault-modal')) {
      (document.body || document.documentElement).appendChild(modal);
      var dock = document.getElementById('hlx-dock');
      if (dock) {
        var b = document.createElement('button'); b.className = 'hlx-fab'; b.id = 'hlx-fab-mem'; b.textContent = 'MEM'; b.title = 'Memory vault';
        b.addEventListener('click', window.__HL_VAULT_TOGGLE);
        dock.appendChild(b);
      }
    }
  }
  function render() {
    var list = document.getElementById('hlx-vault-list'); if (!list) return;
    var q = (document.getElementById('hlx-vault-q') || {}).value || '';
    var v = load(); var html = '';
    for (var i = v.length - 1; i >= 0; i--) {
      if (q && v[i].text.toLowerCase().indexOf(String(q).toLowerCase()) === -1) continue;
      html += '<div class="hlx-vrow"><span>' + esc(v[i].text) + '</span><button class="hlx-vdel" data-id="' + v[i].id + '">x</button></div>';
    }
    list.innerHTML = html || '<div class="hlx-vrow"><span>no facts pinned yet - add one above</span></div>';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  window.__HL_VAULT_TOGGLE = function () {
    modal.classList.toggle('open');
    if (modal.classList.contains('open')) { render(); var inp = document.getElementById('hlx-vault-in'); if (inp) inp.focus(); }
  };
  modal.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t.id === 'hlx-vault-add') { var inp = document.getElementById('hlx-vault-in'); if (add(inp.value)) { inp.value = ''; if (window.__HL_TOAST) window.__HL_TOAST('fact pinned'); } }
    else if (t.id === 'hlx-vault-close' || t === modal) { modal.classList.remove('open'); }
    else if (t.className === 'hlx-vdel') { del(t.getAttribute('data-id')); }
  });
  var n = 0; var t2 = setInterval(function () { n++; if (document.getElementById('hlx-dock') || n > 50) { clearInterval(t2); mount(); } }, 200);
  try { console.log('[hl512] memory vault online: pin facts, they ride along on every relay request'); } catch (e3) {}
})();
