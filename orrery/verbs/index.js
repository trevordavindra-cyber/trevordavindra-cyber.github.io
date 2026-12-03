// ORRERY verbs/index.js - the command grammar: registry + parser + executor.
import * as help from './help.js';
import * as status from './status.js';
import * as scan from './scan.js';
import * as brief from './brief.js';
import * as deploy from './deploy.js';
import * as halt from './halt.js';
import * as boot from './boot.js';
import * as log from './log.js';
import * as forget from './forget.js';
import * as selftest from './selftest.js';

export const VERBS = [help.default, status.default, scan.default, brief.default, deploy.default, halt.default, boot.default, log.default, forget.default, selftest.default];
export const REGISTRY = new Map(VERBS.map(v => [v.name, v]));

// PURE: input -> {verb, args} | null. Independently testable.
export function parse(input) {
  const s = String(input || '').trim();
  if (!s) return null;
  const parts = s.split(/\s+/);
  return { verb: parts[0].toLowerCase(), args: parts.slice(1) };
}

export function execute(input, ctx) {
  const p = parse(input);
  if (!p) return 'type a verb. help lists them.';
  const verb = REGISTRY.get(p.verb);
  if (!verb) return 'unknown verb: ' + p.verb + ' (try help)';
  // capability gate: the UI token must carry this verb
  if (ctx.caps && ctx.token && !ctx.caps.check(ctx.token, verb.name)) {
    return 'blocked: token lacks verb "' + verb.name + '"';
  }
  try {
    return verb.run(p.args, ctx) || 'ok';
  } catch (e) {
    ctx.journal.append('error', { text: verb.name + ' failed: ' + (e && e.message || e) });
    return 'failed, see log';
  }
}
