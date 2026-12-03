// ORRERY ui/boot.js - the bootstrapper. The spec's file list had no
// bootstrapper, so this file was added as an implementation decision
// (documented in README under "decisions not in the spec").
import * as Clock from '../core/clock.js';
import * as Journal from '../core/journal.js';
import * as Caps from '../core/caps.js';
import * as Bridge from '../core/bridge.js';
import { VERBS, REGISTRY, execute } from '../verbs/index.js';
import { initPalette } from './palette.js';
import { initViews } from './views.js';
import { initHUD } from './hud.js';

const VERSION = 'orrery v1.0';

window.ORRERY = { ctx: null };

async function main() {
  // error handling and recovery: everything uncaught becomes a journal op
  window.addEventListener('error', (e) => Journal.append('error', { text: 'uncaught: ' + (e.message || 'unknown error') }));
  window.addEventListener('unhandledrejection', (e) => Journal.append('error', { text: 'unhandled promise rejection: ' + String(e.reason).slice(0, 200) }));

  await Journal.init();

  // capability token for the UI module: every registered verb, relay
  // host plus any https target for the deploy check
  const token = Caps.grant('orrery-ui', VERBS.map(v => v.name), ['text.pollinations.ai', 'https-any']);

  const hooks = {
    onError: (task, err) => Journal.append('error', { text: 'task "' + (task.label || '?') + '" threw: ' + (err && err.message || err) }),
    onOverrun: (task, used, demoted) => {
      if (demoted) Journal.append('log', { text: 'task "' + task.label + '" demoted to low priority after ' + used.toFixed(1) + 'ms overrun' });
    }
  };
  Clock.setHooks(hooks);
  Clock.start();
  Bridge.init();

  // pause the clock when the tab hides (battery), resume on return
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) Clock.pause(); else if (!Clock.getStats().halted) Clock.start();
  });

  window.ORRERY.ctx = { clock: Clock, journal: Journal, bridge: Bridge, caps: Caps, token };
  initViews(Journal, Clock);
  initHUD(Journal, Clock);
  initPalette(Journal, execute);

  // clock dot mirrors clock state
  const dot = document.getElementById('clockdot');
  setInterval(() => {
    const s = Clock.getStats();
    dot.classList.toggle('halted', !!s.halted || !s.running);
  }, 1000);

  Journal.append('log', { text: VERSION + ' booted: clock running, actor worker up, journal ' + (Journal.persistent() ? 'persistent' : 'memory-only') });
  Journal.append('out', { text: 'ORRERY online. type "help" for verbs, "selftest" to verify the cores.' });

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

main().catch((e) => {
  const view = document.getElementById('view');
  if (view) view.textContent = 'boot failed: ' + (e && e.message || e);
});
