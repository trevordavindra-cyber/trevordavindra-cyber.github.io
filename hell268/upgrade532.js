/* __HL532__ v19.229 gate v2: catch code-shaped noise the prose gate missed.
   The one-brain build stays exactly as Trevor called it: no relays, no outside
   models, the trained brain answers everything. Found live (Dec 5): an open ask
   came back as python-shaped salad and the 531 gate let it through, because its
   heuristics read prose, not broken code. This wraps the ask one more time and
   scores code-shaped answers structurally (unbalanced brackets, keywords used
   as variables, glued tokens); junk gets the honest note instead of raw noise.
   Also sweeps the last stale relay copy off the panels. Nothing else changes.
   Guard: __HL532__ */
(function () {
  if (window.__HL532__) return; window.__HL532__ = true;
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return (v == null) ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function feed(msg) { try { var L = jget('illu519_ins', []); L.push('[hl532] ' + String(msg).slice(0, 160)); jset('illu519_ins', L.slice(-50)); } catch (e) {} }
  function codeSalad(s) {
    var t = String(s || '');
    if (!t) return false;
    if (t.indexOf('```') > -1 || t.indexOf('~~~') > -1) return false;
    var codeish = /\bdef |\bclass |\breturn\b|\bself\.|\bfunction\b|\bvar \b|\bconst \b|\bimport \b|=>|\bprint\(|console\.log/.test(t);
    if (!codeish) return false;
    var flags = 0, m;
    m = t.match(/\(/g); var op = m ? m.length : 0;
    m = t.match(/\)/g); var cp = m ? m.length : 0;
    m = t.match(/\[/g); var ob = m ? m.length : 0;
    m = t.match(/\]/g); var cb = m ? m.length : 0;
    if (op !== cp) flags++;
    if (ob !== cb) flags++;
    if (/[(=:]\s*'(?=[a-z])/.test(t)) flags++;
    if (/\b(for|if|while)\s+(not|and|or|None|True|False)\b/.test(t)) flags++;
    if (/[a-z]{3,}[A-Z]{2,}[a-z]*[(]/.test(t)) flags++;
    if (/\bisin\b|\bself\._[A-Z]{2,}\(/.test(t)) flags++;
    return flags >= 2;
  }
  var NOTE = "(my local brain fumbled that one. i don't reach outside for answers anymore, so try a shorter or simpler ask and i'll take another run at it)";
  var n = 0;
  (function install() {
    if (typeof window.askOmni !== 'function') { if (n++ < 60) return setTimeout(install, 500); return feed('askOmni never appeared, gate v2 install skipped'); }
    var prev = window.askOmni;
    function ask2(q) {
      try { return prev.call(this, q).then(function (out) {
        var s = String(out == null ? '' : out);
        var body = s.replace(/^ILLUMINATI AI:\s*/, '');
        if (codeSalad(body)) { feed('gate v2 caught code-shaped noise, answered honestly'); return 'ILLUMINATI AI: ' + NOTE; }
        return out;
      }); } catch (e) { try { return prev(q); } catch (e2) { return Promise.resolve('ILLUMINATI AI: ' + NOTE); } }
    }
    try { Object.defineProperty(window, 'askOmni', { value: ask2, writable: true, configurable: true }); }
    catch (e) { try { window.askOmni = ask2; } catch (e2) {} }
    try { console.log('[HL532] gate v2 armed: code-shaped noise now caught, brain stays local'); } catch (e3) {}
    feed('gate v2 armed: code-shaped noise caught, the brain stays local');
  })();
  function sweepOnce() {
    if (!document.body) return false;
    var hit = false;
    try {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false), n, t;
      while ((n = w.nextNode())) {
        t = n.nodeValue || '';
        if (t.indexOf('answers through open relays') > -1) { n.nodeValue = 'The terminal answers with its own trained brain. Nothing leaves this browser.'; hit = true; }
        else if (t.indexOf('relay calls') > -1) { n.nodeValue = 'retired: the trained brain answers everything in this browser - no relays, no outside models'; hit = true; }
        else if (t.indexOf('two tiers') > -1 || t.indexOf('free cloud tier') > -1) { n.nodeValue = 'one brain: the trained model answers everything in this browser, offline'; hit = true; }
      }
      var fs = document.querySelectorAll('textarea,input'), i, p;
      for (i = 0; i < fs.length; i++) {
        p = fs[i].placeholder || fs[i].getAttribute('placeholder') || '';
        if (p.indexOf('Nothing asked here leaves this room') > -1) { fs[i].placeholder = 'Nothing asked here leaves this browser.'; fs[i].setAttribute('placeholder', 'Nothing asked here leaves this browser.'); hit = true; }
      }
    } catch (e) {}
    return hit;
  }
  function mountPanel() {
    if (!document.body) return setTimeout(mountPanel, 400);
    try {
      var els = document.querySelectorAll('b,div,span,h2,h4'), i, s;
      for (i = 0; i < els.length; i++) {
        if (els[i].childElementCount !== 0) continue;
        s = els[i].textContent || '';
        if (s.indexOf('relay calls') > -1) els[i].textContent = 'retired: the trained brain answers everything in this browser - no relays, no outside models';
        else if (s.indexOf('two tiers') > -1 || s.indexOf('free cloud tier') > -1) els[i].textContent = 'one brain: the trained model answers everything in this browser, offline';
      }
    } catch (e) {}
    sweepOnce();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountPanel); else mountPanel();
  setTimeout(mountPanel, 2500);
  var svCount = 0, svTimer = setInterval(function () { sweepOnce(); if (++svCount >= 30) clearInterval(svTimer); }, 2000);
})();
