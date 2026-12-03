/* ILLUMINATI upgrade #331: hl331-phonemodelfix (v19.209)
   THE ASK: "Fix this bug" - on phones the model list line upgrade #266
   inserts ("16 brains fused: behemoth 128b, ...") renders as a narrow
   overflowing column that stretches the whole panel and overlaps the
   composer buttons. Fix, nothing else touched:
   1. WIDE SCREENS: the line keeps working and now wraps like normal text
      inside its panel (max-width 100%, normal word breaking).
   2. PHONE WIDTH (700px and under): the long model dump line is hidden.
      The ONE BRAIN button and its lock notice still carry the same
      information, so nothing is lost - the flood of text is just gone.
   Guard: __HL331 */
(function () {
  if (window.__HL331) return; window.__HL331 = true;
  var css = document.createElement('style');
  css.id = 'hl331-css';
  css.textContent =
    '[data-hl266]{max-width:100%!important;width:auto!important;white-space:normal!important;overflow-wrap:break-word!important;word-break:normal!important}' +
    '@media (max-width:700px){[data-hl266]{display:none!important}}';
  (document.head || document.documentElement).appendChild(css);
  try { console.log('[hl331] phone fix online: model list wraps on wide screens, hidden on phones'); } catch (e) {}
})();
