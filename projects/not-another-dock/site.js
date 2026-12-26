// Not Another Dock v2, "Playground": page behaviour. The dock itself lives in dock.js.
(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const S = (id) => window.NAD.screens.get(id);

  // Glass chips
  const chips = document.querySelectorAll('.gchip');
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
    S('s-glass').set('glass', c.dataset.glass);
  }));

  // The settings window drives the dock under it
  const dock = S('s-settings');
  const win = document.querySelector('.win11');
  win.addEventListener('input', (e) => {
    const t = e.target, k = t.dataset.set;
    if (!k) return;
    if (k === 'iconSize') { dock.set(k, +t.value); t.nextElementSibling.textContent = t.value + ' px'; }
    if (k === 'magnify') { dock.set(k, +t.value - 1); t.nextElementSibling.textContent = (+t.value).toFixed(2) + '×'; }
    if (k === 'glass') dock.set(k, t.value);
    if (k === 'seconds') dock.set(k, t.checked);
  });
  win.addEventListener('click', (e) => {
    const b = e.target.closest('.seg button');
    if (!b) return;
    b.parentElement.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    dock.set(b.dataset.set, b.dataset.v);
  });
  // Find a setting
  const rows = [...win.querySelectorAll('.sw-row')];
  const empty = win.querySelector('.sw-empty');
  win.querySelector('input[type="search"]').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    let shown = 0;
    rows.forEach((r) => {
      const hit = !q || (r.textContent + ' ' + r.dataset.keys).toLowerCase().includes(q);
      r.hidden = !hit; shown += hit;
    });
    empty.hidden = shown > 0;
  });
})();
