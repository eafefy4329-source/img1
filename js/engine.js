// JavaScript simulation of Sessions 04-07: same operations, same printed text and the same figures as the original Python files.
// Runs everything in the browser: same operations, same printed text and same figures as the Python files in sessions/. Events carry `sec` = section index.
const JS = (() => {
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rd = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  const toC = (w, h, a) => { const c = cv(w, h); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(a), w, h), 0, 0); return c; };
  const px = (w, h, f) => { const a = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) { const v = f(i); a[4 * i] = v[0]; a[4 * i + 1] = v[1]; a[4 * i + 2] = v[2]; a[4 * i + 3] = 255; } return a; };
  const grayOf = D => { const G = new Uint8Array(D.length / 4); for (let i = 0; i < G.length; i++) G[i] = Math.round(.299 * D[4 * i] + .587 * D[4 * i + 1] + .114 * D[4 * i + 2]); return G; };
  const gC = (w, h, G) => toC(w, h, px(w, h, i => [G[i], G[i], G[i]]));
  const arr = a => { const s = a.map(String), n = Math.max(...s.map(x => x.length)); return '[' + s.map(x => x.padStart(n)).join(' ') + ']'; };   // numpy-style print
  const f2 = v => v.toFixed(2), sum = a => a.reduce((x, y) => x + y, 0);
  const mk = () => { const ev = []; return {ev, P: (sec, text) => ev.push({type: 'print', sec, text}), V: (sec, name, shape, c) => ev.push({type: 'var', sec, name, shape, img: c.toDataURL()}), F: (sec, img) => ev.push({type: 'fig', sec, img})}; };
  // ---- Matplotlib-like drawing ----
  const sheet = (w, h, fn) => { const c = cv(w, h), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#000'; x.strokeStyle = '#000'; x.font = '12px sans-serif'; fn(x); return c.toDataURL(); };
  const ttl = (x, t, cx, y, sz = 14) => { x.save(); x.font = sz + 'px sans-serif'; x.textAlign = 'center'; x.fillText(t, cx, y); x.restore(); };
  const show = (t, src) => sheet(src.width + 40, src.height + 50, x => { ttl(x, t, (src.width + 40) / 2, 24); x.drawImage(src, 20, 36); });
  function grid(items, cols, cw, sup) {
    const rows = Math.ceil(items.length / cols), ch = cw * items[0].src.height / items[0].src.width, top = sup ? 44 : 12, W = cols * (cw + 20) + 20, H = top + rows * (ch + 48) + 8;
    return sheet(W, H, x => { if (sup) ttl(x, sup, W / 2, 28, 16);
      items.forEach((it, i) => { const X = 20 + (i % cols) * (cw + 20), Y = top + Math.floor(i / cols) * (ch + 48); ttl(x, it.t, X + cw / 2, Y + 20); x.drawImage(it.src, X, Y + 30, cw, ch); }); });
  }
  function plot(series, o) {
    const W = 480, H = 330, L = 72, R = W - 20, T = 40, B = H - 56, n = series[0].v.length, mx = Math.max(1, ...series.map(s => Math.max(...s.v))), r = mx / 5, m = 10 ** Math.floor(Math.log10(r));
    const st = [1, 2, 5, 10].find(k => k * m >= r) * m, top = Math.ceil(mx / st) * st, xm = o.xmax || n;
    return sheet(W, H, x => {
      x.strokeRect(L, T, R - L, B - T); x.font = '11px sans-serif'; x.textAlign = 'right';
      for (let v = 0; v <= top; v += st) { const y = B - v / top * (B - T); x.beginPath(); x.moveTo(L - 4, y); x.lineTo(L, y); x.stroke(); x.fillText(v, L - 7, y + 4); }
      x.textAlign = 'center';
      for (let v = 0; v <= xm; v += n > 100 ? 50 : 2) { const X = L + v / xm * (R - L); x.beginPath(); x.moveTo(X, B); x.lineTo(X, B + 4); x.stroke(); x.fillText(v, X, B + 17); }
      series.forEach(s => { x.strokeStyle = x.fillStyle = s.c; x.beginPath();
        s.v.forEach((v, i) => { const y = B - v / top * (B - T); if (o.bars) x.fillRect(L + i / xm * (R - L), y, Math.max(1, (R - L) / xm - (n < 64 ? 4 : 0)), B - y); else { const X = L + i / xm * (R - L); i ? x.lineTo(X, y) : x.moveTo(X, y); } });
        if (!o.bars) x.stroke(); });
      x.fillStyle = '#000'; x.font = '12px sans-serif'; ttl(x, o.t, (L + R) / 2, 26, 15);
      if (o.xl) ttl(x, o.xl, (L + R) / 2, H - 14); if (o.yl) { x.save(); x.translate(16, (T + B) / 2); x.rotate(-Math.PI / 2); ttl(x, o.yl, 0, 0); x.restore(); }
    });
  }
  const hist = (G, bins, mask) => { const h = new Array(bins).fill(0); for (let i = 0; i < G.length; i++) if (!mask || mask[i]) h[Math.floor(G[i] * bins / 256)]++; return h; };
  const BL = '#1f77b4', LBL = {xl: 'Pixel intensity', yl: 'Number of pixels'};
  const cells = (rows, W, H) => sheet(W, H, x => rows.forEach(([nm, vals], i) => { x.textAlign = 'right'; x.font = '14px sans-serif'; x.fillText(nm, 78, i * 52 + 34);
    vals.forEach((v, j) => { x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(90 + j * 62, i * 52 + 6, 58, 44); x.strokeStyle = '#888'; x.strokeRect(90 + j * 62, i * 52 + 6, 58, 44);
      x.fillStyle = v > 128 ? '#000' : '#fff'; x.textAlign = 'center'; x.fillText(v, 119 + j * 62, i * 52 + 34); }); x.fillStyle = '#000'; }));
  // ---- Session 04 ----
  function s04(c) {
    const {ev, P, V, F} = mk(), w = c.width, h = c.height, D = rd(c), G = grayOf(D), bin = t => G.map(v => v > t ? 255 : 0), sh = `(${h}, ${w}, 3)`, hw = `(${h}, ${w})`;
    P(1, `img.shape : ${sh}\nimg[0][0] : ${arr([D[2], D[1], D[0]])}\n`); V(1, 'img', sh, c);
    P(2, `gray.shape: ${hw}\n`); V(2, 'gray', hw, gC(w, h, G)); V(2, 'binary', hw, gC(w, h, bin(127)));
    const rs = (a, b) => { const k = cv(a, b); k.getContext('2d').drawImage(c, 0, 0, a, b); return k; };
    const rot = (a, b, deg) => { const k = cv(a, b), x = k.getContext('2d'); x.translate(a / 2, b / 2); x.rotate(deg * Math.PI / 180); x.drawImage(c, -w / 2, -h / 2); return k; };
    V(3, 'resized', '(300, 300, 3)', rs(300, 300)); V(3, 'rotated', `(${w}, ${h}, 3)`, rot(h, w, 90));
    V(4, 'img_rgb', sh, c); F(4, show('Original (RGB)', c)); F(4, show('Grayscale (cmap="gray")', gC(w, h, G))); F(4, show('Binary Threshold (T=127)', gC(w, h, bin(127))));
    P(5, `\nStudent Task Shapes:\nimg.shape, gray.shape         : ${sh} ${hw}\ntask_resized.shape, rotated   : (150, 150, 3) ${sh}\n`);
    V(5, 'binary_100', hw, gC(w, h, bin(100))); V(5, 'task_resized', '(150, 150, 3)', rs(150, 150)); V(5, 'task_rotated', sh, rot(w, h, 180)); F(5, show('Student Task: Binary (T=100)', gC(w, h, bin(100))));
    return ev;
  }
  // ---- Session 05 ----
  function s05(c) {
    const {ev, P, V, F} = mk(), w = c.width, h = c.height, D = rd(c), G = grayOf(D), n = w * h, hh = hist(G, 256), ch = k => { const a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = D[4 * i + k]; return a; };
    const sq = new Uint8Array(n), top = new Uint8Array(n); for (let i = 0; i < n; i++) { const y = Math.floor(i / w), x = i % w; sq[i] = y >= 50 && y < 150 && x >= 50 && x < 150; top[i] = y < (h >> 1); }
    const thr = (m, nm) => gC(w, h, G.map((v, i) => m[i] ? v : 0)), ht = hist(G, 256, top), sh = `(${h}, ${w})`;
    P(1, `gray.shape: ${sh}\nflat.shape: (${n},)\n`); V(1, 'gray', sh, gC(w, h, G)); V(1, 'img', `(${h}, ${w}, 3)`, c);
    F(2, plot([{v: hh, c: BL}], {t: 'plt.hist', xl: 'Pixel intensity (0-255)', yl: 'Number of pixels', bars: 1, xmax: 256}));
    F(3, plot([{v: hh, c: BL}], {t: 'Manual Counting Histogram', ...LBL}));
    P(4, `hist.shape: (256, 1)\npixels with value 0: [${hh[0]}.]\n`); F(4, plot([{v: hh, c: BL}], {t: 'calcHist (gray)', ...LBL, xmax: 256}));
    F(5, plot([{v: hist(ch(2), 256), c: '#0000ff'}, {v: hist(ch(1), 256), c: '#008000'}, {v: hist(ch(0), 256), c: '#ff0000'}], {t: 'calcHist (color)', ...LBL, xmax: 256}));
    V(6, 'your gray image seen through mask', sh, thr(sq)); F(6, plot([{v: hist(G, 256, sq), c: BL}], {t: 'Masked Region Histogram', xmax: 256}));
    P(7, `\nTask 1 - 16-bin hist shape: (16, 1)\nTask 2 - hist.sum() vs H*W: ${n}.0 ${n}\nTask 3 - Top half pixels: ${sum(ht)}.0\n`);
    ev.push({type: 'var', sec: 7, name: 'hist16', shape: '(16, 1)', img: plot([{v: hist(G, 16), c: BL}], {t: 'hist16', xl: 'bin', yl: 'Number of pixels', bars: 1})});
    ev.push({type: 'var', sec: 7, name: 'hist_all', shape: '(256, 1)', img: plot([{v: hh, c: BL}], {t: 'hist_all', ...LBL, xmax: 256})});
    V(7, 'your gray image seen through mask_top', sh, thr(top));
    ev.push({type: 'var', sec: 7, name: 'top_hist', shape: '(256, 1)', img: plot([{v: ht, c: BL}], {t: 'top_hist', ...LBL, xmax: 256})});
    return ev;
  }
  // ---- Session 06 ----
  const cmyk = (r, g, b) => { r /= 255; g /= 255; b /= 255; const k = 1 - Math.max(r, g, b), d = 1 - k + 1e-10; return [(1 - r - k) / d, (1 - g - k) / d, (1 - b - k) / d, k]; };
  function s06(c) {
    const {ev, P, V, F} = mk(), w = c.width, h = c.height, D = rd(c), N = w * h, sh = `(${h}, ${w}, 3)`;
    const cmy = toC(w, h, px(w, h, i => [255 - D[4 * i], 255 - D[4 * i + 1], 255 - D[4 * i + 2]]));
    P(1, `Input image shape: ${sh}\n`); V(1, 'bgr_image', sh, c);
    V(2, 'cmy_uint8', sh, cmy); F(2, grid([{t: 'Original Image (RGB)', src: c}, {t: 'CMY Image (Negative of RGB)', src: cmy}], 2, 330));
    V(3, 'rgb_image', sh, c);
    const A = [[], [], [], []]; for (let i = 0; i < N; i++) cmyk(D[4 * i], D[4 * i + 1], D[4 * i + 2]).forEach((v, j) => A[j][i] = v);
    const sep = a => { let lo = Infinity, hi = -Infinity; a.forEach(v => { if (v < lo) lo = v; if (v > hi) hi = v; }); const s = hi > lo ? 1 / (hi - lo) : 0; return gC(w, h, a.map(v => Math.round(255 * (1 - (v - lo) * s)))); };
    const rec = toC(w, h, px(w, h, i => [0, 1, 2].map(j => Math.round(255 * (1 - A[j][i]) * (1 - A[3][i])))));
    V(4, 'reconstructed_rgb', sh, rec);
    F(4, grid(['Cyan (C)', 'Magenta (M)', 'Yellow (Y)', 'Black (K)'].map((t, j) => ({t, src: sep(A[j])})), 4, 230, 'CMYK Individual Ink Separations (Darker = More Ink)'));
    F(4, show('Reconstructed RGB from CMYK', rec));
    const T = [['Pure White', 255, 255, 255], ['Pure Black', 0, 0, 0], ['Pure Red', 255, 0, 0], ['Pure Green', 0, 255, 0], ['Pure Blue', 0, 0, 255], ['Yellow', 255, 255, 0]], bar = '='.repeat(50), p3 = v => String(v).padStart(3);
    P(5, `\n${bar}\nSingle-Pixel RGB to CMYK Verification:\n${bar}\n${T.map(([nm, r, g, b]) => `${nm.padEnd(12)} RGB(${p3(r)}, ${p3(g)}, ${p3(b)}) -> CMYK(${cmyk(r, g, b).map(f2).join(', ')})`).join('\n')}\n${bar}\n`);
    const mean = [0, 1, 2].map(j => { let s = 0; for (let i = 0; i < N; i++) s += D[4 * i + j]; return Math.round(s / N); }), rows = [...T, ["Your image (mean color)", ...mean]];
    ev.push({type: 'var', sec: 5, name: "rgb_to_cmyk() on the test colors and on your image's mean color", shape: '', img: sheet(760, 40 + rows.length * 34 + 10, x => {
      ttl(x, 'Your image', 100, 22); x.drawImage(c, 20, 32, 160, 160 * h / w);
      rows.forEach(([nm, r, g, b], i) => { x.fillStyle = `rgb(${r},${g},${b})`; x.fillRect(210, 30 + i * 34, 28, 26); x.strokeStyle = '#888'; x.strokeRect(210, 30 + i * 34, 28, 26);
        x.fillStyle = '#000'; x.textAlign = 'left'; x.fillText(`${nm}: RGB(${r},${g},${b}) -> CMYK(${cmyk(r, g, b).map(f2).join(', ')})`, 250, 48 + i * 34); }); })});
    return ev;
  }
  // ---- Session 07 ----
  function quant(vals, mx, bits) {
    const n = 2 ** bits, step = mx / (n - 1), bins = Array.from({length: n}, (_, i) => i === n - 1 ? mx : i * step), lut = [];
    for (let v = 0; v < 256; v++) { let k = 0; while (k < n && bins[k] <= v) k++; lut.push(Math.trunc(bins[Math.max(k - 1, 0)])); }
    return vals.map(v => lut[v]);
  }
  function s07(c) {
    const {ev, P, V, F} = mk(), w = c.width, h = c.height, D = rd(c), sh = `(${h}, ${w}, 3)`; let mx = 0; for (let i = 0; i < D.length; i++) if (i % 4 < 3 && D[i] > mx) mx = D[i];
    const qc = b => { const lut = quant([...Array(256).keys()], mx, b); return toC(w, h, px(w, h, i => [lut[D[4 * i]], lut[D[4 * i + 1]], lut[D[4 * i + 2]]])); };
    P(1, `Input image shape: ${sh}, Max pixel value: ${mx}\n`); V(1, 'bgr_image', sh, c); V(1, 'image', sh, c);
    const Q = {}; [5, 4, 3, 2, 1].forEach(b => Q[b] = qc(b)); [5, 4, 3, 2].forEach((b, i) => V(2, `image${i + 1}_digitization`, sh, Q[b]));
    F(3, grid([{t: 'Original (8-bit / 256 levels)', src: c}, ...[5, 4, 3, 2].map(b => ({t: `${b}-bit Quantization (${2 ** b} levels)`, src: Q[b]}))], 3, 300));
    const t = [0, 50, 100, 150, 200, 255], q2 = quant(t, 255, 2), q1 = quant(t, 255, 1);
    P(4, `\n--- Student Task: 2-bit & 1-bit Quantization ---\nInput array:\n [${arr(t)}]\n2-bit result:\n [${arr(q2)}]\n1-bit result:\n [${arr(q1)}]\n`);
    ev.push({type: 'var', sec: 4, name: 'Student task: input array vs 2-bit vs 1-bit', shape: '', img: cells([['Input', t], ['2-bit', q2], ['1-bit', q1]], 480, 166)});
    ev.push({type: 'var', sec: 4, name: 'Your image with the same 2-bit / 1-bit quantization', shape: '', img: grid([{t: 'Original', src: c}, {t: '2-bit (4 levels)', src: Q[2]}, {t: '1-bit (2 levels)', src: Q[1]}], 3, 300)});
    return ev;
  }
  return {'04': s04, '05': s05, '06': s06, '07': s07, tools: {rd, toC, px, gC, grayOf, hist, plot, quant, cmyk}};
})();
