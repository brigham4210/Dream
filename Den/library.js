/* The library wall: light oak shelving from floor to ceiling and wall to wall, low cupboards along the bottom, an open
   niche in the middle for the TV, Brandon Sanderson's books (listed in books.js) with a few vases, bowls and plants on the empty shelves, and a rolling
   ladder on a brass rail. build() adds it to whatever `scene` it is given: the wall is at z = 0, the room is +z,
   the floor is y = 0, metres. Click a book to pull it out (again to push it back), the ladder to roll it across. */
(window.DREAM_DEN = window.DREAM_DEN || []).push({
  name: 'Library', title: 'Library wall', line: 'Brandon Sanderson, all of him · click a book to pull it out, the ladder to roll it',
  at: [0, -3], view: { target: [-2.95, 1.8, 0.3], cam: [-2.75, 1.9, 4.1] },
  build({ THREE, scene, sound, kit, RH }) {
const { M, tools, shadows, std, rand, plant } = kit, g = new THREE.Group(); scene.add(g);
const { mk, box, cyl, rod, tube, grp } = tools(g), rnd = rand(2024), parts = {};
const X = 3.95, D = 0.38, T = 0.025, BASE = 0.62, NX = 1.0, NTOP = 1.9;
const back = std(0xffffff, 0.55, 0, { map: M.oak.map }); back.color.setHex(0xd9c6a8);

/* ------------------------------------------------------------------ carcass */
box(-X, X, 0, RH, 0, 0.015, back);
box(-X, X, 0, 0.06, 0.02, D + 0.02, std(0xcdb48d, 0.6));                                  // plinth
box(-X, X, 0.06, BASE, 0.015, D + 0.04, M.oak);                                            // cupboards
for (let x = -X + 0.66; x < X; x += 0.66 * 1.0) box(x - 0.002, x + 0.002, 0.08, BASE - 0.02, D + 0.04, D + 0.042, std(0x8a7050, 0.7));   // door joints
box(-X, X, BASE, BASE + T, 0.015, D + 0.05, M.oak);
box(-X, X, RH - 0.2, RH, 0.015, D + 0.02, M.oak);                                           // a deep top rail up to the ceiling
const uprights = [-X, -X + 0.98, -X + 1.965, -NX, NX, X - 1.965, X - 0.98, X];
for (const x of uprights) { const a = Math.max(-X, x - T / 2), b = Math.min(X, x + T / 2); box(x === -X ? -X : a, x === X ? X : b, BASE, RH - 0.2, 0.015, D, M.oak); }
const LEVELS = [BASE + T, 1.03, 1.41, 1.79, 2.17], TOP = RH - 0.2;
const rows = [];
for (const [x0, x1] of [[-X, -X + 0.98], [-X + 0.98, -X + 1.965], [-X + 1.965, -NX], [NX, X - 1.965], [X - 1.965, X - 0.98], [X - 0.98, X]]) {
  for (let i = 0; i < LEVELS.length; i++) { const y = LEVELS[i], top = i + 1 < LEVELS.length ? LEVELS[i + 1] : TOP;
    if (i > 0) box(x0 + T / 2, x1 - T / 2, y - T, y, 0.015, D - 0.005, M.oak);
    rows.push({ x0: x0 + T / 2 + 0.008, x1: x1 - T / 2 - 0.008, y, h: top - y - (i + 1 < LEVELS.length ? T : 0) }); } }
// the niche: open for the TV, with two rows of books above it
box(-NX + T / 2, NX - T / 2, NTOP - T, NTOP, 0.015, D - 0.005, M.oak); box(-NX + T / 2, NX - T / 2, 2.3 - T, 2.3, 0.015, D - 0.005, M.oak);
rows.push({ x0: -NX + T / 2 + 0.008, x1: NX - T / 2 - 0.008, y: NTOP, h: 2.3 - T - NTOP }, { x0: -NX + T / 2 + 0.008, x1: NX - T / 2 - 0.008, y: 2.3, h: TOP - 2.3 });

/* -------------------------------------------------------------------- books */
// the books come from books.js; they fill the shelves in order, from the eye-level shelf of the left-hand bays down,
// then the right-hand bays. Empty shelves keep a vase, a bowl or a plant here and there.
const bowlMat = std(0xf2ede4, 0.35, 0, { side: THREE.DoubleSide }), pages = std(0xf1ead9, 0.9);
const vase = (x, y, h, r, mat) => { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(r * (0.55 + 0.45 * Math.sin(Math.PI * (0.15 + 0.85 * t))) * (t > 0.9 ? 0.6 : 1), t * h)); }
  mk(new THREE.LatheGeometry(pts, 32), mat, g, x, y, D / 2 + 0.02); };
const SIZE = { hc: [0.24, 0.16], ya: [0.215, 0.145], mg: [0.2, 0.135], nv: [0.205, 0.14] };
const lum = hex => { const c = new THREE.Color(hex); return 0.3 * c.r + 0.59 * c.g + 0.11 * c.b; };
function spine(title, author, col, w, h) {
  const H = 512, W = Math.max(36, Math.round(H * w / h)), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const ink = lum(col) > 0.55 ? '#2a2623' : '#f3ead8', gold = lum(col) > 0.55 ? '#8a6a2a' : '#d8b25a';
  c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = gold; c.fillRect(0, 16, W, 2); c.fillRect(0, H - 18, W, 2);
  c.save(); c.translate(W / 2, 0); c.rotate(Math.PI / 2); c.textBaseline = 'middle'; c.fillStyle = ink;
  const font = (wt, px) => `${wt} ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  c.font = font(600, 11); const aw = c.measureText(author).width; const as = Math.min(W * 0.34, 11 * (110 / Math.max(aw, 1)));
  c.font = font(600, as); c.textAlign = 'right'; c.fillText(author, H - 26, 0);
  const room = H - 60 - Math.min(aw * as / 11, 110) - 18; c.font = font(700, 20); const tw = c.measureText(title).width, ts = Math.min(W * 0.5, 20 * room / Math.max(tw, 1));
  c.font = font(700, ts); c.textAlign = 'left'; c.fillText(title, 30, 0); c.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const order = [];
for (const y of [1.79, 1.41, 1.03, 2.17, BASE + T]) for (const side of [-1, 1]) for (const r of rows) if (Math.abs(r.y - y) < 1e-6 && Math.sign(r.x0 + r.x1) === side) order.push(r);
for (const r of rows) if (!order.includes(r)) order.push(r);
const list = (window.DEN_BOOKS || []), books = [];
let ri = 0, x = order[0].x0 + 0.01;
for (const it of list) {
  if (it === '-') { x += 0.025; continue; }
  const [title, year, pp, col, size = 'hc', author = 'SANDERSON'] = it, [h, d] = SIZE[size] || SIZE.hc, w = 0.008 + pp * 0.000045;
  while (ri < order.length && x + w > order[ri].x1) { ri++; if (ri < order.length) x = order[ri].x0 + 0.01; }
  if (ri >= order.length) break;
  const row = order[ri], cover = std(col, 0.6), m = mk(new THREE.BoxGeometry(w, h, d), [cover, cover, pages, pages, std(0xffffff, 0.6, 0, { map: spine(title, author, col, w, h) }), pages], g, x + w / 2, row.y + h / 2, D - 0.02 - d / 2);
  row.used = true; const base = m.position.z, p = { set: v => { m.position.z = base + 0.14 * v; } }, k = 'book' + books.length; books.push(m);
  m.userData.click = () => { const q = parts[k]; q.t = q.t ? 0 : 1; sound.slide(); const n = document.getElementById('note'); if (n && q.t) n.textContent = '· ' + title + ' (' + year + ')'; };
  parts[k] = p; x += w + 0.0015;
}
for (const row of rows) { if (row.used || rnd() < 0.45) continue;
  const cx = row.x0 + 0.15 + rnd() * (row.x1 - row.x0 - 0.3), kind = (rnd() * 3) | 0;
  if (kind === 0) vase(cx, row.y, Math.min(row.h - 0.05, 0.18 + rnd() * 0.12), 0.05 + rnd() * 0.02, [M.ceramic, M.clay, M.stone][(rnd() * 3) | 0]);
  else if (kind === 1) mk(new THREE.SphereGeometry(0.08, 32, 12, 0, 7, Math.PI / 2, Math.PI / 2), bowlMat, g, cx, row.y + 0.06, D / 2 + 0.02).scale.y = 0.75;
  else { mk(new THREE.CylinderGeometry(0.055, 0.045, 0.09, 24), M.clay, g, cx, row.y + 0.045, D / 2 + 0.02); plant(g, cx, row.y + 0.085, D / 2 + 0.02, Math.min(row.h - 0.12, 0.22), 12, (rnd() * 1e5) | 0); } }

/* ------------------------------------------------------------------- ladder */
const RAIL = 2.5, RZ = D + 0.07, FOOT = 0.98;
rod(0.013, 2 * X - 0.3, M.brass, 0, RAIL, RZ);
for (const x of [-X + 0.2, -NX, NX, X - 0.2]) { tube([x, RAIL, RZ], [x, RAIL, D], 0.008, M.brass); }
const ladder = grp(3.55, 0, 0), L = Math.hypot(RAIL, FOOT - RZ), ang = Math.atan2(FOOT - RZ, RAIL);
{ const lt = grp(0, RAIL, RZ, ladder); lt.rotation.x = Math.PI - ang; const { box: lb, mk: lm } = tools(lt);
  for (const s of [-1, 1]) lb(s * 0.22 - 0.018, s * 0.22 + 0.018, 0, L, -0.035, 0.035, M.oak, lt);
  for (let y = 0.3; y < L - 0.1; y += 0.3) lb(-0.22, 0.22, y - 0.02, y + 0.02, -0.03, 0.03, M.oak, lt);
  for (const s of [-1, 1]) { lm(new THREE.TorusGeometry(0.022, 0.006, 8, 20, Math.PI).rotateY(Math.PI / 2), M.brass, lt, s * 0.22, -0.01, 0.0).rotation.x = 0; } }
for (const s of [-1, 1]) { cyl(0.025, 0.02, M.black, s * 0.22, 0.025, FOOT, ladder, 20).rotation.z = Math.PI / 2; }
ladder.userData.click = () => { const p = parts.ladder; p.t = p.t ? 0 : 1; sound.slide(); };
parts.ladder = { set: v => { ladder.position.x = 3.55 - 7.1 * v; } };

shadows(g);
return { parts };
  } });
