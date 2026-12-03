// ORRERY verbs/halt.js - the kill switch.
export default {
  name: 'halt', usage: 'halt', help: 'stop the clock, worker and queue (kill switch)',
  run(args, ctx) {
    ctx.clock.stop();
    ctx.bridge.halt();
    ctx.journal.append('count', { key: 'halts' });
    ctx.journal.append('log', { text: 'HALT executed: clock stopped, actor worker down, queues cleared' });
    return 'halted. run "boot" to restart everything';
  }
};
