/* The library wall: light oak shelving from floor to ceiling and wall to wall, low cupboards along the bottom, an open
   niche in the middle for the TV, some 700 books with a few vases, bowls and plants between them, and a rolling
   ladder on a brass rail. build() adds it to whatever `scene` it is given: the wall is at z = 0, the room is +z,
   the floor is y = 0, metres. Click a book to pull it out (again to push it back), the ladder to roll it across. */
(window.DREAM_DEN = window.DREAM_DEN || []).push({
  name: 'Library', title: 'Library wall', line: 'Floor to ceiling in light oak · click a book to pull it out, the ladder to roll it',
  at: [0, -3], view: { target: [-1.6, 1.45, 0.3], cam: [-0.4, 1.7, 4.6] },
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
const COLORS = ['#e8dfcc', '#e8dfcc', '#cbb89a', '#cbb89a', '#b08a5f', '#a8553a', '#8b977a', '#6b6b45', '#c49a45', '#8c4a2f', '#3a3735', '#34425a', '#f1ede6', '#f1ede6', '#c7a096', '#6d4c35', '#d8c8a8', '#9a9184'];
const books = [], bowlMat = std(0xf2ede4, 0.35, 0, { side: THREE.DoubleSide });
const vase = (x, y, h, r, mat) => { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(r * (0.55 + 0.45 * Math.sin(Math.PI * (0.15 + 0.85 * t))) * (t > 0.9 ? 0.6 : 1), t * h)); }
  mk(new THREE.LatheGeometry(pts, 32), mat, g, x, y, D / 2 + 0.02); };
for (const row of rows) {
  let x = row.x0 + rnd() * 0.02, lean = false;
  while (x < row.x1 - 0.03) {
    const room = row.x1 - x, r = rnd();
    if (r < 0.06 && room > 0.26) {                                            // something that is not a book
      const w = 0.18 + rnd() * 0.06, cx = x + w / 2, kind = (rnd() * 4) | 0;
      if (kind === 0) vase(cx, row.y, Math.min(row.h - 0.05, 0.18 + rnd() * 0.12), 0.05 + rnd() * 0.02, [M.ceramic, M.clay, M.stone][(rnd() * 3) | 0]);
      else if (kind === 1) { mk(new THREE.SphereGeometry(0.08, 32, 12, 0, 7, Math.PI / 2, Math.PI / 2), bowlMat, g, cx, row.y + 0.06, D / 2 + 0.02).scale.y = 0.75; }
      else if (kind === 2) { mk(new THREE.CylinderGeometry(0.055, 0.045, 0.09, 24), M.clay, g, cx, row.y + 0.045, D / 2 + 0.02); plant(g, cx, row.y + 0.085, D / 2 + 0.02, Math.min(row.h - 0.12, 0.22), 12, (rnd() * 1e5) | 0); }
      else { for (let k = 0, yy = row.y; k < 3 + ((rnd() * 3) | 0); k++) { const bw = 0.16 + rnd() * 0.06, bh = 0.025 + rnd() * 0.02, bd = 0.2 + rnd() * 0.05;   // a stack lying flat
          books.push({ x: cx + (rnd() - 0.5) * 0.02, y: yy + bh / 2, z: D - 0.03 - bd / 2, w: bw, h: bh, d: bd, flat: true }); yy += bh; } }
      x += w + 0.02; continue; }
    if (r < 0.09 && room > 0.15) { x += 0.04 + rnd() * 0.06; lean = true; continue; }   // a gap; the next book leans into it
    const w = 0.02 + rnd() * 0.035, h = Math.min(row.h - 0.03, 0.2 + rnd() * 0.13), d = 0.15 + rnd() * 0.09;
    if (w > room) break;
    books.push({ x: x + w / 2, y: row.y + h / 2, z: D - 0.025 - d / 2, w, h, d, tilt: lean ? 0.18 + rnd() * 0.12 : 0 }); lean = false;
    x += w + (rnd() < 0.15 ? 0.002 : 0);
  }
}
const bookGeo = new THREE.BoxGeometry(1, 1, 1), bookMat = std(0xffffff, 0.78);
const inst = new THREE.InstancedMesh(bookGeo, bookMat, books.length), bandMesh = new THREE.InstancedMesh(bookGeo, std(0xd8b25a, 0.35, 0.8), books.length);
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), col = new THREE.Color();
function place(i, out) { const b = books[i];
  e.set(0, 0, b.tilt || 0); q.setFromEuler(e);
  // a leaning book pivots on its bottom corner, so it rests on the shelf and against its neighbour
  const ox = 0, oy = b.tilt ? (b.h / 2) * (Math.cos(b.tilt) - 1) + (b.w / 2) * Math.sin(b.tilt) : 0;
  v3.set(b.x + ox, b.y + oy, b.z + out * 0.16); s3.set(b.w, b.h, b.d); m4.compose(v3, q, s3); inst.setMatrixAt(i, m4);
  if (b.flat) { s3.set(0, 0, 0); } else { v3.set(b.x + ox, b.y + oy + b.h * 0.3, b.z + b.d / 2 + out * 0.16 + 0.0008); s3.set(b.w * 1.01, b.band ? 0.012 : 0, 0.0016); }
  m4.compose(v3, q, s3); bandMesh.setMatrixAt(i, m4); }
