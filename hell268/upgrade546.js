/* upgrade546 v2 — the trained brain moves to a background thread. v2: this file now loads BEFORE upgrade545 (tag order swapped) and sets window.__HL546_AHEAD__, so 545 skips its eager main-thread brain load (18MB chunks + dequantize) and this worker owns it; this script waits for 545 to appear, then wraps. Old: 545's whole inference stack (weights, tokenizer, forward pass, sampling) runs inside a Web Worker, so the page's main thread stays free while the brain thinks: scroll, typing and rendering never freeze mid-answer. Routes FRONTIER_ASK / FRONTIER_TEST / askOmni through the worker once it is ready; if the worker cannot boot, 545's main-thread brain keeps running untouched. Nothing removed. */
(function () {
  if (window.__HL546__) return; window.__HL546__ = true;
  window.__HL546_AHEAD__ = true; /* 545 (loading right after this tag) skips its eager main-thread brain load; the worker below owns it */
  var SAVED_TEST = null;
  var SRC_URL = '../hell268/upgrade545.js';
  var PREFIX = 'ILLUMINATI BRAIN (v5 farm, our model, live in your browser): ';
  var W = null, WREADY = false, SEQ = 0, PEND = {}, BOOTED = false;

  function setChipLive() {
    try {
      var d = document.getElementById('illu-fr-chip');
      if (!d) {
        d = document.createElement('div');
        d.id = 'illu-fr-chip'; d.textContent = 'ILLUMINATI BRAIN LIVE';
        d.setAttribute('style', 'position:fixed;bottom:10px;left:10px;z-index:2147483647;background:#0a0a12;color:#39ff14;border:1px solid #39ff14;border-radius:6px;padding:3px 8px;font:700 10px monospace;letter-spacing:1px;opacity:.9;pointer-events:none');
        (document.body || document.documentElement).appendChild(d);
      } else d.textContent = 'ILLUMINATI BRAIN LIVE';
    } catch (e) {}
    try { if (window.ILLU_FRONTIER) { window.ILLU_FRONTIER.ready = true; window.ILLU_FRONTIER.threaded = true; } } catch (e2) {}
  }

  function askWorker(q, opts) {
    opts = opts || {};
    return new Promise(function (resolve, reject) {
      if (!W || !WREADY) { reject(new Error('worker not ready')); return; }
      var id = ++SEQ; PEND[id] = { resolve: resolve, reject: reject };
      W.postMessage({ type: 'gen', id: id, q: String(q == null ? '' : q), maxNew: opts.maxNew || 48, greedy: !!opts.greedy });
    });
  }

  function arm() {
    if (BOOTED) return; BOOTED = true;
    setChipLive();
    window.FRONTIER_TEST = function (prompt, n, greedy, cb) {
      if (WREADY) {
        var id = ++SEQ;
        PEND[id] = {
          resolve: function (d) { cb({ out: d.ids, text: d.text, tps: d.tps }); },
          reject: function (er) { cb({ error: String(er && er.message || er) }); }
        };
        W.postMessage({ type: 'gen', id: id, q: String(prompt), maxNew: n || 16, greedy: greedy !== false });
        return;
      }
      SAVED_TEST(prompt, n, greedy, cb);
    };
    window.FRONTIER_ASK = function (q, opts) {
      if (!WREADY) {
        return new Promise(function (res) {
          SAVED_TEST(String(q == null ? '' : q), (opts && opts.maxNew) || 48, opts && opts.greedy ? true : false, function (r) {
            res(r && r.error ? 'ILLUMINATI BRAIN (our model): ' + r.error : PREFIX + r.text);
          });
        });
      }
      return askWorker(q, opts).then(function (d) { return PREFIX + d.text; }).catch(function (er) {
        return 'ILLUMINATI BRAIN (our model): ' + String(er && er.message || er);
      });
    };
  }

  function bootWrap() {
    fetch(SRC_URL, { cache: 'force-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (src) {
      var shim = [
        "var __BASE__=null;",
        "var __realFetch__=self.fetch.bind(self);",
        "self.fetch=function(u,o){try{return __realFetch__(new URL(u,__BASE__),o)}catch(e){return __realFetch__(u,o)}};",
        "var document={readyState:'complete',addEventListener:function(){},querySelectorAll:function(){return[]},getElementById:function(){return null},createElement:function(){return{}},body:null,documentElement:null};",
        "var window=self;"
      ].join("\n");
      var glue = [
        "self.onmessage=function(e){var d=e.data||{};",
        " if(d.type==='init'){__BASE__=d.base;try{self.FRONTIER_TEST('ping',1,true,function(r){if(r&&r.error)postMessage({type:'bootfail',error:r.error});else postMessage({type:'ready',tps:r.tps});});}catch(e2){postMessage({type:'bootfail',error:String((e2&&e2.message)||e2)});}}",
        " else if(d.type==='gen'){try{self.FRONTIER_TEST(String(d.q||''),d.maxNew||48,!!d.greedy,function(r){if(r&&r.error)postMessage({id:d.id,error:r.error});else postMessage({id:d.id,ids:r.out,text:r.text,tps:r.tps});});}catch(e3){postMessage({id:d.id,error:String((e3&&e3.message)||e3)});}}",
        "};"
      ].join("\n");
      var blob = new Blob([shim + "\n" + src + "\n" + glue], { type: 'application/javascript' });
      W = new Worker(URL.createObjectURL(blob));
      W.onerror = function () { /* worker dead: the main-thread 545 brain stays the fallback */ };
      W.onmessage = function (e) {
        var d = e.data || {};
        if (d.type === 'ready') { WREADY = true; arm(); }
        else if (d.type === 'bootfail') { W = null; WREADY = false; }
        else if (d.id && PEND[d.id]) {
          var f = PEND[d.id]; delete PEND[d.id];
          if (d.error) f.reject(new Error(d.error)); else f.resolve(d);
        }
      };
      try { W.postMessage({ type: 'init', base: new URL('./', location.href).href }); }
      catch (e) { W = null; }
    }).catch(function () { /* no worker source: 545 keeps the brain on the main thread */ });
  }

  /* v2: 545 now loads AFTER this tag, so wait for its FRONTIER_TEST to exist, then wrap */
  var WT = 0;
  (function wait545() {
    if (window.__HL545__ && typeof window.FRONTIER_TEST === 'function') {
      SAVED_TEST = window.FRONTIER_TEST;
      bootWrap();
      return;
    }
    if (WT++ < 160) setTimeout(wait545, 125);
  })();
})();
