// ORRERY core/clock.js - the tick scheduler.
// One master clock wakes every TICK_MS, claims the next task from a
// priority queue and runs it inside a fixed budget. Tasks that blow
// their budget twice in a row are demoted to low priority.
export const TICK_MS = 250;
export const BUDGET_MS = 6;

const queues = { high: [], normal: [], low: [] };
const tickListeners = new Set();
let running = false, timer = null, tickCount = 0, halted = false;
let stats = { ticks: 0, tasksRun: 0, overruns: 0, demoted: 0, errors: 0, lastSliceMs: 0 };

export function schedule(fn, opts = {}) {
  const task = {
    fn, label: opts.label || 'task',
    priority: queues[opts.priority] ? opts.priority : 'normal',
    dueTick: tickCount + Math.max(0, opts.delayTicks || 0),
    overruns: 0
  };
  queues[task.priority].push(task);
  return task;
}

export function cancel(task) {
  for (const k of Object.keys(queues)) {
    const i = queues[k].indexOf(task);
    if (i >= 0) { queues[k].splice(i, 1); return true; }
  }
  return false;
}

// pick the highest-priority task whose due tick has arrived
export function pickNext(count = tickCount) {
  for (const k of ['high', 'normal', 'low']) {
    const q = queues[k];
    for (let i = 0; i < q.length; i++) {
      if (q[i].dueTick <= count) return q.splice(i, 1)[0];
    }
  }
  return null;
}

export function runTask(task, onError) {
  let used = 0;
  try { task.fn(); } catch (err) {
    stats.errors++;
    if (onError) onError(task, err);
  }
  used = performance.now() - (task._t0 || performance.now());
  return used;
}

function tick(onError, onOverrun) {
  tickCount++; stats.ticks++;
  const t0 = performance.now();
  let task;
  while ((task = pickNext())) {
    const t1 = performance.now();
    task._t0 = t1;
    runTask(task, onError);
    const used = performance.now() - t1;
    if (used > BUDGET_MS) {
      task.overruns++; stats.overruns++;
      if (onOverrun) onOverrun(task, used);
      if (task.overruns >= 2 && task.priority !== 'low') {
        stats.demoted++;
        if (onOverrun) onOverrun(task, used, true);
      }
    } else {
      task.overruns = 0;
    }
    stats.tasksRun++;
    if (performance.now() - t0 > BUDGET_MS) break; // slice spent, yield
  }
  stats.lastSliceMs = Math.round((performance.now() - t0) * 10) / 10;
  fire();
}

// recurring helper: a task that re-queues itself every N ticks, with
// real demotion when it overruns twice in a row
export function every(ticks, fn, opts = {}, hooks = {}) {
  const startPrio = queues[opts.priority] ? opts.priority : 'normal';
  const state = { overruns: 0, demoted: false, currentPrio: startPrio };
  const step = () => {
    const t1 = performance.now();
    try { fn(); } catch (err) { stats.errors++; if (hooks.onError) hooks.onError({ label: opts.label || 'recurring' }, err); }
    const used = performance.now() - t1;
    if (used > BUDGET_MS) state.overruns++; else state.overruns = 0;
    if (state.overruns >= 2 && state.currentPrio !== 'low') {
      state.demoted = true; stats.demoted++; state.currentPrio = 'low';
      if (hooks.onDemote) hooks.onDemote(opts.label || 'recurring');
    }
    schedule(step, { label: opts.label || 'recurring', priority: state.currentPrio, delayTicks: ticks });
  };
  schedule(step, { label: opts.label || 'recurring', priority: startPrio, delayTicks: ticks });
  return state;
}

function fire() { for (const cb of tickListeners) { try { cb({ tick: tickCount, stats: getStats() }); } catch (_) {} } }
export function onTick(cb) { tickListeners.add(cb); return () => tickListeners.delete(cb); }
export function getStats() { return { ...stats, tick: tickCount, running, halted }; }
export function isRunning() { return running; }

export function start() {
  if (running) return;
  halted = false; running = true;
  timer = setInterval(() => tick(hooks.onError, hooks.onOverrun), TICK_MS);
}
export function pause() { running = false; if (timer) clearInterval(timer); timer = null; }
export function stop() { halted = true; pause(); }
export function resetStats() { stats = { ticks: 0, tasksRun: 0, overruns: 0, demoted: 0, errors: 0, lastSliceMs: 0 }; }

let hooks = { onError: null, onOverrun: null };
export function setHooks(h) { hooks = { ...hooks, ...h }; }
