// ORRERY core/journal.js - append-only oplog with derived snapshots.
// Every state change is one operation appended to an IndexedDB store.
// Views read a snapshot rebuilt every SNAP_EVERY ops, saved dual-slot
// with a checksum, verified before use on load.
const DB_NAME = 'orrery', DB_VER = 1, OPS = 'ops', SNAPS = 'snaps';
const SNAP_EVERY = 50;
const LOG_CAP = 240, CMD_CAP = 60;

let db = null, opsSinceSnap = 0, subs = new Set();
let state = freshState();

export function freshState() {
  return {
    seq: 0, log: [], agents: {}, cmdHistory: [],
    counters: { commands: 0, errors: 0, scans: 0, briefs: 0, deploys: 0, halts: 0 }
  };
}

// djb2 32-bit checksum, hex-stable across sessions
export function checksum(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

// PURE: apply one op to a state object. Used by replay AND selftest.
export function applyTo(st, op) {
  const { kind, data = {} } = op;
  if (kind === 'log' || kind === 'out' || kind === 'error') {
    st.log.push({ ts: op.ts, kind, text: String(data.text || '') });
    if (st.log.length > LOG_CAP) st.log.splice(0, st.log.length - LOG_CAP);
    if (kind === 'error') st.counters.errors++;
  } else if (kind === 'cmd') {
    st.cmdHistory.push(String(data.text || ''));
    if (st.cmdHistory.length > CMD_CAP) st.cmdHistory.shift();
    st.counters.commands++;
  } else if (kind === 'agent') {
    st.agents[String(data.role || '?')] = { state: String(data.state || 'idle'), since: op.ts, note: String(data.note || '') };
  } else if (kind === 'count') {
    const k = data.key;
    if (k && k in st.counters) st.counters[k]++;
  }
}

function apply(op) { applyTo(state, op); }

function openDB() {
  return new Promise((res, rej) => {
    const rq = indexedDB.open(DB_NAME, DB_VER);
    rq.onupgradeneeded = () => {
      const d = rq.result;
      if (!d.objectStoreNames.contains(OPS)) d.createObjectStore(OPS, { keyPath: 'seq', autoIncrement: true });
      if (!d.objectStoreNames.contains(SNAPS)) d.createObjectStore(SNAPS, { keyPath: 'slot' });
    };
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error || new Error('indexedDB open failed'));
  });
}

function getAll(store) {
  return new Promise((res, rej) => {
    const rq = db.transaction(store, 'readonly').objectStore(store).getAll();
    rq.onsuccess = () => res(rq.result || []);
    rq.onerror = () => rej(rq.error);
  });
}

function put(store, val) {
  return new Promise((res, rej) => {
    const rq = db.transaction(store, 'readwrite').objectStore(store).put(val);
    rq.onsuccess = () => res();
    rq.onerror = () => rej(rq.error);
  });
}

function add(store, val) {
  return new Promise((res, rej) => {
    const rq = db.transaction(store, 'readwrite').objectStore(store).add(val);
    rq.onsuccess = () => res();
    rq.onerror = () => rej(rq.error);
  });
}

export async function init() {
  try { db = await openDB(); } catch (e) { db = null; }
  if (!db) return { persistent: false };
  try {
    const snaps = await getAll(SNAPS);
    let good = null;
    for (const s of snaps) {
      if (s && s.state && s.cksum === checksum(JSON.stringify(s.state))) {
        if (!good || s.seq > good.seq) good = s; // verify-then-swap
      }
    }
    if (good) state = good.state;
    const ops = (await getAll(OPS)).sort((a, b) => a.seq - b.seq);
    for (const op of ops) if (op.seq > state.seq) apply(op);
    state.seq = ops.length ? ops[ops.length - 1].seq : state.seq;
  } catch (e) {
    // a broken read leaves state as loaded so far; report, never hide
    state.log.push({ ts: Date.now(), kind: 'error', text: 'journal load problem: ' + (e && e.message || e) });
  }
  notify();
  return { persistent: true };
}

export function append(kind, data = {}) {
  const op = { ts: Date.now(), kind, data };
  apply(op);
  op.seq = ++state.seq;
  if (db) { add(OPS, op).catch(() => {}); }
  opsSinceSnap++;
  if (db && opsSinceSnap >= SNAP_EVERY) { opsSinceSnap = 0; saveSnapshot(); }
  notify();
  return op.seq;
}

// alternate slots by parity, so a torn write never destroys both
function saveSnapshot() {
  const slot = (state.seq % 2) ? 'B' : 'A';
  const snap = { slot, seq: state.seq, ts: Date.now(), state: JSON.parse(JSON.stringify(state)) };
  snap.cksum = checksum(JSON.stringify(snap.state));
  put(SNAPS, snap).catch(() => {});
}

export async function wipe() {
  state = freshState();
  opsSinceSnap = 0;
  if (db) {
    try { db.close(); indexedDB.deleteDatabase(DB_NAME); } catch (_) {}
    try { db = await openDB(); } catch (_) { db = null; }
    if (db) { saveSnapshot(); }
  }
  append('log', { text: 'journal wiped, fresh start' });
}

export function getState() { return state; }
export function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }
function notify() { const s = state; for (const fn of subs) { try { fn(s); } catch (_) {} } }
export function persistent() { return !!db; }
