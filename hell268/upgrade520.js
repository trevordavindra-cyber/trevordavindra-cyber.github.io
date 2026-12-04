/* ILLUMINATI upgrade #520: hl520-autotier (v19.216) rev1
   THE AUTO-ACCESS TIER. Every ability automatically reachable by the AI,
   no toggles. Wraps the site's own brain (askOmni) so the SITE chat gets
   the same automatic powers as the power chat:
    1 auto web search: question-like asks ride live web results + sources
    2 auto web pilot: paste any URL and the AI reads the page on its own
    3 auto memory capture: durable facts you type are saved on their own
    4 install as app: real PWA manifest so the site installs to the home
      screen like a native app
   Additive only. Guard: __HL520. Nothing removed.
*/
(function () {
  if (window.__HL520) return;
  function jget(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e2) {} }
  function feed(msg, kind) { try { if (typeof window.feed === 'function') window.feed('AUTO :: ' + msg, kind || 'live'); } catch (e3) {} try { console.log('[hl520] ' + msg); } catch (e4) {} }

  /* shared stores with hl519 */
  var MEM = 'illu519_mem';
  function getMem() { var m = jget(MEM, []); return Array.isArray(m) ? m : []; }

  function searchCtx(q) {
    return new Promise(function (res) {
      var url = 'https://api.duckduckgo.com/?q=' + encodeURIComponent(String(q || '')) + '&format=json&no_html=1&skip_disambig=1';
      var t = setTimeout(function () { res(''); }, 10000);
      fetch(url).then(function (r) { return r.json(); }).then(function (d) {
        clearTimeout(t);
        var lines = [];
        if (d && d.AbstractText) lines.push(String(d.AbstractText) + (d.AbstractURL ? ' (' + d.AbstractURL + ')' : ''));
        var rel = (d && d.RelatedTopics) || [];
        for (var i = 0; i < rel.length && lines.length < 8; i++) {
          var rt2 = rel[i];
          if (rt2 && rt2.Text && rt2.FirstURL) lines.push(String(rt2.Text) + ' (' + rt2.FirstURL + ')');
          else if (rt2 && Array.isArray(rt2.Topics)) {
            for (var k = 0; k < rt2.Topics.length && lines.length < 8; k++) {
              if (rt2.Topics[k] && rt2.Topics[k].Text && rt2.Topics[k].FirstURL) lines.push(String(rt2.Topics[k].Text) + ' (' + rt2.Topics[k].FirstURL + ')');
            }
          }
        }
        res(lines.length ? 'LIVE WEB RESULTS:\n' + lines.join('\n') : '');
      })['catch'](function () { clearTimeout(t); res(''); });
    });
  }

  function urlCtx(q) {
    var m = String(q || '').match(/https?:\/\/[^\s)]+/); if (!m) return Promise.resolve('');
    return new Promise(function (res) {
      var t = setTimeout(function () { res(''); }, 15000);
      fetch('https://r.jina.ai/' + m[0]).then(function (r) { return r.text(); }).then(function (tx) {
        clearTimeout(t); res(tx && tx.trim() ? 'PAGE CONTENT (' + m[0] + '):\n' + String(tx).slice(0, 12000) : '');
      })['catch'](function () { clearTimeout(t); res(''); });
    });
  }

  function needsWeb(q) {
    q = String(q || '');
    if (q.length < 12) return false;
    return /\?|who|what|when|where|why|how|which|is there|are there|price|cost|news|weather|today|latest|current|update|release|vs|compare|best|top/i.test(q);
  }

  function autoRemember(q) {
    var facts = [], m;
    m = q.match(/\bmy name is ([A-Za-z' -]{2,30})/i); if (m) facts.push('name: ' + m[1].trim());
    m = q.match(/\bi (?:live in|am from) ([^.!?]{2,40})/i); if (m) facts.push('location: ' + m[1].trim());
    m = q.match(/\bremember (?:that )?([^.!?]{5,90})/i); if (m) facts.push(m[1].trim());
    m = q.match(/\bi (?:like|love|hate) ([^.!?]{3,60})/i); if (m) facts.push((/hate/i.test(m[0]) ? 'dislikes: ' : 'likes: ') + m[1].trim());
    if (!facts.length) return;
    var mem = getMem();
    facts.forEach(function (f) { var low = f.toLowerCase(); if (!mem.some(function (x) { return String(x).toLowerCase() === low; })) mem.push(f); });
    jset(MEM, mem.slice(-100));
    feed('auto-saved to memory: ' + facts.join(' | '));
  }

  /* wrap the site brain: every ask gets the automatic abilities */
  var joined = false, tries = 0;
  function joinSite() {
    if (joined) return true;
    if (typeof window.askOmni !== 'function') return false;
    if (window.__HL520joined) { joined = true; return true; }
    var inner = window.askOmni; joined = true; window.__HL520joined = true;
    window.askOmni = function (user) {
      var self = this;
      var q = String(user || '');
      try { autoRemember(q); } catch (e5) {}
      var wantsPilot = /https?:\/\/[^\s)]+/.test(q);
      var wantsSearch = needsWeb(q);
      if (!wantsPilot && !wantsSearch) return inner.call(self, user);
      return Promise.all([
        wantsPilot ? urlCtx(q) : Promise.resolve(''),
        wantsSearch ? searchCtx(q) : Promise.resolve('')
      ])['catch'](function () { return ['', '']; }).then(function (r) {
        var u2 = q + (r[0] ? '\n\n' + r[0] : '') + (r[1] ? '\n\n' + r[1] : '');
        return inner.call(self, u2);
      })['catch'](function () { return inner.call(self, q); });
    };
    feed('auto tier live: the site brain now reads pages, searches the web and remembers on its own');
    return true;
  }
  if (!joinSite()) { var jt = setInterval(function () { tries++; if (joinSite() || tries > 40) clearInterval(jt); }, 2000); }

  /* install as a real app (PWA manifest, data URI so no repo file needed) */
  try {
    var man = {
      name: 'ILLUMINATI', short_name: 'ILLUMINATI',
      start_url: location.origin + location.pathname,
      scope: location.origin + '/',
      display: 'standalone',
      background_color: '#080808', theme_color: '#080808'
    };
    var link = document.createElement('link');
    link.rel = 'manifest';
    link.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(man));
    document.head.appendChild(link);
    feed('app install ready: use your browser menu, add to home screen');
  } catch (e6) {}

  try { console.log('[hl520] auto tier armed'); } catch (e7) {}
  window.__HL520 = true;
})();
