// ORRERY verbs/forget.js - wipe the journal. Destructive, so it needs
// the explicit second word "confirm".
export default {
  name: 'forget', usage: 'forget confirm', help: 'wipe the whole journal (needs "confirm")',
  run(args, ctx) {
    if ((args[0] || '').toLowerCase() !== 'confirm') {
      return 'refused. this deletes every journal entry permanently. run: forget confirm';
    }
    ctx.journal.wipe();
    return 'journal wiped';
  }
};
