/* ILLUMINATI upgrade #519: hl519-powersuite (v19.215) rev2
   THE POWER SUITE. Everything ChatGPT/Claude have that the site lacked,
   built on the free stack. Additive only: the site's own chat, brains,
   fleet (hl518), guards (hl516/517) and every existing feature stay.
   15 features:
    1 saved chat history + conversation list  2 persistent memory
    3 file uploads (text/csv/json/md/code)    4 image generation
    5 image understanding (vision)            6 web search in answers
    7 deep research mode (cited report)       8 streaming replies
    9 voice mode (mic + speak)               10 projects with folders
   11 custom instructions                    12 code artifacts live preview
   13 study mode                             14 share a chat
   15 scheduled prompts
   Power lanes race like the main race: relay stream first, then
   relay/horde/site-brain race fallback. Web search rides a free search
   API (results + URLs fed to the brain), deep research = 3 live
   searches synthesized into a cited report. Memory + instructions also reach
   the site's own brain through a fetch hook (system message injected,
   rewriter requests untouched, all body fields preserved, malformed stored
   sessions dropped, horde poll interval cleared on timeout). Guard: __HL519. Nothing removed.
*/
(function () {
  if (window.__HL519) return; window.__HL519 = true;
  var LS = { hist: 'illu519_hist', mem: 'illu519_mem', ins: 'illu519_ins', study: 'illu519_study', speak: 'illu519_speak', sched: 'illu519_sched', proj: 'illu519_proj' };
  function jget(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e2) {} }
  function feed(msg, kind) { try { if (typeof window.feed === 'function') window.feed('POWER :: ' + msg, kind || 'live'); } catch (e3) {} try { console.log('[hl519] ' + msg); } catch (e4) {} }

  /* ---------- settings ---------- */
  function getIns() { return String(jget(LS.ins, '') || ''); }
  function getMem() { var m = jget(LS.mem, []); return Array.isArray(m) ? m : []; }
  function isStudy() { return !!jget(LS.study, false); }
  function isSpeak() { return !!jget(LS.speak, false); }
  function systemBlock(extra) {
    var parts = [], ins = getIns().trim();
    if (ins) parts.push('USER INSTRUCTIONS (always apply): ' + ins);
    var mem = getMem();
    if (mem.length) parts.push('KNOWN FACTS ABOUT THE USER: ' + mem.join(' | '));
    if (isStudy()) parts.push('STUDY MODE: teach step by step. Guide with small steps and questions, never dump the whole answer at once.');
    if (extra) parts.push(extra);
    return parts.join('\n');
  }

  /* ---------- brain lanes (all free, no keys) ---------- */
  function pollURL() { return 'https://text.pollinations.ai/openai'; }
  function searchCtx(q) {
    return new Promise(function (res) {
      var url = 'https://api.duckduckgo.com/?q=' + encodeURIComponent(String(q || '')) + '&format=json&no_html=1&skip_disambig=1';
      var t = setTimeout(function () { res(''); }, 12000);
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
  function relayOnce(user, sys, model) {
    return new Promise(function (res, rej) {
      var msgs = [];
      if (sys) msgs.push({ role: 'system', content: sys });
      msgs.push({ role: 'user', content: String(user || '') });
      var ctl = null; try { ctl = new AbortController(); } catch (e0) {}
      var t = setTimeout(function () { try { ctl && ctl.abort(); } catch (e1) {} rej(new Error('timeout')); }, 45000);
      fetch(pollURL(), { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-illu519': '1' }, body: JSON.stringify({ model: model || 'openai', messages: msgs, private: true }), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .then(function (d) {
          clearTimeout(t);
          var c = d && d.choices && d.choices[0] && d.choices[0].message ? d.choices[0].message.content : '';
          c && String(c).trim().length > 1 ? res(String(c)) : rej(new Error('empty'));
        })
        ['catch'](function (e2) { clearTimeout(t); rej(e2); });
    });
  }
  function relayStream(user, sys, onTok, model) {
    return new Promise(function (res, rej) {
      var msgs = [];
      if (sys) msgs.push({ role: 'system', content: sys });
      msgs.push({ role: 'user', content: String(user || '') });
      var ctl = null; try { ctl = new AbortController(); } catch (e0) {}
      var t = setTimeout(function () { try { ctl && ctl.abort(); } catch (e1) {} rej(new Error('timeout')); }, 60000);
      fetch(pollURL(), { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-illu519': '1' }, body: JSON.stringify({ model: model || 'openai', messages: msgs, private: true, stream: true }), signal: ctl ? ctl.signal : undefined })
        .then(function (r) {
          if (!r.ok || !r.body) throw new Error('no stream');
          var reader = r.body.getReader(), dec = new TextDecoder(), buf = '', out = '';
          function pump() {
            reader.read().then(function (chunk) {
              if (chunk.done) { clearTimeout(t); out.trim().length ? res(out) : rej(new Error('empty stream')); return; }
              buf += dec.decode(chunk.value, { stream: true });
              var lines = buf.split('\n'); buf = lines.pop();
              for (var i = 0; i < lines.length; i++) {
                var ln = lines[i].trim();
                if (ln.indexOf('data:') !== 0) continue;
                var payload = ln.slice(5).trim();
                if (payload === '[DONE]') continue;
                try {
                  var j = JSON.parse(payload);
                  var delta = j && j.choices && j.choices[0] && (j.choices[0].delta || (j.choices[0].message || {}));
                  var piece = delta && (delta.content || '');
                  if (piece) { out += piece; try { onTok(piece); } catch (e5) {} }
                } catch (e6) {}
              }
              pump();
            }, function (e7) { clearTimeout(t); out.trim().length ? res(out) : rej(e7); });
          }
          pump();
        })
        ['catch'](function (e8) { clearTimeout(t); rej(e8); });
    });
  }
  function hordeOnce(user, sys) {
    return new Promise(function (res, rej) {
      var prompt = (sys ? sys + '\n\n' : '') + String(user || '');
      var ctl = null; try { ctl = new AbortController(); } catch (e0) {}
      var poll = null;
      var t = setTimeout(function () { try { ctl && ctl.abort(); } catch (e1) {} if (poll) clearInterval(poll); rej(new Error('timeout')); }, 48000);
      fetch('https://aihorde.net/api/v2/generate/text/async', { method: 'POST', headers: { 'Content-Type': 'application/json', 'apikey': '0000000000' }, body: JSON.stringify({ prompt: prompt, params: { max_length: 512, max_context_length: 1024 } }) })
        .then(function (r) { if (!r.ok) throw new Error('horde submit ' + r.status); return r.json(); })
        .then(function (j) {
          var id = j && j.id; if (!id) throw new Error('no horde id');
          var tries = 0;
          poll = setInterval(function () {
            tries++;
            fetch('https://aihorde.net/api/v2/generate/text/status/' + id)
              .then(function (r2) { return r2.json(); })
              .then(function (s) {
                if (s && s.done) {
                  clearInterval(poll); clearTimeout(t);
                  var txt = '';
                  try { txt = s.generations[0].text; } catch (e3) {}
                  txt && txt.trim().length > 1 ? res(String(txt)) : rej(new Error('horde empty'));
                } else if (tries > 24) { clearInterval(poll); clearTimeout(t); rej(new Error('horde slow')); }
              })
              ['catch'](function () { if (tries > 24) { clearInterval(poll); clearTimeout(t); rej(new Error('horde poll fail')); } });
          }, 2000);
        })
        ['catch'](function (e4) { clearTimeout(t); rej(e4); });
    });
  }
  function race(user, sys) {
    var entries = [
      relayOnce(user, sys)['catch'](function () { return null; }),
      hordeOnce(user, sys)['catch'](function () { return null; })
    ];
    try { if (typeof window.askOmni === 'function') entries.push(Promise.resolve(window.askOmni(user))['catch'](function () { return null; })); } catch (e9) {}
    return new Promise(function (res) {
      var n = entries.length, vals = [], got = 0, done = false;
      for (var i = 0; i < n; i++) vals.push(null);
      function check() {
        if (done) return;
        for (var k = 0; k < n; k++) { if (vals[k]) { done = true; res(vals[k]); return; } }
        if (got >= n) { done = true; res(null); }
      }
      entries.forEach(function (p, i2) { Promise.resolve(p).then(function (v) { vals[i2] = v; got++; check(); }, function () { got++; check(); }); });
    });
  }

  /* ---------- memory + instructions reach the site's own brain ---------- */
  if (typeof window.fetch === 'function') {
    var origFetch = window.fetch;
    window.fetch = async function () {
      var args = arguments, input = args[0], init = args[1];
      try {
        var url = (typeof input === 'string') ? input : (input && input.url) || '';
        var body = init && init.body ? String(init.body) : '';
        if (url.indexOf('text.pollinations.ai/openai') > -1 && body.indexOf('ANSWER TO REWRITE') === -1 && body.indexOf('USER INSTRUCTIONS (always apply)') === -1) {
          var j = JSON.parse(body);
          if (j && Array.isArray(j.messages) && j.messages.length) {
            var sys = systemBlock();
            if (sys) {
              var msgs2;
              if (j.messages[0] && j.messages[0].role === 'system') {
                msgs2 = j.messages.slice();
                msgs2[0] = { role: 'system', content: String(msgs2[0].content || '') + '\n' + sys };
              } else {
                msgs2 = [{ role: 'system', content: sys }].concat(j.messages);
              }
              var body2 = {}; for (var k2 in j) body2[k2] = j[k2];
              body2.messages = msgs2;
              var init2 = {}; for (var k3 in init) init2[k3] = init[k3];
              init2.body = JSON.stringify(body2);
              return origFetch.apply(this, [input, init2]);
            }
          }
        }
      } catch (e10) {}
      return origFetch.apply(this, args);
    };
  }

  /* ---------- history: record the site's own chat too ---------- */
  var sessions = jget(LS.hist, []);
  if (!Array.isArray(sessions)) sessions = [];
  sessions = sessions.filter(function (s) { return s && typeof s === 'object' && Array.isArray(s.messages); });
  function saveSessions() { sessions = sessions.slice(-60); jset(LS.hist, sessions); }
  function currentSession() {
    if (!sessions.length || sessions[sessions.length - 1].closed) {
      sessions.push({ id: 's' + Date.now(), title: 'chat ' + new Date().toLocaleString(), ts: Date.now(), project: '', messages: [] });
      saveSessions();
    }
    return sessions[sessions.length - 1];
  }
  function recordQA(q, a) {
    try {
      var s = currentOpen || currentSession();
      s.messages.push({ role: 'user', content: String(q || '') });
      if (a) s.messages.push({ role: 'assistant', content: String(a) });
      if (s.messages.length === 1 && q) s.title = String(q).slice(0, 40);
      saveSessions();
    } catch (e11) {}
  }
  var siteJoined = false, siteTries = 0;
  function joinSite() {
    if (siteJoined) return true;
    if (typeof window.askOmni !== 'function') return false;
    var inner = window.askOmni; siteJoined = true;
    window.askOmni = function (user) {
      var p = inner.call(this, user);
      Promise.resolve(p).then(function (a) { if (a != null && typeof a === 'string') recordQA(user, a); }, function () {});
      return p;
    };
    return true;
  }
  if (!joinSite()) { var jt = setInterval(function () { siteTries++; if (joinSite() || siteTries > 30) clearInterval(jt); }, 2000); }

  /* ---------- UI ---------- */
  var CSS = '.illu519-fab{position:fixed;right:14px;bottom:14px;z-index:99998;background:linear-gradient(135deg,#0a0f1e,#14082a);color:#0ff;border:1px solid #0ff;box-shadow:0 0 12px #0ff8;padding:10px 14px;border-radius:12px;font:700 13px monospace;cursor:pointer}.illu519-panel{position:fixed;top:0;right:0;bottom:0;width:min(92vw,420px);z-index:99999;background:#05070f;color:#cfe;border-left:1px solid #0ff4;box-shadow:-8px 0 30px #000c;transform:translateX(102%);transition:transform .25s;overflow-y:auto;font:13px monospace;padding-bottom:80px}.illu519-panel.open{transform:none}.illu519-head{position:sticky;top:0;background:#05070fee;padding:12px;border-bottom:1px solid #0ff3;display:flex;justify-content:space-between;align-items:center;z-index:2}.illu519-head b{color:#0ff;letter-spacing:1px}.illu519-x{cursor:pointer;color:#f6a;padding:2px 8px;border:1px solid #f6a4;border-radius:8px}.illu519-sec{padding:10px 12px;border-bottom:1px solid #0ff2}.illu519-sec h4{margin:2px 0 8px;color:#f6a;font-size:12px;letter-spacing:1px}.illu519-row{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.illu519-btn{background:#0a1626;color:#0ff;border:1px solid #0ff5;border-radius:8px;padding:6px 10px;font:12px monospace;cursor:pointer}.illu519-btn.off{color:#678;border-color:#345}.illu519-in{flex:1;min-width:120px;background:#0a1626;border:1px solid #0ff4;color:#cfe;border-radius:8px;padding:7px;font:12px monospace}.illu519-msgs{max-height:46vh;overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:8px}.illu519-b{max-width:92%;padding:8px 10px;border-radius:10px;white-space:pre-wrap;word-break:break-word;font:12.5px monospace;line-height:1.45}.illu519-u{align-self:flex-end;background:#101a33;border:1px solid #0ff3;color:#cff}.illu519-a{align-self:flex-start;background:#0a1626;border:1px solid #f6a3;color:#eee}.illu519-hist{max-height:180px;overflow-y:auto}.illu519-hist div{padding:6px;border-bottom:1px solid #0ff1;cursor:pointer;display:flex;justify-content:space-between;gap:6px}.illu519-hist div:hover{background:#0a1626}.illu519-hist .del{color:#f66;cursor:pointer}.illu519-note{color:#7fa;font-size:11px;margin:4px 0}.illu519-run{display:inline-block;margin-top:6px;background:#160a26;color:#f6a;border:1px solid #f6a5;border-radius:8px;padding:4px 10px;cursor:pointer;font:11px monospace}.illu519-art{width:100%;border:1px solid #f6a3;border-radius:10px;min-height:120px;background:#fff;margin-top:6px}.illu519-img{max-width:100%;border:1px solid #0ff4;border-radius:10px;margin-top:6px}';
  try { var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); } catch (e12) {}
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === 'text') el.textContent = attrs[k]; else if (k === 'html') el.innerHTML = attrs[k]; else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), attrs[k]); else el.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { el.appendChild(c); });
    return el;
  }
  var panel = h('div', { class: 'illu519-panel' });
  var fab = h('div', { class: 'illu519-fab', text: 'POWER', onclick: function () { panel.classList.toggle('open'); renderHistory(); } });
  function mount() { if (!document.body) return setTimeout(mount, 400); document.body.appendChild(fab); document.body.appendChild(panel); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();

  var head = h('div', { class: 'illu519-head' }, [h('b', { text: 'POWER SUITE' }), h('span', { class: 'illu519-x', text: 'CLOSE', onclick: function () { panel.classList.remove('open'); } })]);
  panel.appendChild(head);

  /* power chat */
  var msgsBox = h('div', { class: 'illu519-msgs' });
  var input = h('input', { class: 'illu519-in', placeholder: 'ask the power chat anything' });
  var fileIn = h('input', { type: 'file', multiple: true, style: 'display:none' });
  var searchOn = false, pendingFiles = [], pendingImage = null;
  function addMsg(role, text) {
    var b = h('div', { class: 'illu519-b ' + (role === 'user' ? 'illu519-u' : 'illu519-a') });
    b.textContent = text || '';
    msgsBox.appendChild(b); msgsBox.scrollTop = msgsBox.scrollHeight;
    if (role === 'assistant') wireArtifacts(b, text || '');
    return b;
  }
  function wireArtifacts(bub, raw) {
    try {
      var m = raw.match(/```html\n([\s\S]*?)```/i) || raw.match(/```htm\n([\s\S]*?)```/i);
      if (!m) return;
      var btn = h('button', { class: 'illu519-run', text: 'RUN THIS CODE', onclick: function () {
        var frame = h('iframe', { class: 'illu519-art', sandbox: 'allow-scripts' });
        frame.srcdoc = m[1];
        bub.appendChild(frame);
        btn.textContent = 'RERUN';
      } });
      bub.appendChild(btn);
    } catch (e13) {}
  }
  function speak(text) { try { if (!isSpeak() || !window.speechSynthesis) return; window.speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(String(text).slice(0, 1200)); window.speechSynthesis.speak(u); } catch (e14) {} }
  function sendPower(text, opts) {
    var q = String(text || input.value || '').trim();
    if (!q && !pendingImage && !pendingFiles.length) return;
    input.value = '';
    var s = currentSession();
    var userEl = addMsg('user', q || (pendingImage ? '[image attached]' : '[files attached]'));
    var ctx = '';
    if (pendingFiles.length) {
      ctx = pendingFiles.map(function (f) { return 'FILE ' + f.name + ':\n' + f.text.slice(0, 8000); }).join('\n\n');
      pendingFiles = [];
    }
    var img = pendingImage; pendingImage = null;
    var sys = systemBlock();
    var userModel = q + (ctx ? '\n\nCONTEXT FROM UPLOADED FILES:\n' + ctx : '');
    var aiEl = addMsg('assistant', '');
    var got = '';
    function finish(v) {
      if (!v) { aiEl.textContent = got || 'all lanes busy, try again in a moment'; }
      else { aiEl.textContent = v; wireArtifacts(aiEl, v); }
      speak(aiEl.textContent);
      recordQA(q || '[attachment]', aiEl.textContent);
    }
    if (img) {
      var vmsgs = [{ role: 'user', content: [{ type: 'text', text: q || 'Describe this image and answer any question about it.' }, { type: 'image_url', image_url: { url: img } }] }];
      fetch(pollURL(), { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-illu519': '1' }, body: JSON.stringify({ model: 'openai', messages: (sys ? [{ role: 'system', content: sys }].concat([{ role: 'user', content: vmsgs[0].content }]) : vmsgs), private: true }) })
        .then(function (r) { if (!r.ok) throw new Error('v http ' + r.status); return r.json(); })
        .then(function (d) { var c = d && d.choices && d.choices[0] && d.choices[0].message ? d.choices[0].message.content : ''; if (!c || !c.trim()) throw new Error('v empty'); finish(String(c)); })
        ['catch'](function () {
          fetch(pollURL(), { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-illu519': '1' }, body: JSON.stringify({ model: 'openai-fast', messages: (sys ? [{ role: 'system', content: sys }].concat([{ role: 'user', content: vmsgs[0].content }]) : vmsgs), private: true }) })
            .then(function (r2) { if (!r2.ok) throw new Error('v2 http'); return r2.json(); })
            .then(function (d2) { var c2 = d2 && d2.choices && d2.choices[0] && d2.choices[0].message ? d2.choices[0].message.content : ''; finish(c2 ? String(c2) : 'vision lanes busy, try again'); })
            ['catch'](function () { finish('vision lanes busy, try again'); });
        });
      return;
    }
    function proceed(userArg) {
    /* stream first, race fallback */
    var raced = false;
    function startRace() {
      if (raced) return; raced = true;
      race(userArg, sys).then(function (v) {
        if (!v && !got) { aiEl.textContent = 'all lanes busy, try again in a moment'; return; }
        if (v && (!got || v.length > got.length)) { aiEl.textContent = v; wireArtifacts(aiEl, v); }
        speak(aiEl.textContent);
        recordQA(q, aiEl.textContent);
      });
    }
    var streamTimer = setTimeout(startRace, 5000);
    relayStream(userArg, sys, function (piece) {
      clearTimeout(streamTimer);
      got += piece;
      aiEl.textContent = got;
      msgsBox.scrollTop = msgsBox.scrollHeight;
    }, 'openai').then(function (full) {
      if (!raced && full && full.trim().length > 1) {
        aiEl.textContent = full; wireArtifacts(aiEl, full);
        speak(full);
        recordQA(q, full);
      } else if (!got) { startRace(); }
    })['catch'](startRace);
    }
    if (searchOn) searchCtx(q).then(function (sc) { proceed(userModel + (sc ? '\n\n' + sc : '')); }); else proceed(userModel);
  }
  var sendBtn = h('button', { class: 'illu519-btn', text: 'SEND', onclick: function () { sendPower(); } });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') sendPower(); });

  var micBtn = h('button', { class: 'illu519-btn', text: 'MIC', onclick: function () {
    try {
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { feed('voice input not supported in this browser', 'warn'); return; }
      var r = new SR(); r.lang = 'en-US';
      r.onresult = function (ev) { var t = ev.results[0][0].transcript; input.value = t; sendPower(); };
      r.onerror = function () { feed('mic error, type it instead', 'warn'); };
      r.start(); micBtn.textContent = 'LISTENING';
      r.onend = function () { micBtn.textContent = 'MIC'; };
    } catch (e15) { feed('mic unavailable', 'warn'); }
  } });
  var speakBtn = h('button', { class: 'illu519-btn' + (isSpeak() ? '' : ' off'), text: 'SPEAK REPLIES', onclick: function () {
    var v = !isSpeak(); jset(LS.speak, v); speakBtn.classList[v ? 'remove' : 'add']('off'); feed('speak replies ' + (v ? 'on' : 'off'));
  } });
  var searchBtn = h('button', { class: 'illu519-btn off', text: 'WEB SEARCH', onclick: function () {
    searchOn = !searchOn; searchBtn.classList[searchOn ? 'remove' : 'add']('off');
    feed('web search in answers ' + (searchOn ? 'ON (live web results with sources)' : 'off'));
  } });
  var deepBtn = h('button', { class: 'illu519-btn', text: 'DEEP RESEARCH', onclick: function () {
    var q = input.value.trim();
    if (!q) { feed('type a question first, then hit deep research', 'warn'); return; }
    input.value = '';
    addMsg('user', '[deep research] ' + q);
    var rep = addMsg('assistant', 'researching: ' + q);
    var queries = [];
    relayOnce('Give exactly 3 diverse web search queries, one per line, no numbering, to research this well: ' + q, systemBlock()).then(function (qs) {
      queries = qs.split('\n').map(function (x) { return x.replace(/^[-*\d.\s]+/, '').trim(); }).filter(function (x) { return x.length > 2; }).slice(0, 3);
      if (!queries.length) queries = [q];
      return Promise.all(queries.map(function (qq) {
        return searchCtx(qq)['catch'](function () { return ''; });
      }));
    }).then(function (finds) {
      var notes = finds.filter(Boolean).join('\n\n');
      if (!notes.trim()) { rep.textContent = 'research lanes busy, try again'; return; }
      return relayOnce('Synthesize a clear cited report answering: ' + q + '\n\nFINDINGS:\n' + notes.slice(0, 12000) + '\n\nWrite the report with a short summary first, then details, then a SOURCES list of the links.', systemBlock()).then(function (r) {
        rep.textContent = r || 'research lanes busy, try again';
        wireArtifacts(rep, rep.textContent);
        speak(rep.textContent);
        recordQA('[deep research] ' + q, rep.textContent);
      });
    })['catch'](function () { rep.textContent = 'research lanes busy, try again'; });
  } });
  var studyBtn = h('button', { class: 'illu519-btn' + (isStudy() ? '' : ' off'), text: 'STUDY MODE', onclick: function () {
    var v = !isStudy(); jset(LS.study, v); studyBtn.classList[v ? 'remove' : 'add']('off');
    feed('study mode ' + (v ? 'ON (step by step teaching)' : 'off'));
  } });
  var imgPrompt = h('input', { class: 'illu519-in', placeholder: 'describe an image to generate' });
  var imgBtn = h('button', { class: 'illu519-btn', text: 'GENERATE IMAGE', onclick: function () {
    var p = imgPrompt.value.trim(); if (!p) return; imgPrompt.value = '';
    var b = addMsg('assistant', 'image: ' + p);
    var img = h('img', { class: 'illu519-img', alt: p, src: 'https://image.pollinations.ai/prompt/' + encodeURIComponent(p) + '?width=768&height=768&nologo=true' });
    var link = h('a', { href: img.src, target: '_blank', class: 'illu519-run', text: 'OPEN FULL SIZE' });
    b.appendChild(document.createElement('br')); b.appendChild(img); b.appendChild(document.createElement('br')); b.appendChild(link);
  } });
  fileIn.addEventListener('change', function () {
    var fs = Array.prototype.slice.call(fileIn.files || []);
    fs.forEach(function (f) {
      if (f.type.indexOf('image/') === 0) {
        var rd = new FileReader();
        rd.onload = function () { pendingImage = String(rd.result); addMsg('user', '[image attached] ' + f.name + ' - ask anything about it'); };
        rd.onerror = function () { feed('could not read ' + f.name); };
        rd.readAsDataURL(f); return;
      }
      var rt = new FileReader();
      rt.onload = function () { pendingFiles.push({ name: f.name, text: String(rt.result || '').slice(0, 20000) }); addMsg('user', '[file attached] ' + f.name + ' - it rides with your next message'); };
      rt.onerror = function () { feed('could not read ' + f.name); };
      rt.readAsText(f);
    });
    fileIn.value = '';
  });
  var attachBtn = h('button', { class: 'illu519-btn', text: 'ATTACH', onclick: function () { fileIn.click(); } });

  var chatSec = h('div', { class: 'illu519-sec' }, [
    h('h4', { text: 'POWER CHAT (streams live)' }),
    msgsBox,
    h('div', { class: 'illu519-row' }, [attachBtn, micBtn, searchBtn, deepBtn, studyBtn, speakBtn]),
    h('div', { class: 'illu519-row' }, [input, sendBtn]),
    h('div', { class: 'illu519-note', text: 'uploads: text, csv, json, md, code files read as context. images are understood by vision lanes.' }),
    h('div', { class: 'illu519-row' }, [imgPrompt, imgBtn])
  ]);
  panel.appendChild(chatSec);

  /* memory + instructions */
  var memBox = h('div', { class: 'illu519-in', style: 'min-height:60px;width:100%;resize:vertical' });
  memBox.contentEditable = 'true';
  function renderMem() { memBox.textContent = getMem().map(function (m, i) { return (i + 1) + '. ' + m; }).join('\n'); }
  var memSave = h('button', { class: 'illu519-btn', text: 'SAVE MEMORY', onclick: function () {
    var lines = String(memBox.textContent || '').split('\n').map(function (x) { return x.replace(/^\s*\d+\.\s*/, '').trim(); }).filter(Boolean);
    jset(LS.mem, lines.slice(0, 100)); feed('memory saved: ' + lines.length + ' facts, the brain remembers them everywhere');
  } });
  var memForget = h('button', { class: 'illu519-btn', text: 'CLEAR MEMORY', onclick: function () { jset(LS.mem, []); renderMem(); feed('memory cleared'); } });
  var insBox = h('textarea', { class: 'illu519-in', style: 'min-height:50px;width:100%;resize:vertical', placeholder: 'how should the ai always talk to you? (custom instructions)' });
  insBox.value = getIns();
  var insSave = h('button', { class: 'illu519-btn', text: 'SAVE INSTRUCTIONS', onclick: function () {
    jset(LS.ins, insBox.value.slice(0, 2000)); feed('custom instructions saved, they now ride every chat, site chat included');
  } });
  panel.appendChild(h('div', { class: 'illu519-sec' }, [h('h4', { text: 'MEMORY + INSTRUCTIONS' }), memBox, h('div', { class: 'illu519-row' }, [memSave, memForget]), insBox, insSave]));

  /* projects + history */
  var projFilter = h('input', { class: 'illu519-in', placeholder: 'project name (blank = all)' });
  var histBox = h('div', { class: 'illu519-hist' });
  function renderHistory() {
    histBox.textContent = '';
    var pf = projFilter.value.trim().toLowerCase();
    var list = sessions.slice().reverse().filter(function (s) { return !pf || String(s.project || '').toLowerCase() === pf; });
    list.slice(0, 30).forEach(function (s) {
      var row = h('div', {}, [
        h('span', { text: (s.project ? '[' + s.project + '] ' : '') + (s.title || 'chat') }),
        h('span', { class: 'del', text: 'DEL', onclick: function (ev) { ev.stopPropagation(); sessions = sessions.filter(function (x) { return x.id !== s.id; }); saveSessions(); renderHistory(); } })
      ]);
      row.addEventListener('click', function () {
        msgsBox.textContent = '';
        (s.messages || []).forEach(function (m) { addMsg(m.role, m.content); });
        currentOpen = s;
        feed('opened saved chat: ' + (s.title || s.id));
      });
      histBox.appendChild(row);
    });
    if (!list.length) histBox.appendChild(h('div', { text: 'no saved chats yet' }));
  }
  var currentOpen = null;
  var newChatBtn = h('button', { class: 'illu519-btn', text: 'NEW CHAT', onclick: function () {
    var act = currentOpen || (sessions.length ? sessions[sessions.length - 1] : null);
    if (act) act.closed = true;
    currentOpen = null; saveSessions(); msgsBox.textContent = ''; renderHistory(); feed('new chat started');
  } });
  var setProjBtn = h('button', { class: 'illu519-btn', text: 'SET PROJECT', onclick: function () {
    var p = (projFilter.value || '').trim(); if (!p) { feed('type a project name first'); return; }
    var s = currentOpen || currentSession(); s.project = p;
    var proj = jget(LS.proj, {}); if (!proj[p]) proj[p] = '';
    jset(LS.proj, proj); saveSessions(); renderHistory();
    feed('chat filed under project: ' + p);
  } });
  var shareBtn = h('button', { class: 'illu519-btn', text: 'SHARE CHAT', onclick: function () {
    var s = currentOpen || currentSession();
    var text = (s.title || 'ILLUMINATI chat') + '\n\n' + (Array.isArray(s.messages) ? s.messages : []).map(function (m) { return (m && m.role === 'user' ? 'YOU: ' : 'ILLUMINATI: ') + String((m && m.content) || ''); }).join('\n\n');
    try {
      if (navigator.share) navigator.share({ title: s.title || 'ILLUMINATI chat', text: text.slice(0, 4000) });
      else if (navigator.clipboard) { navigator.clipboard.writeText(text).then(function () { feed('chat copied to clipboard'); }, function () { feed('copy failed'); }); }
      else feed('sharing not supported here');
    } catch (e16) { feed('sharing not supported here'); }
  } });
  panel.appendChild(h('div', { class: 'illu519-sec' }, [h('h4', { text: 'PROJECTS + SAVED CHATS' }), h('div', { class: 'illu519-row' }, [projFilter, newChatBtn, setProjBtn]), h('div', { class: 'illu519-row' }, [shareBtn]), histBox]));

  /* scheduled prompts */
  var schedBox = h('div', { class: 'illu519-hist' });
  var schedPrompt = h('input', { class: 'illu519-in', placeholder: 'prompt to run on a timer' });
  var schedMin = h('input', { class: 'illu519-in', placeholder: 'minutes', style: 'max-width:90px' });
  function renderSched() {
    schedBox.textContent = '';
    (jget(LS.sched, [])).forEach(function (s) {
      var row = h('div', {}, [
        h('span', { text: 'every ' + s.min + 'm: ' + s.prompt.slice(0, 40) }),
        h('span', { class: 'del', text: 'DEL', onclick: function () {
          jset(LS.sched, jget(LS.sched, []).filter(function (x) { return x.id !== s.id; })); renderSched();
        } })
      ]);
      schedBox.appendChild(row);
    });
    if (!jget(LS.sched, []).length) schedBox.appendChild(h('div', { text: 'no scheduled prompts yet' }));
  }
  var schedAdd = h('button', { class: 'illu519-btn', text: 'SCHEDULE', onclick: function () {
    var p = schedPrompt.value.trim(), m = parseInt(schedMin.value, 10);
    if (!p || !(m > 0)) { feed('need a prompt and minutes'); return; }
    schedPrompt.value = ''; schedMin.value = '';
    var list = jget(LS.sched, []); list.push({ id: 'c' + Date.now(), prompt: p, min: m, nextAt: Date.now() + m * 60000 });
    jset(LS.sched, list); renderSched();
    feed('scheduled prompt armed: every ' + m + ' min (runs while the site is open)');
  } });
  setInterval(function () {
    var list = jget(LS.sched, []); if (!Array.isArray(list)) return;
    var dirty = false;
    list.forEach(function (s) {
      if (!s || typeof s.prompt !== 'string' || !(s.min > 0) || !isFinite(s.nextAt)) { dirty = true; s._drop = true; return; }
      if (s._busy) return;
      if (Date.now() >= s.nextAt) {
        s.nextAt = Date.now() + s.min * 60000; s._busy = true; dirty = true;
        setTimeout(function () { s._busy = false; }, 120000);
        try { sendPower('[scheduled] ' + s.prompt, {}); } catch (e17) {}
        feed('scheduled prompt fired: ' + s.prompt.slice(0, 30));
      }
    });
    if (dirty) jset(LS.sched, list.filter(function (x) { return x && !x._drop; }));
  }, 20000);
  panel.appendChild(h('div', { class: 'illu519-sec' }, [h('h4', { text: 'SCHEDULED PROMPTS' }), schedBox, h('div', { class: 'illu519-row' }, [schedPrompt, schedMin, schedAdd])]));

  renderMem(); renderSched(); renderHistory();
  projFilter.addEventListener('input', renderHistory);

  feed('power suite online: streaming, memory, history, uploads, image gen, vision, web search, deep research, voice, projects, artifacts, study mode, share, scheduled prompts. nothing removed.', 'live');
  try { console.log('[hl519] power suite armed'); } catch (e18) {}
})();
