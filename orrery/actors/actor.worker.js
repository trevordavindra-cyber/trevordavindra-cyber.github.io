// ORRERY actors/actor.worker.js - the single role-swapping worker.
// Classic worker (widest Safari support, no COOP/COEP headers needed).
// Roles come from roles.js via importScripts; the worker is stateless
// between jobs, so a crash costs nothing the journal does not hold.
importScripts('roles.js');

const RELAY_URL = 'https://text.pollinations.ai/openai';

self.onmessage = async (e) => {
  const msg = e.data || {};
  if (msg.type === 'ping') { self.postMessage({ type: 'ready' }); return; }
  if (msg.type !== 'relay') return;
  const role = self.ROLES[msg.role] || self.ROLES.reporter;
  const messages = [{ role: 'system', content: role.system }].concat(msg.history || [], [{ role: 'user', content: msg.prompt }]);
  try {
    const res = await fetch(RELAY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'openai-fast', messages })
    });
    if (!res.ok) {
      let detail = 'HTTP ' + res.status;
      try { const t = await res.text(); if (t) detail += ': ' + t.slice(0, 140); } catch (_) {}
      self.postMessage({ id: msg.id, ok: false, error: detail });
      return;
    }
    const data = await res.json();
    const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    self.postMessage(text ? { id: msg.id, ok: true, text: String(text) } : { id: msg.id, ok: false, error: 'empty relay reply' });
  } catch (err) {
    self.postMessage({ id: msg.id, ok: false, error: String(err && err.message || err) });
  }
};

self.postMessage({ type: 'ready' });
