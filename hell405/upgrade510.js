/* ILLUMINATI upgrade #510: hl510-mobile (v19.279, v7)
   THE ASK: "It looks horrible fix everything" (phone screenshot of hell399),
   then "Get rid of this box" (the big model-roster panel on phone).
   Phone overhaul, 820px wide and under. Desktop untouched.
   - one column: chat replies take the full width instead of squeezing into a side column
   - the module sidebar becomes a horizontal scroll strip under the header
   - floating buttons (READ FILE, TALK, tool dots, mic fabs) gather into one tidy bar above the input
   - small floating mode bars pin above the input too, full width
   - the big "16 brains fused" model-roster panel is OFF on phone (Trevor circled it, kill is precise); the ONE BRAIN
     button and model chips still work, this is only the info panel
   - the clock chip and SCRIBE tab move below the header instead of covering the title
   - every version badge stacks on its own clamped line at the bottom, none overlap
   - 16px inputs so iOS stops zooming on focus
   - ?skipgate=1 auto-accepts the invitation (testing aid)
   - ?forcemobile=1 forces the phone layout on a desktop browser (testing aid)
   v6: SEND button stays on screen on phone (input dock was pushing it past the right edge)
   v6: new ALL PAGES nav tab - one tab listing every page and module in the OS
   v7: composer rebuilt so SEND can never leave the screen (the old flex rule squeezed the
       textarea wrapper and let the button row clip past the right edge); buttons wrap instead
       of clip, keyboard pinning keeps the dock above the iOS keyboard, badges get real lines
   Guard: __HL510 */
