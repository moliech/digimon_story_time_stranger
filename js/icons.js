/* Metadatos visuales, íconos SVG UI y generador QR 100% offline */
(function () {
  const GENERATIONS = [
    { id: 'In-Training I', short: 'Baby I', color: '#9BA2AE' },
    { id: 'In-Training II', short: 'Baby II', color: '#B5BCCD' },
    { id: 'Rookie', short: 'Rookie', color: '#6CC49B' },
    { id: 'Champion', short: 'Champion', color: '#58B8D9' },
    { id: 'Armor', short: 'Armor', color: '#E2A96F' },
    { id: 'Hybrid', short: 'Hybrid', color: '#D98E58' },
    { id: 'Ultimate', short: 'Ultimate', color: '#9D8CF0' },
    { id: 'Mega', short: 'Mega', color: '#F07178' },
    { id: 'Mega +', short: 'Mega +', color: '#F7C948' }
  ];

  const GEN_META = Object.create(null);
  for (const g of GENERATIONS) GEN_META[g.id] = g;

  const ATTRIBUTES = [
    { id: 'Vaccine', short: 'Vacuna', color: '#58B8D9', bg: 'rgba(88, 184, 217, 0.14)', border: 'rgba(88, 184, 217, 0.35)' },
    { id: 'Data', short: 'Data', color: '#6CC49B', bg: 'rgba(108, 196, 155, 0.14)', border: 'rgba(108, 196, 155, 0.35)' },
    { id: 'Virus', short: 'Virus', color: '#EC727E', bg: 'rgba(236, 114, 126, 0.14)', border: 'rgba(236, 114, 126, 0.35)' },
    { id: 'Free', short: 'Libre', color: '#E2A96F', bg: 'rgba(226, 169, 111, 0.14)', border: 'rgba(226, 169, 111, 0.35)' },
    { id: 'Variable', short: 'Variable', color: '#B09AE8', bg: 'rgba(176, 154, 232, 0.14)', border: 'rgba(176, 154, 232, 0.35)' },
    { id: 'Unknown', short: 'Unknown', color: '#C6A3E0', bg: 'rgba(198, 163, 224, 0.14)', border: 'rgba(198, 163, 224, 0.35)' },
    { id: 'No Data', short: 'No Data', color: '#9BA2AE', bg: 'rgba(155, 162, 174, 0.12)', border: 'rgba(155, 162, 174, 0.28)' }
  ];

  const ATTR_META = Object.create(null);
  for (const a of ATTRIBUTES) ATTR_META[a.id] = a;

  const STARTERS = ['demidevimon', 'patamon', 'gomamon', 'aegiomon'];

  const ELEMENT_COLORS = {
    Fire: '#F07178',
    Water: '#58B8D9',
    Plant: '#6CC49B',
    Ice: '#8BD9F2',
    Electricity: '#F7C948',
    Earth: '#C89B6E',
    Steel: '#A8B3C5',
    Wind: '#7ADEC2',
    Light: '#FBE69B',
    Dark: '#A882D6',
    Null: '#9BA2AE',
    Buff: '#6CC49B',
    Debuff: '#EC727E',
    Heal: '#7CD49A'
  };

  const STAT_KEYS = ['HP', 'SP', 'ATK', 'DEF', 'INT', 'SPI', 'SPD'];
  const RESIST_ATTR_KEYS = ['Vaccine', 'Data', 'Virus', 'Free', 'Variable', 'Unknown', 'No Data'];
  const RESIST_ELEM_KEYS = ['Fire', 'Water', 'Plant', 'Ice', 'Electricity', 'Earth', 'Steel', 'Wind', 'Light', 'Dark', 'Null'];

  const UI = {
    tree: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="6" height="6" rx="1.2"/><rect x="15" y="3" width="6" height="6" rx="1.2"/><rect x="15" y="15" width="6" height="6" rx="1.2"/><path d="M6 9v9h9"/><path d="M9 6h6"/></svg>',
    route: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M12 19h4.5a3.5 3.5 0 0 0 0-7h-8a3.5 3.5 0 0 1 0-7H12"/></svg>',
    dex: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="9" y1="12" x2="14" y2="12"/></svg>',
    team: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    search: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    qr: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/><path d="M20 14v3h-3"/><path d="M14 20h7"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    minus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    swap: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 16 3 12 7 8"/><line x1="3" y1="12" x2="21" y2="12"/><polyline points="17 8 21 12 17 16"/></svg>',
    swapVert: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16"/><polyline points="3 8 7 4 11 8"/><path d="M17 20V4"/><polyline points="13 16 17 20 21 16"/></svg>',
    arrowUp: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>',
    arrowDown: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>',
    arrowRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    copy: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    upload: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    edit: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    trash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    info: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    link: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    step: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>',
    offline: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>',
    ride: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"/></svg>'
  };

  // --- Generador QR real en SVG (Byte mode, ECC Level L, Versiones 1-5) ---
  const QR_SPEC = [
    null,
    { size: 21, total: 26, data: 19, ecc: 7, align: [] },
    { size: 25, total: 44, data: 34, ecc: 10, align: [6, 18] },
    { size: 29, total: 70, data: 55, ecc: 15, align: [6, 22] },
    { size: 33, total: 100, data: 80, ecc: 20, align: [6, 26] },
    { size: 37, total: 134, data: 108, ecc: 26, align: [6, 30] }
  ];

  function gfMul(a, b) {
    let r = 0;
    for (let i = 0; i < 8; i++) {
      if (b & 1) r ^= a;
      const hi = a & 0x80;
      a = (a << 1) & 0xff;
      if (hi) a ^= 0x11d;
      b >>= 1;
    }
    return r;
  }

  function rsGenerator(deg) {
    let poly = [1];
    let root = 1;
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], root);
      }
      poly = next;
      root = gfMul(root, 2);
    }
    return poly;
  }

  function rsRemainder(data, eccLen) {
    const gen = rsGenerator(eccLen);
    const res = new Array(eccLen).fill(0);
    for (const b of data) {
      const factor = b ^ res.shift();
      res.push(0);
      for (let j = 0; j < eccLen; j++) {
        res[j] ^= gfMul(gen[j + 1], factor);
      }
    }
    return res;
  }

  function buildQrMatrix(text) {
    const bytes = Array.from(new TextEncoder().encode(text)).slice(0, 106);
    let ver = 1;
    while (ver <= 5 && bytes.length + 2 > QR_SPEC[ver].data) ver++;
    if (ver > 5) ver = 5;
    const spec = QR_SPEC[ver];
    const maxBytes = spec.data - 2;
    const payload = bytes.slice(0, maxBytes);

    const bits = [];
    const pushBits = (val, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(payload.length, 8);
    for (const b of payload) pushBits(b, 8);
    pushBits(0, Math.min(4, spec.data * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    const padBytes = [0xec, 0x11];
    let pi = 0;
    while (bits.length < spec.data * 8) {
      pushBits(padBytes[pi % 2], 8);
      pi++;
    }
    const dataCw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      dataCw.push(byte);
    }
    const eccCw = rsRemainder(dataCw, spec.ecc);
    const allCw = dataCw.concat(eccCw);

    const N = spec.size;
    const mat = Array.from({ length: N }, () => new Array(N).fill(null));
    const reserved = Array.from({ length: N }, () => new Array(N).fill(false));

    function setMod(r, c, v, res = true) {
      if (r < 0 || r >= N || c < 0 || c >= N) return;
      mat[r][c] = v ? 1 : 0;
      if (res) reserved[r][c] = true;
    }

    function drawFinder(r0, c0) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= N || c < 0 || c >= N) continue;
          const on =
            dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setMod(r, c, on, true);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, N - 7);
    drawFinder(N - 7, 0);

    if (spec.align.length >= 2) {
      const p = spec.align[1];
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const on = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setMod(p + dr, p + dc, on, true);
        }
      }
    }

    for (let i = 8; i < N - 8; i++) {
      setMod(6, i, i % 2 === 0, true);
      setMod(i, 6, i % 2 === 0, true);
    }

    setMod(N - 8, 8, 1, true);
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        reserved[8][i] = true;
        reserved[i][8] = true;
      }
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][N - 1 - i] = true;
      reserved[N - 1 - i][8] = true;
    }

    const bitStream = [];
    for (const cw of allCw) {
      for (let b = 7; b >= 0; b--) bitStream.push((cw >> b) & 1);
    }
    let bi = 0;
    let upward = true;
    for (let right = N - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < N; vert++) {
        const r = upward ? N - 1 - vert : vert;
        for (let dx = 0; dx < 2; dx++) {
          const c = right - dx;
          if (!reserved[r][c]) {
            const bit = bi < bitStream.length ? bitStream[bi++] : 0;
            mat[r][c] = bit ^ ((r + c) % 2 === 0 ? 1 : 0);
          }
        }
      }
      upward = !upward;
    }

    const fmt = 0b111011111000100;
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> i) & 1;
      if (i < 6) mat[i][8] = bit;
      else if (i < 8) mat[i + 1][8] = bit;
      else mat[N - 15 + i][8] = bit;

      if (i < 8) mat[8][N - 1 - i] = bit;
      else if (i < 9) mat[8][15 - i] = bit;
      else mat[8][14 - i] = bit;
    }

    return mat;
  }

  function renderQrSvg(text, sizePx) {
    const px = sizePx || 210;
    const mat = buildQrMatrix(text);
    const n = mat.length;
    const quiet = 3;
    const dim = n + quiet * 2;
    let bodyRects = '';
    let cornerRects = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!mat[r][c]) continue;
        const rect = `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`;
        if ((r <= 6 && c <= 6) || (r <= 6 && c >= n - 7) || (r >= n - 7 && c <= 6)) {
          cornerRects += rect;
        } else {
          bodyRects += rect;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" role="img" aria-label="Código QR para abrir la app">
      <rect width="${dim}" height="${dim}" fill="#F6F7FA"/>
      <g fill="#16181C">${bodyRects}</g>
      <g fill="#232832">${cornerRects}</g>
    </svg>`;
  }

  window.TS_ICONS = {
    GENERATIONS,
    GEN_META,
    ATTRIBUTES,
    ATTR_META,
    STARTERS,
    ELEMENT_COLORS,
    STAT_KEYS,
    RESIST_ATTR_KEYS,
    RESIST_ELEM_KEYS,
    UI,
    renderQrSvg
  };
})();
