/* __HL524__ v19.221 frontier-only brain: every outside AI model comes off the site. The only brain left is FRONTIER, the model we are building in project frontier. No relay, no horde, no council, no titan. */
(function () {
  if (window.__HL524__) return; window.__HL524__ = true;
  function frontierReply() {
    return 'FRONTIER ONLY. Every outside AI model is off this site now. I am the brain we are building, still in training: stage 1 done on the code and text mix, best val perplexity 45, 2.8 billion chars of free data pooled for the next stage. No relay, no horde, no council, no titan. When my next stage ships I answer for real.';
  }
  window.FRONTIER_ASK = frontierReply;
  /* strip the rival brains */
  try { window.ILLU_TITAN_ASK = undefined; } catch (e) {}
  try { window.ILLU_TITAN = undefined; } catch (e) {}
  try { window.ILLU_COUNCIL = undefined; } catch (e) {}
  /* the one brain: override askOmni last, so every earlier brain hook is bypassed for every new ask */
  try { Object.defineProperty(window, 'askOmni', { value: function () { return Promise.resolve(frontierReply()); }, writable: true, configurable: true }); }
  catch (e) { window.askOmni = function () { return Promise.resolve(frontierReply()); }; }
  /* visible proof of the switch */
  function chip() {
    try {
      var d = document.createElement('div');
      d.textContent = 'FRONTIER ONLY';
      d.setAttribute('style', 'position:fixed;bottom:10px;right:10px;z-index:2147483647;background:#0a0a12;color:#39ff14;border:1px solid #39ff14;border-radius:6px;padding:3px 8px;font:700 10px monospace;letter-spacing:1px;opacity:.85;pointer-events:none');
      (document.body || document.documentElement).appendChild(d);
    } catch (e) {}
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', chip); } else { chip(); }
})();
(function () {
  /* the old banner promised public relays; the truth is frontier-only now */
  function swapBanner() {
    try {
      var els = document.querySelectorAll('b,div,span');
      for (var i = 0; i < els.length; i++) {
        if (els[i].childElementCount === 0 && els[i].textContent.indexOf('QUERIES ROUTE THROUGH PUBLIC AI RELAYS') > -1) {
          els[i].textContent = 'FRONTIER CIRCUIT - SESSION LIVES IN THIS BROWSER ONLY - THE ONLY BRAIN IS OURS';
        }
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', swapBanner); } else { swapBanner(); }
})();
