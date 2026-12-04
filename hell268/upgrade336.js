/* ILLUMINATI upgrade #336: hl336-pulse (v19.210)
   THE ASK: "Start upgrading the website" - swarm life signs.
   1. When a brain answers, the dock buttons and the open panels flash one
      short neon pulse so you can see the swarm breathe even with the
      panel closed.
   2. The SWARM button carries the live state ring: green when a brain is
      answering, amber while a call is in the air, plain when idle.
   3. Boot selftest: one console line confirming every new upgrade came
      up. Guard: __HL336 */
(function () {
  if (window.__HL336) return; window.__HL336 = true;
  var css = document.createElement('style'); css.id = 'hl336-css';
  css.textContent =
    '@keyframes hlx-pulse2{0%{box-shadow:0 0 2px rgba(57,255,136,.2)}45%{box-shadow:0 0 26px rgba(57,255,136,.87)}100%{box-shadow:0 0 10px rgba(0,229,255,.2)}}' +
    '.hlx-fab.hlx-firing{animation:hlx-pulse2 .7s ease-out 1}';
  (document.head || document.documentElement).appendChild(css);
  function pulse() {
    var dock = document.getElementById('hlx-dock'); if (!dock) return;
    var kids = dock.children;
    for (var i = 0; i < kids.length; i++) {
      kids[i].classList.remove('hlx-firing');
      void kids[i].offsetWidth;
      kids[i].classList.add('hlx-firing');
    }
    var p = document.getElementById('hlx-swarm-panel');
    if (p) { p.classList.remove('hlx-pulse'); void p.offsetWidth; p.classList.add('hlx-pulse'); }
  }
  function waitSwarm(cb) { var n = 0; var t = setInterval(function () { n++; if (window.__HL_SWARM) { clearInterval(t); cb(); } else if (n > 100) clearInterval(t); }, 100); }
  waitSwarm(function () {
    try { window.__HL_SWARM.hooks.onResponse.push(function (d) { if (d && d.ok) pulse(); }); } catch (e) {}
  });
  setInterval(function () {
    var b = document.getElementById('hlx-fab-swarm'); if (!b) return;
    var S = window.__HL_SWARM; if (!S || !S.stats || !S.stats.relay) return;
    var now = Date.now();
    var st = S.stats.relay;
    var cls = 'hlx-fab';
    if (st.lastOkAt && now - st.lastOkAt < 120000) cls += ' live';
    else if (st.lastAt && now - st.lastAt < 120000) cls += ' warn';
    if (b.className !== cls) b.className = cls;
  }, 1000);
  setTimeout(function () {
    var up = [window.__HL332, window.__HL333, window.__HL334, window.__HL335, window.__HL336];
    var names = ['swarm', 'voice', 'vault', 'menu', 'pulse'];
    var line = '[hl336] boot selftest:';
    for (var i = 0; i < up.length; i++) line += ' ' + names[i] + '=' + (up[i] ? 'up' : 'DOWN');
    try { console.log(line); } catch (e2) {}
  }, 3000);
  try { console.log('[hl336] pulse online: the dock breathes when a brain answers'); } catch (e3) {}
})();
