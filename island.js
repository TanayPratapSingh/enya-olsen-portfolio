// The home page island, from Enya's sketch: one long strip of land with her
// work standing on it. Drawn in a simple oblique projection (depth runs up and
// to the right). Each building links to its project; choosing one flies the
// drawing in on it before the project opens.
//
// To add or move a building, edit ISLAND. `slug` points at a project in
// projects.js; work without a page yet gets a `title` instead and is drawn
// dashed, the drafting convention for proposed work. `x` is the position along
// the strip (40 to 1560), `side` puts the label above or below the land, and
// `hw`/`h` are the building's half width and height in drawing units.

const ISLAND = [
  { slug: 'reves-chair', x: 185, side: 'below', hw: 92, h: 66, draw: chairs },
  { slug: 'house-in-sakuradai', x: 370, side: 'below', hw: 52, h: 94, draw: sakuradai },
  { title: 'Observatory', x: 548, side: 'above', hw: 30, h: 158, draw: observatory },
  { slug: 'researchers-house', x: 772, side: 'above', hw: 108, h: 100, draw: researchersHouse },
  { slug: 'community-art-center', x: 1015, side: 'below', hw: 80, h: 76, draw: artCenter, extra: suns },
  { slug: 'wood-patterns', x: 1215, side: 'below', hw: 40, h: 84, draw: woodPatterns },
  { title: 'Tree house', x: 1405, side: 'above', hw: 64, h: 168, draw: treeHouse },
];

const SCALE = 1.25;
const DX = 0.55; // one unit of depth moves this far right...
const DY = -0.32; // ...and this far up
const rd = (n) => Math.round(n * 10) / 10;
const pts = (a) => a.map(([x, y]) => `${rd(x)},${rd(y)}`).join(' ');
const poly = (a, cls = '') => `<polygon class="ln ${cls}" points="${pts(a)}"/>`;
const seg = (x1, y1, x2, y2) => `<line class="st" x1="${rd(x1)}" y1="${rd(y1)}" x2="${rd(x2)}" y2="${rd(y2)}"/>`;

// A box whose front bottom left corner is (x, y): side, top, then front face.
function box(x, y, w, h, d, cls = '') {
  const dx = d * DX;
  const dy = d * DY;
  return poly([[x + w, y], [x + w + dx, y + dy], [x + w + dx, y - h + dy], [x + w, y - h]], `side ${cls}`)
    + poly([[x, y - h], [x + w, y - h], [x + w + dx, y - h + dy], [x + dx, y - h + dy]], `top ${cls}`)
    + poly([[x, y], [x + w, y], [x + w, y - h], [x, y - h]], cls);
}

// A rectangle lying on a horizontal plane at height h, between x1..x2 and depth d1..d2.
const flat = (x1, x2, d1, d2, h) => [[x1 + d1 * DX, -h + d1 * DY], [x2 + d1 * DX, -h + d1 * DY], [x2 + d2 * DX, -h + d2 * DY], [x1 + d2 * DX, -h + d2 * DY]];
// A rectangle on a box's right side face, which starts at (x, 0).
const onSide = (x, d1, d2, h1, h2) => poly([[x + d1 * DX, -h1 + d1 * DY], [x + d2 * DX, -h1 + d2 * DY], [x + d2 * DX, -h2 + d2 * DY], [x + d1 * DX, -h2 + d1 * DY]], 'win');

/* ---------- Buildings, each drawn around (0, 0) at its front base ---------- */

// Revés: two lounge chairs side by side, each a stack of cardboard ribs.
const CHAIR = 'M0,-14 C20,-17 40,-20 56,-24 C74,-28 86,-44 95,-62 L100,-58 C92,-40 82,-26 76,-20 L76,0 L68,0 L68,-16 C54,-12 30,-8 10,-6 L10,0 L2,0 Z';
function chair(ox, oy) {
  let s = '';
  for (let i = 5; i >= 0; i--) {
    s += `<path class="ln${i ? ' side' : ''}" transform="translate(${rd(ox + i * 3.3)},${rd(oy - i * 1.9)}) scale(0.8)" d="${CHAIR}"/>`;
  }
  return s;
}
function chairs() { return chair(-96, 0) + chair(4, -4); }

// Sakuradai: a white cube with a floor seam and punched windows.
function sakuradai() {
  const x = -38;
  const w = 74;
  let s = box(x, 0, w, 74, 58);
  s += seg(x, -37, x + w, -37) + seg(x + w, -37, x + w + 58 * DX, -37 + 58 * DY);
  for (const [wx, wy, ww] of [[-30, -64, 12], [-8, -58, 15], [14, -27, 11], [-26, -26, 12]]) {
    s += `<rect class="ln win" x="${wx}" y="${wy}" width="${ww}" height="${ww}"/>`;
  }
  return s + onSide(x + w, 12, 26, 46, 60) + onSide(x + w, 34, 46, 14, 26);
}

