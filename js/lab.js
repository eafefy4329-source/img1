// "Experiments": per-session controls to try different values on the picture. Runs in the browser, so it also works on GitHub Pages.
const LAB = (() => {
  const T = () => JS.tools, q = s => document.querySelector(s), f2 = v => v.toFixed(2);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const fig = id => `<figure><img id="${id}" alt=""><figcaption id="${id}c"></figcaption></figure>`;
  const set = (id, src, cap) => { q('#' + id).src = src; q('#' + id + 'c').textContent = cap || ''; };
  const L = (label, inner) => `<label class="ctl">${label}${inner}</label>`;
  const maskOf = (reg, w, h) => { const m = new Uint8Array(w * h), s = Math.floor(Math.min(w, h) / 2), x0 = (w - s) >> 1, y0 = (h - s) >> 1;
    for (let i = 0; i < m.length; i++) { const y = Math.floor(i / w), x = i % w; m[i] = reg === 'top' ? y < h / 2 : reg === 'bottom' ? y >= h / 2 : reg === 'left' ? x < w / 2 : reg === 'right' ? x >= w / 2 : reg === 'center' ? (x >= x0 && x < x0 + s && y >= y0 && y < y0 + s) : 1; } return m; };
  const UI = {
    '04': ['غيّر الـ threshold والحجم والدوران وشوف نتيجة كل عملية على صورتك فوراً.',
      L('Threshold T = <b id="o1">127</b>', '<input type="range" id="i1" min="0" max="255" value="127">') + L('Resize width', '<input type="number" id="i2" min="20" max="800" value="300">') + L('Resize height', '<input type="number" id="i3" min="20" max="800" value="300">') +
      L('Rotate', '<select id="i4"><option value="0">none</option><option value="90">90° clockwise</option><option value="180">180°</option><option value="270">90° counter-clockwise</option></select>'), fig('f1') + fig('f2') + fig('f3')],
    '05': ['اختار عدد الـ bins والمنطقة والقناة وشوف الهيستوجرام وعدد البكسلات اللي اتعدّت.',
      L('Bins = <b id="o1">256</b>', '<input type="range" id="i1" min="4" max="256" value="256">') +
      L('Region (mask)', '<select id="i2"><option value="whole">whole image</option><option value="top">top half</option><option value="bottom">bottom half</option><option value="left">left half</option><option value="right">right half</option><option value="center">center square</option></select>') +
      L('Channel', '<select id="i3"><option value="gray">gray</option><option value="red">red</option><option value="green">green</option><option value="blue">blue</option></select>'), fig('f1') + fig('f2')],
    '06': ['اختار أي لون وشوف قيم CMY و CMYK بتاعته، وبعدين اختار حبر واحد وشوف توزيعه على صورتك.',
      L('Pick a color', '<input type="color" id="i1" value="#e8a33d">') + L('Ink separation of your image', '<select id="i2"><option value="0">Cyan (C)</option><option value="1">Magenta (M)</option><option value="2">Yellow (Y)</option><option value="3">Black (K)</option></select>'), '<div class="swatch" id="o2"></div>' + fig('f1')],
    '07': ['حرّك عدد الـ bits وشوف الصورة وعدد المستويات والحجم، وجرّب مصفوفة أرقام من عندك.',
      L('Bits = <b id="o1">3</b>', '<input type="range" id="i1" min="1" max="8" value="3">') + L('Array to quantize', '<input type="text" id="i2" value="0, 50, 100, 150, 200, 255">'), fig('f1') + '<pre class="out" id="t1"></pre>']
  };
  const RUN = {
    '04': c => () => {
      const w = c.width, h = c.height, G = T().grayOf(T().rd(c)), t = +q('#i1').value; q('#o1').textContent = t;
      const B = G.map(v => v > t ? 255 : 0), white = B.reduce((a, v) => a + (v ? 1 : 0), 0);
      set('f1', T().gC(w, h, B).toDataURL(), `Binary threshold T=${t}: ${(100 * white / B.length).toFixed(1)}% white pixels`);
      const rw = +q('#i2').value || 1, rh = +q('#i3').value || 1, k = cv(rw, rh); k.getContext('2d').drawImage(c, 0, 0, rw, rh);
      set('f2', k.toDataURL(), `cv2.resize(img, (${rw}, ${rh}))  ->  shape (${rh}, ${rw}, 3)`);
      const a = +q('#i4').value, sw = a === 90 || a === 270, r = cv(sw ? h : w, sw ? w : h), x = r.getContext('2d');
      x.translate(r.width / 2, r.height / 2); x.rotate(a * Math.PI / 180); x.drawImage(c, -w / 2, -h / 2);
      set('f3', r.toDataURL(), `rotate ${a} degrees  ->  shape (${r.height}, ${r.width}, 3)`);
    },
    '05': c => () => {
      const w = c.width, h = c.height, n = w * h, D = T().rd(c), G = T().grayOf(D), bins = +q('#i1').value, reg = q('#i2').value, ch = q('#i3').value; q('#o1').textContent = bins;
      const col = {gray: '#1f77b4', red: '#ff0000', green: '#008000', blue: '#0000ff'}[ch], V = ch === 'gray' ? G : (() => { const a = new Uint8Array(n), k = {red: 0, green: 1, blue: 2}[ch]; for (let i = 0; i < n; i++) a[i] = D[4 * i + k]; return a; })();
      const m = maskOf(reg, w, h), hh = T().hist(V, bins, m);
      set('f1', T().gC(w, h, G.map((v, i) => m[i] ? v : 0)).toDataURL(), `Pixels counted: ${hh.reduce((a, b) => a + b, 0)} of H x W = ${n}`);
      set('f2', T().plot([{v: hh, c: col}], {t: `Histogram: ${ch}, ${bins} bins, ${reg}`, xl: bins === 256 ? 'Pixel intensity' : `bin (each bin = ${(256 / bins).toFixed(1)} levels)`, yl: 'Number of pixels', bars: 1, xmax: bins}), '');
    },
    '06': c => () => {
      const w = c.width, h = c.height, D = T().rd(c), hex = q('#i1').value, r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16), [C, M, Y, K] = T().cmyk(r, g, b);
      const bar = (nm, v, col) => `<div class="bar"><span>${nm}</span><div><i style="width:${v * 100}%;background:${col}"></i></div><em>${f2(v)}</em></div>`;
      q('#o2').innerHTML = `<div class="big sw" style="background:${hex}"></div><div><p>RGB(${r}, ${g}, ${b})</p><p>CMY  = (${f2(1 - r / 255)}, ${f2(1 - g / 255)}, ${f2(1 - b / 255)})</p><p>CMYK = (${f2(C)}, ${f2(M)}, ${f2(Y)}, ${f2(K)})</p>
        <p>back to RGB = (${[C, M, Y].map(v => Math.round(255 * (1 - v) * (1 - K))).join(', ')})</p></div><div>${bar('C', C, '#00bcd4')}${bar('M', M, '#e91e63')}${bar('Y', Y, '#ffeb3b')}${bar('K', K, '#555')}</div>`;
      const k = +q('#i2').value, n = w * h, a = new Float32Array(n); let lo = 1e9, hi = -1e9;
      for (let i = 0; i < n; i++) { const v = T().cmyk(D[4 * i], D[4 * i + 1], D[4 * i + 2])[k]; a[i] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
      const s = hi > lo ? 1 / (hi - lo) : 0; set('f1', T().gC(w, h, a.map(v => Math.round(255 * (1 - (v - lo) * s)))).toDataURL(), `${['Cyan', 'Magenta', 'Yellow', 'Black'][k]} ink in your image (darker = more ink)`);
    },
    '07': c => () => {
      const w = c.width, h = c.height, D = T().rd(c), bits = +q('#i1').value; q('#o1').textContent = bits; let mx = 0; for (let i = 0; i < D.length; i++) if (i % 4 < 3 && D[i] > mx) mx = D[i];
      const lut = T().quant([...Array(256).keys()], mx, bits), kb = x => (w * h * 3 * x / 8 / 1024).toFixed(1);
      set('f1', T().toC(w, h, T().px(w, h, i => [lut[D[4 * i]], lut[D[4 * i + 1]], lut[D[4 * i + 2]]])).toDataURL(), `${bits}-bit  ->  ${2 ** bits} levels per channel, about ${kb(bits)} KB of pixel data (8-bit = ${kb(8)} KB)`);
      const arr = q('#i2').value.split(/[ ,]+/).filter(Boolean).map(Number).filter(v => v >= 0 && v <= 255).map(Math.round), m = Math.max(0, ...arr);
      q('#t1').textContent = arr.length ? `Input array:  [${arr.join(', ')}]\n${bits}-bit result: [${T().quant(arr, m, bits).join(', ')}]\nbins = np.linspace(0, ${m}, ${2 ** bits})` : 'Type numbers between 0 and 255, separated by commas.';
    }
  };
  return {
    html: id => `<article class="card" id="lab"><header class="card__head"><span class="num num--lab" aria-hidden="true">&#9879;</span><div><h3>Experiments</h3><p class="meta">Change a value and watch the result on your picture</p></div></header><p class="labnote">${UI[id][0]}</p><div class="ctls">${UI[id][1]}</div><div class="labout">${UI[id][2]}</div></article>`,
    init: (id, canvas) => { const run = RUN[id](canvas); document.querySelectorAll('#lab input, #lab select').forEach(e => e.addEventListener('input', run)); run(); }
  };
})();
