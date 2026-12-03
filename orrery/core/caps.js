// ORRERY core/caps.js - capability tokens.
// Each module gets a token listing the verbs it may run and the network
// scopes it may touch. The scheduler-side boundary is structural, not
// per-render: an unlisted verb or scope is refused before it starts.
let counter = 0;
const issued = new Map();

export function grant(module, verbs, net) {
  const token = {
    id: 'cap-' + (++counter), module,
    verbs: new Set(verbs), net: new Set(net || [])
  };
  issued.set(token.id, token);
  return token;
}

export function check(token, verb) { return !!token && token.verbs.has(verb); }

// 'https-any' means any http(s) origin; anything else is an exact host
// or a suffix match. Non-http(s) schemes (file:, chrome:) never pass.
export function netAllowed(token, url) {
  if (!token) return false;
  let u;
  try { u = new URL(url); } catch (_) { return false; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
  if (token.net.has('*') || token.net.has('https-any')) return true;
  const host = u.hostname;
  for (const p of token.net) {
    if (host === p || host.endsWith('.' + p)) return true;
  }
  return false;
}

export function revoke(token) { if (token) issued.delete(token.id); }
export function issuedCount() { return issued.size; }
