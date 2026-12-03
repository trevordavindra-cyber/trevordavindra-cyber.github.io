// ORRERY verbs/boot.js - restart after a halt.
export default {
  name: 'boot', usage: 'boot', help: 'restart clock and worker after a halt',
  run(args, ctx) {
    ctx.clock.start();
    ctx.bridge.rearm();
    ctx.journal.append('log', { text: 'BOOT complete: clock running, actor worker respawned' });
    return 'boot complete';
  }
};
