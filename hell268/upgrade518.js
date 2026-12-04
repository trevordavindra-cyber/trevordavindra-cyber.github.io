/* ILLUMINATI upgrade #518: hl518-serverfleet (v19.215)
   THE SERVER FLEET. Trevor's real servers, free tier, no card.
   1) Loads the live fleet registry (../servers/fleet.json) fresh every
      boot, so new servers come online without a new build.
   2) window.askFleet(user): races up to 3 fleet server lanes at once,
      first good answer wins, round-robin over healthy lanes, dead
      lanes marked down for 60s.
   3) Joins the main race: wraps askOmni so the fleet competes with the
      forge and cloud brains. Nothing removed, single-brain mode safe.
   4) Boot report: fleet lane count in the feed. 0 lanes = quiet, zero
      behavior change.
   Guard: __HL518. Nothing removed.
*/
(function () {
  if (window.__HL518) return; window.__HL518 = true;

  var FLEET = { urls: [], healthy: {}, i: 0, loaded: false };

  function feedNote(msg, kind) {
    try { if (typeof window.feed === 'function') window.feed('FLEET :: ' + msg, kind || 'live'); } catch (e) {}
    try { console.log('[hl518] ' + msg); } catch (e2) {}
  }

  function loadFleet() {
    var url = '../servers/fleet.json';
    try {
      fetch(url, { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j || !Array.isArray(j.servers)) return;
          FLEET.urls = j.servers.filter(function (s) { return s && s.url; }).map(function (s) { return s.url; });
          FLEET.loaded = true;
          try { if (FLEET.urls.length) feedNote(FLEET.urls.length + ' server lanes online'); } catch (e3) {}
        })
        ['catch'](function () {});
    } catch (e) {}
  }
  loadFleet();
  /* re-check every 5 min so new servers join mid-session */
  setInterval(loadFleet, 300000);

  function pick3() {
    var out = [], n = FLEET.urls.length;
    if (!n) return out;
    for (var k = 0; k < 3 && out.length < n; k++) {
      var u = FLEET.urls[(FLEET.i + k) % n];
      var down = FLEET.healthy[u];
      if (down && (Date.now() - down) < 60000) continue;
      out.push(u);
    }
    FLEET.i = (FLEET.i + out.length) % Math.max(n, 1);
    return out;
  }

  function laneOnce(url, user) {
    return new Promise(function (res) {
      var ctl = null; try { ctl = new AbortController(); } catch (e0) {}
      var t = setTimeout(function () { try { ctl && ctl.abort(); } catch (e) {} }, 30000);
      fetch(url.replace(/\/+$/, '') + '/v1/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: String(user || '') }] }),
        signal: ctl ? ctl.signal : undefined
      })
        .then(function (r) {
          clearTimeout(t);
          if (!r.ok) { FLEET.healthy[url] = Date.now(); return null; }
          return r.json();
        })
        .then(function (j) {
          if (!j) return res(null);
          var c = null;
          try { c = j.choices[0].message.content; } catch (e1) { c = null; }
          if (!c || String(c).trim().length < 1) return res(null);
          res(String(c));
        })
        ['catch'](function () { clearTimeout(t); FLEET.healthy[url] = Date.now(); res(null); });
    });
  }

  function isRefuse(t) { try { return REFUSE.test(String(t || '').trim().slice(0, 80)); } catch (e) { return false; } }

  function firstGood(ps) {
    return new Promise(function (res) {
      var n = ps.length, vals = [], got = 0, done = false;
      for (var i = 0; i < n; i++) vals.push(null);
      function check() {
        if (done) return;
        for (var k = 0; k < n; k++) { if (vals[k] && !isRefuse(vals[k])) { done = true; res(vals[k]); return; } }
        if (got >= n) { done = true; for (var j = 0; j < n; j++) { if (vals[j]) { res(vals[j]); return; } } res(null); }
      }
      ps.forEach(function (p, i2) {
        Promise.resolve(p).then(function (v) { vals[i2] = v; got++; check(); }, function () { vals[i2] = null; got++; check(); });
      });
    });
  }

  window.askFleet = function (user) {
    var lanes = pick3();
    if (!lanes.length) return Promise.resolve(null);
    return firstGood(lanes.map(function (u) { return laneOnce(u, user); }));
  };

  /* join the main race without touching hl332's internals */
  var innerAsk = window.askOmni;
  if (typeof innerAsk === 'function') {
    window.askOmni = function (user) {
      if (!FLEET.loaded || !FLEET.urls.length) return innerAsk.call(this, user);
      var fleetP = Promise.resolve(window.askFleet(user))['catch'](function () { return null; });
      var mainP = null;
      try { mainP = Promise.resolve(innerAsk.call(this, user)); } catch (e2) { mainP = null; }
      if (!mainP) return fleetP;
      return firstGood([fleetP, mainP['catch'](function () { return null; })]).then(function (ans) {
        if (ans == null) return Promise.resolve(mainP);
        feedNote('server fleet lane won the race', 'live');
        return ans;
      });
    };
  }

  try { console.log('[hl518] server fleet online: registry polling, lane racing armed'); } catch (e4) {}
})();
