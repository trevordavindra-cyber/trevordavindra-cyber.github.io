/* ILLUMINATI upgrade #512: hl512-phone-skin (v19.282)
   THE ASK: "I mean like what you use" - make the AI's phone look like Fo's
   phone: a real iPhone. This upgrade reskins the PHONE app that upgrade511
   builds, and adds a boot guard for the known body.pre black-screen bug:
   - iPhone status bar with live clock, signal and battery
   - iMessage dark thread: gray AI bubbles left, blue operator bubbles right,
     Today divider, animated typing dots while the AI answers
   - pill iMessage input with the round blue arrow send
   - iOS keypad: letters under every digit, green call circle, blue delete
   - iOS recents list, iOS call screen with round red hang-up
   All phone logic (dialer, ringing, speech, mic, relay, storage keys, call
   log) stays exactly as upgrade511 built it. Nothing removed.
   Guard: __HL512 */
(function () {
  if (window.__HL512) return; window.__HL512 = true;

  var CSS = [
    '#hl511-phone{background:#000!important;color:#fff!important;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif!important}',
    '#hl511-phone{z-index:2147483500!important}',
    '#hl511-top b{flex:0 0 auto!important}',
    '#hl511-num{flex:1 1 auto!important;text-align:center!important;min-width:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    '#hl511-x{flex:0 0 auto!important}',
    '#hl511-body{display:flex!important;flex-direction:column!important}',
    '#hl511-thread{flex:1 1 auto!important;min-height:0!important}',
    '#hl511-sendrow,#hl511-callsend{flex:0 0 auto!important}',
    '#hl512-status{display:flex;align-items:center;justify-content:space-between;padding:10px 22px 4px;font-size:14px;font-weight:600;color:#fff!important}',
    '#hl512-status .hl512-sig{font-size:11px;letter-spacing:1px;opacity:.95}',
    '#hl511-top{background:#0f0f10!important;border-bottom:1px solid rgba(255,255,255,.15)!important;padding:8px 12px!important}',
    '#hl511-top b{font-size:16px!important;letter-spacing:.02em!important;color:#fff!important}',
    '#hl511-num{color:#8e8e93!important;font-size:11px!important;letter-spacing:0!important}',
    '#hl511-x{background:none!important;border:none!important;color:#0a84ff!important;font-size:16px!important;letter-spacing:0!important;text-transform:none!important;font-family:inherit!important}',
    '#hl511-tabs{background:rgba(118,118,128,.24)!important;border-radius:9px!important;padding:2px!important;margin:10px 14px 0!important;gap:4px!important;border:none!important}',
    '.hl511-tab{background:transparent!important;border:none!important;border-radius:7px!important;color:#fff!important;opacity:.55!important;flex:1!important;text-transform:none!important;letter-spacing:0!important;font-size:12px!important;font-family:inherit!important}',
    '.hl511-tab.on{background:rgba(118,118,128,.55)!important;opacity:1!important;box-shadow:none!important}',
    '#hl511-body{background:#000!important;padding:12px 14px 20px!important}',
    '#hl511-numview{color:#fff!important;font-size:26px!important;font-weight:300!important;letter-spacing:.08em!important}',
    '#hl511-pad{grid-template-columns:repeat(3,74px)!important;gap:14px!important;margin-bottom:16px!important}',
    '.hl511-key{height:72px!important;width:74px!important;background:rgba(118,118,128,.24)!important;border:none!important;border-radius:50%!important;color:#fff!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;font-family:inherit!important}',
    '.hl511-key:active{background:rgba(118,118,128,.55)!important}',
    '.hl511-key b{font-size:28px!important;font-weight:300!important;line-height:1!important}',
    '.hl511-key i{font-size:9px!important;font-style:normal!important;letter-spacing:2px!important;opacity:.85!important;margin-top:2px!important;display:block!important}',
    '#hl511-dial{width:66px!important;height:66px!important;border-radius:50%!important;background:#34c759!important;border:none!important;color:#fff!important;font-size:26px!important;box-shadow:0 2px 10px rgba(52,199,89,.4)!important;padding:0!important}',
    '#hl511-del{background:none!important;border:none!important;color:#0a84ff!important;font-size:13px!important;padding:8px!important;text-transform:none!important;letter-spacing:0!important;font-family:inherit!important}',
    '#hl511-body>p{color:#8e8e93!important;font-size:10px!important;letter-spacing:.05em!important}',
    '.hl512-day{text-align:center;font-size:11px;color:#8e8e93;margin:10px 0 6px;font-weight:500}',
    '.hl511-bub{max-width:75%!important;border-radius:18px!important;padding:8px 14px!important;border:none!important;font-size:15px!important;line-height:1.35!important;box-shadow:none!important}',
    '.hl511-me{background:linear-gradient(180deg,#26a0ff,#0a7cff)!important;color:#fff!important;margin-left:auto!important}',
    '.hl511-ai{background:#26262a!important;color:#fff!important;margin-right:auto!important}',
    '#hl512-typing{background:#26262a!important;border:none!important;border-radius:18px!important;padding:12px 16px!important;display:inline-flex!important;gap:4px!important;align-items:center!important;width:fit-content!important;margin:3px 0 3px 2px!important}',
    '#hl512-typing i{width:8px;height:8px;border-radius:50%;background:#8e8e93;display:block;animation:hl512dot 1.2s infinite}',
    '#hl512-typing i:nth-child(2){animation-delay:.2s}',
    '#hl512-typing i:nth-child(3){animation-delay:.4s}',
    '@keyframes hl512dot{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}',
    '#hl511-sendrow,#hl511-callsend{background:#161618!important;border-top:1px solid rgba(255,255,255,.12)!important;padding:8px 12px calc(10px + env(safe-area-inset-bottom))!important;gap:8px!important;align-items:center!important}',
    '#hl511-sendrow input,#hl511-callsend input{background:#1c1c1e!important;border:1px solid rgba(255,255,255,.15)!important;border-radius:18px!important;color:#fff!important;font-size:16px!important;padding:9px 14px!important;font-family:inherit!important}',
    '#hl511-sendrow input::placeholder,#hl511-callsend input::placeholder{color:#8e8e93!important}',
    '#hl511-sendrow button,#hl511-callsend button{width:32px!important;height:32px!important;border-radius:50%!important;background:#0a84ff!important;border:none!important;color:#fff!important;font-size:16px!important;padding:0!important;flex:0 0 auto!important;font-family:inherit!important}',
    '.hl511-log{border-bottom:1px solid rgba(255,255,255,.09)!important;font-size:14px!important;color:#fff!important;padding:11px 4px!important}',
    '#hl511-call{background:linear-gradient(180deg,rgba(28,28,30,.95),rgba(0,0,0,.98))!important}',
    '#hl511-av{background:rgba(118,118,128,.3)!important;border:none!important}',
    '#hl511-cname{font-size:24px!important;letter-spacing:.02em!important;color:#fff!important}',
    '#hl511-cstat{color:#8e8e93!important}',
    '#hl511-sub{color:#c7c7cc!important}',
    '#hl511-hang{width:66px!important;height:66px!important;border-radius:50%!important;background:#ff3b30!important;border:none!important;color:#fff!important;font-size:24px!important;padding:0!important}',
    '#hl511-mic{width:66px!important;height:66px!important;border-radius:50%!important;background:rgba(118,118,128,.35)!important;border:none!important;color:#fff!important;padding:0!important}'
  ].join('\n');

  function boot() {
    if (document.getElementById('hl512-css')) return;
    var s = document.createElement('style');
    s.id = 'hl512-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  if (document.head) boot(); else document.addEventListener('DOMContentLoaded', boot);

  var LETTERS = { '1': '', '2': 'ABC', '3': 'DEF', '4': 'GHI', '5': 'JKL', '6': 'MNO', '7': 'PQRS', '8': 'TUV', '9': 'WXYZ', '*': '', '0': '+', '#': '' };

  function tickClock() {
    var c = document.getElementById('hl512-clock');
    if (!c) return;
    var d = new Date();
    var h = d.getHours() % 12; if (h === 0) h = 12;
    c.textContent = h + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
  }

  function showTyping() {
    var th = document.getElementById('hl511-thread');
    if (!th || document.getElementById('hl512-typing')) return;
    var t = document.createElement('div');
    t.id = 'hl512-typing';
    t.innerHTML = '<i></i><i></i><i></i>';
    th.appendChild(t);
    th.scrollTop = th.scrollHeight;
  }

  function hideTyping() {
    var t = document.getElementById('hl512-typing');
    if (t && t.parentNode) t.parentNode.removeChild(t);
  }

  function patch() {
    var panel = document.getElementById('hl511-phone');
    if (!panel) return;
    if (!panel.getAttribute('data-hl512')) {
      panel.setAttribute('data-hl512', '1');
      var st = document.createElement('div');
      st.id = 'hl512-status';
      st.innerHTML = '<span id="hl512-clock">0:00</span><span class="hl512-sig">●●●●○ ⌐ ▬</span>';
      panel.insertBefore(st, panel.firstChild);
      tickClock();
      setInterval(tickClock, 15000);
      var b = panel.querySelector('#hl511-top b');
      if (b) b.textContent = 'ILLUMINATI';
      var x = panel.querySelector('#hl511-x');
      if (x) x.textContent = '‹ Back';
      /* typing dots: shown after the operator sends, hidden when the AI answers */
      panel.addEventListener('click', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        if (!t.closest('#hl511-sendrow button')) return;
        var inp = document.getElementById('hl511-msgtxt');
        if (inp && inp.value.trim()) setTimeout(showTyping, 120);
      }, true);
      panel.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        var inp = e.target && e.target.id === 'hl511-msgtxt' ? e.target : null;
        if (inp && inp.value.trim()) setTimeout(showTyping, 120);
      }, true);
    }
    var NAMES = { dialer: 'Keypad', msgs: 'Messages', calls: 'Recents' };
    var tabs = panel.querySelectorAll('.hl511-tab[data-t]');
    for (var i = 0; i < tabs.length; i++) {
      var tt = tabs[i].getAttribute('data-t');
      if (NAMES[tt] && tabs[i].textContent !== NAMES[tt]) tabs[i].textContent = NAMES[tt];
    }
    var keys = panel.querySelectorAll('.hl511-key');
    for (var k = 0; k < keys.length; k++) {
      if (keys[k].getAttribute('data-hl512')) continue;
      keys[k].setAttribute('data-hl512', '1');
      var d = keys[k].textContent.trim();
      var L = LETTERS[d] !== undefined ? LETTERS[d] : '';
      keys[k].innerHTML = '<b>' + d + '</b>' + (L ? '<i>' + L + '</i>' : '<i>&nbsp;</i>');
    }
    var dial = panel.querySelector('#hl511-dial');
    if (dial && dial.textContent !== '✆') dial.textContent = '✆';
    var del = panel.querySelector('#hl511-del');
    if (del && del.textContent !== 'delete') del.textContent = 'delete';
    var sendbtns = panel.querySelectorAll('#hl511-sendrow button,#hl511-callsend button');
    for (var s2 = 0; s2 < sendbtns.length; s2++) {
      if (sendbtns[s2].textContent !== '↑') sendbtns[s2].textContent = '↑';
    }
    var mi = document.getElementById('hl511-msgtxt');
    if (mi && mi.placeholder !== 'iMessage') mi.placeholder = 'iMessage';
    var mic = panel.querySelector('#hl511-mic');
    if (mic && mic.textContent !== '🎤') mic.textContent = '🎤';
    var hang = panel.querySelector('#hl511-hang');
    if (hang && hang.textContent !== '✕') hang.textContent = '✕';
    var th = document.getElementById('hl511-thread');
    if (th && th.querySelector('.hl511-bub') && !th.querySelector('.hl512-day')) {
      var day = document.createElement('div');
      day.className = 'hl512-day';
      day.textContent = 'Today';
      th.insertBefore(day, th.firstChild);
    }
  }

  /* once an AI bubble is the newest bubble, the typing dots go away */
  function watchThread() {
    if (watchThread.on) return;
    watchThread.on = true;
    try {
      new MutationObserver(function () {
        var th = document.getElementById('hl511-thread');
        if (!th) { hideTyping(); return; }
        var bubs = th.querySelectorAll('.hl511-bub');
        var last = bubs[bubs.length - 1];
        if (!last || /\bhl511-ai\b/.test(last.className)) hideTyping();
      }).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }

  /* boot guard: the body.pre black-screen bug. after entry the class can
     survive and hold #app at opacity 0, so drop it a few seconds in */
  function preGuard() {
    try {
      var b = document.body;
      if (b && /\bpre\b/.test(b.className)) b.className = b.className.replace(/\bpre\b/g, '').replace(/\s+/g, ' ').trim();
    } catch (e) {}
  }

  function settle() {
    if (!document.body) return;
    boot();
    patch();
    watchThread();
  }
  if (document.body) { settle(); }
  else document.addEventListener('DOMContentLoaded', settle);
  var iv = setInterval(settle, 900);
  setTimeout(function () { preGuard(); }, 4000);
  setInterval(preGuard, 7000);
})();
