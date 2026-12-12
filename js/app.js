(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const S = {sid: '04', canvas: null, cache: {}, code: {}, secs: []};

  /* ---------- header / footer text from js/data.js ---------- */
  $('#course').textContent = CONFIG.course;
  $('#subtitle').textContent = `${CONFIG.university} · the original session code, explained and run on your picture`;
  $('#who').textContent = CONFIG.student; $('#prof').textContent = 'Instructor: ' + CONFIG.instructor; $('#uni').textContent = CONFIG.university;

  /* ---------- picture ---------- */
  function setImage(src) {   // scale to max 400 px so everything stays fast
    const im = new Image();
    im.onload = () => {
      const k = Math.min(1, 400 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      S.canvas = c; S.cache = {}; $('#preview').src = c.toDataURL(); show();
    };
    im.src = src;
  }
  // Opened by double-click, the browser blocks reading files: js/offline-data.js (a copy of the sample and the sessions) is the fallback.
  // On a web server (GitHub Pages) the normal files are used and offline-data.js is never loaded.
  const isFile = location.protocol === 'file:';   // double-click: skip fetch (the browser blocks it) and use the offline copy
  let off; const loadOffline = () => off ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/offline-data.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  async function sample() {   // default picture: a cat at the seaside with vegetables
    try { if (isFile) throw 0; setImage(URL.createObjectURL(await (await fetch('assets/sample.jpg')).blob())); }
    catch { try { await loadOffline(); setImage(SAMPLE_DATA_URL); } catch { $('#status').textContent = 'Could not load the sample picture'; } }
  }
  const getSource = async file => { try { if (isFile) throw 0; const r = await fetch('sessions/' + file); if (!r.ok) throw 0; return await r.text(); } catch { await loadOffline(); return SESSIONS_SRC[file]; } };

  /* ---------- Python syntax colouring ---------- */
  const KW = /^(import|from|as|if|else|elif|for|in|def|return|None|True|False|and|or|not|is|with|while|try|except)$/;
  function hl(line) {
    const re = /(#.*$)|(f?"(?:[^"\\]|\\.)*"|f?'(?:[^'\\]|\\.)*')|\b(\d+\.?\d*)\b|\b([A-Za-z_]\w*)\b/g;
    let out = '', last = 0, m;
    while ((m = re.exec(line))) {
      out += esc(line.slice(last, m.index)); const t = esc(m[0]);
      out += m[1] ? `<span class="tk-c">${t}</span>` : m[2] ? `<span class="tk-s">${t}</span>` : m[3] ? `<span class="tk-n">${t}</span>` : KW.test(m[0]) ? `<span class="tk-k">${t}</span>` : line[re.lastIndex] === '(' ? `<span class="tk-f">${t}</span>` : t;
      last = re.lastIndex;
    }
    return out + esc(line.slice(last));
  }

  /* ---------- split an ORIGINAL file at its "# ===== / # N. TITLE / # =====" banners ---------- */
  function split(code) {
    const L = code.split('\n'), m = [];
    for (let i = 0; i < L.length - 2; i++) if (/^\s*# =+$/.test(L[i]) && /^\s*# \d+\./.test(L[i + 1]) && /^\s*# =+$/.test(L[i + 2])) m.push(i);
    const mk = (a, b, title, num) => { const text = L.slice(a, b).join('\n').trimEnd(); return {title, num, start: a + 1, end: a + text.split('\n').length, text}; };
    return [mk(0, m[0], 'Imports & file header', '0'), ...m.map((a, k) => { const t = L[a + 1].match(/# (\d+)\.\s*(.*)/); return mk(a, m[k + 1] ?? L.length, t[2], t[1]); })];
  }

  /* ---------- render one session ---------- */
  async function show() {
    if (!S.canvas) return;
    const [id, name, file] = SES.find(x => x[0] === S.sid), token = S.sid;
    const code = S.code[id] ||= await getSource(file);
    if (token !== S.sid) return;
    S.secs = split(code);
    $('#t').textContent = `Session ${id} · ${name}`; $('#src').href = 'sessions/' + file; $('#src').textContent = 'Open the original file: sessions/' + file;
    $('#lab-host').innerHTML = LAB.html(id);
    $('#sections').innerHTML = S.secs.map((s, i) => {
      const lines = s.text.split('\n').map((l, k) => `<span class="line"><i>${s.start + k}</i>${hl(l)}</span>`).join('');
      const ex = (EX[id][i] || []).map(e => { const [c, t] = e.split(' => '); return `<li><code>${esc(c)}</code><span>${esc(t || '')}</span></li>`; }).join('');
      return `<article class="card sec" data-i="${i}"><header class="card__head"><span class="num">${s.num}</span><div><h3>${esc(s.title)}</h3><p class="meta">lines ${s.start}&ndash;${s.end}</p></div>
        <div class="actions"><button class="btn btn--ghost" data-act="copy" type="button">Copy</button><button class="btn btn--ghost" data-act="toggle" type="button" aria-expanded="true">Hide code</button>${i ? '<button class="btn" data-act="run" type="button">Run</button>' : ''}</div></header>
        <div class="code-wrap"><pre class="code" tabindex="0"><code>${lines}</code></pre></div><ul class="explain">${ex}</ul><div class="results" aria-live="polite"></div></article>`;
    }).join('');
    LAB.init(id, S.canvas);
  }
  const execute = sid => S.cache[sid] ||= JS[sid](S.canvas);   // whole session once (JavaScript version of the original code); cached
  const imgSrc = s => s.startsWith('data:') ? s : 'data:image/png;base64,' + s;
  function paint(box, ev) {
    const text = ev.filter(e => e.type === 'print').map(e => e.text).join(''), parts = [];
    if (text) parts.push(`<pre class="out wide">${esc(text)}</pre>`);
    ev.filter(e => e.type === 'error').forEach(e => parts.push(`<pre class="out wide err">${esc(e.text)}</pre>`));
    ev.filter(e => e.type === 'var' || e.type === 'fig').forEach(e => { const cap = e.type === 'fig' ? 'plt.show() figure' : e.name + (e.shape ? ' · ' + e.shape : '');
      parts.push(`<figure class="${e.type === 'var' && !e.shape ? 'wide' : ''}"><button class="zoom" type="button" data-zoom aria-label="Enlarge: ${esc(cap)}"><img src="${imgSrc(e.img)}" alt="${esc(cap)}"></button><figcaption>${esc(cap)}</figcaption></figure>`); });
    box.innerHTML = parts.join('') || '<p class="empty">This section has no visible output.</p>';
    box.classList.remove('flip'); void box.offsetWidth; box.classList.add('flip');
  }
  function runSec(el) {
    const i = +el.dataset.i, btn = el.querySelector('[data-act="run"]'), box = el.querySelector('.results');
    try { paint(box, execute(S.sid).filter(e => e.sec === i)); btn.textContent = 'Run again'; }
    catch (err) { box.innerHTML = `<pre class="out wide err">${esc(err)}</pre>`; }
  }
  async function copyText(t, btn) {
    const ok = await Promise.race([navigator.clipboard ? navigator.clipboard.writeText(t).then(() => true, () => false) : false, new Promise(r => setTimeout(() => r(false), 400))]);
    if (!ok) { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch {} a.remove(); }
    btn.textContent = 'Copied'; setTimeout(() => btn.textContent = 'Copy', 1200);
  }

  /* ---------- events ---------- */
  $('#sections').addEventListener('click', e => {
    const z = e.target.closest('[data-zoom]'), b = e.target.closest('[data-act]');
    if (z) { const d = $('#viewer'); $('img', d).src = $('img', z).src; $('p', d).textContent = $('img', z).alt; if (d.showModal) d.showModal(); return; }
    if (!b) return; const card = b.closest('.sec'), a = b.dataset.act;
    if (a === 'run') runSec(card);
    if (a === 'copy') copyText(S.secs[+card.dataset.i].text, b);
    if (a === 'toggle') { const w = $('.code-wrap', card), hide = !w.classList.contains('collapsed'); w.classList.toggle('collapsed', hide); b.textContent = hide ? 'Show code' : 'Hide code'; b.setAttribute('aria-expanded', String(!hide)); }
  });
  $('#lab-host').addEventListener('click', e => { const z = e.target.closest('img'); if (z && z.closest('.labout')) { const d = $('#viewer'); $('img', d).src = z.src; $('p', d).textContent = z.parentElement.textContent.trim(); if (d.showModal) d.showModal(); } });
  $('#viewer').addEventListener('click', () => $('#viewer').close());
  $('#all').addEventListener('click', () => document.querySelectorAll('#sections [data-act="run"]').forEach(b => b.click()));
  $('#pick').addEventListener('change', e => e.target.files[0] && setImage(URL.createObjectURL(e.target.files[0])));
  $('#sample').addEventListener('click', sample);
  const dz = $('#drop');
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('over'));
  dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f && f.type.startsWith('image/')) setImage(URL.createObjectURL(f)); });

  /* ---------- tabs (keyboard: arrow keys) ---------- */
  const tabs = $('#tabs');
  tabs.innerHTML = SES.map(([id, n], k) => `<button role="tab" id="tab-${id}" data-s="${id}" aria-selected="${k === 0}" tabindex="${k ? -1 : 0}"><b>${id}</b><span>${n}</span></button>`).join('');
  function select(id, focus) {
    tabs.querySelectorAll('[role="tab"]').forEach(t => { const on = t.dataset.s === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    S.sid = id; show();
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('[role="tab"]'); if (b) select(b.dataset.s); });
  tabs.addEventListener('keydown', e => {
    const k = SES.findIndex(x => x[0] === S.sid), d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (!d) return;
    select(SES[(k + d + SES.length) % SES.length][0], true); e.preventDefault();
  });

  window.__appReady = true;
  sample();
})();
