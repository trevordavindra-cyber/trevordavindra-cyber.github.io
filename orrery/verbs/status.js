// ORRERY verbs/status.js
export default {
  name: 'status', usage: 'status', help: 'clock, worker, relay queue and journal state',
  run(args, ctx) {
    const c = ctx.clock.getStats();
    const b = ctx.bridge.status();
    const j = ctx.journal.getState();
    const lines = [
      'clock: ' + (c.running ? (c.halted ? 'HALTED' : 'running') : 'paused') + ' | ticks ' + c.ticks + ' | tasks ' + c.tasksRun + ' | overruns ' + c.overruns + ' | demoted ' + c.demoted,
      'slice: ' + c.lastSliceMs + 'ms of ' + ctx.clock.BUDGET_MS + 'ms budget',
      'worker: ' + b.worker + ' (respawns ' + b.respawns + ')',
      'relay: ' + b.model + ', gap ' + Math.round(b.minGapMs / 1000) + 's, queued ' + b.queued + ', offline-parked ' + b.offline + ', next in ' + Math.ceil(b.nextCallInMs / 1000) + 's',
      'journal: seq ' + j.seq + ' | ' + (ctx.journal.persistent() ? 'persistent (IndexedDB)' : 'MEMORY ONLY (IndexedDB blocked)') + ' | cmds ' + j.counters.commands + ' | scans ' + j.counters.scans + ' | briefs ' + j.counters.briefs + ' | errors ' + j.counters.errors
    ];
    return lines.join('\n');
  }
};
