// A live copy of the Not Another Dock dock, built in HTML so visitors can play with it.
// Each <div class="screen"> on the page is a small desktop with its own dock.
//   data-w / data-h          the desktop size in dock pixels (scaled to fit the page)
//   data-w-sm / data-h-sm    the same for narrow screens
//   data-align               where the dock sits: center, left or right (data-align-sm too)
//   data-hide-sm             islands to leave out on narrow screens
//   data-apps / data-apps-sm how many app icons to show (default all 8)
//   data-mods                the dock's islands in order: claude, codex, apps, weather, tray ...
//   data-can                 what the visitor may do: magnify menu drag quick tray
//   data-glass               starting glass: acrylic, mica, dark, light, clear
//   data-icons               which of the app's icon styles to draw the icons in (default raised):
//                            filled, clear, glass, clay, raised, mono, material, freeform
// The genie, search and window preview demos build on these screens in demos.js.
window.NAD = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const svg = (inner, extra = '') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${inner}</svg>`;
  const I = {
    chevron: svg('<path d="M6 15l6-6 6 6"/>'),
    net: svg('<rect x="3" y="5" width="13" height="10" rx="1.5"/><path d="M7.5 19h4M9.5 15v4M19.5 4v5.5M18 9.5h3"/>'),
    vol: svg('<path d="M4 9.5h3l4-3.5v12l-4-3.5H4z"/><path d="M15 9.5a3.5 3.5 0 0 1 0 5M17.5 7a7 7 0 0 1 0 10"/>'),
    mute: svg('<path d="M4 9.5h3l4-3.5v12l-4-3.5H4z"/><path d="M15 9.5l5 5M20 9.5l-5 5"/>'),
    bt: svg('<path d="M7 7.5l10 9-5 4.5V3l5 4.5-10 9"/>'),
    hdr: '<svg viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="15.5" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor" font-family="Segoe UI, sans-serif">HDR</text></svg>',
    snip: svg('<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M8.3 15.6L17 4.5M15.7 15.6L7 4.5"/>'),
    dark: svg('<circle cx="12" cy="12" r="7.5"/><path d="M12 4.5a7.5 7.5 0 0 1 0 15z" fill="currentColor"/>'),
    sun: svg('<circle cx="12" cy="12" r="3.5"/><path d="M12 3v1.5M12 19.5V21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M3 12h1.5M19.5 12H21M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1"/>'),
    pencil: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'),
    power: svg('<path d="M12 3.5v8"/><path d="M6.6 7.5a7.5 7.5 0 1 0 10.8 0"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    down: svg('<path d="M6 9l6 6 6-6"/>'),
    pin: svg('<circle cx="12" cy="6.5" r="2.5"/><path d="M12 9v5M6 20.5l2-6.5h8l2 6.5z"/>'),
    music: svg('<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>'),
    phones: svg('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6.5" rx="1.5"/><rect x="17" y="14" width="4" height="6.5" rx="1.5"/>'),
    chip: svg('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>'),
    cloud: svg('<path d="M7 18.5h10a4.3 4.3 0 0 0 .6-8.5A6 6 0 0 0 6.2 9.7 4.5 4.5 0 0 0 7 18.5z"/>'),
    bubble: svg('<path d="M6 4.5h12A2.5 2.5 0 0 1 20.5 7v7a2.5 2.5 0 0 1-2.5 2.5h-5l-4.5 4v-4H6A2.5 2.5 0 0 1 3.5 14V7A2.5 2.5 0 0 1 6 4.5z"/>'),
    gauge: svg('<path d="M5 18.5a9 9 0 1 1 14 0"/><path d="M12 14l3.5-4.5"/>'),
    chart: svg('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
  };
  const IMG = 'img/';
  const DASH = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="6" width="10" height="5" rx="1.2" fill="currentColor" opacity=".75"/><rect x="3" y="17" width="18" height="1.6" rx=".8" fill="currentColor" opacity=".55"/></svg>';
  // Made-up apps. Never put a real app's icon on this page.
  const APPS = ['files', 'timer', 'chat', 'games', 'music', 'browser', 'notes', 'mail'];
  // Each one is a shape, so that dock.css can draw it in every icon style:
  // [top colour, bottom colour, colour without a tile, shape]
  const shape = (inner) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const ART = {
    files: ['#9a7bf0', '#6b45cf', '#b79cff', shape('<path fill="currentColor" stroke="none" opacity=".62" d="M2 7a3 3 0 0 1 3-3h4l2.5 3H19a3 3 0 0 1 3 3v2H2z"/><rect fill="currentColor" stroke="none" x="2" y="9.5" width="20" height="11" rx="3"/>')],
    timer: ['#f27f9d', '#cf4470', '#ff9ab4', shape('<circle cx="12" cy="13.5" r="8"/><path d="M12 13.5V9M9.5 2h5"/>')],
    chat: ['#f6a552', '#d9742a', '#ffb870', shape('<path fill="currentColor" stroke="none" d="M6 3h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-4l-6 5v-5H6a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z"/><path class="cut" stroke-width="2" d="M7 8.2h10M7 12h6"/>')],
    games: ['#4fb58d', '#237a5c', '#74dbb2', shape('<rect x="2" y="6" width="20" height="13" rx="6"/><path d="M8 10.2v4.6M5.7 12.5h4.6"/><path stroke-width="3" d="M15 14h.01M18 11h.01"/>')],
    music: ['#3e4a78', '#222a4d', '#9fb2ff', shape('<path stroke-width="3" d="M3.5 10v4M9.2 5v14M14.8 8v8M20.5 10.5v3"/>')],
    browser: ['#57a9ee', '#2a6fc4', '#7fc2ff', shape('<circle cx="12" cy="12" r="9.5"/><path stroke-width="2" d="M2.5 12h19M12 2.5c5.5 5.5 5.5 13.5 0 19M12 2.5c-5.5 5.5-5.5 13.5 0 19"/>')],
    notes: ['#5fc2c9', '#2b8b98', '#86e3e8', shape('<path fill="currentColor" stroke="none" d="M6.5 2H14l6 6v11a3 3 0 0 1-3 3H6.5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3z"/><path class="cut" stroke-width="2" d="M7.5 11.5h8M7.5 16h5"/>')],
    mail: ['#e76f5c', '#b8402f', '#ff9584', shape('<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="M3 7l9 6.5L21 7"/>')],
  };
  const drawn = (a) => `<span class="ico" style="--a:${ART[a][0]};--b:${ART[a][1]};--own:${ART[a][2]}">${ART[a][3]}</span>`;
  // Fluent-style weather cloud, drawn so it stays sharp at any size
  const CLOUD = '<svg class="w-cloud" viewBox="0 0 32 22" aria-hidden="true"><defs><linearGradient id="nadcl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfcff"/><stop offset="1" stop-color="#cfc8e6"/></linearGradient></defs><path fill="url(#nadcl)" d="M8.5 21h16a6.5 6.5 0 0 0 1.1-12.9A8 8 0 0 0 10.4 6.6 6.2 6.2 0 0 0 8.5 21z"/></svg>';
  const SHIELD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#7fb4ff" d="M12 2l8 3v6.5c0 5-3.5 8.5-8 10.5-4.5-2-8-5.5-8-10.5V5z"/></svg>';
  // Hidden tray icons, made up too: [icon, name]
  const HIDDEN = [
    [I.chip, 'Graphics'], [SHIELD, 'Security', 'ok'], [I.vol, 'Volume mixer'], [I.cloud, 'Cloud backup'],
    [I.phones, 'Headphones'], [I.bubble, 'Group chat'], [DASH, 'Background app'], [I.music, 'Music'],
  ];

  // ---- Widgets (values are demo values) ----
  const usage = (a, b) => (s) => {
    const rows = [['5-hour', a], ['Weekly', b]];
    if (s.compact) {
      const [n, v] = rows[s.row || 0];
      return `<span class="w-glyph">${I.gauge}</span><span class="w-c"><span class="muted">${n}</span><b>${v}%</b></span>`;
    }
    return `<span class="w-glyph">${I.gauge}</span><span class="w-rows">${rows.map(([n, v]) =>
      `<span class="w-row"><span class="muted">${n}</span><i class="bar" style="--v:${v / 100}"></i><b>${v}%</b></span>`).join('')}</span>`;
  };
  const WIDGETS = {
    claude: { name: 'Claude Usage', html: usage(18, 12), tip: (s) => `Claude Usage · ${s.row ? 'Weekly 12% used' : '5-hour 18% used'} · Scroll to switch` },
    codex: { name: 'Codex Usage', html: usage(22, 9), tip: (s) => `Codex Usage · ${s.row ? 'Weekly 9% used' : '5-hour 22% used'} · Scroll to switch` },
    weather: {
      name: 'Weather',
      html: (s) => {
        const f = s.unit === 'F'; const t = (c) => Math.round(f ? c * 9 / 5 + 32 : c);
        return `${CLOUD}<b class="w-temp">${t(5)}°</b><span class="w-two"><span>Cloudy</span><span class="muted">H ${t(11)}° L ${t(0)}° · London</span></span>`;
      },
    },
    nowplaying: { name: 'Now playing', html: () => `<span class="w-glyph">${I.music}</span><span class="w-two"><span>Nothing playing</span><span class="muted">Play a song anywhere</span></span>` },
    resources: {
      name: 'Resources',
      html: () => `<span class="w-res">${[['CPU', 14], ['GPU', 9], ['RAM', 41]].map(([n, v]) =>
        `<span class="w-rescol"><i class="vbar" style="--v:${v / 100}"></i><span class="muted">${n}</span></span>`).join('')}</span>`,
    },
    stocks: { name: 'Stocks', html: () => `<span class="w-glyph">${I.chart}</span><span class="w-two"><span>AAPL <span class="up">+0.8%</span></span><span>MSFT <span class="down">−0.3%</span></span></span>` },
    downloads: { name: 'Downloads', html: () => `<span class="w-glyph">${I.down}</span><span class="w-two"><span>Downloads</span><span class="muted">Nothing downloading</span></span>` },
    battery: { name: 'BatteryHub', html: () => `<span class="w-glyph">${I.phones}</span><span class="w-two"><span>Headphones</span><span class="muted">80%</span></span>` },
  };
  const ADDABLE = ['nowplaying', 'resources', 'stocks', 'battery', 'downloads', 'codex', 'claude'];

  const pad2 = (n) => String(n).padStart(2, '0');

  class Screen {
    constructor(el) {
      this.el = el;
      const d = el.dataset;
      this.can = new Set((d.can || 'magnify').split(/\s+/));
      this.state = {
        glass: d.glass || 'acrylic', iconSize: 43, magnify: 0.6, mark: 'dot', seconds: true,
        unit: 'C', widgets: {},
      };
      this.desk = document.createElement('div');
      this.desk.className = 'desk';
      this.desk.dataset.glass = this.state.glass;
      this.desk.dataset.icons = d.icons || 'raised';
      this.dock = document.createElement('div');
      this.dock.className = 'dock';
      this.layer = document.createElement('div');
      this.layer.className = 'layer';
      this.desk.append(this.dock, this.layer);
      el.append(this.desk);
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', 'Live demo of the dock. The numbers are made up.');
      for (const m of (d.mods || 'apps weather tray').split(/\s+/)) this.dock.append(this.island(m));
      this.fit();
      new ResizeObserver(() => this.fit()).observe(el);
      this.clock();
      this.bind();
    }

    // ---------- layout ----------
    fit() {
      const d = this.el.dataset;
      const narrow = this.el.clientWidth < 560;
      const w = +(narrow && d.wSm || d.w || 1280), h = +(narrow && d.hSm || d.h || 260);
      this.align = (narrow && d.alignSm) || d.align || 'center';
      this.scale = this.el.clientWidth / w;
      this.desk.style.width = w + 'px';
      this.desk.style.height = h + 'px';
      this.desk.style.transform = `scale(${this.scale})`;
      this.el.style.height = h * this.scale + 'px';
      this.dock.dataset.align = this.align;
      const hide = narrow ? (d.hideSm || '').split(/\s+/) : [];
      for (const isl of this.dock.children) isl.hidden = hide.includes(isl.dataset.kind);
      if (this.apps) {
        const n = +(narrow && d.appsSm || d.apps || APPS.length);
        this.apps.forEach((a, i) => (a.hidden = i >= n));
        this.applyIcons();
      }
      this.fitDock();
      this.placePopups();
    }

    // shrink the whole dock when it is wider than the desktop, like a real dock would
    fitDock() {
      const W = parseFloat(this.desk.style.width);
      this.dock.style.scale = '';
      const w = this.dock.offsetWidth;
      const s = Math.min(1, (W - 40) / w);
      this.dock.style.scale = s < 1 ? s : '';
      this.dock.style.transformOrigin = { left: '0 100%', right: '100% 100%', center: '50% 100%' }[this.align];
    }

    island(kind) {
      const isl = document.createElement('div');
      isl.className = 'isl glass';
      isl.dataset.kind = kind;
      if (kind === 'apps') {
        isl.classList.add('apps');
        isl.innerHTML = APPS.map((a, i) =>
          `<span class="app" data-i="${i}" aria-hidden="true">${drawn(a)}</span>`).join('')
          + '<i class="mark" aria-hidden="true"></i>';
        this.apps = [...isl.querySelectorAll('.app')];
        this.cur = this.apps.map(() => 1);
        this.tgt = this.apps.map(() => 1);
        this.applyIcons();
        return isl;
      }
      if (kind === 'tray') {
        isl.classList.add('tray');
        isl.innerHTML = `<button class="t-btn t-chev" aria-label="Show hidden icons">${I.chevron}</button>
          <img class="t-app" src="${IMG}t-app.webp" alt="">
          <button class="t-btn t-qs" aria-label="Open Quick Settings"><span class="t-net">${I.net}</span><span class="t-vol">${I.vol}</span></button>
          <span class="t-clock"><span class="t-time"></span><span class="t-date"></span></span>`;
        return isl;
      }
      // a widget
      isl.classList.add('widget');
      isl.dataset.w = kind;
      this.state.widgets[kind] = { compact: false, row: 0 };
      isl.setAttribute('role', 'button');
      isl.tabIndex = 0;
      isl.setAttribute('aria-label', WIDGETS[kind].name + ' widget');
      this.renderWidget(isl);
      return isl;
    }

    renderWidget(isl) {
      const k = isl.dataset.w, s = { ...this.state.widgets[k], unit: this.state.unit };
      isl.classList.toggle('compact', !!s.compact);
      isl.innerHTML = `<span class="w-in">${WIDGETS[k].html(s)}</span>` + (this.can.has('drag') && WIDGETS[k].tip ? '<i class="edge" aria-hidden="true"></i>' : '');
    }

    applyIcons() {
      const B = this.state.iconSize;
      this.apps.forEach((a, i) => {
        const s = this.cur[i];
        a.style.width = B * s + 'px';
        a.style.height = B + 'px';
        const icon=a.firstChild;
        icon.style.width=icon.style.height=icon.style.fontSize=B+'px';
        icon.style.transform='translateX(-50%) scale('+s+')';
      });
      const isl = this.apps[0].parentElement;
      isl.style.setProperty('--b', B + 'px');
      const mark = isl.querySelector('.mark');
      const shown = this.apps.filter((a) => !a.hidden);
      const run = shown[Math.min(5, shown.length - 1)];
      mark.dataset.mark = this.state.mark;
      const ix=this.apps.indexOf(run);
      mark.style.left=(11+this.cur.slice(0,ix).reduce((v,k)=>v+B*k+11,0)+B*this.cur[ix]/2)+'px';
    }

    clock() {
      if (this.tick) return this.tick();
      const tick = this.tick = () => {
        const n = new Date();
        let h = n.getHours(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
        const t = `${h}:${pad2(n.getMinutes())}${this.state.seconds ? ':' + pad2(n.getSeconds()) : ''} ${ap}`;
        const dt = `${pad2(n.getDate())}/${pad2(n.getMonth() + 1)}/${n.getFullYear()}`;
        this.el.querySelectorAll('.t-time').forEach((e) => (e.textContent = t));
        this.el.querySelectorAll('.t-date').forEach((e) => (e.textContent = dt));
      };
      tick();
      setInterval(tick, 1000);
    }

    // ---------- coordinates ----------
    local(clientX, clientY) {
      const r = this.desk.getBoundingClientRect();
      return [(clientX - r.left) / this.scale, (clientY - r.top) / this.scale];
    }
    box(el) {
      const r = el.getBoundingClientRect(), d = this.desk.getBoundingClientRect(), s = this.scale;
      return { l: (r.left - d.left) / s, t: (r.top - d.top) / s, w: r.width / s, h: r.height / s };
    }

    // ---------- behaviour ----------
    bind() {
      const appsIsl = this.dock.querySelector('.apps');
      if (this.can.has('magnify') && appsIsl) {
        this.desk.addEventListener('pointermove', (e) => {
          const [x, y] = this.local(e.clientX, e.clientY);
          if(e.pointerType==='touch')return;
          const b=this.box(appsIsl), k=this.dockScale(), base=this.state.iconSize;
          // Measure against the resting slots, never the animated icon centers.
          const count=this.apps.filter(a=>!a.hidden).length;
          const pitch=(base+11)*k, rest=count*pitch+11*k;
          const anchor=this.align==='center' ? .5 : this.align==='right'?1:0;
          const left=b.l+(b.w-rest)*anchor;
          const near=x>left-36 && x<left+rest+36 && y>b.t-50 && y<b.t+b.h+10;
          this.apps.forEach((a,i)=>{
            const distance=Math.abs(x-(left+11*k+base*k/2+i*pitch));
            const t=Math.min(1,distance/(2.65*pitch));
            this.tgt[i]=near&&!a.hidden ? 1+this.state.magnify*(1+Math.cos(Math.PI*t))/2 : 1;
          });
          this.spin();
        });
        this.desk.addEventListener('pointerleave', () => { this.tgt.fill(1); this.spin(); });
      }
      if (appsIsl) appsIsl.addEventListener('click', (e) => {
        const a = e.target.closest('.app');
        if (!a || reduce.matches) return;
        a.classList.remove('bounce'); void a.offsetWidth; a.classList.add('bounce');
      });

      // widget menus
      if (this.can.has('menu')) {
        const open = (e) => {
          const isl = e.target.closest('.widget');
          if (!isl || this.dragged) return;
          e.preventDefault();
          this.menu(isl);
        };
        this.dock.addEventListener('contextmenu', open);
        this.dock.addEventListener('click', open);
        this.dock.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.widget')) open(e); });
      }
      if (this.can.has('drag')) this.bindDrag();
      if (this.can.has('quick')) this.dock.addEventListener('click', (e) => { if (e.target.closest('.t-qs')) this.toggle('qs'); });
      if (this.can.has('tray')) this.dock.addEventListener('click', (e) => { if (e.target.closest('.t-chev')) this.toggle('hidden'); });

      // compact widgets: scroll or click to switch what they show
      this.dock.addEventListener('wheel', (e) => {
        const isl = e.target.closest('.widget.compact');
        if (!isl) return;
        e.preventDefault();
        this.switchRow(isl);
      }, { passive: false });

      document.addEventListener('pointerdown', (e) => {
        if (!this.open) return;
        if (this.open.contains(e.target) || e.target.closest('.widget, .t-qs, .t-chev') && this.el.contains(e.target)) return;
        this.close();
      });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.close(); });
    }

    spin() {
      if (this.raf) return;
      let previous=performance.now();
      const step = (now) => {
        const weight=1-Math.exp(-Math.min(48,Math.max(1,now-previous))/56);
        previous=now;
        let moving = false;
        for (let i = 0; i < this.cur.length; i++) {
          const d = this.tgt[i] - this.cur[i];
          if (Math.abs(d) > 0.002 && !reduce.matches) { this.cur[i] += d * weight; moving = true; } else this.cur[i] = this.tgt[i];
        }
        this.applyIcons();
        this.placePopups();
        this.raf = moving ? requestAnimationFrame(step) : 0;
      };
      this.raf = requestAnimationFrame(step);
    }

    switchRow(isl) {
      const st = this.state.widgets[isl.dataset.w];
      st.row = st.row ? 0 : 1;
      this.renderWidget(isl);
      this.tip(isl, WIDGETS[isl.dataset.w].tip(st));
    }

    tip(isl, text) {
      let t = this.layer.querySelector('.tip');
      if (!t) { t = document.createElement('div'); t.className = 'tip glass'; this.layer.append(t); }
      t.textContent = text;
      const b = this.box(isl);
      t.style.left = b.l + 'px';
      t.style.top = b.t - 40 + 'px';
      t.classList.add('on');
      clearTimeout(this.tipT);
      this.tipT = setTimeout(() => t.classList.remove('on'), 2200);
    }

    // ---------- popups ----------
    close() {
      if (!this.open) return;
      const o = this.open;
      o.classList.remove('on');
      setTimeout(() => o.remove(), 200);
      this.open = null;
      this.anchor = null;
    }
    show(pop, anchor, side) {
      this.close();
      pop.classList.add('pop', 'glass');
      this.layer.append(pop);
      this.open = pop;
      this.anchor = anchor;
      this.side = side;
      this.placePopups();
      requestAnimationFrame(() => pop.classList.add('on'));
      pop.querySelector('button, input')?.focus({ preventScroll: true });
    }
    placePopups() {
      if (!this.open || !this.anchor) return;
      const b = this.box(this.anchor), p = this.open;
      const w = p.offsetWidth, h = p.offsetHeight, W = parseFloat(this.desk.style.width);
      let left = this.side === 'right' ? b.l + b.w - w : b.l + b.w / 2 - w / 2;
      left = Math.max(8, Math.min(W - w - 8, left));
      p.style.left = left + 'px';
      p.style.top = b.t - h - 10 + 'px';
    }
    toggle(kind) {
      if (this.open && this.open.dataset.kind === kind) return this.close();
      if (kind === 'qs') this.quick();
      else this.hidden();
    }

    menu(isl) {
      const k = isl.dataset.w;
      if (this.open && this.anchor === isl) return this.close();
      const m = document.createElement('div');
      m.className = 'menu';
      m.dataset.kind = 'menu';
      m.setAttribute('role', 'menu');
      const has = (w) => !!this.dock.querySelector(`.widget[data-w="${w}"]`);
      let html = `<div class="m-title">${WIDGETS[k].name}</div>`;
      if (k === 'weather') {
        html += `<div class="m-row m-city">${I.pin}<input value="London" aria-label="City" readonly></div>
          <button class="m-row" data-unit="C" role="menuitemradio">Celsius (°C)${this.state.unit === 'C' ? I.check : ''}</button>
          <button class="m-row" data-unit="F" role="menuitemradio">Fahrenheit (°F)${this.state.unit === 'F' ? I.check : ''}</button><hr>`;
      }
      html += `<a class="m-row" href="#settings" role="menuitem">${I.gear}More settings…</a>
        <button class="m-row" data-remove role="menuitem">${I.x}Remove widget</button><hr>
        <button class="m-row m-add" aria-expanded="true" role="menuitem">${I.plus}Add widget${I.down}</button>
        <div class="m-sub">${ADDABLE.map((w) => `<button class="m-row" data-add="${w}" role="menuitemcheckbox" aria-checked="${has(w)}">${WIDGETS[w].name}${has(w) ? I.check : ''}</button>`).join('')}</div>`;
      m.innerHTML = html;
      m.addEventListener('click', (e) => {
        const b = e.target.closest('button, a');
        if (!b) return;
        if (b.dataset.unit) {
          this.state.unit = b.dataset.unit;
          this.dock.querySelectorAll('.widget[data-w="weather"]').forEach((w) => this.renderWidget(w));
          this.close();
        } else if ('remove' in b.dataset) {
          this.removeWidget(isl);
          this.close();
        } else if (b.dataset.add) {
          const w = b.dataset.add;
          const there = this.dock.querySelector(`.widget[data-w="${w}"]`);
          if (there) this.removeWidget(there); else this.addWidget(w, isl);
          this.close();
        } else if (b.classList.contains('m-add')) {
          const open = b.getAttribute('aria-expanded') === 'true';
          b.setAttribute('aria-expanded', String(!open));
          this.placePopups();
        } else if (b.tagName === 'A') this.close();
      });
      this.show(m, isl, 'center');
    }

    dockScale() { return parseFloat(this.dock.style.scale) || 1; }

    // Move islands around and let the others glide to their new places.
    // Picks up from wherever an island is mid-glide, so quick changes never jump.
    slide(fn, skip) {
      const kids = [...this.dock.children].filter((k) => k !== skip);
      const before = new Map(kids.map((k) => [k, k.getBoundingClientRect().left]));
      kids.forEach((k) => k.getAnimations().forEach((a) => a.id === 'slide' && a.cancel()));
      fn();
      if (reduce.matches) return;
      const u = this.scale * this.dockScale();
      for (const k of kids) {
        if (!k.isConnected || k.hidden) continue;
        const dx = (before.get(k) - k.getBoundingClientRect().left) / u;
        if (Math.abs(dx) < 0.5) continue;
        const a = k.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
        a.id = 'slide';
      }
    }
    flip(fn) { this.slide(() => { fn(); this.fitDock(); }); }
    addWidget(w, after) {
      this.flip(() => {
        const isl = this.island(w);
        after.after(isl);
        if (!reduce.matches) isl.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      });
      this.el.dispatchEvent(new CustomEvent('nad:change'));
    }
    removeWidget(isl) {
      if (reduce.matches) { this.flip(() => isl.remove()); return; }
      const a = isl.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.5)', opacity: 0 }], { duration: 220, easing: 'ease-in' });
      a.onfinish = () => this.flip(() => isl.remove());
    }

    quick() {
      const p = document.createElement('div');
      p.className = 'qs';
      p.dataset.kind = 'qs';
      const tiles = this.qsTiles || (this.qsTiles = [
        ['net', 'Ethernet', true], ['bt', 'Bluetooth', true], ['mute', 'Mute', false],
        ['hdr', 'HDR', false], ['snip', 'Screen snip', false], ['dark', 'Dark mode', true],
      ]);
      const vals = this.qsVals || (this.qsVals = { bright: 40, vol: 80 });
      p.innerHTML = `<div class="qs-grid">${tiles.map(([ic, n, on], i) =>
        `<div class="qs-cell" data-i="${i}"><button class="qs-tile${on ? ' on' : ''}" aria-pressed="${on}" aria-label="${n}">${I[ic]}</button><span>${n}</span></div>`).join('')}</div>
        <label class="qs-slider">${I.sun}<input type="range" min="0" max="100" value="${vals.bright}" aria-label="Brightness"><b>${vals.bright}</b></label>
        <label class="qs-slider">${I.vol}<input type="range" min="0" max="100" value="${vals.vol}" aria-label="Volume"><b>${vals.vol}</b></label>
        <div class="qs-foot"><button class="qs-edit" aria-pressed="false" aria-label="Edit tiles">${I.pencil}</button><span>${I.gear}</span><span>${I.power}</span></div>`;
      p.addEventListener('click', (e) => {
        const t = e.target.closest('.qs-tile');
        if (t && !p.classList.contains('editing')) {
          const i = +t.parentElement.dataset.i;
          tiles[i][2] = !tiles[i][2];
          t.classList.toggle('on', tiles[i][2]);
          t.setAttribute('aria-pressed', tiles[i][2]);
          if (tiles[i][0] === 'mute') this.el.querySelectorAll('.t-vol').forEach((v) => (v.innerHTML = tiles[i][2] ? I.mute : I.vol));
        }
        const ed = e.target.closest('.qs-edit');
        if (ed) {
          const on = !p.classList.contains('editing');
          p.classList.toggle('editing', on);
          ed.setAttribute('aria-pressed', on);
        }
      });
      p.addEventListener('input', (e) => {
        const r = e.target;
        if (r.type !== 'range') return;
        r.nextElementSibling.textContent = r.value;
        vals[r.getAttribute('aria-label') === 'Brightness' ? 'bright' : 'vol'] = +r.value;
        if (r.getAttribute('aria-label') === 'Brightness') this.desk.style.setProperty('--bright', 0.55 + r.value / 220);
      });
      // edit mode: drag a tile onto another to swap them
      p.addEventListener('pointerdown', (e) => {
        const cell = e.target.closest('.qs-cell');
        if (!cell || !p.classList.contains('editing')) return;
        e.preventDefault();
        cell.setPointerCapture(e.pointerId);
        const sx = e.clientX, sy = e.clientY;
        cell.classList.add('lift');
        const move = (ev) => { cell.style.translate = `${(ev.clientX - sx) / this.scale}px ${(ev.clientY - sy) / this.scale}px`; };
        const up = (ev) => {
          cell.removeEventListener('pointermove', move);
          cell.style.translate = '';
          cell.classList.remove('lift');
          cell.hidden = true;
          const under = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.qs-cell');
          cell.hidden = false;
          if (under && under !== cell) {
            const a = +cell.dataset.i, b = +under.dataset.i;
            [tiles[a], tiles[b]] = [tiles[b], tiles[a]];
            this.quick();
            this.open.classList.add('editing', 'on');
            this.open.querySelector('.qs-edit').setAttribute('aria-pressed', 'true');
          }
        };
        cell.addEventListener('pointermove', move);
        cell.addEventListener('pointerup', up, { once: true });
      });
      this.show(p, this.dock.querySelector('.tray'), 'right');
    }

    hidden() {
      const p = document.createElement('div');
      p.className = 'hidden-icons';
      p.dataset.kind = 'hidden';
      p.innerHTML = `<div class="h-grid">${HIDDEN.map(([icon, n, ok = '']) =>
        `<button class="h-ico ${ok}" data-name="${n}" aria-label="${n}">${icon}</button>`).join('')}</div><div class="h-label">Hidden icons</div>`;
      const label = p.querySelector('.h-label');
      p.addEventListener('pointerover', (e) => { const b = e.target.closest('.h-ico'); label.textContent = b ? b.dataset.name : 'Hidden icons'; });
      p.addEventListener('focusin', (e) => { const b = e.target.closest('.h-ico'); if (b) label.textContent = b.dataset.name; });
      p.addEventListener('pointerleave', () => (label.textContent = 'Hidden icons'));
      this.show(p, this.dock.querySelector('.t-chev'), 'center');
    }

    // ---------- drag a widget to the other side, pull its edge to shrink it ----------
    bindDrag() {
      const SPRING = 'cubic-bezier(.3,1.3,.5,1)';
      const rub = (x) => 16 * (1 - Math.exp(-x / 48)); // soft give past the ends
      this.dock.addEventListener('pointerdown', (e) => {
        const isl = e.target.closest('.widget');
        if (!isl || e.button > 0) return;
        e.preventDefault();
        try { isl.setPointerCapture(e.pointerId); } catch {}
        isl.getAnimations().forEach((a) => a.cancel());
        const bx = this.box(isl), [lx] = this.local(e.clientX, e.clientY);
        const edge = lx > bx.l + bx.w - Math.max(22, 26 / this.scale);
        const sx = e.clientX, u = this.scale * this.dockScale();
        const st = this.state.widgets[isl.dataset.w];
        this.dragged = false;
        let t = 0, startLeft = isl.offsetLeft, fullW, compW, frame = 0, last = e;

        if (edge) {
          // measure both sizes, then resize continuously between them
          const now = isl.offsetWidth;
          st.compact = !st.compact; this.renderWidget(isl);
          const other = isl.offsetWidth;
          st.compact = !st.compact; this.renderWidget(isl);
          fullW = st.compact ? other : now; compW = st.compact ? now : other;
          isl.classList.add('sizing');
          isl.style.width = now + 'px';
          var startW = now;
        }

        const step = () => {
          frame = 0;
          const dx = (last.clientX - sx) / u;
          if (Math.abs(dx) > 3 && !this.dragged) { this.dragged = true; if (!edge) isl.classList.add('held'); }
          if (!this.dragged) return;
          if (edge) {
            let w = startW + dx;
            if (w < compW) w = compW - rub(compW - w);
            if (w > fullW) w = fullW + rub(w - fullW);
            isl.style.width = w + 'px';
            const want = w < (compW + fullW) / 2;
            if (want !== st.compact) {
              st.compact = want;
              this.renderWidget(isl);
              if (!reduce.matches) isl.querySelector('.w-in').animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'ease-out' });
            }
            return;
          }
          // follow the pointer; when it passes a neighbour, the neighbour glides over
          const left = startLeft + dx, centre = left + isl.offsetWidth / 2;
          const others = [...this.dock.children].filter((k) => k !== isl && !k.hidden);
          const idx = others.filter((k) => k.offsetLeft + k.offsetWidth / 2 < centre).length;
          const cur = others.filter((k) => isl.compareDocumentPosition(k) & Node.DOCUMENT_POSITION_PRECEDING).length;
          if (idx !== cur) this.slide(() => { if (others[idx]) others[idx].before(isl); else others[others.length - 1].after(isl); }, isl);
          t = left - isl.offsetLeft;
          isl.style.translate = `${t}px 0`;
        };
        const move = (ev) => { last = ev; if (!frame) frame = requestAnimationFrame(step); };
        const up = () => {
          isl.removeEventListener('pointermove', move);
          isl.removeEventListener('pointerup', up);
          isl.removeEventListener('pointercancel', up);
          if (frame) { cancelAnimationFrame(frame); step(); }
          isl.classList.remove('held');
          if (edge) {
            const from = isl.offsetWidth, to = st.compact ? compW : fullW;
            isl.style.width = '';
            if (!reduce.matches && from !== to) {
              const a = isl.animate([{ width: from + 'px' }, { width: to + 'px' }], { duration: 360, easing: SPRING });
              a.onfinish = a.oncancel = () => { isl.classList.remove('sizing'); this.fitDock(); };
            } else { isl.classList.remove('sizing'); this.fitDock(); }
            if (!this.dragged && st.compact) this.switchRow(isl);
          } else if (this.dragged) {
            isl.style.translate = '';
            if (!reduce.matches && t) isl.animate([{ translate: `${t}px 0` }, { translate: '0px 0' }], { duration: 420, easing: SPRING });
            this.fitDock();
            this.el.dispatchEvent(new CustomEvent('nad:moved'));
          } else if (st.compact) this.switchRow(isl);
          setTimeout(() => (this.dragged = false), 0);
        };
        isl.addEventListener('pointermove', move);
        isl.addEventListener('pointerup', up);
        isl.addEventListener('pointercancel', up);
      });
    }

    // ---------- settings the page can change ----------
    set(key, value) {
      this.state[key] = value;
      if (key === 'glass') this.desk.dataset.glass = value;
      if (key === 'icons') this.desk.dataset.icons = value;
      if (key === 'iconSize' || key === 'mark') { this.applyIcons(); this.fitDock(); }
      if (key === 'seconds') this.clock();
    }
  }

  const screens = new Map();
  document.querySelectorAll('.screen').forEach((el) => screens.set(el.id || el, new Screen(el)));
  return { screens, I };
})();
