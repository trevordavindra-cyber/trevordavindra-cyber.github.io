/* ILLUMINATI upgrade #333: hl333-voice (v19.210)
   THE ASK: "Start upgrading the website" - talk to the AI and hear it.
   1. MIC button in the left dock: the browser's own speech recognition
      types what you say straight into the chat composer. It never sends
      on its own - you still press send.
   2. VOX button: speaks the AI's reply aloud with the browser's speech
      engine, fed from the same relay feed the swarm watcher sees.
      Off by default, remembered on this device.
   Nothing removed, no new network calls. Guard: __HL333 */
(function () {
  if (window.__HL333) return; window.__HL333 = true;
  var on = false;
  try { on = localStorage.getItem('hl_voice_tts') === '1'; } catch (e) {}
  function extract(text) {
    if (!text) return '';
    var t = String(text);
    if (t.slice(0, 6) === 'data: ' || t.indexOf('\ndata: ') > -1) {
      var out = '', lines = t.split('\n');
      for (var i = 0; i < lines.length; i++) {
        var L = lines[i]; if (L.slice(0, 6) !== 'data: ') continue;
        var p = L.slice(6); if (p === '[DONE]') break;
        try {
          var j = JSON.parse(p);
          var piece = (j && j.choices && j.choices[0] && ((j.choices[0].delta && j.choices[0].delta.content) || j.choices[0].text)) || '';
          out += piece;
        } catch (e) { out += p; }
      }
      if (out) return out;
    }
    try {
      var j2 = JSON.parse(t);
      var c = j2 && j2.choices && j2.choices[0];
      if (c) return (c.message && c.message.content) || c.text || '';
      if (typeof j2 === 'string') return j2;
    } catch (e2) {}
    if (t.length < 2000 && t.charAt(0) !== '<') return t;
    return '';
  }
  window.__HL_EXTRACT_REPLY = extract;
  function waitSwarm(cb) { var n = 0; var t = setInterval(function () { n++; if (window.__HL_SWARM) { clearInterval(t); cb(); } else if (n > 100) clearInterval(t); }, 100); }
  waitSwarm(function () {
    try { window.__HL_SWARM.hooks.onResponse.push(function (d) {
      if (!on || !d || !d.ok) return;
      var say = extract(d.text);
      if (!say) return;
      try {
        var u = new SpeechSynthesisUtterance(say.slice(0, 600));
        u.rate = 1.05; u.pitch = 1; u.lang = navigator.language || 'en-US';
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      } catch (e) {}
    }); } catch (eH) {}
  });
  window.__HL_VOICE_TOGGLE = function () {
    on = !on; try { localStorage.setItem('hl_voice_tts', on ? '1' : '0'); } catch (e2) {}
    var b = document.getElementById('hlx-fab-vox'); if (b) { if (on) b.classList.add('on'); else b.classList.remove('on'); }
    if (window.__HL_TOAST) window.__HL_TOAST(on ? 'voice on: replies will be spoken' : 'voice off: replies silent');
    if (!on) { try { speechSynthesis.cancel(); } catch (e3) {} }
    return on;
  };
  var micBtn = null;
  function findComposer() {
    var els = document.querySelectorAll('textarea, input[type="text"], input[type="search"], input:not([type])');
    var best = null;
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; var r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 16) continue;
      if (el.disabled || el.readOnly) continue;
      if (r.top > window.innerHeight * 0.35) { if (!best || r.top > best.getBoundingClientRect().top) best = el; }
    }
    return best;
  }
  function startListening() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { if (window.__HL_TOAST) window.__HL_TOAST('this browser has no speech input'); return; }
    try {
      var rec = new SR(); rec.lang = navigator.language || 'en-US'; rec.interimResults = false; rec.maxAlternatives = 1;
      micBtn.classList.add('on');
      rec.onresult = function (ev) {
        var txt = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || '';
        var c = findComposer();
        if (c && txt) {
          if ('value' in c) { c.value = (c.value ? c.value + ' ' : '') + txt; c.dispatchEvent(new Event('input', { bubbles: true })); }
          c.focus();
          if (window.__HL_TOAST) window.__HL_TOAST('typed: ' + txt.slice(0, 40));
        } else if (window.__HL_TOAST) window.__HL_TOAST('no chat input found');
      };
      rec.onend = function () { if (micBtn) micBtn.classList.remove('on'); };
      rec.onerror = function () { if (micBtn) micBtn.classList.remove('on'); if (window.__HL_TOAST) window.__HL_TOAST('mic blocked or nothing heard'); };
      rec.start();
    } catch (e) { if (micBtn) micBtn.classList.remove('on'); if (window.__HL_TOAST) window.__HL_TOAST('mic unavailable'); }
  }
  function mount() {
    var dock = document.getElementById('hlx-dock'); if (!dock) { setTimeout(mount, 400); return; }
    micBtn = document.createElement('button'); micBtn.className = 'hlx-fab'; micBtn.id = 'hlx-fab-mic'; micBtn.textContent = 'MIC'; micBtn.title = 'Speak your message';
    micBtn.addEventListener('click', startListening);
    dock.appendChild(micBtn);
    var vox = document.createElement('button'); vox.className = 'hlx-fab' + (on ? ' on' : ''); vox.id = 'hlx-fab-vox'; vox.textContent = 'VOX'; vox.title = 'Speak replies aloud';
    vox.addEventListener('click', function () { window.__HL_VOICE_TOGGLE(); });
    dock.appendChild(vox);
  }
  if (document.getElementById('hlx-dock')) mount(); else { var n = 0; var t2 = setInterval(function () { n++; if (document.getElementById('hlx-dock') || n > 50) { clearInterval(t2); mount(); } }, 200); }
  try { console.log('[hl333] voice online: MIC types what you say, VOX speaks replies'); } catch (e4) {}
})();
