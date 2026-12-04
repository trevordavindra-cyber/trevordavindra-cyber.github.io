/* ILLUMINATI upgrade #515: hl515-storekeep (v19.213)
   THE ASK: audit found the shared cloud memory store dead - the jsonblob
   behind hl251 expired, so every sync 404s and the console says
   "shared store unreachable". This heals it permanently, no keys:
   1. Wraps fetch: any call aimed at the dead store id is rewritten to
      the live one remembered on this device.
   2. If the live store itself dies (404/410), the site creates a fresh
      blob on its own, pushes the phone's current facts into it, saves
      the new id, and retries the original call against it.
   3. A gentle touch every 12 hours keeps the blob from expiring again.
   Guard: __HL515. Nothing removed.
*/
(function () {
  if (window.__HL515) return; window.__HL515 = true;

  var DEAD = '01a1ebf7-7243-72a0-a312-809fc1588a75';
  var LSKEY = 'hl251_store_id';
  var BASE = 'https://jsonblob.com/api/jsonBlob/';
  var healing = false;

  function curId() { try { return localStorage.getItem(LSKEY) || null; } catch (e) { return null; } }
  function setId(id) { try { localStorage.setItem(LSKEY, id); } catch (e2) {} }
  function localFacts() {
    try { return JSON.parse(localStorage.getItem('hl250_mem') || '[]') || []; } catch (e) { return []; }
  }

  var of = window.fetch;

  function createBlob() {
    var body = JSON.stringify({ facts: localFacts().slice(-500) });
    return of(BASE, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: body })
      .then(function (r) {
        var loc = null;
        try { loc = r.headers.get('Location') || r.headers.get('location'); } catch (e) {}
        if (!loc) return null;
        var id = String(loc).replace(/.*\/api\/jsonBlob\//, '');
        if (!id || id.indexOf('/') > -1) return null;
        return id;
      })
      ['catch'](function () { return null; });
  }

  function putFacts(id) {
    return of(BASE + id, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ facts: localFacts().slice(-500) }) })
      ['catch'](function () { return null; });
  }

  function heal() {
    if (healing) return Promise.resolve(null);
    healing = true;
    return createBlob().then(function (id) {
      healing = false;
      if (!id) return null;
      setId(id);
      try { console.log('[hl515] store keeper: new cloud store created (' + id + '), phone facts pushed'); } catch (e) {}
      return putFacts(id).then(function () { return id; });
    });
  }

  window.fetch = function (input, init) {
    var url = '';
    try { url = String((input && input.url) || input || ''); } catch (e0) {}
    var isStore = url.indexOf(BASE) === 0;
    if (!isStore || typeof of !== 'function') return of.apply(this, arguments);

    var id = url.slice(BASE.length).split(/[?#]/)[0];
    var live = curId();
    var rewritten = null;
    if (id === DEAD && live && live !== DEAD) {
      rewritten = BASE + live;
    }

    var p;
    if (rewritten) {
      p = of(rewritten, init);
    } else {
      p = of.apply(this, arguments);
    }

    return Promise.resolve(p).then(function (r) {
      var s = r && r.status;
      if ((s === 404 || s === 410) && !healing) {
        try { console.log('[hl515] store keeper: cloud store ' + id + ' is dead (404), healing'); } catch (e1) {}
        return heal().then(function (nid) {
          if (!nid) return r;
          return of(BASE + nid, init).then(function (r2) { return r2 || r; })['catch'](function () { return r; });
        });
      }
      return r;
    });
  };

  setInterval(function () {
    var live = curId();
    if (!live) return;
    of(BASE + live, { method: 'GET', headers: { 'Accept': 'application/json' } })
      .then(function (r) {
        if (r && (r.status === 404 || r.status === 410)) heal();
      })
      ['catch'](function () {});
  }, 12 * 60 * 60 * 1000);

  setTimeout(function () {
    var live = curId();
    of(BASE + (live || DEAD), { method: 'GET', headers: { 'Accept': 'application/json' } })
      .then(function (r) {
        if (r && (r.status === 404 || r.status === 410)) { try { console.log('[hl515] store keeper: dead store confirmed at boot, healing now'); } catch (e2) {} heal(); }
        else if (!live) { try { console.log('[hl515] store keeper: store alive, keeping it warm'); } catch (e3) {} }
      })
      ['catch'](function () {});
  }, 8000);

  try { console.log('[hl515] store keeper online: dead cloud store heals itself, facts keep flowing'); } catch (e4) {}
})();
