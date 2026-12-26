// The bigger demos: the genie, typo-proof search, window previews and icon styles.
// Each one adds to a live dock from dock.js.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const NAD = window.NAD;
  const S = (id) => NAD.screens.get(id);
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const FONT = '"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif';

  // ---------- small made-up windows, painted once and used by the genie and the previews ----------
  const wallpaper = new Image();
  function syncLandscape(){
    wallpaper.src = 'img/lake' + document.documentElement.dataset.sky + '.jpg';
  }
  syncLandscape();
  new MutationObserver(syncLandscape).observe(document.documentElement,{attributes:true,attributeFilter:['data-sky']});

  const round = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const text = (c, s, x, y, size, color, weight = 400, align = 'left') => {
    c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = color; c.textAlign = align; c.fillText(s, x, y);
  };
  const photo = (c, x, y, w, h, sx, sy, sw, hue) => {
    c.save(); round(c, x, y, w, h, 6); c.clip();
    c.filter = `hue-rotate(${hue}deg)`;
    if (wallpaper.naturalWidth) c.drawImage(wallpaper, sx * wallpaper.naturalWidth, sy * wallpaper.naturalHeight, sw * wallpaper.naturalWidth, sw * wallpaper.naturalWidth * h / w, x, y, w, h);
    c.restore();
  };
  const PAINT = {
    photos: { title: 'Photos', w: 420, h: 290, bg: '#fbfaff', ink: '#211c2b', draw(c, w, h) {
      c.fillStyle = '#efeaf8'; c.fillRect(0, 34, 104, h);
      ['Recent', 'Favourites', 'Mountains', 'Family'].forEach((t, i) => {
        if (i === 2) { c.fillStyle = '#ddd0f5'; round(c, 8, 48 + i * 32, 88, 26, 6); c.fill(); }
        text(c, t, 18, 65 + i * 32, 12, '#4a4456', i === 2 ? 600 : 400);
      });
      const pw = (w - 104 - 48) / 3, ph = (h - 34 - 36) / 2;
      [[.1, .1, .3, 0], [.45, .3, .3, 200], [.6, .1, .35, 60], [.2, .45, .25, 130], [.05, .3, .4, 260], [.5, .5, .3, 20]].forEach(([a, b, s, hue], i) =>
        photo(c, 116 + (i % 3) * (pw + 12), 46 + Math.floor(i / 3) * (ph + 12), pw, ph, a, b, s, hue));
    } },
    downloads: { title: 'Downloads', w: 420, h: 290, bg: '#fbfaff', ink: '#211c2b', draw(c, w) {
      ['Budget 2027.xlsx', 'Boarding pass.pdf', 'Holiday playlist.m3u', 'Logo final final.svg', 'Recipe.txt'].forEach((t, i) => {
        const y = 52 + i * 44;
        c.fillStyle = ['#1f9d61', '#d9483b', '#7b4fe0', '#e59a22', '#6f7480'][i]; round(c, 18, y, 24, 28, 5); c.fill();
        text(c, t, 54, y + 19, 14, '#211c2b'); text(c, ['Today', 'Today', 'Monday', 'Monday', '12 Dec'][i], w - 18, y + 19, 12, '#6b6476', 400, 'right');
      });
    } },
    timer: { title: 'Focus timer', w: 280, h: 270, bg: '#17151d', ink: '#ffffff', draw(c, w, h) {
      const x = w / 2, y = h / 2 + 14;
      c.lineWidth = 13; c.lineCap = 'round';
      c.strokeStyle = '#34303f'; c.beginPath(); c.arc(x, y, 80, 0, 7); c.stroke();
      c.strokeStyle = '#c79bff'; c.beginPath(); c.arc(x, y, 80, -Math.PI / 2, Math.PI * .85); c.stroke();
      text(c, '18:24', x, y + 9, 34, '#ffffff', 600, 'center'); text(c, 'Deep work', x, y + 31, 13, '#b3acc2', 400, 'center');
    } },
    notes: { title: 'Weekend plans', w: 330, h: 270, bg: '#fff6d6', ink: '#3b3110', draw(c, w) {
      text(c, 'Weekend plans', 22, 72, 22, '#2c250c', 600);
      ['Coffee with Sam at ten', 'Fix the bike', 'Pick a film for tonight', 'Call home on Sunday', 'Water the plants'].forEach((t, i) => {
        const y = 92 + i * 33;
        c.lineWidth = 2; c.strokeStyle = '#a5862a'; round(c, 23, y, 17, 17, 4); c.stroke();
        if (i < 2) { c.beginPath(); c.moveTo(27, y + 9); c.lineTo(31, y + 13); c.lineTo(37, y + 5); c.stroke(); }
        text(c, t, 52, y + 14, 14, i < 2 ? '#75653a' : '#3b3110');
      });
    } },
    chat: { title: 'Group chat', w: 360, h: 270, bg: '#22212d', ink: '#ffffff', draw(c, w) {
      [[0, 'Are we still on for eight?', 190], [1, 'Yes! Bringing snacks', 160], [0, 'Legend. I have the drinks', 188], [1, 'See you there', 114]].forEach(([me, t, bw], i) => {
        const x = me ? w - 18 - bw : 18, y = 52 + i * 50;
        c.fillStyle = me ? '#7a5cf0' : '#383645'; round(c, x, y, bw, 34, 15); c.fill(); text(c, t, x + 14, y + 22, 13.5, '#ffffff');
      });
    } },
  };
  const paint = (kind, k = 2) => {
    const p = PAINT[kind], cv = document.createElement('canvas');
    cv.width = p.w * k; cv.height = p.h * k;
    const c = cv.getContext('2d');
    c.scale(k, k);
    round(c, 0, 0, p.w, p.h, 9); c.clip();
    c.fillStyle = p.bg; c.fillRect(0, 0, p.w, p.h);
    p.draw(c, p.w, p.h);
    text(c, p.title, 14, 22, 12, p.ink);
    c.strokeStyle = p.ink; c.lineWidth = 1.2; c.lineCap = 'butt';
    c.beginPath(); c.moveTo(p.w - 88, 18); c.lineTo(p.w - 78, 18);
    c.rect(p.w - 55, 13, 9, 9);
    c.moveTo(p.w - 23, 13); c.lineTo(p.w - 14, 22); c.moveTo(p.w - 14, 13); c.lineTo(p.w - 23, 22); c.stroke();
    return cv;
  };

  // ---------- the genie: the same arithmetic as the app's src/genie.rs ----------
  const REACH = 0.42, POUR_FROM = 0.12, GATHER = 1.9, OUT = 1.25, NECK_FROM = 0.18, GENIE_MS = 480;
  const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  // Where the row `u` (0 = top of the window, 1 = bottom) is when the effect is `p` of the way into the icon
  const genieLine = (win, icon, u, p) => {
    const reach = icon.t - win.y, rest = u * win.h;
    const formed = smooth(p / REACH);
    const poured = Math.pow(clamp((p - POUR_FROM) / (1 - POUR_FROM), 0, 1), GATHER);
    let y = rest + Math.max(0, reach - win.h) * formed * Math.pow(u, 2.5) + reach * poured;
    const arrived = reach + u * icon.h;
    if (y > arrived) y += (arrived - y) * formed;
    const n = clamp((y / reach - NECK_FROM) / (1 - NECK_FROM), 0, 1);
    const k = smooth(p / REACH) * n * n * n * (n * (n * 6 - 15) + 10);
    return { at: win.y + y, mid: win.x + win.w / 2 + (icon.l + icon.w / 2 - win.x - win.w / 2) * k, w: win.w + (icon.w - win.w) * k };
  };

  const genie = () => {
    const s = S('s-genie');
    if (!s) return;
    const canvas = el('canvas', 'genie-canvas');
    const holds = el('div', 'layer wins');
    s.dock.before(holds);
    s.layer.before(canvas);
    const ctx = canvas.getContext('2d');
    let slow = false, touched = false, raf = 0, last = 0;

    const make = (kind, app, at, atSmall) => {
      const p = PAINT[kind];
      const w = { kind, app, at, atSmall, w: p.w, h: p.h, x: 0, y: 0, t: 1, dir: 0, away: false, img: paint(kind), icon: null };
      w.el = el('div', 'win', `<button class="win-min" aria-label="Minimize ${p.title}"></button>`);
      w.el.style.width = p.w + 'px'; w.el.style.height = p.h + 'px';
      holds.append(w.el);
      w.el.firstChild.addEventListener('click', () => { touched = true; send(w, true); });
      w.el.addEventListener('pointerdown', (e) => {
        if (e.target !== w.el || e.button > 0) return;
        touched = true;
        front(w);
        try { w.el.setPointerCapture(e.pointerId); } catch {}
        const sx = e.clientX, sy = e.clientY, x = w.x, y = w.y;
        const move = (ev) => place(w, x + (ev.clientX - sx) / s.scale, y + (ev.clientY - sy) / s.scale);
        const up = () => { ['pointerup', 'pointercancel'].forEach((n) => w.el.removeEventListener(n, up)); w.el.removeEventListener('pointermove', move); };
        w.el.addEventListener('pointermove', move);
        w.el.addEventListener('pointerup', up); w.el.addEventListener('pointercancel', up);
      });
      const a = s.apps[app];
      a.removeAttribute('aria-hidden');
      a.setAttribute('role', 'button'); a.tabIndex = 0;
      a.setAttribute('aria-label', `${p.title} window`);
      const press = () => { touched = true; if (w.away) front(w); send(w, !w.away); };
      a.addEventListener('click', press);
      a.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } });
      a.insertAdjacentHTML('beforeend', '<i class="open-dot"></i>');
      return w;
    };
    const wins = [
      make('photos', 0, [120, 40], [20, 40]),
      make('notes', 6, [770, 70]),
      make('timer', 1, [500, 110], [180, 180]),
    ];
    const small = () => s.el.clientWidth < 560;
    const size = () => [parseFloat(s.desk.style.width), parseFloat(s.desk.style.height)];
    const shown = () => wins.filter((w) => !s.apps[w.app].hidden);
    const place = (w, x, y) => {
      const [W, H] = size();
      w.x = clamp(x, 8, W - w.w - 8); w.y = clamp(y, 8, H - w.h - 104);
      w.el.style.transform = `translate(${w.x}px, ${w.y}px)`;
      draw();
    };
    const front = (w) => { wins.push(wins.splice(wins.indexOf(w), 1)[0]); holds.append(w.el); draw(); };
    // p: 0 = the window, 1 = in the icon
    const progress = (w) => w.dir === 0 ? (w.away ? 1 : 0) : w.dir > 0 ? w.t : Math.pow(1 - w.t, OUT);

    const send = (w, away) => {
      if (w.away === away) return;
      const p = progress(w);
      w.away = away;
      w.el.inert = away; w.el.classList.toggle('away', away);
      s.apps[w.app].setAttribute('aria-expanded', String(!away));
      if (reduce.matches) { w.dir = 0; draw(); return; }
      // turning round halfway carries on from wherever the window is
      w.dir = away ? 1 : -1;
      w.t = away ? p : 1 - Math.pow(p, 1 / OUT);
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    };
    const step = (now) => {
      const dt = Math.min(50, now - last) / (GENIE_MS * (slow ? 8 : 1));
      last = now;
      let moving = false;
      wins.forEach((w) => {
        if (!w.dir) return;
        w.t = Math.min(1, w.t + dt);
        if (w.t >= 1) w.dir = 0; else moving = true;
      });
      draw();
      raf = moving ? requestAnimationFrame(step) : 0;
    };
    const draw = () => {
      const [W, H] = size(), k = s.scale * Math.min(2, devicePixelRatio || 1);
      const cw = Math.round(W * k), ch = Math.round(H * k);
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const list = shown();
      for (const w of list) {
        const p = progress(w);
        if (p >= 1) continue;
        ctx.shadowColor = `rgb(12 4 24 / ${.5 * (1 - p)})`; ctx.shadowBlur = 34 * k; ctx.shadowOffsetY = 14 * k;
        if (p <= 0) { ctx.drawImage(w.img, w.x, w.y, w.w, w.h); continue; }
        const b = s.box(s.apps[w.app].firstChild), icon = { l: b.l, t: b.t, w: b.w, h: b.h };
        const n = Math.min(520, Math.ceil(w.h * k)), lines = [];
        for (let i = 0; i <= n; i++) lines.push(genieLine(w, icon, i / n, p));
        // the shadow comes from the whole outline, then the picture goes on top row by row
        ctx.beginPath();
        lines.forEach((l, i) => (i ? ctx.lineTo(l.mid - l.w / 2, l.at) : ctx.moveTo(l.mid - l.w / 2 + 4, l.at)));
        for (let i = n; i >= 0; i--) ctx.lineTo(lines[i].mid + lines[i].w / 2, lines[i].at);
        ctx.fillStyle = PAINT[w.kind].bg; ctx.fill();
        ctx.shadowColor = 'transparent';
        const sh = w.img.height / n;
        for (let i = 0; i < n; i++) {
          const a = lines[i], z = lines[i + 1], width = (a.w + z.w) / 2, h = z.at - a.at;
          if (h < 0.01) continue;
          ctx.drawImage(w.img, 0, i * sh, w.img.width, sh, (a.mid + z.mid) / 2 - width / 2, a.at, width, h + .8 / k);
        }
      }
      ctx.shadowColor = 'transparent';
    };

    let wasSmall = null;
    const layout = () => {
      const sm = small();
      wins.forEach((w) => {
        const hidden = s.apps[w.app].hidden;
        w.el.hidden = hidden;
        if (!hidden && sm !== wasSmall) { const [x, y] = sm && w.atSmall || w.at; place(w, x, y); }
      });
      wasSmall = sm;
      draw();
    };
    new ResizeObserver(layout).observe(s.el);
    layout();
    const repaint = () => { wins.forEach((w) => (w.img = paint(w.kind))); draw(); };
    wallpaper.addEventListener('load', repaint); if(wallpaper.complete) repaint();

    // Win+D: everything goes, everything comes back
    const all = document.getElementById('genie-all');
    all.addEventListener('click', () => {
      touched = true;
      const list = shown(), away = list.some((w) => !w.away);
      list.forEach((w) => send(w, away));
    });
    const slowly = document.getElementById('genie-slow');
    slowly.addEventListener('click', () => { slow = !slow; slowly.setAttribute('aria-pressed', String(slow)); });

    // Play it once by itself when it comes into view, unless the visitor got there first
    if (!reduce.matches) {
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const w = wins.find((v) => v.kind === 'photos');
        setTimeout(() => { if (!touched) { send(w, true); setTimeout(() => { if (!touched) send(w, false); }, 1300); } }, 900);
      }, { threshold: .7 });
      io.observe(s.el);
    }
  };

  // ---------- search ----------
  const doc = '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M10 12.5h5M10 16h5"/>';
  const line = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const tile = (color, inner) => `<i class="r-ico" style="background:${color}">${inner}</i>`;
  const plain = (inner) => `<i class="r-ico">${inner}</i>`;
  const app = (name, color, inner) => ({ name, kind: 'App', rank: 0, icon: tile(color, inner) });
  const setting = (name) => ({ name, kind: 'Windows settings', rank: 1, icon: plain(NAD.I.gear) });
  const file = (name, where) => ({ name, kind: where, rank: 2, icon: plain(line(doc)) });
  // Real app names, so the slips make sense, but made-up icons
  const ITEMS = [
    app('Excel', '#7b4fe0', line('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M4 14.5h16M10 5v14"/>')), app('Word', '#c2557f', line('<path d="M5 6h14M5 10h14M5 14h14M5 18h8"/>')),
    app('PowerPoint', '#3c7f9e', line('<path d="M4 4h16M5.5 4v10h13V4M12 14v3M8.5 20.5L12 17l3.5 3.5"/>')), app('Outlook', '#a9672a', line('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>')),
    app('Visual Studio Code', '#54607a', line('<path d="M9 7.5L4.5 12 9 16.5M15 7.5l4.5 4.5-4.5 4.5"/>')),
    app('Task Manager', '#8a5bb8', NAD.I.chart), app('Calculator', '#5a6270', line('<rect x="6" y="3.5" width="12" height="17" rx="2"/><path d="M9 7.5h6M9.5 12h.01M14.5 12h.01M9.5 16h.01M14.5 16h.01"/>')),
    app('Notepad', '#2f8a86', line(doc)), app('Paint', '#b2569a', NAD.I.pencil), app('Steam', '#3f8a5f', line('<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 10.5v4M6 12.5h4M15 13.5h.01M17.5 11.5h.01"/>')), app('Discord', '#c9742f', NAD.I.bubble),
    app('Event Viewer', '#6d7680', line(doc)), app('Disk Management', '#6d7680', NAD.I.chip), app('Snipping Tool', '#7a56c4', NAD.I.snip),
    setting('Bluetooth settings'), setting('Display settings'), setting('Sound settings'), setting('Storage settings'), setting('Night light settings'), setting('Default apps'),
    file('Budget 2027.xlsx', 'Documents'), file('Boarding pass.pdf', 'Downloads'), file('Holiday photos', 'Pictures'), file('Invoice March.pdf', 'Documents'), file('Team notes.docx', 'OneDrive'),
  ];
  // How many slips turn `a` into the start of `b` (a swap of two neighbours counts as one)
  const slips = (a, b) => {
    let two = null, one = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (two && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
      }
      two = one; one = row;
    }
    return Math.min(...one.slice(Math.max(1, a.length - 1)));
  };
  // Can `q` be cut into the starts of words, in order? (vsc, taskman)
  const joined = (q, words) => {
    if (!q) return true;
    return words.some((w, i) => {
      for (let n = Math.min(q.length, w.length); n > 0; n--) if (w.startsWith(q.slice(0, n)) && joined(q.slice(n), words.slice(i + 1))) return true;
      return false;
    });
  };
  const score = (q, item) => {
    const words = item.name.toLowerCase().split(/[\s.]+/);
    let worst = 0;
    for (const part of q.split(/\s+/)) {
      let best = 9;
      for (const w of words) {
        if (w.startsWith(part)) best = Math.min(best, w === part ? 0 : 1);
        else if (part.length >= 3 && !/\d/.test(part)) {
          const n = slips(part, w), most = part.length > 6 ? 2 : 1;
          if (n <= most) best = Math.min(best, 3 + n);
        }
      }
      if (best > 2 && item.rank === 0 && part.length > 1 && joined(part, words)) best = 2;
      worst = Math.max(worst, best);
    }
    return worst < 9 ? worst * 10 + item.rank : null;
  };
  const find = (raw) => {
    const q = raw.trim().toLowerCase();
    if (!q) return [];
    if (/^rest(a(r(t)?)?)?$/.test(q)) return [{ name: 'Cancel', kind: 'Go back to results', icon: plain(line('<path d="M19 12H5M11 6l-6 6 6 6"/>')), cancel: true }, { name: 'Restart your PC?', kind: 'Select to confirm', icon: plain(NAD.I.power), demo: true }];
    const km = q.match(/^(\d+(?:\.\d+)?)\s*km to mi$/);
    if (km) return [{ name: `${+(km[1] * 0.621371).toFixed(2)} mi`, kind: 'Enter copies the answer', icon: plain(line('<path d="M4 9h15l-4-4M20 15H5l4 4"/>')) }];
    return ITEMS.map((it) => [score(q, it), it]).filter(([n]) => n !== null).sort((a, b) => a[0] - b[0]).slice(0, 5).map(([, it]) => it);
  };

  const search = () => {
    const s = S('s-search');
    if (!s) return;
    const plate = s.dock.querySelector('.apps');
    const sides = [...s.dock.children].filter((k) => k !== plate);
    s.dock.classList.add('smash');
    const field = el('div', 'sfield', `${line('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>')}<input type="text" placeholder="Search" aria-label="Search, demo" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="s-results"><button class="s-esc" aria-label="Close search">Esc</button>`);
    plate.append(field);
    const input = field.querySelector('input');
    const panel = el('div', 'sres glass');
    const list = el('div', 'sres-list');
    list.id = 's-results';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', 'Results');
    const mark = el('i', 'sres-mark');
    panel.append(mark, list);
    s.layer.append(panel);
    let open = false, found = [], sel = 0, typing = 0, shrink = 0, tall = 0;
    const ROW = 48;
    field.inert = true;

    const show = (on) => {
      if (open === on) return;
      open = on;
      field.inert = !on;
      input.setAttribute('aria-expanded', String(on));
      if (on) {
        // how far each pill has to go to be inside the dock, and the dock to the middle
        const k = s.dockScale(), W = parseFloat(s.desk.style.width), b = plate.offsetLeft + plate.offsetWidth / 2;
        const dock = s.box(s.dock);
        plate.style.setProperty('--tx', ((W / 2 - dock.l) / k - b) + 'px');
        sides.forEach((p) => {
          const left = p.offsetLeft < plate.offsetLeft;
          p.style.setProperty('--tx', (left ? plate.offsetLeft + 24 - p.offsetLeft : plate.offsetLeft + plate.offsetWidth - 24 - p.offsetLeft - p.offsetWidth) + 'px');
          p.inert = true;
        });
        s.close();
      } else {
        sides.forEach((p) => (p.inert = false));
        input.value = ''; clearTimeout(typing); render();
        if (field.contains(document.activeElement)) document.activeElement.blur();
      }
      s.dock.classList.toggle('searching', on);
      if (!reduce.matches) plate.animate(on
        ? [{ scale: '1 1' }, { scale: '1 1', offset: .38 }, { scale: '1.07 .93', offset: .5 }, { scale: '.982 1.02', offset: .72 }, { scale: '1 1' }]
        : [{ scale: '1 1' }, { scale: '.95 1.03', offset: .2 }, { scale: '1.02 .985', offset: .55 }, { scale: '1 1' }], { duration: on ? 620 : 520, easing: 'ease-out' });
    };
    const place = () => {
      const b = s.box(plate), W = parseFloat(s.desk.style.width), H = parseFloat(s.desk.style.height);
      const w = Math.max(b.w, 330);
      panel.style.width = w + 'px';
      panel.style.left = (W - w) / 2 + 'px';
      panel.style.bottom = H - b.t + 10 + 'px';
    };
    const select = (i) => {
      sel = clamp(i, 0, Math.max(0, found.length - 1));
      mark.style.bottom = 6 + sel * ROW + 'px';
      [...list.children].forEach((r) => r.setAttribute('aria-selected', String(+r.dataset.i === sel)));
      if (found.length) input.setAttribute('aria-activedescendant', 's-r' + sel); else input.removeAttribute('aria-activedescendant');
    };
    const render = () => {
      const q = input.value;
      found = find(q);
      const none = q.trim() && !found.length;
      // the closest match sits next to the field
      list.innerHTML = none ? '<div class="sres-none">Nothing here matches that. Try excel or bluetooth.</div>'
        : found.map((r, i) => `<div class="sres-row" id="s-r${i}" data-i="${i}" role="option">${r.icon}<span><b>${r.name}</b><small>${r.kind}</small></span></div>`).reverse().join('');
      const rows = none ? 1 : found.length;
      place();
      panel.classList.toggle('on', rows > 0);
      mark.hidden = !found.length;
      const set = () => { tall = rows; panel.style.height = rows * ROW + 12 + 'px'; };
      // like the app: the list keeps its height while you type and shrinks once you pause
      clearTimeout(shrink);
      if (rows >= tall || !rows) set(); else shrink = setTimeout(set, 450);
      if (!rows) tall = 0;
      select(0);
    };
    const pick = (i) => {
      const r = found[i];
      if (!r) return;
      show(false);
    };
    input.addEventListener('input', () => { clearTimeout(typing); render(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); select(sel + 1); }
      if (e.key === 'ArrowDown') { e.preventDefault(); select(sel - 1); }
      if (e.key === 'Enter') pick(sel);
      if (e.key === 'Escape') { e.stopPropagation(); show(false); opener.focus({ preventScroll: true }); }
    });
    list.addEventListener('pointermove', (e) => { const r = e.target.closest('.sres-row'); if (r) select(+r.dataset.i); });
    list.addEventListener('click', (e) => { const r = e.target.closest('.sres-row'); if (r) pick(+r.dataset.i); });
    field.querySelector('.s-esc').addEventListener('click', () => show(false));

    const type = (word) => {
      clearTimeout(typing);
      const start = open ? 0 : 520;
      show(true);
      input.value = ''; render();
      if (reduce.matches) { input.value = word; render(); return; }
      let n = 0;
      const next = () => {
        input.value = word.slice(0, ++n); render();
        if (n < word.length) typing = setTimeout(next, 95);
      };
      typing = setTimeout(next, start);
    };
    const opener = document.getElementById('search-open');
    opener.addEventListener('click', () => { show(!open); if (open) input.focus({ preventScroll: true }); });
    const tries = document.querySelectorAll('#search [data-type]');
    tries.forEach((b) => b.addEventListener('click', () => type(b.dataset.type)));
    document.addEventListener('pointerdown', (e) => {
      if (open && !s.el.contains(e.target) && !e.target.closest('#search .tries')) show(false);
    });
    new ResizeObserver(() => { if (open) show(false); }).observe(s.el);
  };

  // ---------- window previews ----------
  const previews = () => {
    const s = S('s-previews');
    if (!s) return;
    const OPEN = { 0: ['photos', 'downloads'], 1: ['timer'], 2: ['chat'], 5: ['notes', 'chat', 'timer'] };
    const NAMES = { 0: 'Files', 1: 'Focus timer', 2: 'Group chat', 5: 'Browser' };
    const start = JSON.stringify(OPEN);
    const panel = el('div', 'peek glass');
    const mark = el('i', 'peek-mark');
    const row = el('div', 'peek-row');
    panel.append(mark, row);
    panel.setAttribute('role', 'group');
    s.layer.append(panel);
    const pics = {};
    const pic = (k) => (pics[k] ||= paint(k).toDataURL('image/webp', .9));
    let at = -1, hide = 0;
    const TH = 112;
    const wide = (k) => Math.round(clamp(TH * PAINT[k].w / PAINT[k].h, 108, 164));

    const light = (t, jump) => {
      if (!t) { mark.classList.remove('on'); return; }
      if (jump || !mark.classList.contains('on')) { mark.style.transition = 'opacity .2s'; }
      mark.style.left = row.offsetLeft + t.offsetLeft - 6 + 'px'; mark.style.width = t.offsetWidth + 12 + 'px';
      void mark.offsetWidth;
      mark.style.transition = '';
      mark.classList.add('on');
    };
    const show = (i, jump) => {
      const list = OPEN[i];
      clearTimeout(hide);
      if (!list || !list.length) { close(); return; }
      const fresh = at < 0;
      at = i;
      panel.setAttribute('aria-label', `${NAMES[i]} windows`);
      row.innerHTML = list.map((k, n) => `<div class="thumb" data-n="${n}" style="width:${wide(k)}px"><button class="thumb-go" aria-label="Switch to ${PAINT[k].title}"><span>${PAINT[k].title}</span><img src="${pic(k)}" alt="" style="height:${TH}px"></button><button class="thumb-x" aria-label="Close ${PAINT[k].title}">${NAD.I.x}</button></div>`).join('');
      const w = list.reduce((a, k) => a + wide(k), 0) + (list.length - 1) * 16 + 28;
      const b = s.box(s.apps[i]), W = parseFloat(s.desk.style.width), H = parseFloat(s.desk.style.height);
      if (fresh || jump) panel.style.transition = 'opacity .18s, transform .28s cubic-bezier(.2,1.2,.4,1)';
      panel.style.width = w + 'px';
      panel.style.left = clamp(b.l + b.w / 2 - w / 2, 8, W - w - 8) + 'px';
      panel.style.bottom = H - s.box(s.dock).t + 26 + 'px';
      void panel.offsetWidth;
      panel.style.transition = '';
      panel.classList.add('on');
      panel.inert = false;
      light(null);
    };
    const close = () => { at = -1; panel.classList.remove('on'); panel.inert = true; };
    const later = () => { clearTimeout(hide); hide = setTimeout(close, 380); };
    panel.inert = true;
    s.apps.forEach((a, i) => {
      if (!OPEN[i]) return;
      a.removeAttribute('aria-hidden');
      a.setAttribute('role', 'button'); a.tabIndex = 0; a.setAttribute('aria-label', `${NAMES[i]}, show windows`);
      a.insertAdjacentHTML('beforeend', '<i class="open-dot"></i>');
      a.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); panel.querySelector('button')?.focus({ preventScroll: true }); } });
    });
    const over = (e) => {
      const a = e.target.closest('.app');
      if (!a) return;
      const i = +a.dataset.i;
      if (i !== at) show(i); else clearTimeout(hide);
    };
    s.dock.addEventListener('pointerover', over);
    s.dock.addEventListener('click', over);
    s.dock.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') later(); });
    panel.addEventListener('pointerenter', () => clearTimeout(hide));
    panel.addEventListener('pointerleave', (e) => { light(null); if (e.pointerType === 'mouse') later(); });
    const point = (e) => { const t = e.target.closest('.thumb'); if (t) light(t); };
    panel.addEventListener('pointerover', point);
    panel.addEventListener('focusin', point);
    panel.addEventListener('click', (e) => {
      const t = e.target.closest('.thumb');
      if (!t) return;
      const i = at;
      if (e.target.closest('.thumb-x')) {
        OPEN[i].splice(+t.dataset.n, 1);
        if (OPEN[i].length) show(i);
        else { s.apps[i].querySelector('.open-dot').hidden = true; close(); }
        // closed everything? they come back, it's only a demo
        if (Object.values(OPEN).every((l) => !l.length)) { Object.assign(OPEN, JSON.parse(start)); s.apps.forEach((a) => a.querySelector('.open-dot')?.removeAttribute('hidden')); }
      } else close();
    });
    document.addEventListener('pointerdown', (e) => { if (at >= 0 && !s.el.contains(e.target)) close(); });
    s.el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && at >= 0) { const i = at; close(); s.apps[i].focus({ preventScroll: true }); } });
    wallpaper.addEventListener('load', () => { for (const k in pics) delete pics[k]; });
  };

  // ---------- icon styles ----------
  const icons = () => {
    const s = S('s-icons');
    if (!s) return;
    document.querySelectorAll('input[name="icon-style"]').forEach((r) => r.addEventListener('change', () => {
      s.set('icons', r.value);
      if (reduce.matches) return;
      s.apps.forEach((a, i) => a.firstChild.animate([{ scale: 1 }, { scale: .82 }, { scale: 1.06 }, { scale: 1 }], { duration: 420, delay: i * 28, easing: 'ease-out' }));
    }));
  };

  genie(); search(); previews(); icons();
})();
