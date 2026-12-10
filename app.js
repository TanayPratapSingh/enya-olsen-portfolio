// Renders PROJECTS from projects.js: the home wall, project pages, the scroll
// zoom tours, and the full screen image viewer. No libraries.

const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bar = () => $('.top').offsetHeight;
history.scrollRestoration = 'manual';

let tours = [];
let shots = []; // images on the current page, in viewer order
let view = '';

/* ---------- Views ---------- */

function tourHTML(p, first, last, vt) {
  const n = p.tour.length;
  const caps = [first, ...p.tour.map((s, i) => `
      <div class="cap-body">
        <p class="cap-t"><span class="num">${i + 1}</span>${esc(s.title)}</p>
        <p class="cap-n">${esc(s.note)}</p>
      </div>
      <p class="cap-k">Detail ${i + 1} of ${n}, ${esc(p.title)}</p>`), last];
  return `
  <section class="tour" style="--n:${n + 1}" data-slug="${p.slug}" aria-label="Zoom tour of ${esc(p.title)}">
    <div class="tour-stick">
      <div class="tour-plate"><img src="${CDN + p.cover[0]}" alt="${esc(p.alt)}" fetchpriority="high"${vt ? ' class="vt"' : ''}></div>
      ${p.tour.map((s, i) => `<span class="ring" aria-hidden="true"></span><button type="button" class="bubble" data-k="${i + 1}" aria-label="Zoom to detail ${i + 1}, ${esc(s.title)}">${i + 1}</button>`).join('')}
      <div class="sheet">${caps.map((c) => `<div class="cap">${c}</div>`).join('')}</div>
    </div>
  </section>`;
}

const board = (p) => `
  <a class="board" href="#/p/${p.slug}" style="--span:${p.span}">
    <img src="${CDN + p.cover[0]}" alt="" loading="lazy" style="aspect-ratio:${p.cover[1]}">
    <span class="strip"><span class="t">${esc(p.title)}</span><span class="y">${p.year}</span><span class="k">${esc(p.kind)}</span></span>
  </a>`;

function homeHTML() {
  return islandHTML() + `
  <section class="wrap work" id="work" aria-labelledby="work-h">
    <div class="work-head"><h2 id="work-h">All work</h2><p>${PROJECTS.length} projects, 2025 to 2026</p></div>
    <div class="wall">${PROJECTS.map(board).join('')}</div>
  </section>
  <section class="wrap contact" aria-labelledby="contact-h">
    <h2 id="contact-h">Contact</h2>
    <a class="mail" href="mailto:eolsen02@syr.edu">eolsen02@syr.edu</a>
  </section>
  <footer class="wrap foot">Enya Olsen, ${new Date().getFullYear()}</footer>`;
}

const shot = (b, cls, label, vt) => `<button type="button" class="shot ${cls}" data-i="${shots.indexOf(b)}" aria-label="Open ${esc(label)} full screen"><img src="${CDN + b[0]}" alt="" loading="${vt ? 'eager' : 'lazy'}" style="aspect-ratio:${b[1]}"${vt ? ' class="vt"' : ''}></button>`;