// Observatory (in progress): a slim tower that runs down through the land, as sketched.
function observatory() {
  const l = -17;
  const r = 17;
  const dx = 28 * DX;
  const dy = 28 * DY;
  return poly([[l, 0], [r, 0], [r, 40], [l, 40]], 'side')
    + seg(l, 14, r, 30) + seg(l, 26, 2, 40)
    + poly([[r, 0], [r + dx, dy], [r + dx, -150 + dy], [r, -150]], 'side')
    + poly([[l, -128], [r, -150], [r + dx, -150 + dy], [l + dx, -128 + dy]], 'top')
    + poly([[l, 0], [r, 0], [r, -150], [l, -128]])
    + `<rect class="ln win" x="-4" y="-116" width="8" height="62"/>`;
}

// Researcher's House: platform and pool, slender columns, glass frame, floating room.
function researchersHouse() {
  let s = box(-100, 0, 200, 5, 46);
  s += poly(flat(22, 86, 8, 34, 5), 'water');
  s += box(8, -5, 28, 27, 24);
  for (const cx of [-74, -30, 58, 84]) s += seg(cx, -5, cx, -32);
  s += box(-88, -32, 176, 36, 40);
  for (let mx = -88 + 35.2; mx < 87; mx += 35.2) s += seg(mx, -32, mx, -68);
  s += seg(-52, -34, 4, -66); // the sloped walkway, seen through the glass
  return s + box(-8, -68, 58, 26, 30);
}

// Community Art Center: two slabs sloping to a central channel over pitched art walls.
function artCenter() {
  const dx = 46 * DX;
  const dy = 46 * DY;
  const under = (X) => -24 - (28 * Math.abs(X)) / 72;
  let s = '';
  for (let i = 0; i < 11; i++) {
    const fx = -68 + i * 12.8;
    s += poly([[fx, 0], [fx + 4, 0], [fx + 10, under(fx + 10)], [fx + 6, under(fx + 6)]], 'fin');
  }
  s += poly([[-72, -60], [0, -32], [dx, -32 + dy], [-72 + dx, -60 + dy]], 'top');
  s += poly([[0, -32], [72, -60], [72 + dx, -60 + dy], [dx, -32 + dy]], 'top');
  s += poly([[72, -60], [72 + dx, -60 + dy], [72 + dx, -52 + dy], [72, -52]], 'side');
  return s + poly([[-72, -60], [0, -32], [72, -60], [72, -52], [0, -24], [-72, -52]]);
}

// The two suns from the sketch, winter low and summer high, with dotted rays to the roof.
function suns() {
  return `<circle class="ln" cx="-46" cy="-196" r="7"/><circle class="ln" cx="66" cy="-226" r="10"/>`
    + `<path class="st ray" d="M-42,-189 L-4,-38 M62,-217 L10,-42"/>`;
}

// Wood Patterns: thin slices stacked into a carved block.
function woodPatterns() {
  let s = '';
  for (let i = 0; i < 16; i++) {
    const w = 25 + 9 * Math.sin(i * 0.55 + 0.4) + 5 * Math.sin(i * 1.9);
    s += box(4 * Math.sin(i * 1.3) - w, -i * 4.6, 2 * w, 2.6, 24);
  }
  return s;
}

// Tree house (in progress): bare branches holding a small box.
function treeHouse() {
  return `<path class="ln" d="M-9,0 C-6,-30 -5,-60 -3,-100 L3,-100 C5,-60 6,-30 9,0 Z"/>`
    + `<path class="st" d="M-9,0 C-16,2 -22,6 -28,5 M9,0 C16,3 22,4 30,8 M-4,-60 C-20,-76 -34,-94 -52,-120 M0,-96 C-4,-118 -6,-140 -12,-164"/>`
    + box(-24, -80, 44, 30, 26)
    + `<path class="st" d="M4,-112 C18,-126 30,-140 46,-158 M2,-100 C10,-124 20,-144 22,-168 M6,-44 C22,-52 40,-60 58,-82"/>`;
}

/* ---------- The land ---------- */

// Centre line and half width of the strip along its length (t from 0 to 1):
// wide and round at the chair end, tapering to a point at the tree.
const midY = (t) => 392 + 9 * Math.sin(t * 4.2) + 3 * Math.sin(t * 11);
const halfW = (t) => 46 * Math.sqrt(Math.sin(Math.PI * t)) * (1 - t) ** 0.35 * (1 + 0.04 * Math.sin(t * 37));
const along = (x) => (x - 40) / 1520;

function landSVG() {
  const back = [];
  const front = [];
  const under = [];
  for (let i = 0; i <= 120; i++) {
    const t = i / 120;
    const x = 40 + t * 1520;
    back.push([x, midY(t) - halfW(t)]);
    front.push([x, midY(t) + halfW(t)]);
    under.push([x, midY(t) + halfW(t) + 13 * Math.min(1, 8 * Math.min(t, 1 - t))]);
  }
  return poly([...front, ...under.reverse()], 'side') + poly([...back, ...front.reverse()], 'land');
}

