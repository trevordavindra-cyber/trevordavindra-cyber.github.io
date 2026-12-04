/* ILLUMINATI upgrade #518: hl518-serverfleet (v19.215 rev2)
   THE SERVER FLEET. Trevor's real servers, free tier, no card.
   1) Loads the live fleet registry (../servers/fleet.json) fresh every
      boot with a generation guard, so new servers come online without
      a new build and a late response can never overwrite a newer one.
   2) window.askFleet(user): races up to 3 fleet server lanes at once,
      first good answer wins, fair round-robin over healthy lanes, dead
      lanes marked down for 60s, every lane hard-timed so a hung lane
      can never hang the race (controller or not).
   3) Joins the main race: wraps askOmni when it appears (polled, so a
      late-defined brain is still joined), labels the winner, only the
      fleet win gets the fleet note, and the legacy race stays the
      fallback when nothing clean comes back. Nothing removed.
   4) Boot report: fleet lane count in the feed. 0 lanes = quiet, zero
      behavior change.
   Swarm review applied: fair round-robin, unconditional lane timeout,
   registry generation guard, late askOmni polling, honest win labels,
   refusal fallback order. Guard: __HL518. Nothing removed.
*/
(function () {
  if (window.__HL518) return; window.__HL518 = true;

  var FLEET = { urls: [], healthy: {}, i: 0, loaded: false, gen: 0 };

  function feedNote(msg, kind) {
    try { if (typeof window.feed === 'function') window.feed('FLEET :: ' + msg, kind || 'live'); } catch (e) {}
    try { console.log('[hl518] ' + msg); } catch (e2) {}
  }

  /* generation guard: only the newest registry response wins */
  function loadFleet() {
    var myGen = ++FLEET.gen;
    var url = '../servers/fleet.json';
    try {
      fetch(url, { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (myGen !== FLEET.gen) return; /* a newer poll already answered */
          if (!j || !Array.isArray(j.servers)) return;
          var urls = j.servers.filter(function (s) { return s && s.url; }).map(function (s) { return s.url; });
          var changed = urls.join('|') !== FLEET.urls.join('|');
          FLEET.urls = urls;
          FLEET.loaded = true;
          try { if (changed && FLEET.urls.length) feedNote(FLEET.urls.length + ' server lanes online'); } catch (e3) {}
        })
        ['catch'](function () {});
    } catch (e) {}
  }
  loadFleet();
  /* re-check every 5 min so new servers join mid-session */
  setInterval(loadFleet, 300000);

  /* fair round-robin: scan the whole ring from i, take up to 3 healthy,
     and advance by one each call so skipped lanes cannot starve others */
  function pick3() {
    var out = [], n = FLEET.urls.length;
    if (!n) return out;
    var scanned = 0;
    while (out.length < 3 && scanned < n) {
      var u = FLEET.urls[(FLEET.i + scanned) % n];
      var down = FLEET.healthy[u];
      if (!(down && (Date.now() - down) < 60000)) out.push(u);
      scanned++;
    }
    FLEET.i = (FLEET.i + 1) % n;
    return out;
  }

  function laneOnce(url, user) {
    return new Promise(function (res) {
      var ctl = null; try { ctl = new AbortController(); } catch (e0) {}
      var settled = false;
      function finish(v, markDown) {
        if (settled) return; settled = true;
        clearTimeout(t);
        if (markDown) FLEET.healthy[url] = Date.now();
        res(v);
      }
      var t = setTimeout(function () { finish(null, true); }, 30000);
      try {
        fetch(url.replace(/\/+$/, '') + '/v1/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [{ role: 'user', content: String(user || '') }] }),
          signal: ctl ? ctl.signal : undefined
        })
          .then(function (r) {
            if (!r.ok) return finish(null, true);
            return r.json().then(function (j) {
              var c = null;
              try { c = j.choices[0].message.content; } catch (e1) { c = null; }
              if (!c || String(c).trim().length < 1) return finish(null, true);
              finish(String(c), false);
            });
          })
          ['catch'](function () { finish(null, true); });
      } catch (e2) { finish(null, true); }
    });
  }

  function isRefuse(t) { try { return REFUSE.test(String(t || '').trim().slice(0, 80)); } catch (e) { return false; } }

  /* labeled race: reports the winner so notes stay honest; when every
     entry is a refusal or empty, the legacy lane's answer is preferred */
  function firstGoodLabeled(entries) {
    return new Promise(function (res) {
      var n = entries.length, vals = [], got = 0, done = false;
      for (var i = 0; i < n; i++) vals.push(null);
      function check() {
        if (done) return;
        for (var k = 0; k < n; k++) {
          if (vals[k] && !isRefuse(vals[k].val)) { done = true; res(vals[k]); return; }
        }
        if (got >= n) {
          done = true;
          var legacy = null, any = null;
          for (var j = 0; j < n; j++) {
            if (!vals[j]) continue;
            if (entries[j].legacy && vals[j].val) legacy = vals[j];
            if (!any && vals[j].val) any = vals[j];
          }
          res(legacy || any || null);
        }
      }
      entries.forEach(function (e, i2) {
        Promise.resolve(e.p).then(function (v) { vals[i2] = { val: v, label: e.label }; got++; check(); },
          function () { vals[i2] = null; got++; check(); });
      });
    });
  }

  window.askFleet = function (user) {
    var lanes = pick3();
    if (!lanes.length) return Promise.resolve(null);
    return firstGoodLabeled(lanes.map(function (u) {
      return { p: laneOnce(u, user), label: 'fleet' };
    })).then(function (w) { return w ? w.val : null; });
  };

  /* join the main race when askOmni exists, polling in case it is
     defined after this upgrade loads */
  var joined = false;
  function tryJoin() {
    if (joined) return true;
    if (typeof window.askOmni !== 'function') return false;
    var innerAsk = window.askOmni;
    joined = true;
    window.askOmni = function (user) {
      if (!FLEET.loaded || !FLEET.urls.length) return innerAsk.call(this, user);
      var fleetP = Promise.resolve(window.askFleet(user))['catch'](function () { return null; });
      var mainP = null;
      try { mainP = innerAsk.call(this, user); } catch (e2) { mainP = null; }
      if (!mainP) return fleetP;
      return firstGoodLabeled([
        { p: fleetP, label: 'fleet', legacy: false },
        { p: mainP['catch'](function () { return null; }), label: 'main', legacy: true }
      ]).then(function (w) {
        if (!w) return null;
        if (w.label === 'fleet') feedNote('server fleet lane won the race', 'live');
        return w.val;
      });
    };
    return true;
  }
  if (!tryJoin()) {
    var joinTries = 0;
    var joinTimer = setInterval(function () {
      joinTries++;
      if (tryJoin() || joinTries > 30) clearInterval(joinTimer); /* up to 60s */
    }, 2000);
  }

  try { console.log('[hl518] server fleet online: registry polling, lane racing armed'); } catch (e4) {}
})();