function projectHTML(p) {
  // The cover is already on screen (tour or hero), so the body skips it when it would repeat.
  const skip = (b) => b[0] === p.cover[0] && (p.tour || p.body[0] === b);
  shots = (p.tour ? [] : [p.cover]).concat(p.body.filter((b) => Array.isArray(b) && !skip(b)));
  const label = (b) => `${p.title}, image ${shots.indexOf(b) + 1} of ${shots.length}`;

  let body = '';
  let run = [];
  const flush = () => {
    if (!run.length) return;
    // Wide images span the column; narrow ones pair up, and an odd one out is centred alone.
    const narrow = run.filter((b) => b[1] < 1.15);
    const solo = narrow.length % 2 ? narrow[narrow.length - 1] : null;
    body += `<div class="shots">${run.map((b) => shot(b, b[1] >= 1.15 ? 'w' : b === solo ? 'w solo' : '', label(b))).join('')}</div>`;
    run = [];
  };
  for (const b of p.body) {
    if (Array.isArray(b)) { if (!skip(b)) run.push(b); continue; }
    flush();
    body += typeof b === 'string'
      ? `<p>${esc(b)}</p>`
      : `<h3>${esc(b.h)}</h3>${b.meta ? `<p class="meta">${esc(b.meta)}</p>` : ''}`;
  }
  flush();

  const sub = `<p class="cap-t">${esc(p.title)}</p><p class="cap-n">${esc(p.kind)}, ${p.year}</p>`;
  const top = p.tour
    ? tourHTML(p,
      `<div class="cap-body">${sub}</div><p class="cap-k">Scroll to zoom into ${p.tour.length === 1 ? 'one detail' : `${p.tour.length} details`}</p>`,
      `<div class="cap-body">${sub}</div><p class="cap-k">The full project continues below</p>`, true)
    : `<div class="hero">${shot(p.cover, 'w', p.alt, true)}</div>`;
  const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length];

  return `${top}
  <section class="wrap head">
    <a class="back" href="#/work">All work</a>
    <h1>${esc(p.title)}</h1>
    <dl class="facts">${p.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  </section>
  <article class="wrap body">${body}</article>
  <div class="wrap"><a class="next" href="#/p/${next.slug}">
    <span><span class="next-l">Next project</span><span class="next-t">${esc(next.title)}</span></span>
    <img src="${CDN + next.cover[0]}" alt="" loading="lazy" style="aspect-ratio:${next.cover[1]}">
  </a></div>`;
}

/* ---------- Router ---------- */