/* ---------- Assembly ---------- */

function islandHTML() {
  let art = '';
  for (const it of ISLAND) {
    const p = it.slug && PROJECTS.find((x) => x.slug === it.slug);
    const t = along(it.x);
    const gy = rd(midY(t) + halfW(t) * 0.3);
    const top = gy - it.h * SCALE;
    const place = `translate(${it.x},${gy}) scale(${SCALE})`;
    const title = p ? p.title : it.title;
    const sub = p ? p.year : 'In progress';
    const above = it.side === 'above';
    const ly = above ? 128 : 548;
    const lbl = `<g class="lbl"><text class="lbl-t" x="${it.x}" y="${ly}" text-anchor="middle">${esc(title)}</text>`
      + `<text class="lbl-s" x="${it.x}" y="${ly + 19}" text-anchor="middle">${esc(sub)}</text>`
      + `<line class="st" x1="${it.x}" y1="${rd(above ? top - 10 : midY(t) + halfW(t) + 22)}" x2="${it.x}" y2="${above ? ly + 32 : ly - 24}" marker-end="url(#arr)"/></g>`;
    const hit = `<rect class="hit" x="${rd(it.x - it.hw * SCALE)}" y="${rd(above ? ly - 22 : top - 10)}" width="${rd(2 * it.hw * SCALE)}" height="${rd(above ? gy + 40 - ly + 22 : ly + 30 - top + 10)}"/>`;
    const extra = it.extra ? `<g transform="${place}">${it.extra()}</g>` : '';
    const inner = `${hit}${extra}<g class="art"><g transform="${place}">${it.draw()}</g></g>${lbl}`;
    art += p
      ? `<a class="bld" href="#/p/${p.slug}" aria-label="${esc(title)}, ${esc(sub)}">${inner}</a>`
      : `<g class="bld soon" role="img" aria-label="${esc(title)}, in progress">${inner}</g>`;
  }
  return `
  <section class="island" aria-label="Projects on the island">
    <div class="island-intro">
      <h1>Enya Olsen</h1>
      <p>Architecture student at Syracuse University. Each building on the island is a project. Choose one to zoom in.</p>
    </div>
    <div class="island-scroll">
      <svg viewBox="0 0 1600 620" role="group" aria-label="Island drawing with ${ISLAND.length} buildings">
        <defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path class="st" d="M1,1 L8,5 L1,9"/></marker></defs>
        ${landSVG()}${art}
      </svg>
    </div>
    <p class="island-hint"><span class="swipe">Swipe along the island. </span>Every project, including drawings and analyses, is listed below.</p>
  </section>`;
}

// Fit the whole drawing to the frame, sitting a little below centre to leave room for the intro.
function layoutIsland() {
  const svg = $('.island svg');
  if (!svg || flying) return;
  const { width: W, height: H } = svg.getBoundingClientRect();
  let vw = 1600;
  let vh = 1600 / (W / H);
  if (vh < 540) { vh = 540; vw = 540 * (W / H); }
  svg.setAttribute('viewBox', `${rd(800 - vw / 2)} ${rd(345 - vh * 0.6)} ${rd(vw)} ${rd(vh)}`);
}

// Fly the drawing's camera onto a building, then open its project.
let flying = false;
function flyTo(a) {
  const href = a.getAttribute('href');
  if (reduce.matches || flying) { location.hash = href; return; }
  flying = true;
  const svg = a.ownerSVGElement;
  const sc = svg.parentElement;
  const b = $('.art', a).getBBox();
  const vb = svg.viewBox.baseVal;
  const { width: W, height: H } = svg.getBoundingClientRect();
  const px = sc.scrollLeft + sc.clientWidth / 2; // the screen point the building should end up under
  const py = H / 2;
  const z0 = W / vb.width;
  // Frame the building at half the visible width, but always push in at least 2x
  // (on phones the buildings already start large).
  const z1 = Math.max(2 * z0, Math.min((0.5 * sc.clientWidth) / b.width, (0.62 * H) / b.height));
  const c0 = [vb.x + px / z0, vb.y + py / z0];
  const c1 = [b.x + b.width / 2, b.y + b.height / 2];
  svg.closest('.island').classList.add('zooming');
  const t0 = performance.now();
  requestAnimationFrame(function step(now) {
    const k = Math.min(1, (now - t0) / 900);
    const e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
    const z = z0 * (z1 / z0) ** e;
    const cx = c0[0] + (c1[0] - c0[0]) * e;
    const cy = c0[1] + (c1[1] - c0[1]) * e;
    svg.setAttribute('viewBox', `${cx - px / z} ${cy - py / z} ${W / z} ${H / z}`);
    if (k < 1) requestAnimationFrame(step);
    else { flying = false; location.hash = href; }
  });
}
