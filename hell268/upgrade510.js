/* ILLUMINATI upgrade #510: hl510-brainswarm (v19.212)
   THE ASK: "Start upgrading the website" - brain swarm status board.
   Real telemetry only, additive, nothing existing touched:
   1. Wraps window.fetch to watch the relay calls the site already makes
      (text.pollinations.ai and aihorde.net) and keeps live stats: calls,
      ok/err, last + best + average reply time, plus the free-tier 45s
      cooldown countdown.
   2. A neon BRAIN SWARM panel opens from the left-edge dock: the two live
      brains with their real numbers, the eight key brains shown honestly
      as sleeping until their keys land in Wajo, and the cooldown readout.
   3. Shares the feed with later upgrades via window.__HL_SWARM
      (stats, log, onResponse hooks) and a shared toast helper.
   Guard: __HL510 */
(function () {
  if (window.__HL510) return; window.__HL510 = true;
  var S = window.__HL_SWARM = window.__HL_SWARM || {
    stats: {}, log: [], hooks: { onResponse: [] }, lastRelayAttempt: 0, lastReply: '', lastReplyAt: 0
  };
  function stat(id, name, live) {
    if (!S.stats[id]) S.stats[id] = { id: id, name: name, live: live, hits: 0, ok: 0, err: 0, msTotal: 0, msLast: 0, msBest: 0, lastAt: 0, lastOkAt: 0 };
    return S.stats[id];
  }
  var RELAY = stat('relay', 'RELAY openai-fast', true);
  var HORDE = stat('horde', 'HORDE pool', true);
  var SLEEPING = [['openrouter', 'OPENROUTER'], ['groq', 'GROQ'], ['cerebras', 'CEREBRAS'], ['mistral', 'MISTRAL'], ['together', 'TOGETHER'], ['cohere', 'COHERE'], ['huggingface', 'HUGGING FACE'], ['github', 'GITHUB MODELS']];
  function fire(kind, data) {
    var hs = (S.hooks[kind] || []); for (var i = 0; i < hs.length; i++) { try { hs[i](data); } catch (e) {} }
  }
  S.fire = fire;
  var of = window.fetch;
  window.fetch = function () {
    var args = Array.prototype.slice.call(arguments);
    var url = ''; try { url = String((args[0] && args[0].url) || args[0] || ''); } catch (e) {}
    var isRelay = url.indexOf('text.pollinations.ai') > -1;
    var isHorde = url.indexOf('aihorde.net') > -1;
    if ((!isRelay && !isHorde) || typeof of !== 'function') { return of ? of.apply(this, args) : Promise.reject(new Error('no fetch')); }
    var t0 = Date.now(); if (isRelay) S.lastRelayAttempt = t0;
    var st = isRelay ? RELAY : HORDE;
    var p;
    try { p = of.apply(this, args); } catch (e0) { st.err++; return Promise.reject(e0); }
    p.then(function (r) {
      var ms = Date.now() - t0;
      st.hits++; st.msLast = ms; st.msTotal += ms; if (!st.msBest || ms < st.msBest) st.msBest = ms; st.lastAt = Date.now();
      if (r && r.ok) { st.ok++; st.lastOkAt = Date.now(); } else { st.err++; }
      S.log.push({ t: Date.now(), brain: st.id, status: r ? r.status : 0, ms: ms });
      if (S.log.length > 200) S.log.shift();
      try {
        if (r && r.clone) {
          r.clone().text().then(function (txt) {
            S.lastReply = txt; S.lastReplyAt = Date.now();
            fire('response', { brain: st.id, ok: !!(r && r.ok), text: txt });
          })['catch'](function () {});
        }
      } catch (e2) {}
    })['catch'](function () {
      var ms = Date.now() - t0; st.err++;
      S.log.push({ t: Date.now(), brain: st.id, status: 0, ms: ms }); if (S.log.length > 200) S.log.shift();
      fire('response', { brain: st.id, ok: false, text: '' });
    });
    return p;
  };
  try {
    var saved = JSON.parse(localStorage.getItem('hl_swarm_stats_v1') || 'null');
    if (saved && saved.stats) {
      for (var k in saved.stats) {
        if (S.stats[k]) { for (var f in saved.stats[k]) { S.stats[k][f] = saved.stats[k][f]; } }
      }
      S.stats.relast = null;
      S.stats.relay.lastAt = 0; S.stats.relay.lastOkAt = 0;
      S.stats.horde.lastAt = 0; S.stats.horde.lastOkAt = 0;
    }
  } catch (eS) {}
  setInterval(function () { try { localStorage.setItem('hl_swarm_stats_v1', JSON.stringify({ stats: S.stats })); } catch (eW) {} }, 30000);
  window.__HL_TOAST = window.__HL_TOAST || function (msg) {
    try {
      var t = document.getElementById('hlx-toast');
      if (!t) {
        t = document.createElement('div'); t.id = 'hlx-toast';
        t.setAttribute('style', 'position:fixed;left:50%;bottom:84px;transform:translateX(-50%);background:#0a0a12;color:#7df9ff;border:1px solid rgba(0,229,255,.33);font:12px/1.4 monospace;padding:8px 12px;border-radius:8px;z-index:2147483400;box-shadow:0 0 12px rgba(0,229,255,.27);max-width:80vw;transition:opacity .3s;opacity:0;pointer-events:none');
        (document.body || document.documentElement).appendChild(t);
      }
      t.textContent = msg; t.style.opacity = '1';
      clearTimeout(window.__HL_TOAST_T); window.__HL_TOAST_T = setTimeout(function () { t.style.opacity = '0'; }, 2600);
    } catch (e) {}
  };
  var css = document.createElement('style'); css.id = 'hl510-css';
  css.textContent =
    '.hlx-dock{position:fixed;left:8px;top:50%;transform:translateY(-50%);z-index:2147483200;display:flex;flex-direction:column;gap:8px}' +
    '.hlx-fab{width:40px;height:40px;border-radius:50%;background:#07070d;color:#7df9ff;border:1px solid rgba(0,229,255,.4);font:9px/1 monospace;letter-spacing:.5px;box-shadow:0 0 10px rgba(0,229,255,.2), inset 0 0 6px rgba(0,229,255,.13);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent}' +
    '.hlx-fab:active{transform:scale(.94)}' +
    '.hlx-fab.on{border-color:#ff2bd6;color:#ff2bd6;box-shadow:0 0 12px rgba(255,43,214,.33)}' +
    '.hlx-fab.warn{border-color:#ffb020;color:#ffb020;box-shadow:0 0 12px rgba(255,176,32,.27)}' +
    '.hlx-fab.live{border-color:#39ff88;color:#39ff88;box-shadow:0 0 12px rgba(57,255,136,.33)}' +
    '.hlx-panel{position:fixed;top:0;right:0;height:100%;width:min(340px,88vw);background:rgba(5,5,10,.8);border-left:1px solid rgba(0,229,255,.27);z-index:2147483300;transform:translateX(105%);transition:transform .25s;overflow-y:auto;padding:14px;font:12px/1.5 monospace;color:#cfefff}' +
    '.hlx-panel.open{transform:translateX(0)}' +
    '.hlx-panel h2{font-size:14px;letter-spacing:2px;color:#7df9ff;margin:6px 0 10px;text-shadow:0 0 8px rgba(0,229,255,.53)}' +
    '.hlx-row{border:1px solid rgba(0,229,255,.13);border-radius:8px;padding:8px;margin-bottom:8px;background:rgba(10,10,20,.67)}' +
    '.hlx-row .nm{color:#7df9ff;font-weight:bold}' +
    '.hlx-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;vertical-align:middle}' +
    '.hlx-dot.g{background:#39ff88;box-shadow:0 0 6px #39ff88}.hlx-dot.a{background:#ffb020;box-shadow:0 0 6px #ffb020}.hlx-dot.x{background:#555}' +
    '.hlx-meta{color:#8ab8c8;font-size:11px}' +
    '.hlx-sleep{opacity:.55;border-style:dashed}' +
    '.hlx-cd{margin:10px 0;padding:8px;border:1px solid rgba(255,43,214,.33);border-radius:8px;color:#ff2bd6;background:rgba(10,5,18,.67)}' +
    '@keyframes hlx-glow{0%{box-shadow:0 0 4px rgba(0,229,255,.2)}50%{box-shadow:0 0 22px rgba(0,229,255,.87)}100%{box-shadow:0 0 10px rgba(0,229,255,.2)}}' +
    '.hlx-pulse{animation:hlx-glow .6s ease-out 1}';
  (document.head || document.documentElement).appendChild(css);
  var dock = document.createElement('div'); dock.className = 'hlx-dock'; dock.id = 'hlx-dock';
  var bSwarm = document.createElement('button'); bSwarm.className = 'hlx-fab'; bSwarm.id = 'hlx-fab-swarm'; bSwarm.textContent = 'SWARM'; bSwarm.title = 'Brain swarm status';
  dock.appendChild(bSwarm);
  function mount() {
    if (!document.getElementById('hlx-dock')) {
      (document.body || document.documentElement).appendChild(dock);
      (document.body || document.documentElement).appendChild(panel);
    }
  }
  var panel = document.createElement('div'); panel.className = 'hlx-panel'; panel.id = 'hlx-swarm-panel';
  panel.innerHTML = '<h2>BRAIN SWARM</h2><div id="hlx-swarm-rows"></div><div class="hlx-cd" id="hlx-swarm-cd">FREE WINDOW: --</div><div class="hlx-meta">telemetry from the site\'s own relay calls - the sleeping brains wake as their keys land in wajo</div>';
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  window.__HL_SWARM_TOGGLE = function () { panel.classList.toggle('open'); render(); };
  bSwarm.addEventListener('click', window.__HL_SWARM_TOGGLE);
  function dot(st) {
    var now = Date.now();
    if (st.lastOkAt && now - st.lastOkAt < 120000) return 'g';
    if (st.lastAt && now - st.lastAt < 120000) return 'a';
    return 'x';
  }
  function render() {
    if (!panel.classList.contains('open')) return;
    var rows = document.getElementById('hlx-swarm-rows'); if (!rows) return;
    var html = '';
    var live = [RELAY, HORDE];
    for (var i = 0; i < live.length; i++) {
      var st = live[i]; var avg = st.hits ? Math.round(st.msTotal / st.hits) : 0;
      html += '<div class="hlx-row"><span class="hlx-dot ' + dot(st) + '"></span><span class="nm">' + st.name + '</span>' +
        '<div class="hlx-meta">' + st.hits + ' calls - ok ' + st.ok + ' - err ' + st.err + ' - last ' + (st.msLast ? st.msLast + 'ms' : '--') + ' - best ' + (st.msBest ? st.msBest + 'ms' : '--') + ' - avg ' + (avg ? avg + 'ms' : '--') + '</div></div>';
    }
    for (var j = 0; j < SLEEPING.length; j++) {
      html += '<div class="hlx-row hlx-sleep"><span class="hlx-dot x"></span><span class="nm">' + SLEEPING[j][1] + '</span><div class="hlx-meta">sleeping - not wired into the site yet</div></div>';
    }
    rows.innerHTML = html;
    var cd = document.getElementById('hlx-swarm-cd');
    if (cd) {
      var left = 45000 - (Date.now() - (S.lastRelayAttempt || 0));
      cd.textContent = left > 0 ? ('FREE WINDOW: COOLING - ' + Math.ceil(left / 1000) + 's') : 'FREE WINDOW: OPEN';
    }
  }
  setInterval(render, 1000);
  window.__HL_SWARM_UI = { render: render, panel: panel };
  try { console.log('[hl510] brain swarm online: relay + horde telemetry live, panel on the left dock'); } catch (e3) {}
})();