const keyOf = (hash) => {
  const slug = (hash.match(/^#\/p\/([\w-]+)/) || [])[1];
  return PROJECTS.some((x) => x.slug === slug) ? slug : 'home';
};

function route() {
  const key = keyOf(location.hash);
  const same = key === view;
  if (!same) {
    view = key;
    const p = PROJECTS.find((x) => x.slug === key);
    app.innerHTML = p ? projectHTML(p) : homeHTML();
    document.title = p ? `${p.title}, Enya Olsen` : 'Enya Olsen, architecture';
    initTours();
    layoutIsland();
  }
  const y = location.hash === '#/work' ? $('#work').offsetTop - bar() : (history.state && history.state.y) || 0;
  scrollTo({ top: y, behavior: same && !reduce.matches ? 'smooth' : 'instant' });
  if (!same) app.focus({ preventScroll: true });
}

addEventListener('hashchange', () => {
  const change = keyOf(location.hash) !== view;
  // A quick second click skips the running transition; that rejection is expected.
  if (change && document.startViewTransition && !reduce.matches) document.startViewTransition(route).ready.catch(() => {});
  else route();
});

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#/"]');
  if (a) {
    // Remember where we were, and hand the "hero" name to the image that should grow into the next page.
    history.replaceState({ y: scrollY }, '');
    document.querySelectorAll('.vt').forEach((n) => n.classList.remove('vt'));
    if (a.closest('.island')) { e.preventDefault(); flyTo(a); return; }
    const img = a.querySelector('img') || a.closest('.tour')?.querySelector('.tour-plate img');
    if (img) img.classList.add('vt');
    if (a.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
    return;
  }
  const b = e.target.closest('.bubble');
  if (b) return goTo(tours.find((t) => t.el.contains(b)), +b.dataset.k);
  const s = e.target.closest('.shot');
  if (s) openViewer(+s.dataset.i);
});

/* ---------- Zoom tours ---------- */
// Frames: overview, one per detail, overview. Scroll progress p runs 0..frames-1;
// each step holds briefly, then eases position linearly and scale geometrically.

function initTours() {
  tours = [...app.querySelectorAll('.tour')].map((el) => {
    const p = PROJECTS.find((x) => x.slug === el.dataset.slug);
    const img = $('.tour-plate img', el);
    if (p.cover[2]) {
      const hi = new Image();
      hi.src = CDN + p.cover[2];
      hi.decode().then(() => { img.src = hi.src; }, () => {});
    }
    const t = {
      el, ar: p.cover[1], stops: p.tour,
      stick: $('.tour-stick', el), plate: $('.tour-plate', el),
      rings: [...el.querySelectorAll('.ring')], bubbles: [...el.querySelectorAll('.bubble')], caps: [...el.querySelectorAll('.cap')],
    };
    layout(t);
    update(t);
    return t;
  });
}

function layout(t) {
  const W = t.stick.clientWidth;
  const H = t.stick.clientHeight;
  let pw = W;
  let ph = W / t.ar;
  if (ph > H) { ph = H; pw = H * t.ar; }
  // Fill the frame when that crops little; otherwise show the whole photo on the paper,
  // like a print, with the title block in the margin beside it.
  const cover = Math.max(W / pw, H / ph);
  const fill = W / H >= 1.1 && cover <= 1.3;
  const fit = fill ? cover : 0.92;
  const fx = W >= 900 ? 0.42 : 0.5;
  const fy = W >= 641 ? 0.46 : 0.34;
  const over = { x: 0.5, y: 0.5, s: fit, fx: !fill && W >= 900 ? (W - 460) / 2 / W : 0.5, fy: W >= 641 ? 0.5 : 0.4 };
  Object.assign(t, { W, H, pw, ph, fit });
  t.plate.style.width = `${pw}px`;
  t.plate.style.height = `${ph}px`;
  t.frames = [over, ...t.stops.map((s) => ({ x: s.x, y: s.y, s: Math.max(fit, W / s.w / pw), fx, fy })), over];
}

// Keep the plate covering the frame once it is bigger than it; otherwise keep it inside.
const pin = (v, size, view) => (size <= view ? clamp(v, 0, view - size) : clamp(v, view - size, 0));

function update(t) {
  const n = t.frames.length - 1;
  const span = Math.max(1, t.el.offsetHeight - t.H); // 0 before layout would make p NaN
  const p = clamp((bar() - t.el.getBoundingClientRect().top) / span, 0, 1) * n;
  const i = Math.min(Math.floor(p), n - 1);
  let e = clamp((p - i - 0.2) / 0.6, 0, 1);
  e = reduce.matches ? Math.round(e) : e * e * (3 - 2 * e);
  const A = t.frames[i];
  const B = t.frames[i + 1];
  const mix = (k) => A[k] + (B[k] - A[k]) * e;
  const s = A.s * (B.s / A.s) ** e;
  const sw = t.pw * s;
  const sh = t.ph * s;
  const tx = pin(mix('fx') * t.W - mix('x') * sw, sw, t.W);
  const ty = pin(mix('fy') * t.H - mix('y') * sh, sh, t.H);
  t.plate.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${s})`;

  const at = Math.round(p);
  t.caps.forEach((c, k) => c.classList.toggle('on', k === at));
  const fade = clamp(1 - (s / t.fit - 1) * 2, 0, 1);
  t.stops.forEach((st, k) => {
    const cx = tx + st.x * sw;
    const cy = ty + st.y * sh;
    const r = st.w * sw * 0.18;
    const mine = at === k + 1;
    const o = mine ? 1 : fade;
    t.rings[k].style.cssText = `width:${2 * r}px;height:${2 * r}px;transform:translate(${cx - r}px,${cy - r}px);opacity:${o}`;
    t.bubbles[k].style.cssText = `transform:translate(${cx + r * 0.707 - 15}px,${cy - r * 0.707 - 15}px);opacity:${o}`;
    t.bubbles[k].classList.toggle('on', mine);
  });
}

function goTo(t, k) {
  const n = t.frames.length - 1;
  const top = t.el.offsetTop - bar() + ((t.el.offsetHeight - t.H) * k) / n;
  scrollTo({ top, behavior: reduce.matches ? 'instant' : 'smooth' });
}

let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { ticking = false; tours.forEach(update); });
}, { passive: true });

addEventListener('resize', () => {
  tours.forEach((t) => { layout(t); update(t); });
  layoutIsland();
  if (V.el.open) fit();
});

/* ---------- Viewer: drag to pan, wheel, pinch or double click to zoom ---------- */

const V = {
  el: $('#viewer'), stage: $('.v-stage'), img: $('.v-stage img'), count: $('.v-count'),
  i: 0, ar: 1, s: 1, x: 0, y: 0, w: 0, h: 0, ptrs: new Map(), back: null,
};

function openViewer(i) {
  V.back = document.activeElement;
  V.el.showModal();
  show(i);
}

function show(i) {
  V.i = (i + shots.length) % shots.length;
  const [src, ar, hi] = shots[V.i];
  V.ar = ar;
  V.img.src = CDN + src;
  if (hi) {
    const im = new Image();
    im.src = CDN + hi;
    im.decode().then(() => { if (shots[V.i][2] === hi) V.img.src = im.src; }, () => {});
  }
  V.count.textContent = `${V.i + 1} of ${shots.length}`;
  fit();
}

function fit() {
  const W = V.stage.clientWidth;
  const H = V.stage.clientHeight;
  V.w = Math.min(W, H * V.ar);
  V.h = V.w / V.ar;
  V.img.style.width = `${V.w}px`;
  V.img.style.height = `${V.h}px`;
  V.s = 1;
  draw();
}

function draw() {
  const W = V.stage.clientWidth;
  const H = V.stage.clientHeight;
  const sw = V.w * V.s;
  const sh = V.h * V.s;
  V.x = sw <= W ? (W - sw) / 2 : clamp(V.x, W - sw, 0);
  V.y = sh <= H ? (H - sh) / 2 : clamp(V.y, H - sh, 0);
  V.img.style.transform = `translate(${V.x}px,${V.y}px) scale(${V.s})`;
}

function zoom(f, cx = V.stage.clientWidth / 2, cy = V.stage.clientHeight / 2) {
  const s = clamp(V.s * f, 1, 6);
  const k = s / V.s;
  V.x = cx - (cx - V.x) * k;
  V.y = cy - (cy - V.y) * k;
  V.s = s;
  draw();
}

const local = (e) => { const r = V.stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

V.stage.addEventListener('wheel', (e) => {
  e.preventDefault();
  zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), ...local(e));
}, { passive: false });

V.stage.addEventListener('pointerdown', (e) => {
  V.stage.setPointerCapture(e.pointerId);
  V.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  V.stage.classList.add('drag');
});
V.stage.addEventListener('pointermove', (e) => {
  const prev = V.ptrs.get(e.pointerId);
  if (!prev) return;
  if (V.ptrs.size === 1) {
    V.x += e.clientX - prev[0];
    V.y += e.clientY - prev[1];
    draw();
  } else if (V.ptrs.size === 2) {
    const o = [...V.ptrs].find(([id]) => id !== e.pointerId)[1];
    const d0 = Math.hypot(prev[0] - o[0], prev[1] - o[1]);
    const d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]);
    const r = V.stage.getBoundingClientRect();
    if (d0) zoom(d1 / d0, (e.clientX + o[0]) / 2 - r.left, (e.clientY + o[1]) / 2 - r.top);
  }
  V.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
});
const lift = (e) => { V.ptrs.delete(e.pointerId); if (!V.ptrs.size) V.stage.classList.remove('drag'); };
V.stage.addEventListener('pointerup', lift);
V.stage.addEventListener('pointercancel', lift);
V.stage.addEventListener('dblclick', (e) => zoom(V.s > 1.5 ? 1 / V.s : 2.5, ...local(e)));

$('.v-bar').addEventListener('click', (e) => {
  const act = e.target.closest('button')?.dataset.v;
  if (act === 'in') zoom(1.6);
  else if (act === 'out') zoom(1 / 1.6);
  else if (act === 'prev') show(V.i - 1);
  else if (act === 'next') show(V.i + 1);
  else if (act === 'close') V.el.close();
});

V.el.addEventListener('keydown', (e) => {
  const step = 90;
  if (e.key === '+' || e.key === '=') zoom(1.4);
  else if (e.key === '-') zoom(1 / 1.4);
  else if (e.key === 'ArrowLeft') { if (V.s > 1) { V.x += step; draw(); } else show(V.i - 1); }
  else if (e.key === 'ArrowRight') { if (V.s > 1) { V.x -= step; draw(); } else show(V.i + 1); }
  else if (e.key === 'ArrowUp' && V.s > 1) { V.y += step; draw(); }
  else if (e.key === 'ArrowDown' && V.s > 1) { V.y -= step; draw(); }
  else return;
  e.preventDefault();
});

V.el.addEventListener('close', () => { V.img.removeAttribute('src'); if (V.back) V.back.focus(); });

route();
