// ORRERY verbs/brief.js - Reporter agent turns journal tail into a briefing.
export default {
  name: 'brief', usage: 'brief', help: 'reporter agent briefs on recent journal activity',
  run(args, ctx) {
    const j = ctx.journal.getState();
    const tail = j.log.slice(-12).map(e => new Date(e.ts).toLocaleTimeString() + ' [' + e.kind + '] ' + e.text).join('\n');
    if (!tail) return 'journal is empty, nothing to brief yet';
    if (!ctx.caps.netAllowed(ctx.token, 'https://text.pollinations.ai/openai')) {
      return 'blocked: token has no relay scope';
    }
    ctx.journal.append('agent', { role: 'reporter', state: 'running', note: 'briefing' });
    ctx.journal.append('count', { key: 'briefs' });
    ctx.bridge.enqueue({
      role: 'reporter',
      prompt: 'Recent command center journal entries:\n' + tail + '\n\nProduce the mission briefing.',
      label: 'briefing'
    }).then((res) => {
      if (res.ok) {
        ctx.journal.append('agent', { role: 'reporter', state: 'done', note: 'briefing' });
        ctx.journal.append('out', { text: 'REPORTER briefing:\n' + res.text });
      } else {
        ctx.journal.append('agent', { role: 'reporter', state: 'error', note: res.error });
        ctx.journal.append('error', { text: 'briefing failed: ' + res.error });
      }
    });
    return 'reporter dispatched over the last ' + Math.min(12, j.log.length) + ' journal entries';
  }
};