books.forEach((b, i) => { b.band = rnd() < 0.45; b.v = b.t = 0; place(i, 0); col.set(COLORS[(rnd() * COLORS.length) | 0]).multiplyScalar(0.85 + rnd() * 0.2); inst.setColorAt(i, col); });
inst.castShadow = inst.receiveShadow = true; g.add(inst, bandMesh);
const moving = new Set();
inst.userData.click = hit => { if (hit == null || hit.instanceId == null) return; const b = books[hit.instanceId]; b.t = b.t ? 0 : 1; moving.add(hit.instanceId); sound.slide(); };

/* ------------------------------------------------------------------- ladder */
const RAIL = 2.5, RZ = D + 0.07, FOOT = 0.98;
rod(0.013, 2 * X - 0.3, M.brass, 0, RAIL, RZ);
for (const x of [-X + 0.2, -NX, NX, X - 0.2]) { tube([x, RAIL, RZ], [x, RAIL, D], 0.008, M.brass); }
const ladder = grp(-2.45, 0, 0), L = Math.hypot(RAIL, FOOT - RZ), ang = Math.atan2(FOOT - RZ, RAIL);
{ const lt = grp(0, RAIL, RZ, ladder); lt.rotation.x = Math.PI - ang; const { box: lb, mk: lm } = tools(lt);
  for (const s of [-1, 1]) lb(s * 0.22 - 0.018, s * 0.22 + 0.018, 0, L, -0.035, 0.035, M.oak, lt);
  for (let y = 0.3; y < L - 0.1; y += 0.3) lb(-0.22, 0.22, y - 0.02, y + 0.02, -0.03, 0.03, M.oak, lt);
  for (const s of [-1, 1]) { lm(new THREE.TorusGeometry(0.022, 0.006, 8, 20, Math.PI).rotateY(Math.PI / 2), M.brass, lt, s * 0.22, -0.01, 0.0).rotation.x = 0; } }
for (const s of [-1, 1]) { cyl(0.025, 0.02, M.black, s * 0.22, 0.025, FOOT, ladder, 20).rotation.z = Math.PI / 2; }
ladder.userData.click = () => { const p = parts.ladder; p.t = p.t ? 0 : 1; sound.slide(); };
parts.ladder = { set: v => { ladder.position.x = -2.45 + 4.9 * v; } };

shadows(g);
function tick(dt) {
  if (!moving.size) return;
  for (const i of moving) { const b = books[i]; b.v += (b.t - b.v) * Math.min(1, dt * 6); if (Math.abs(b.t - b.v) < 2e-3) { b.v = b.t; moving.delete(i); } place(i, b.v); }
  inst.instanceMatrix.needsUpdate = bandMesh.instanceMatrix.needsUpdate = true; inst.computeBoundingSphere();
}
return { parts, tick };
  } });
