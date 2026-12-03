// ORRERY verbs/log.js - print the last n journal entries.
export default {
  name: 'log', usage: 'log <n>', help: 'show the last n journal entries (default 10)',
  run(args, ctx) {
    const n = Math.min(Math.max(parseInt(args[0], 10) || 10, 1), 50);
    const entries = ctx.journal.getState().log.slice(-n);
    if (!entries.length) return 'journal is empty';
    return entries.map(e => {
      const t = new Date(e.ts).toLocaleTimeString([], { hour12: false });
      return t + ' [' + e.kind + '] ' + e.text;
    }).join('\n');
  }
};
