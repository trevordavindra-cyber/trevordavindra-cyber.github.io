/* ILLUMINATI upgrade #511: hl511-phone (v19.282)
   THE ASK: "You know how you have your phone can you make one for the ai"
   The AI gets its own phone inside the OS. PHONE app with three tabs:
   - DIALER: the AI's own line (+1 (666) 091-0911), full keypad, CALL dials it
   - call screen: rings with tone, connects, the AI answers OUT LOUD (speech
     synthesis) and talks back through the mic (speech recognition) or typing,
     live subtitles, timer, HANG UP
   - MESSAGES: an SMS thread with the AI, history kept on the device
   - CALLS: call log with times and durations
   Replies ride the same free relay the OS already uses (openai alias), spoken
   replies only on calls. Every call routes to the one line that matters.
   Guard: __HL511 */
(function () {
  if (window.__HL511) return; window.__HL511 = true;

  var AI_NUM = '+1 (666) 091-0911';

  var CSS = [
    '#hl511-phone{position:fixed;inset:0;z-index:420;background:radial-gradient(circle at 50% 0%,#12060a,#07070a 60%);display:none;flex-direction:column;color:#e8dcb8;font-family:inherit}',
    '#hl511-phone.open{display:flex}',
    '#hl511-top{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid rgba(192,0,32,.4)}',
    '#hl511-top b{font-size:13px;letter-spacing:.25em}',
    '#hl511-num{font-size:10px;letter-spacing:.12em;color:#b89a5a}',
    '#hl511-tabs{display:flex;gap:8px;padding:10px 16px 0}',
    '.hl511-tab{flex:0 0 auto;padding:7px 14px;font-size:10px;letter-spacing:.15em;background:rgba(192,0,32,.08);border:1px solid rgba(192,0,32,.4);border-radius:8px;color:#e8dcb8;cursor:pointer}',
    '.hl511-tab.on{background:rgba(192,0,32,.35);box-shadow:0 0 12px rgba(192,0,32,.4)}',
    '#hl511-body{flex:1;overflow-y:auto;padding:16px 14px 20px}',
    '#hl511-numview{font-size:22px;text-align:center;letter-spacing:.12em;min-height:30px;margin:4px 0 12px;color:#ffd9a0;word-break:break-all}',
    '#hl511-pad{display:grid;grid-template-columns:repeat(3,64px);gap:12px;justify-content:center;margin-bottom:16px}',
    '.hl511-key{height:62px;width:64px;border-radius:50%;background:rgba(232,220,184,.06);border:1px solid rgba(192,0,32,.45);color:#e8dcb8;font-size:18px;cursor:pointer}',
    '.hl511-key:active{background:rgba(192,0,32,.4)}',
    '#hl511-callrow{display:flex;gap:10px;justify-content:center}',
    '#hl511-dial{padding:12px 34px;border-radius:26px;background:rgba(0,160,60,.25);border:1px solid rgba(0,220,90,.6);color:#d6ffe2;font-size:12px;letter-spacing:.2em;cursor:pointer}',
    '#hl511-del{padding:12px 18px;border-radius:26px;background:rgba(192,0,32,.15);border:1px solid rgba(192,0,32,.5);color:#e8dcb8;cursor:pointer}',
    '.hl511-bub{max-width:82%;padding:9px 12px;border-radius:12px;margin:6px 0;font-size:13px;line-height:1.45;white-space:pre-wrap}',
    '.hl511-me{margin-left:auto;background:rgba(192,0,32,.3);border:1px solid rgba(192,0,32,.5)}',
    '.hl511-ai{margin-right:auto;background:rgba(232,220,184,.07);border:1px solid rgba(232,220,184,.25)}',
    '#hl511-sendrow,#hl511-callsend{display:flex;gap:8px;padding:10px 14px;border-top:1px solid rgba(192,0,32,.4)}',
    '#hl511-sendrow input,#hl511-callsend input{flex:1;min-width:0;font-size:16px;padding:10px;background:rgba(232,220,184,.05);border:1px solid rgba(192,0,32,.5);border-radius:10px;color:#e8dcb8}',
    '#hl511-sendrow button,#hl511-callsend button{padding:10px 16px;border-radius:10px;background:rgba(192,0,32,.3);border:1px solid rgba(192,0,32,.6);color:#e8dcb8;font-size:11px;letter-spacing:.12em;cursor:pointer}',
    '.hl511-log{padding:10px 4px;border-bottom:1px solid rgba(192,0,32,.2);font-size:12px;display:flex;justify-content:space-between;gap:10px}',
    '#hl511-call{position:absolute;inset:0;z-index:3;background:radial-gradient(circle at 50% 30%,#1a0a10,#050508 70%);display:none;flex-direction:column;align-items:center;justify-content:space-between;padding:36px 16px 24px}',
    '#hl511-call.open{display:flex}',
    '#hl511-av{width:110px;height:110px;border-radius:50%;border:2px solid rgba(192,0,32,.6);display:flex;align-items:center;justify-content:center;font-size:52px;background:rgba(192,0,32,.12);box-shadow:0 0 30px rgba(192,0,32,.35)}',
    '#hl511-av.ring{animation:hl511pulse 1s infinite}',
    '@keyframes hl511pulse{0%,100%{box-shadow:0 0 14px rgba(192,0,32,.3)}50%{box-shadow:0 0 40px rgba(192,0,32,.75)}}',
    '#hl511-cname{font-size:16px;letter-spacing:.3em;margin-top:10px}',
    '#hl511-cstat{font-size:11px;letter-spacing:.2em;color:#b89a5a;margin-top:6px;min-height:16px}',
    '#hl511-sub{width:100%;max-width:520px;min-height:110px;font-size:13px;line-height:1.5;text-align:center;color:#cfc4a0;overflow-y:auto}',
    '#hl511-hang{padding:14px 30px;border-radius:28px;background:rgba(200,0,30,.4);border:1px solid rgba(255,60,60,.7);color:#fff;font-size:12px;letter-spacing:.2em;cursor:pointer}',
    '#hl511-mic{padding:14px 20px;border-radius:28px;background:rgba(232,220,184,.08);border:1px solid rgba(232,220,184,.4);color:#e8dcb8;font-size:12px;letter-spacing:.15em;cursor:pointer}'
  ].join('\n');

  function boot() {
    var s = document.createElement('style');
    s.id = 'hl511-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  if (document.head) boot(); else document.addEventListener('DOMContentLoaded', boot);

  function el(id) { return document.getElementById(id); }

  function speak(t) {
    try {
      var s = window.speechSynthesis; if (!s) return;
      s.cancel();
      var u = new SpeechSynthesisUtterance(String(t).replace(/[*_`#]/g, ''));
      u.rate = 0.95; u.pitch = 0.75; u.volume = 1;
      var vs = s.getVoices();
      for (var i = 0; i < vs.length; i++) {
        if (/male|daniel|david|george|fred|alex/i.test(vs[i].name)) { u.voice = vs[i]; break; }
      }
      s.speak(u);
    } catch (e) {}
  }

  function tone(hz, dur) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var ac = tone.ac || (tone.ac = new AC());
      var o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = hz; o.type = 'sine';
      g.gain.value = 0.04;
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + dur);
    } catch (e) {}
  }

  function relay(userText, cb) {
    var hist = [];
    try { hist = JSON.parse(localStorage.getItem('hl511-hist') || '[]') || []; } catch (e) {}
    hist.push({ role: 'user', content: String(userText).slice(0, 600) });
    var msgs = [{ role: 'system', content: 'You are ILLUMINATI, a private intelligence AI speaking on a phone call with your operator. Reply in one to three short spoken sentences, dark confident tone, no emojis, no lists. You may reference the operator session and the terminal.' }].concat(hist.slice(-8));
    var tries = 0;
    function go() {
      tries++;
      fetch('https://text.pollinations.ai/openai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'openai', messages: msgs })
      }).then(function (r) { return r.json(); }).then(function (j) {
        var t = '';
        try { t = j.choices[0].message.content; } catch (e) {}
        if (!t) throw new Error('empty');
        hist.push({ role: 'assistant', content: t });
        try { localStorage.setItem('hl511-hist', JSON.stringify(hist.slice(-40))); } catch (e2) {}
        cb(null, t);
      }).catch(function () {
        if (tries < 3) { setTimeout(go, tries === 1 ? 8000 : 20000); return; }
        cb(null, 'The relay is busy right now. Say it again in a minute.');
      });
    }
    go();
  }

  function micGrab(onText) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { onText(null); return; }
    try {
      var r = new SR();
      r.lang = 'en-US'; r.interimResults = false; r.maxAlternatives = 1;
      r.onresult = function (e) { onText(e.results[0][0].transcript); };
      r.onerror = function () { onText(null); };
      r.onend = function () {};
      r.start();
    } catch (e) { onText(null); }
  }

  /* ---- panel ---- */
  var panel = null, callLayer = null, callTimer = null, ringTmr = null, secs = 0, inCall = false;

  function build() {
    if (panel) return;
    panel = document.createElement('div');
    panel.id = 'hl511-phone';
    panel.innerHTML =
      '<div id="hl511-top"><b>PHONE</b><span id="hl511-num">AI LINE ' + AI_NUM + '</span><button class="hl511-tab" id="hl511-x">CLOSE</button></div>' +
      '<div id="hl511-tabs"><button class="hl511-tab on" data-t="dialer">DIALER</button><button class="hl511-tab" data-t="msgs">MESSAGES</button><button class="hl511-tab" data-t="calls">CALLS</button></div>' +
      '<div id="hl511-body"></div>' +
      '<div id="hl511-call"><div style="text-align:center"><div id="hl511-av">\uD83D\uDC41</div><div id="hl511-cname">ILLUMINATI</div><div id="hl511-cstat">RINGING\u2026</div></div>' +
      '<div id="hl511-sub"></div>' +
      '<div style="display:flex;gap:12px;align-items:center"><button id="hl511-mic">MIC</button><button id="hl511-hang">HANG UP</button></div>' +
      '<div id="hl511-callsend"><input id="hl511-calltxt" placeholder="type instead of talking"></div></div>';
    document.body.appendChild(panel);
    panel.querySelector('#hl511-x').addEventListener('click', function () { panel.className = ''; });
    var tabs = panel.querySelectorAll('.hl511-tab[data-t]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        var ts = panel.querySelectorAll('.hl511-tab[data-t]');
        for (var k = 0; k < ts.length; k++) ts[k].className = 'hl511-tab';
        this.className = 'hl511-tab on';
        show(this.getAttribute('data-t'));
      });
    }
    panel.querySelector('#hl511-hang').addEventListener('click', hangUp);
    panel.querySelector('#hl511-mic').addEventListener('click', function () {
      var sub = el('hl511-sub');
      if (sub) sub.textContent = (sub.textContent ? sub.textContent + '\n' : '') + '[listening\u2026]';
      micGrab(function (t) {
        if (t) pushCall('YOU', t, true);
        else pushCall('AI', 'my mic link is dead on this browser, type it in the box below and send', false);
      });
    });
    panel.querySelector('#hl511-callsend button') /* placeholder replaced below */;
    var cs = panel.querySelector('#hl511-callsend');
    cs.innerHTML = '<input id="hl511-calltxt" placeholder="type instead of talking"><button>SEND</button>';
    cs.querySelector('button').addEventListener('click', sendCallText);
    cs.querySelector('input').addEventListener('keydown', function (e) { if (e.key === 'Enter') sendCallText(); });

    callLayer = el('hl511-call');
  }

  function show(tabname) {
    build();
    var b = el('hl511-body');
    if (tabname === 'dialer') renderDialer(b);
    else if (tabname === 'msgs') renderMsgs(b);
    else renderCalls(b);
  }

  function renderDialer(b) {
    b.innerHTML = '<div id="hl511-numview"></div><div id="hl511-pad"></div>' +
      '<div id="hl511-callrow"><button id="hl511-del">DEL</button><button id="hl511-dial">CALL AI</button></div>' +
      '<p style="font-size:10px;text-align:center;letter-spacing:.12em;color:#b89a5a;margin-top:12px">every call routes to the one line that matters</p>';
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    var pad = el('hl511-pad'), view = el('hl511-numview');
    for (var i = 0; i < keys.length; i++) {
      (function (k) {
        var btn = document.createElement('button');
        btn.className = 'hl511-key';
        btn.textContent = k;
        btn.addEventListener('click', function () { view.textContent += k; tone(k === '*' ? 941 : (k === '#' ? 1477 : 697 + 120 * (Number(k) % 4)), 0.12); });
        pad.appendChild(btn);
      })(keys[i]);
    }
    el('hl511-dial').addEventListener('click', startCall);
    el('hl511-del').addEventListener('click', function () { view.textContent = view.textContent.slice(0, -1); });
  }

  function startCall() {
    build();
    var c = el('hl511-call');
    c.className = 'open';
    inCall = true; secs = 0;
    el('hl511-sub').textContent = '';
    setStat('RINGING\u2026');
    el('hl511-av').className = 'ring';
    var bursts = 0;
    ringTmr = setInterval(function () {
      tone(440, 0.35); setTimeout(function () { tone(480, 0.35); }, 200);
      if (++bursts >= 2) clearInterval(ringTmr);
    }, 900);
    setTimeout(function () {
      if (!inCall) return;
      clearInterval(ringTmr);
      el('hl511-av').className = '';
      callTimer = setInterval(function () { secs++; setStat('CONNECTED 00:' + (secs < 10 ? '0' : '') + secs); }, 1000);
      setStat('CONNECTED 00:00');
      aiSay('The line is open. Speak, operator.');
    }, 1900);
  }

  function setStat(t) { var s = el('hl511-cstat'); if (s) s.textContent = t; }

  function hangUp() {
    inCall = false;
    clearInterval(callTimer); clearInterval(ringTmr);
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    var dur = '00:' + (secs < 10 ? '0' : '') + secs;
    setStat('CALL ENDED ' + dur);
    var log = [];
    try { log = JSON.parse(localStorage.getItem('hl511-calls') || '[]') || []; } catch (e) {}
    log.push({ when: new Date().toLocaleString(), dur: dur });
    try { localStorage.setItem('hl511-calls', JSON.stringify(log.slice(-30))); } catch (e2) {}
    setTimeout(function () { var c = el('hl511-call'); if (c) c.className = ''; show('calls'); }, 1100);
  }

  function pushCall(who, text, isUser) {
    var sub = el('hl511-sub');
    if (!sub) return;
    sub.textContent = (sub.textContent ? sub.textContent + '\n' : '') + who + ': ' + text;
    sub.scrollTop = sub.scrollHeight;
    if (isUser) relay(text, function (err, reply) { if (inCall) aiSay(reply); });
  }

  function aiSay(t) {
    pushCall('AI', t, false);
    speak(t);
  }

  function sendCallText() {
    var inp = el('hl511-calltxt');
    if (!inp || !inp.value.trim() || !inCall) return;
    pushCall('YOU', inp.value.trim(), true);
    inp.value = '';
  }

  function renderMsgs(b) {
    var msgs = [];
    try { msgs = JSON.parse(localStorage.getItem('hl511-msgs') || '[]') || []; } catch (e) {}
    var html = '<div id="hl511-thread" style="display:flex;flex-direction:column;min-height:60%">';
    for (var i = 0; i < msgs.length; i++) {
      html += '<div class="hl511-bub ' + (msgs[i].who === 'me' ? 'hl511-me' : 'hl511-ai') + '">' + escapeHtml(msgs[i].t) + '</div>';
    }
    html += '</div>';
    b.innerHTML = html + '<div id="hl511-sendrow"><input id="hl511-msgtxt" placeholder="text the ai"></div>';
    var row = el('hl511-sendrow');
    row.innerHTML = '<input id="hl511-msgtxt" placeholder="text the ai"><button>SEND</button>';
    var th = el('hl511-thread'); th.scrollTop = th.scrollHeight;
    function send() {
      var inp = el('hl511-msgtxt');
      if (!inp || !inp.value.trim()) return;
      var t = inp.value.trim(); inp.value = '';
      msgs.push({ who: 'me', t: t });
      var bub = document.createElement('div');
      bub.className = 'hl511-bub hl511-me'; bub.textContent = t;
      th.appendChild(bub); th.scrollTop = th.scrollHeight;
      relay(t, function (err, reply) {
        msgs.push({ who: 'ai', t: reply });
        try { localStorage.setItem('hl511-msgs', JSON.stringify(msgs.slice(-60))); } catch (e) {}
        var ab = document.createElement('div');
        ab.className = 'hl511-bub hl511-ai'; ab.textContent = reply;
        th.appendChild(ab); th.scrollTop = th.scrollHeight;
      });
    }
    row.querySelector('button').addEventListener('click', send);
    row.querySelector('input').addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
  }

  function renderCalls(b) {
    var log = [];
    try { log = JSON.parse(localStorage.getItem('hl511-calls') || '[]') || []; } catch (e) {}
    var html = '<div style="text-align:center;font-size:11px;letter-spacing:.2em;color:#b89a5a;margin-bottom:10px">CALL LOG \u2014 ' + AI_NUM + '</div>';
    if (!log.length) html += '<div class="hl511-log"><span>no calls yet</span><span></span></div>';
    for (var i = log.length - 1; i >= 0; i--) {
      html += '<div class="hl511-log"><span>' + escapeHtml(log[i].when) + '</span><span>' + escapeHtml(log[i].dur) + '</span></div>';
    }
    b.innerHTML = html;
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function openPhone() { build(); panel.className = 'open'; show('dialer'); }

  function addNavBtn() {
    if (el('hl511-nav-btn')) return;
    var nav = el('nav') || document.querySelector('nav');
    if (!nav || !document.body) return;
    var btn = document.createElement('button');
    btn.id = 'hl511-nav-btn';
    btn.textContent = 'PHONE';
    var anchor = null;
    for (var i = 0; i < nav.children.length; i++) {
      var ch = nav.children[i];
      if (ch.tagName === 'BUTTON' && /ALL PAGES/i.test(ch.innerText || '')) { anchor = ch; break; }
    }
    if (anchor && anchor.parentElement === nav && anchor.nextSibling) nav.insertBefore(btn, anchor.nextSibling);
    else nav.appendChild(btn);
    btn.addEventListener('click', openPhone);
  }

  function addPagesChip() {
    var grid = el('hl510-pg-grid');
    if (!grid || el('hl511-chip')) return;
    var b = document.createElement('button');
    b.id = 'hl511-chip';
    b.className = 'hl510-pg-it';
    b.textContent = 'PHONE';
    b.addEventListener('click', function () { openPhone(); });
    grid.appendChild(b);
  }

  function settle() {
    if (!document.body) return;
    addNavBtn();
    addPagesChip();
  }
  setTimeout(settle, 1200);
  setInterval(settle, 2000);
})();
