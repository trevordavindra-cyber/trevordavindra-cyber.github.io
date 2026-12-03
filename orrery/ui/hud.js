// ORRERY ui/hud.js - canvas ring with orbiting agent nodes.
// Motion advances per animation frame for smoothness; node STATES come
// from the journal via the clock tick. Pauses when the tab is hidden.
export function initHUD(Journal, Clock) {
  const canvas = document.getElementById('hud');
  const ctx = canvas.getContext('2d');
  let running = true, frame = null, angle = 0, pulse = 0;
  let agentStates = {};

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  Clock.onTick(() => {
    const a = Journal.getState().agents;
    agentStates = {
      scanner: (a.scanner && a.scanner.state) || 'idle',
      analyst: (a.analyst && a.analyst.state) || 'idle',
      reporter: (a.reporter && a.reporter.state) || 'idle'
    };
  });

  function colorFor(state) {
    if (state === 'running') return '#22e0ff';
    if (state === 'error') return '#ff3b5c';
    if (state === 'done') return '#7dffb2';
    return 'rgba(160,180,220,0.55)';
  }

  function draw() {
    if (!running) return;
    frame = requestAnimationFrame(draw);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const cx = w / 2, cy = h / 2;
    const R = Math.min(w, h) / 2 - 18;
    ctx.clearRect(0, 0, w, h);
    // ring
    ctx.strokeStyle = 'rgba(255,59,92,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(34,224,255,0.18)';
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.62, 0, Math.PI * 2); ctx.stroke();
    // core
    pulse = (pulse + 0.05) % (Math.PI * 2);
    const pr = 7 + Math.sin(pulse) * 2.5;
    ctx.fillStyle = '#ff3b5c';
    ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI * 2); ctx.fill();
    // orbiting nodes: one per agent role
    const roles = ['scanner', 'analyst', 'reporter'];
    for (let i = 0; i < roles.length; i++) {
      const a = angle + (Math.PI * 2 * i / roles.length);
      const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      ctx.fillStyle = colorFor(agentStates[roles[i]]);
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(220,230,255,0.75)';
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(roles[i], x, y - 11);
    }
    angle = (angle + 0.008) % (Math.PI * 2);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { running = false; if (frame) cancelAnimationFrame(frame); }
    else if (!running) { running = true; draw(); }
  });
  draw();
}
