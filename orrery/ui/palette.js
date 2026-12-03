// ORRERY ui/palette.js - the command palette. Every entry goes through
// the verb parser; output and feedback land in the journal log.
export function initPalette(Journal, execute, registrySize) {
  const form = document.getElementById('palette');
  const input = document.getElementById('cmd');
  let histIdx = -1;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    Journal.append('cmd', { text });
    const out = execute(text, window.ORRERY.ctx);
    Journal.append('out', { text: '> ' + text + '\n' + out });
    histIdx = -1;
    switchTab('log');
  });

  input.addEventListener('keydown', (e) => {
    const hist = Journal.getState().cmdHistory;
    if (e.key === 'ArrowUp' && hist.length) {
      e.preventDefault();
      histIdx = histIdx < 0 ? hist.length - 1 : Math.max(0, histIdx - 1);
      input.value = hist[histIdx];
    } else if (e.key === 'ArrowDown' && histIdx >= 0) {
      e.preventDefault();
      histIdx++;
      if (histIdx >= hist.length) { histIdx = -1; input.value = ''; }
      else input.value = hist[histIdx];
    }
  });

  function switchTab(name) {
    document.querySelectorAll('.tab').forEach(b => {
      const on = b.dataset.tab === name;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-selected', 'true'); else b.removeAttribute('aria-selected');
    });
    document.getElementById('view').dataset.tab = name;
  }
  return { switchTab };
}
