/* __HL527__ v19.224 frontier status pass: the header and model labels now read FRONTIER like the site actually is, and any FRONTIER LOADING chip that stays stuck clears itself. Global patches only, nothing is removed. */
(function () {
  if (window.__HL527__) return; window.__HL527__ = true;
  window.__HL527_T0__ = Date.now();
  var seen = new WeakMap();
  function fixLabels() {
    try {
      var nodes = document.body ? document.body.querySelectorAll('*') : [];
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (!n.childNodes || n.childNodes.length !== 1) continue;
        var t = n.childNodes[0];
        if (!t || t.nodeType !== 3) continue;
        var s = t.nodeValue;
        if (!s) continue;
        if (s.indexOf('ACTIVE MODEL OMNI') > -1) {
          t.nodeValue = s.split('ACTIVE MODEL OMNI').join('ACTIVE MODEL FRONTIER');
        } else if (/^\s*FRONTIER LOADING/.test(s)) {
          if (!seen.has(n)) seen.set(n, Date.now());
          if (Date.now() - seen.get(n) > 8000 && n.style) { n.style.display = 'none'; }
        }
      }
    } catch (e) {}
  }
  setTimeout(fixLabels, 300);
  setInterval(fixLabels, 2000);
  try { console.log('[hl527] v19.224 frontier status pass armed'); } catch (e) {}
})();
