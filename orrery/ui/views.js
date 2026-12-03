// ORRERY ui/views.js - static views regenerated whole from snapshots.
// All model output is rendered through textContent, never innerHTML:
// a hostile relay reply cannot inject markup.
export function initViews(Journal, Clock) {
  const view = document.getElementById('view');

  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === btn));
      view.dataset.tab = btn.dataset.tab;
      render(Journal.getState());
    });
  });

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function render(state) {
    const tab = view.dataset.tab || 'log';
    view.textContent = '';
    if (tab === 'log') renderLog(state);
    else if (tab === 'agents') renderAgents(state);
    else renderStatus(state);
  }

  function renderLog(state) {
    const list = el('ol', 'loglist');
    const entries = state.log.slice(-60).reverse();
    if (!entries.length) list.appendChild(el('li', 'empty', 'journal empty. try: help'));
    for (const e of entries) {
      const li = el('li', 'entry ' + e.kind);
      li.appendChild(el('span', 't', new Date(e.ts).toLocaleTimeString([], { hour12: false })));
      li.appendChild(el('span', 'k', e.kind));
      li.appendChild(el('span', 'x', e.text));
      list.appendChild(li);
    }
    view.appendChild(list);
  }

  function renderAgents(state) {
    const grid = el('div', 'agents');
    const roles = ['scanner', 'analyst', 'reporter'];
    for (const role of roles) {
      const a = state.agents[role] || { state: 'idle', since: 0, note: '' };
      const card = el('article', 'agent ' + a.state);
      card.appendChild(el('h3', null, role));
      card.appendChild(el('p', 'state', a.state));
      if (a.note) card.appendChild(el('p', 'note', a.note));
      if (a.since) card.appendChild(el('p', 'since', 'since ' + new Date(a.since).toLocaleTimeString([], { hour12: false })));
      grid.appendChild(card);
    }
    view.appendChild(grid);
    view.appendChild(el('p', 'hint', 'scanner: scan <target> | reporter: brief'));
  }

  function renderStatus(state) {
    const c = Clock.getStats();
    const dl = el('dl', 'stats');
    const row = (k, v) => { const d = el('div'); d.appendChild(el('dt', null, k)); d.appendChild(el('dd', null, v)); dl.appendChild(d); };
    row('clock', c.running ? (c.halted ? 'HALTED' : 'running') : 'paused');
    row('ticks', c.ticks + ' (slice ' + c.lastSliceMs + 'ms / 6ms)');
    row('tasks run', c.tasksRun + ' (overruns ' + c.overruns + ', demoted ' + c.demoted + ', task errors ' + c.errors + ')');
    row('journal seq', state.seq + (Journal.persistent() ? ' (IndexedDB)' : ' (MEMORY ONLY)'));
    row('commands', state.counters.commands);
    row('scans / briefs / deploys', state.counters.scans + ' / ' + state.counters.briefs + ' / ' + state.counters.deploys);
    row('errors', state.counters.errors);
    view.appendChild(dl);
    const hint = el('p', 'hint', 'relay details: run status');
    view.appendChild(hint);
  }

  Journal.subscribe(render);
  // status numbers stay fresh off the same clock
  Clock.every(16, () => { if ((view.dataset.tab || 'log') === 'status') render(Journal.getState()); }, { label: 'status refresh' });
  render(Journal.getState());
  return { render };
}
