// ORRERY verbs/scan.js - dispatch the Scanner agent via the relay.
export default {
  name: 'scan', usage: 'scan <target>', help: 'dispatch the scanner agent at a URL or topic',
  run(args, ctx) {
    const target = args.join(' ').trim();
    if (!target) return 'usage: scan <target>';
    if (!ctx.caps.netAllowed(ctx.token, 'https://text.pollinations.ai/openai')) {
      return 'blocked: token has no relay scope';
    }
    ctx.journal.append('agent', { role: 'scanner', state: 'running', note: target });
    ctx.journal.append('count', { key: 'scans' });
    ctx.bridge.enqueue({
      role: 'scanner',
      prompt: 'Assess this target and report: ' + target,
      label: 'scan ' + target
    }).then((res) => {
      if (res.ok) {
        ctx.journal.append('agent', { role: 'scanner', state: 'done', note: target });
        ctx.journal.append('out', { text: 'SCANNER on "' + target + '": ' + res.text });
      } else {
        ctx.journal.append('agent', { role: 'scanner', state: 'error', note: res.error });
        ctx.journal.append('error', { text: 'scan "' + target + '" failed: ' + res.error });
      }
    });
    return 'scanner dispatched at "' + target + '", report lands in the log (45s relay gap applies)';
  }
};
