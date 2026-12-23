// Not Another Dock v2, "Playground": page behaviour. The dock itself lives in dock.js.
(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const S = (id) => window.NAD.screens.get(id);

  // Things spring into place as they scroll in
  const pops = document.querySelectorAll('.wide .copy, .tile, .band, .fact, .close-card, .feature .copy, .chips .sticker, .tile > .sticker, .hero-stage > .sticker');
  pops.forEach((el) => el.classList.add('pop-in'));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  pops.forEach((el) => io.observe(el));

  // Scroll: the hero window straightens, the blobs drift, the nav gets a backing
  const stage = document.querySelector('.hero-stage');
  const nav = document.querySelector('.nav');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY;
    nav.classList.toggle('stuck', y > 8);
    if (reduce.matches) return;
    document.body.style.setProperty('--sy', y);
    document.querySelector('.blobs').style.setProperty('--sy', y);
    const r = stage.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, 1 - (r.top - innerHeight * 0.2) / (innerHeight * 0.6)));
    stage.style.setProperty('--p', p.toFixed(3));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Hint stickers say thanks once the visitor tries the thing
  document.querySelectorAll('.sticker[data-done]').forEach((st) => {
    const screen = st.closest('section').querySelector('.screen');
    if (!screen) return;
    const done = () => { st.textContent = st.dataset.done; st.classList.add('done'); };
    screen.addEventListener(st.closest('.hero-stage, #previews') ? 'pointermove' : 'click', done, { once: true });
    st.closest('section').querySelectorAll('.try').forEach((b) => b.addEventListener('click', done, { once: true }));
  });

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
