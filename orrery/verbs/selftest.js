// ORRERY verbs/selftest.js - dependency-free checks over the pure cores:
// caps, checksum, journal replay and the parser. Real assertions, real
// pass/fail lines. No network, no worker needed.
import { netAllowed, check, grant } from '../core/caps.js';
import { checksum, applyTo, freshState } from '../core/journal.js';
import { parse, REGISTRY } from './index.js';

export default {
  name: 'selftest', usage: 'selftest', help: 'run the built-in pure-core test suite',
  run() {
    const out = [];
    let pass = 0, fail = 0;
    const t = (name, ok) => { if (ok) { pass++; out.push('PASS ' + name); } else { fail++; out.push('FAIL ' + name); } };

    // caps
    const full = grant('test', ['scan', 'status'], ['text.pollinations.ai', 'https-any']);
    const tight = grant('tight', ['status'], []);
    t('caps: verb allowed', check(full, 'scan') === true);
    t('caps: verb denied', check(tight, 'scan') === false);
    t('caps: relay scope allowed', netAllowed(full, 'https://text.pollinations.ai/openai') === true);
    const scoped = grant('scoped', ['status'], ['text.pollinations.ai']);
    t('caps: other host denied', netAllowed(scoped, 'https://evil.example.com/x') === false);
    t('caps: file: scheme denied', netAllowed(full, 'file:///etc/passwd') === false);
    t('caps: suffix subdomain allowed', netAllowed(grant('s', [], ['pollinations.ai']), 'https://api.pollinations.ai/x') === true);

    // checksum
    t('checksum: stable', checksum('orrery') === checksum('orrery'));
    t('checksum: differs', checksum('orrery') !== checksum('orrery!'));

    // journal replay (pure)
    const st = freshState();
    applyTo(st, { ts: 1, kind: 'log', data: { text: 'one' } });
    applyTo(st, { ts: 2, kind: 'cmd', data: { text: 'status' } });
    applyTo(st, { ts: 3, kind: 'agent', data: { role: 'scanner', state: 'running', note: 'x' } });
    applyTo(st, { ts: 4, kind: 'count', data: { key: 'scans' } });
    applyTo(st, { ts: 5, kind: 'error', data: { text: 'boom' } });
    t('journal: log grew', st.log.length === 2);
    t('journal: agent recorded', st.agents.scanner && st.agents.scanner.state === 'running');
    t('journal: counter applied', st.counters.scans === 1 && st.counters.errors === 1);
    t('journal: cmd history', st.cmdHistory.length === 1 && st.cmdHistory[0] === 'status');

    // parser + registry
    const p = parse('  SCAN   example.com extra ');
    t('parser: verb lowercased', p && p.verb === 'scan');
    t('parser: args split', p && p.args[0] === 'example.com' && p.args[1] === 'extra');
    t('parser: empty input', parse('   ') === null);
    t('registry: verbs present', ['scan', 'brief', 'deploy', 'halt', 'boot'].every(v => REGISTRY.has(v)));

    out.push('RESULT: ' + pass + ' passed, ' + fail + ' failed');
    return out.join('\n');
  }
};