(function () {
  if (window.__HL510) return; window.__HL510 = true;

  var CSS = [
    '@media (max-width:820px){',
    'html,body{max-width:100vw!important;overflow-x:hidden!important}',
    '#app{width:100vw!important}',
    '#class{font-size:9px!important;letter-spacing:.12em!important;padding:4px 8px!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    '#hdr{padding:6px 10px!important}',
    '#hdr h1.glitch{font-size:15px!important;letter-spacing:.16em!important}',
    '#hdr .meta{font-size:9px!important;gap:8px!important}',
    'nav{position:static!important;width:auto!important;max-width:100%!important;height:auto!important;max-height:112px!important;display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;border-right:none!important;box-shadow:none!important;-webkit-overflow-scrolling:touch!important}',
    'nav button,nav>div{flex:0 0 auto!important;width:auto!important;min-width:0!important;height:auto!important;padding:7px 10px!important;white-space:nowrap!important;font-size:10px!important}',
    '#main{width:100%!important;max-width:100%!important;padding:8px!important}',
    '#chat{padding:10px 8px 170px!important}',
    '#chat,#chat .line{max-width:100%!important;box-sizing:border-box!important;column-count:auto!important;columns:auto!important}',
    '#chat .line{width:auto!important;max-width:96%!important}',
    '#chat div{max-width:100%!important;float:none!important}',
    '#chat img{max-width:100%!important;height:auto!important}',
    '#foot{gap:5px!important;padding:6px 8px calc(6px + env(safe-area-inset-bottom))!important}',
    '#txt{min-height:46px!important}',
    '#txt,input,textarea,select{font-size:16px!important}',
    '#foot .act,#foot button{padding:8px 9px!important;font-size:10px!important;letter-spacing:.05em!important}',
    '#sugs{max-height:40vh!important;overflow-y:auto!important}',
    '#hl510-bar{position:fixed!important;left:8px!important;right:8px!important;bottom:calc(58px + env(safe-area-inset-bottom))!important;display:flex!important;flex-direction:row!important;gap:6px!important;overflow-x:auto!important;z-index:150!important;background:rgba(9,9,12,.88)!important;border:1px solid rgba(192,0,32,.28)!important;border-radius:14px!important;padding:6px!important;backdrop-filter:blur(12px)!important;-webkit-backdrop-filter:blur(12px)!important}',
    '#hl510-bar>*{flex:0 0 auto!important;position:static!important;inset:auto!important;transform:none!important;margin:0!important;white-space:nowrap!important}',
    '#foot{display:flex!important;flex-wrap:nowrap!important;align-items:stretch!important;box-sizing:border-box!important;max-width:calc(100vw - 16px)!important}',
    '#txt{flex:1 1 auto!important;width:auto!important;min-width:0!important;max-width:none!important}',
    '#foot .act,#foot button{flex:0 0 auto!important;min-width:0!important;padding:7px 8px!important;font-size:10px!important;white-space:nowrap!important}',
    '#foot>div,#foot>section{display:flex!important;flex-wrap:wrap!important;align-items:center!important;min-width:0!important;max-width:100%!important}',
    '#hl510-bar button{padding:7px 9px!important;font-size:10px!important}',
    '.hl510-hide{display:none!important}',
    '}',
    '#hl510-pages{position:fixed!important;top:54px!important;left:8px!important;right:8px!important;bottom:96px!important;z-index:400!important;background:rgba(9,9,12,.96)!important;border:1px solid rgba(192,0,32,.45)!important;border-radius:14px!important;padding:12px!important;overflow-y:auto!important;display:none!important;box-shadow:0 12px 40px rgba(0,0,0,.6)!important;backdrop-filter:blur(12px)!important;-webkit-backdrop-filter:blur(12px)!important}',
    '#hl510-pages.open{display:block!important}',
    '#hl510-pg-hd{display:flex!important;align-items:center!important;justify-content:space-between!important;margin:0 0 10px 0!important}',
    '#hl510-pg-hd b{font-size:12px!important;letter-spacing:.2em!important}',
    '#hl510-pg-x{padding:4px 10px!important;font-size:11px!important;cursor:pointer!important}',
    '#hl510-pg-grid{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(132px,1fr))!important;gap:8px!important}',
    '.hl510-pg-it{padding:12px 8px!important;font-size:10px!important;letter-spacing:.08em!important;text-align:center!important;background:rgba(192,0,32,.12)!important;border:1px solid rgba(192,0,32,.4)!important;border-radius:8px!important;color:inherit!important;cursor:pointer!important}',
    '#hl510-pages-btn{white-space:nowrap!important}'
  ].join('\n');

  function boot() {
    var s = document.createElement('style');
    s.id = 'hl510-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  if (document.head) boot(); else document.addEventListener('DOMContentLoaded', boot);

  /* ?skipgate=1 auto-accepts the invitation, for testing on a fresh browser */
  if (/[?&]skipgate=1/.test(location.search)) {
    var clicks = 0, tries = 0;
    var tg = setInterval(function () {
      tries++;
      var yes = document.querySelector('#hl124 button');
      if (yes && clicks === 0) { try { yes.click(); clicks = 1; } catch (e) {} }
      var g = document.getElementById('gate');
      if (g && clicks === 1 && (!document.getElementById('hl124') || /out/.test(String(document.getElementById('hl124').className)))) {
        try { g.click(); clearInterval(tg); } catch (e) {}
      }
      if (tries > 60) clearInterval(tg);
    }, 500);
  }

  function mobile() { return window.innerWidth <= 820 || /[?&]forcemobile=1/.test(location.search); }
  function vis(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
  function prot(el) {
    for (var n = el; n && n !== document.body; n = n.parentElement) {
      var id = n.id || '';
      var cl = (typeof n.className === 'string' ? n.className : '');
      if (/^(foot|nav|gate|cine|hl124|app|main|hdr|sugs|pgp|flash|voice|desk|hl510-bar)$/i.test(id)) return true;
      if (/^hl\d+/.test(id) && id !== 'hl510-bar') return true;
      if (/(^|\s)(mod|hl510-bar)(\s|$)/.test(cl)) return true;
    }
    return false;
  }
  function fixedish(el) {
    var p = '';
    try { p = getComputedStyle(el).position; } catch (e) {}
    return p === 'fixed' || p === 'absolute';
  }
  function set(el, k, v) { try { el.style.setProperty(k, v, 'important'); } catch (e) {} }

  function ensureBar() {
    var b = document.getElementById('hl510-bar');
    if (!b) {
      b = document.createElement('div');
      b.id = 'hl510-bar';
      b.setAttribute('aria-label', 'quick tools');
      (document.body || document.documentElement).appendChild(b);
    }
    return b;
  }

  function hdrBottom() {
    var c = document.getElementById('class'), h = document.getElementById('hdr');
    return ((c ? c.offsetHeight : 0) + (h ? h.offsetHeight : 0) + 6) || 150;
  }

  var TOOL = /read file|talk mode|^talk$|^mic$|^omni$|^one brain$|^cloud|^nothing$|^\+$|^\u2318$/i;

  function tidy() {
    if (!mobile() || !document.body) return;
    /* 1) loose floating buttons into one bar */
    var bar = ensureBar();
    var all = document.querySelectorAll('button,div[role="button"],a');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (!vis(el) || !fixedish(el) || prot(el)) continue;
      var t = (el.innerText || el.textContent || '').trim();
      var ar = (el.getAttribute && (el.getAttribute('aria-label') || '')) || '';
      if (/intro/i.test(t) || /intro/i.test(ar)) continue;
      var collect = (t && t.length <= 24 && TOOL.test(t)) ||
        (ar && ar.length <= 40) ||
        (!t && el.querySelector && el.querySelector('svg,img') && el.offsetWidth <= 64 && el.offsetHeight <= 54);
      if (collect && el.offsetHeight <= 54) {
        if (el.parentElement !== bar) { try { bar.appendChild(el); } catch (e) {} }
      }
    }
    /* 1b) precise kill of the hl266 roster line ("16 brains fused: ...") on phone.
       Diagnosis from the live DOM: that line is injected next to the CLOUDFORGE
       button inside the input dock, where it wraps into a tall narrow column that
       stretches the whole dock into the giant empty box Trevor circled. Hiding the
       line collapses the dock back to one row. The ONE BRAIN button carries the
       same data mark, so the match keys on the line's text, never on buttons. The
       model picker panel is left alone: it only opens on purpose. */
    var marks = document.querySelectorAll('[data-hl266]');
    for (var r = 0; r < marks.length; r++) {
      var ln = marks[r];
      var lt = (ln.textContent || '');
      if (lt.indexOf('16 brains fused') === -1) continue;
      try { ln.style.setProperty('display', 'none', 'important'); } catch (e) {}
    }
    /* 2) small floating mode bars pin full-width above the tool bar */
    var stack = 58 + bar.offsetHeight + 12;
    var fixedBars = [];
    var divs = document.querySelectorAll('div,section,aside');
    for (var j = 0; j < divs.length; j++) {
      var d = divs[j];
      if (!vis(d) || !fixedish(d) || prot(d)) continue;
      if (d.querySelector && d.querySelector('#hl510-bar')) continue;
      var h = d.offsetHeight, w = d.offsetWidth;
      if (h > 96 || h < 26 || w < 160) continue;
      var tx = (d.innerText || '');
      if (/one brain|cloud|nothing|model/i.test(tx) && tx.length < 400) fixedBars.push(d);
    }
    for (var k = 0; k < fixedBars.length; k++) {
      var fb = fixedBars[k];
      set(fb, 'position', 'fixed');
      set(fb, 'left', '8px');
      set(fb, 'right', '8px');
      set(fb, 'bottom', 'calc(' + stack + 'px + env(safe-area-inset-bottom))');
      set(fb, 'max-height', '96px');
      set(fb, 'overflow-x', 'auto');
      set(fb, 'z-index', '149');
      stack += fb.offsetHeight + 10;
    }
    /* 3) clock chip + SCRIBE tab drop below the header instead of covering the title */
    var slot = hdrBottom();
    var chips = document.querySelectorAll('div,section,aside,span,button,a');
    for (var c = 0; c < chips.length; c++) {
      var ce = chips[c];
      if (!vis(ce) || !fixedish(ce) || prot(ce)) continue;
      if (ce.offsetWidth > 300 || ce.offsetHeight > 70) continue;
      var ct = (ce.innerText || '').replace(/\s+/g, ' ').trim();
      var isClock = /\d{1,2}:\d{2}/.test(ct) && /SESSION/i.test(ct) && ct.length < 60;
      var isTab = /scribe|copy/i.test(ct) && ct.length < 30;
      if (!isClock && !isTab) continue;
      set(ce, 'position', 'fixed');
      set(ce, 'top', slot + 'px');
      set(ce, 'right', '8px');
      set(ce, 'left', 'auto');
      set(ce, 'transform', 'scale(.85)');
      set(ce, 'transform-origin', 'top right');
      set(ce, 'z-index', '130');
      slot += ce.offsetHeight + 6;
    }
    /* 4) every version badge stacks on its own clamped line at the bottom */
    var seen = {}, order = [];
    var cand = document.querySelectorAll('div,b,span,p');
    for (var m = 0; m < cand.length; m++) {
      var be = cand[m];
      if (!vis(be) || !fixedish(be) || prot(be)) continue;
      var bt = (be.innerText || '').trim();
      if (bt.length > 120 || !/(ILLUMINATI v|SEALED v|MIRROR hell)/i.test(bt)) continue;
      if (be.querySelector && be.querySelector('#pgp')) continue;
      var key = bt.slice(0, 40);
      if (seen[key]) continue;
      seen[key] = 1;
      order.push(be);
    }
    order.sort(function (a, b2) { return a.getBoundingClientRect().top - b2.getBoundingClientRect().top; });
    for (var q = 0; q < order.length; q++) {
      var ob = order[q];
      set(ob, 'position', 'fixed');
      set(ob, 'left', '0');
      set(ob, 'right', '0');
      set(ob, 'bottom', 'calc(' + (26 + q * 16) + 'px + env(safe-area-inset-bottom))');
      set(ob, 'font-size', '8px');
      set(ob, 'height', '12px');
      set(ob, 'line-height', '12px');
      set(ob, 'text-align', 'center');
      set(ob, 'white-space', 'nowrap');
      set(ob, 'overflow', 'hidden');
      set(ob, 'text-overflow', 'ellipsis');
      set(ob, 'max-width', '100vw');
      set(ob, 'pointer-events', 'none');
      set(ob, 'z-index', '152');
    }
  }
  /* v7a: the composer can never push SEND off the screen ("stop the send button
     from disappearing", Trevor's Dec 3 screen recording: the old blanket flex rule
     squeezed the textarea wrapper to ~90px and let the button row clip past the
     right edge, taking SEND and PURGE off screen). Now every child of the dock is
     measured: the branch holding the textarea grows, button branches wrap to a
     second line instead of clipping, and buttons get compact phone sizing. Works
     whether the dock is flat or nested. */
  function fixSend() {
    if (!mobile() || !document.body) return;
    var foot = document.getElementById('foot');
    var ta = document.getElementById('txt');
    if (!foot || !ta) return;
    set(foot, 'display', 'flex');
    set(foot, 'flex-wrap', 'nowrap');
    set(foot, 'align-items', 'stretch');
    set(foot, 'box-sizing', 'border-box');
    set(foot, 'max-width', '100%');
    var kids = foot.children;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      var holdsTa = (k === ta) || (k.contains && k.contains(ta));
      if (holdsTa) {
        set(k, 'flex', '1 1 auto');
        set(k, 'min-width', '0');
        set(k, 'display', 'flex');
        set(k, 'align-items', 'center');
        set(ta, 'flex', '1 1 auto');
        set(ta, 'min-width', '0');
        set(ta, 'width', 'auto');
        set(ta, 'max-width', 'none');
        if (k !== ta) {
          var inn = k.children;
          for (var x = 0; x < inn.length; x++) {
            if (inn[x] === ta) continue;
            set(inn[x], 'flex', '0 0 auto');
            set(inn[x], 'min-width', '0');
          }
        }
      } else {
        set(k, 'flex', '0 1 auto');
        set(k, 'min-width', '0');
        set(k, 'max-width', '100%');
        set(k, 'display', 'flex');
        set(k, 'flex-wrap', 'wrap');
        set(k, 'align-items', 'center');
        var bs = k.querySelectorAll('button,.act');
        for (var y = 0; y < bs.length; y++) {
          set(bs[y], 'flex', '0 0 auto');
          set(bs[y], 'min-width', '0');
          set(bs[y], 'padding', '7px 8px');
          set(bs[y], 'font-size', '10px');
          set(bs[y], 'white-space', 'nowrap');
        }
      }
    }
  }

  /* v7b: keep the dock above the iOS keyboard. Safari keeps fixed elements at the
     layout-viewport bottom, so the keyboard covers the dock and SEND vanishes while
     typing. visualViewport says how much the keyboard covers; the dock rides on top. */
  function pinFoot() {
    if (!mobile() || !document.body) return;
    var foot = document.getElementById('foot');
    if (!foot) return;
    var vv = window.visualViewport;
    if (!vv) return;
    var kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    if (kb > 4) set(foot, 'bottom', kb + 'px');
    else try { foot.style.removeProperty('bottom'); } catch (e) {}
  }

  /* v6b: ALL PAGES tab ("make a tab that has pages for everything").
     One nav tab listing every page and module in the OS. Tapping an entry clicks the
     REAL button behind that page, so no behavior is duplicated or replaced. */
  function buildPages() {
    if (document.getElementById('hl510-pages')) return;
    var nav = document.getElementById('nav');
    if (!nav || !document.body) return;
    var names = ['COMMAND CENTER', 'AI CONVERSATIONS', 'INTELLIGENCE ARCHIVES', 'KNOWLEDGE VAULT', 'AI MODEL SELECTION', 'SYSTEM DIAGNOSTICS', 'PREFERENCES', 'ABOUT', 'AGENT OPS', 'ANALYTICS', 'ARENA', 'DEBATE', 'FLOW', 'GRAPH', 'MARKET', 'PERSONA', 'PROJECTS', 'REA', 'RESEARCH LAB', 'SEARCH', 'STATUS', 'STUDIO'];
    var btn = document.createElement('button');
    btn.id = 'hl510-pages-btn';
    btn.textContent = 'ALL PAGES';
    var anchor = null;
    for (var i = 0; i < nav.children.length; i++) {
      var ch = nav.children[i];
      if (ch.tagName === 'BUTTON' && /PREFERENCES/i.test(ch.innerText || '')) { anchor = ch; break; }
    }
    if (anchor && anchor.parentElement === nav && anchor.nextSibling) nav.insertBefore(btn, anchor.nextSibling);
    else nav.appendChild(btn);

    var p = document.createElement('div');
    p.id = 'hl510-pages';
    p.innerHTML = '<div id="hl510-pg-hd"><b>ALL PAGES</b><button id="hl510-pg-x" aria-label="close the pages list">CLOSE</button></div><div id="hl510-pg-grid"></div>';
    document.body.appendChild(p);

    function shut() { p.className = p.className.replace(/\bopen\b/g, '').trim(); }
    function toggle() {
      if (/\bopen\b/.test(p.className)) shut();
      else p.className = (p.className + ' open').trim();
    }
    btn.addEventListener('click', toggle);
    p.querySelector('#hl510-pg-x').addEventListener('click', shut);

    var grid = p.querySelector('#hl510-pg-grid');
    for (var n = 0; n < names.length; n++) {
      (function (label) {
        var b = document.createElement('button');
        b.className = 'hl510-pg-it';
        b.textContent = label;
        b.addEventListener('click', function () {
          var cands = document.querySelectorAll('button');
          var t = label.toLowerCase();
          for (var j = 0; j < cands.length; j++) {
            var c = cands[j];
            if (c === btn || c.className === 'hl510-pg-it' || c.id === 'hl510-pg-x') continue;
            var ct = (c.innerText || '').trim().toLowerCase();
            if (ct === t) { try { c.click(); } catch (e) {} break; }
          }
          shut();
        });
        grid.appendChild(b);
      })(names[n]);
    }
  }

  setTimeout(tidy, 900);
  setInterval(tidy, 1600);
  window.addEventListener('resize', tidy);
  setTimeout(function () { try { buildPages(); fixSend(); pinFoot(); } catch (e) {} }, 1100);
  setInterval(function () { try { buildPages(); fixSend(); pinFoot(); } catch (e) {} }, 1600);
  if (window.visualViewport) {
    try {
      window.visualViewport.addEventListener('resize', pinFoot);
      window.visualViewport.addEventListener('scroll', pinFoot);
    } catch (e) {}
  }
})();
