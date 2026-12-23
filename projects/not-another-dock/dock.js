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
//   data-icons               draw the icons in one of the app's icon styles instead of using pictures:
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
    chart: svg('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
  };
  const IMG = 'img/';
  const DASH = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="6" width="10" height="5" rx="1.2" fill="currentColor" opacity=".75"/><rect x="3" y="17" width="18" height="1.6" rx=".8" fill="currentColor" opacity=".55"/></svg>';
  const APPS = ['files', 'circles', 'discord', 'steam', 'chatgpt', 'claude', 'asterisk', 'stack'];
  // The same apps as shapes, so that dock.css can draw them in every icon style:
  // [top colour, bottom colour, colour without a tile, shape]
  const FILLED = (d, box = 24) => `<svg viewBox="0 0 ${box} ${box}" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const ART = {
    files: ['#55513f', '#38362b', '#ffc83d', '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="k1" d="M2 6.2C2 5 2.9 4 4.1 4h4.4c.6 0 1.1.2 1.5.6L11.6 6H20c1.1 0 2 .9 2 2v10c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2z"/><path class="k2" d="M6.5 20v-3.6c0-1.3 1-2.4 2.4-2.4h6.2c1.3 0 2.4 1 2.4 2.4V20z"/></svg>'],
    circles: ['#2b2b2b', '#101010', '#ffffff', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><circle cx="12" cy="12" r="6.6"/><circle cx="12" cy="12" r="2.8"/></svg>'],
    discord: ['#6a75ff', '#4a50e0', '#7d87ff', FILLED('M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z')],
    steam: ['#1b2a57', '#1b7db0', '#ffffff', FILLED('M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z')],
    chatgpt: ['#6c6b75', '#494853', '#ffffff', FILLED('M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z')],
    claude: ['#e38a70', '#cb6349', '#e8876a', FILLED('m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z')],
    asterisk: ['#4f5cf0', '#3437b8', '#8c95ff', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" aria-hidden="true"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8"/></svg>'],
    stack: ['#2b2b2b', '#101010', '#ffffff', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M3.5 5.5c5 2.2 12 2.2 17 0M3.5 11.5c5 2.2 12 2.2 17 0M3.5 17.5c5 2.2 12 2.2 17 0"/></svg>'],
  };
  const drawn = (a) => `<span class="ico" style="--a:${ART[a][0]};--b:${ART[a][1]};--own:${ART[a][2]}">${ART[a][3]}</span>`;
  // Fluent-style weather cloud, drawn so it stays sharp at any size
  const CLOUD = '<svg class="w-cloud" viewBox="0 0 32 22" aria-hidden="true"><defs><linearGradient id="nadcl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfcff"/><stop offset="1" stop-color="#cfc8e6"/></linearGradient></defs><path fill="url(#nadcl)" d="M8.5 21h16a6.5 6.5 0 0 0 1.1-12.9A8 8 0 0 0 10.4 6.6 6.2 6.2 0 0 0 8.5 21z"/></svg>';
  const HIDDEN = [
    ['amd', 'AMD Software'], ['shield', 'Windows Security'], ['volume', 'Volume mixer'], ['chatgpt', 'ChatGPT'],
    ['amd2', 'AMD Adrenalin'], ['discord', 'Discord'], ['dash', 'Background app'], ['claude', 'Claude'],
  ];

  // ---- Widgets (values are demo values) ----
  const usage = (icon, a, b) => (s) => {
    const rows = [['5-hour', a], ['Weekly', b]];
    if (s.compact) {
      const [n, v] = rows[s.row || 0];
      return `<img class="w-ico" src="${IMG}${icon}" alt=""><span class="w-c"><span class="muted">${n}</span><b>${v}%</b></span>`;
    }
    return `<img class="w-ico" src="${IMG}${icon}" alt=""><span class="w-rows">${rows.map(([n, v]) =>
      `<span class="w-row"><span class="muted">${n}</span><i class="bar" style="--v:${v / 100}"></i><b>${v}%</b></span>`).join('')}</span>`;
  };
  const WIDGETS = {
    claude: { name: 'Claude Usage', html: usage('app-claude.webp', 18, 12), tip: (s) => `Claude Usage · ${s.row ? 'Weekly 12% used' : '5-hour 18% used'} · Scroll to switch` },
    codex: { name: 'Codex Usage', html: usage('app-chatgpt.webp', 22, 9), tip: (s) => `Codex Usage · ${s.row ? 'Weekly 9% used' : '5-hour 22% used'} · Scroll to switch` },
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
      if (d.icons) this.desk.dataset.icons = d.icons;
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
          `<span class="app" data-i="${i}" aria-hidden="true">${this.el.dataset.icons ? drawn(a) : `<img src="${IMG}app-${a}.webp" alt="" draggable="false">`}</span>`).join('')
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
        a.firstChild.style.width = a.firstChild.style.height = a.firstChild.style.fontSize = B * s + 'px';
      });
      const isl = this.apps[0].parentElement;
      isl.style.setProperty('--b', B + 'px');
      const mark = isl.querySelector('.mark');
      const shown = this.apps.filter((a) => !a.hidden);
      const run = shown[Math.min(5, shown.length - 1)];
      mark.dataset.mark = this.state.mark;
      mark.style.left = run.offsetLeft + run.offsetWidth / 2 + 'px';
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
          const b = this.box(appsIsl);
          const near = x > b.l - 30 && x < b.l + b.w + 30 && y > b.t - 50 && y < b.t + b.h + 10;
          this.apps.forEach((a, i) => {
            const ab = this.box(a);
            const d = Math.abs(x - (ab.l + ab.w / 2));
            this.tgt[i] = near ? 1 + this.state.magnify * Math.max(0, 1 - d / 150) : 1;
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
      const step = () => {
        let moving = false;
        for (let i = 0; i < this.cur.length; i++) {
          const d = this.tgt[i] - this.cur[i];
          if (Math.abs(d) > 0.002 && !reduce.matches) { this.cur[i] += d * 0.24; moving = true; } else this.cur[i] = this.tgt[i];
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
      p.innerHTML = `<div class="h-grid">${HIDDEN.map(([f, n]) =>
        `<button class="h-ico${['amd', 'shield', 'amd2'].includes(f) ? '' : ' mono'}${f === 'shield' ? ' ok' : ''}" data-name="${n}" aria-label="${n}">${f === 'volume' ? I.vol : f === 'dash' ? DASH : `<img src="${IMG}h-${f}.webp" alt="">`}</button>`).join('')}</div><div class="h-label">Hidden icons</div>`;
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
