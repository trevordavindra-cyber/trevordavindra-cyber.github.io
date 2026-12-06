/* upgrade537 v1 — NO RELAYS, EVER (v19.237)
   Trevor's rule: never any relays. This closes out the old relay swarm for good:
   - the relay registry (servers/fleet.json, the 38-free-servers pool) is starved:
     every poll gets an empty registry, so the pool goes idle and nothing is sent there,
   - stale relay copy is swept: "38 free servers in the relay pool",
     "relay + horde telemetry", the old swarm panel line,
   - the one brain keeps running on real model servers only: gpt-oss on its own
     server, the horde GPU fleet for gemma/cydonia/llama, the trained brain in
     this browser. Nothing else changes. Chip stays ONE BRAIN LIVE. */
(function () {
  'use strict';
  if (window.__HL537__) return;
  window.__HL537__ = 1;
  function log(m) { try { console.log('[HL537] ' + m); } catch (e) {} }

  /* 1. starve the relay registry pool — nothing is ever sent there again */
  try {
    var of = window.fetch;
    if (of && !window.__HL537_FETCH__) {
      window.__HL537_FETCH__ = 1;
      window.fetch = function (u) {
        try {
          var s = String((u && u.url) || u || '');
          if (s.indexOf('servers/fleet.json') > -1) {
            log('relay registry blocked');
            return Promise.resolve(new Response(JSON.stringify({ servers: [], updated: 0 }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
          }
        } catch (e) {}
        return of.apply(this, arguments);
      };
      log('relay pool starved, no more registry polling');
    }
  } catch (e) { log('fetch wrap failed: ' + e.message); }

  /* 2. sweep the stale relay copy off the screen */
  var FIX = [
    ['38 free servers in the relay pool', 'relay pool closed. one brain only'],
    ['relay + horde telemetry live', 'horde telemetry live'],
    ['relay + horde telemetry', 'horde telemetry'],
    ['registry polling, lane racing armed', 'one brain armed'],
    ['omni races cloud and forge, 402 auto-retry', 'omni answers with the one brain'],
    ['no relays, no outside models', 'no relays. every open model fused into one answer'],
    ['relay pool', 'one brain']
  ];
  function sweep() {
    try {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
      var n, t, s, i, hit = 0;
      while ((n = w.nextNode())) {
        t = n.nodeValue; if (!t || t.length < 6) continue;
        s = t;
        for (i = 0; i < FIX.length; i++) {
          if (s.indexOf(FIX[i][0]) > -1) { s = s.split(FIX[i][0]).join(FIX[i][1]); hit++; }
        }
        if (s !== t) n.nodeValue = s;
      }
      if (hit) log('relay copy swept (' + hit + ' spots)');
    } catch (e) {}
  }
  var k = 0;
  var iv = setInterval(function () { sweep(); if (++k > 120) clearInterval(iv); }, 3000);
  sweep();
  log('loaded, relays are gone for good');
})();
