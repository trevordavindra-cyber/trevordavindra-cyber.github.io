// ORRERY core/bridge.js - relay discipline + the one actor worker.
// Queue with a 45-second minimum gap (free relay tier), jittered
// retries, offline parking with replay. The actual fetch runs inside
// the actor worker; a crashed worker is a journal event and gets
// respawned, with role state re-derived from the journal (roles are
// stateless).
import { append } from './journal.js';

const RELAY_URL = 'https://text.pollinations.ai/openai';
export const MODEL = 'openai-fast';
export const MIN_GAP_MS = 45000;
// resolved relative to the page (index.html sits at the orrery root)
const WORKER_PATH = 'actors/actor.worker.js';

let worker = null, ready = false, respawns = 0, halted = false;
let pending = new Map(), jobId = 0;
let queue = [], offlineQ = [], lastCall = 0, sending = false, timer = null;

function spawn() {
  try {
    worker = new Worker(WORKER_PATH);
    worker.onmessage = (e) => {
      const m = e.data;
      if (m && m.type === 'ready') { ready = true; loop(); return; }
      if (m && m.id && pending.has(m.id)) {
        const res = pending.get(m.id);
        pending.delete(m.id);
        res(m);
      }
    };
    worker.onerror = () => {
      ready = false;
      append('log', { text: 'actor worker crashed, respawning' });
      try { worker.terminate(); } catch (_) {}
      worker = null;
      if (respawns < 3) { respawns++; setTimeout(spawn, 1000); }
      else {
        append('error', { text: 'actor worker failed 3 respawns, relay jobs will error until boot' });
        failAll('actor worker down');
      }
    };
    respawns = 0;
  } catch (e) {
    append('error', { text: 'could not start actor worker: ' + (e && e.message || e) });
  }
}

function failAll(reason) {
  for (const job of queue.splice(0)) job.resolve({ ok: false, error: reason });
  for (const job of offlineQ.splice(0)) job.resolve({ ok: false, error: reason });
  for (const res of pending.values()) res({ ok: false, error: reason });
  pending.clear();
  sending = false;
}

function transport(job) {
  return new Promise((resolve) => {
    if (!worker) { resolve({ ok: false, error: 'actor worker unavailable' }); return; }
    const id = ++jobId;
    const to = setTimeout(() => {
      if (pending.has(id)) { pending.delete(id); resolve({ ok: false, error: 'relay timeout' }); }
    }, 90000);
    pending.set(id, (m) => { clearTimeout(to); resolve(m); });
    worker.postMessage({ type: 'relay', id, role: job.role, prompt: job.prompt, history: job.history });
  });
}

export function enqueue({ role, prompt, history, label }) {
  return new Promise((resolve) => {
    const job = { role, prompt: String(prompt || ''), history: history || [], label: label || role, retries: 0, resolve };
    if (halted) { resolve({ ok: false, error: 'system halted, run boot' }); return; }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      offlineQ.push(job);
      append('log', { text: job.label + ' parked offline (' + offlineQ.length + ' waiting), replays when back online' });
      return;
    }
    queue.push(job);
    loop();
  });
}

function loop() {
  if (halted || sending || !queue.length || !worker) return;
  const wait = MIN_GAP_MS - (Date.now() - lastCall);
  if (wait > 0) {
    clearTimeout(timer);
    timer = setTimeout(loop, wait + Math.floor(Math.random() * 800)); // jitter
    return;
  }
  sending = true;
  lastCall = Date.now();
  const job = queue.shift();
  transport(job).then((res) => {
    if (!res.ok && job.retries < 2) {
      job.retries++;
      const back = 2000 + job.retries * 2000 + Math.floor(Math.random() * 1500);
      append('log', { text: job.label + ' failed (' + res.error + '), retry ' + job.retries + '/2' });
      setTimeout(() => { if (!halted) { queue.unshift(job); loop(); } }, back);
    } else {
      job.resolve(res);
    }
  }).catch((e) => {
    job.resolve({ ok: false, error: String(e && e.message || e) });
  }).finally(() => { sending = false; loop(); });
}

export function status() {
  return {
    model: MODEL,
    minGapMs: MIN_GAP_MS,
    queued: queue.length,
    offline: offlineQ.length,
    worker: worker ? (ready ? 'ready' : 'starting') : 'down',
    respawns,
    nextCallInMs: Math.max(0, MIN_GAP_MS - (Date.now() - lastCall))
  };
}

export function halt() {
  halted = true;
  clearTimeout(timer);
  for (const job of queue.splice(0)) job.resolve({ ok: false, error: 'halted' });
  for (const job of offlineQ.splice(0)) job.resolve({ ok: false, error: 'halted' });
  for (const res of pending.values()) res({ ok: false, error: 'halted' });
  pending.clear();
  sending = false;
  if (worker) { try { worker.terminate(); } catch (_) {} worker = null; ready = false; }
}

export function rearm() {
  halted = false; respawns = 0;
  if (!worker) spawn();
  loop();
}

export function init() {
  spawn();
  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      if (offlineQ.length) {
        append('log', { text: 'back online, replaying ' + offlineQ.length + ' parked job(s)' });
        queue.push(...offlineQ.splice(0));
        loop();
      }
    });
    window.addEventListener('offline', () => append('log', { text: 'offline: relay calls park until connection returns' }));
  }
}
