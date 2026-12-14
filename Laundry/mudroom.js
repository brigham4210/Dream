/* The mudroom corner, the way in from the garage: an oak bench over three cubbies of boots and shoes, a beadboard back, a rail of
   brass hooks with coats, a tote and a scarf, and a shelf of woven baskets above.
   build() adds it against a wall: the wall is z = 0, the room towards +z, the floor y = 0, metres. */
(window.DREAM_LAUNDRY = window.DREAM_LAUNDRY || []).push({
  name: 'Mudroom bench', title: 'Mudroom bench and hooks', line: 'Boots in the cubbies, coats on the hooks, baskets on the shelf: the way in from the garage',
  at: [1.6224, 0], turn: -Math.PI / 2, wall: true, view: { target: [0, 0.95, 0.2], cam: [0.4, 1.45, 2.3] },
  build({ THREE, scene, kit }) {
const { std, tex, rand, tools, M } = kit, g = new THREE.Group(); scene.add(g);
const { mk, box, cyl, grp } = tools(g), rnd = rand(71);
const HW = 0.55, D = 0.4, SEAT = 0.46;

// the cubby box, the seat, the beadboard back
box(-HW, HW, 0, 0.06, 0.02, D - 0.04, M.black);
box(-HW, HW, 0.06, 0.08, 0, D, M.paint); box(-HW, HW, SEAT - 0.06, SEAT - 0.035, 0, D, M.paint);
for (const x of [-HW, -HW / 3, HW / 3, HW]) box(x - 0.01, x + 0.01, 0.06, SEAT - 0.035, 0, D, M.paint);
box(-HW, HW, 0.06, SEAT - 0.035, 0, 0.01, M.oak);
const seat = box(-HW - 0.015, HW + 0.015, SEAT - 0.035, SEAT, -0.0, D + 0.02, M.oak);
const bead = tex(512, 64, (q, w, h) => { q.fillStyle = '#e6cfa6'; q.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { q.fillStyle = 'rgba(110,75,35,.35)'; q.fillRect(x, 0, 2, h); q.fillStyle = 'rgba(255,255,255,.25)'; q.fillRect(x + 2, 0, 2, h); } });
bead.wrapS = THREE.RepeatWrapping; bead.repeat.set(2 * HW / 0.8, 1);
box(-HW, HW, SEAT, 1.5, 0, 0.012, std(0xffffff, 0.55, 0, { map: bead, bumpMap: bead, bumpScale: 1.2 }));
box(-HW - 0.01, HW + 0.01, 1.5, 1.53, 0, 0.03, M.paint);
// a linen cushion on the seat
{ const c = mk(new THREE.BoxGeometry(2 * HW - 0.06, 0.06, D - 0.06, 8, 2, 4), std(0xd9d2c4, 1), g, 0, SEAT + 0.03, D / 2 + 0.01); const p = c.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / HW, z = p.getZ(i) / (D / 2); if (p.getY(i) > 0) p.setY(i, p.getY(i) + 0.012 * (1 - x * x) * (1 - z * z)); } c.geometry.computeVertexNormals(); }

// boots and shoes in the cubbies
const boot = (x, z, color, tall, turn = 0) => { const b = grp(x, 0.08, z); b.rotation.y = turn; const mat = std(color, tall > 0.2 ? 0.35 : 0.7);
  const foot = mk(new THREE.CapsuleGeometry(0.042, 0.17, 6, 14), mat, b, 0, 0.042, 0.03); foot.rotation.x = Math.PI / 2; foot.scale.set(1, 1, 0.85);
  if (tall) { mk(new THREE.CylinderGeometry(0.052, 0.048, tall, 20), mat, b, 0, 0.04 + tall / 2, -0.05); mk(new THREE.TorusGeometry(0.052, 0.006, 6, 20), mat, b, 0, 0.04 + tall, -0.05).rotation.x = Math.PI / 2; }
  else { mk(new THREE.BoxGeometry(0.075, 0.012, 0.24), std(0xf3f1ec, 0.6), b, 0, 0.006, 0.03); }
  return b; };
boot(-0.42, 0.2, 0x34503a, 0.3); boot(-0.3, 0.2, 0x34503a, 0.3, 0.08);
boot(-0.07, 0.2, 0xf2f2f0, 0, -0.05); boot(0.06, 0.2, 0xf2f2f0, 0, 0.06);
boot(0.29, 0.2, 0x6b4a2e, 0.11, 0.03); boot(0.42, 0.2, 0x6b4a2e, 0.11, -0.04);

// the hook rail and its brass hooks
const RY = 1.65;
box(-HW, HW, RY - 0.06, RY + 0.06, 0, 0.022, M.oak);
const hooks = [-0.38, -0.13, 0.13, 0.38];
for (const x of hooks) { const h = grp(x, RY, 0.022); mk(new THREE.CylinderGeometry(0.018, 0.018, 0.008, 20), M.brass, h, 0, 0, 0.004).rotation.x = Math.PI / 2;
  const arm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0.005], [0, 0.005, 0.05], [0, 0.04, 0.075], [0, 0.06, 0.07]].map(p => new THREE.Vector3(...p))), 16, 0.006, 8), M.brass); h.add(arm);
  const low = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0.005], [0, -0.02, 0.04], [0, -0.035, 0.05], [0, -0.02, 0.058]].map(p => new THREE.Vector3(...p))), 12, 0.005, 8), M.brass); h.add(low); }
// coats on the first two hooks: hung by their loops, the body flattened against the wall, the sleeves hanging at the sides
const coat = (x, color, len) => { const c = grp(x, RY + 0.03, 0.09), cloth = std(color, 0.95);
  const prof = [[0.001, 0], [0.03, -0.01], [0.1, -0.05], [0.19, -0.11], [0.22, -0.18], [0.225, -0.4], [0.24, -len + 0.05], [0.25, -len], [0.001, -len]].reverse().map(([r, y]) => new THREE.Vector2(r, y));   // bottom to top, so the surface faces out
  const body = mk(new THREE.LatheGeometry(prof, 32), cloth, c, 0, 0, 0); body.scale.z = 0.32;
  const p = body.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 + Math.sin(y * 26 + p.getZ(i) * 40) * 0.025)); } body.geometry.computeVertexNormals();
  for (const s of [-1, 1]) { const sl = mk(new THREE.CapsuleGeometry(0.05, len * 0.62, 4, 12), cloth, c, s * 0.2, -0.2 - len * 0.31, 0.03); sl.rotation.z = s * 0.06; sl.scale.z = 0.7; }
  const collar = mk(new THREE.TorusGeometry(0.06, 0.022, 8, 20, Math.PI), cloth, c, 0, -0.02, 0.05); collar.rotation.set(Math.PI / 2 + 0.3, 0, Math.PI);
  for (let i = 0; i < 4; i++) cyl(0.009, 0.006, M.black, 0.015, -0.3 - i * 0.14, 0.078, c, 12).rotation.x = Math.PI / 2;   // buttons down the front
  return c; };
coat(hooks[0], 0x2e3e5c, 0.95); coat(hooks[1], 0xb58a5a, 0.85);
// a canvas tote on the third, a scarf over the fourth
{ const t = grp(hooks[2], RY - 0.02, 0.07); const bag = mk(new THREE.BoxGeometry(0.34, 0.36, 0.05, 6, 6, 2), std(0xe6dccb, 1), t, 0, -0.27, 0);
  const p = bag.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (1 - Math.abs(p.getY(i)) * 1.4) + 0.01 * Math.sin(p.getX(i) * 20)); bag.geometry.computeVertexNormals();
  for (const s of [-1, 1]) { const strap = box(-0.012, 0.012, -0.1, 0.0, -0.003, 0.003, std(0xc9b99c, 1), t); strap.position.set(s * 0.05, -0.04, 0); strap.rotation.z = s * 0.45; } }
{ const sc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[hooks[3] - 0.05, RY - 0.55, 0.06], [hooks[3] - 0.03, RY - 0.2, 0.065], [hooks[3], RY + 0.03, 0.075], [hooks[3] + 0.04, RY - 0.25, 0.065], [hooks[3] + 0.06, RY - 0.62, 0.06]].map(p => new THREE.Vector3(...p))), 40, 0.035, 10), std(0x9c3b34, 1));
  sc.scale.z = 0.4; g.add(sc); }

// the shelf above, with woven baskets
box(-HW, HW, 1.9, 1.93, 0, 0.3, M.oak);
for (const x of [-HW + 0.06, HW - 0.06]) box(x - 0.01, x + 0.01, 1.78, 1.9, 0, 0.022, M.brass);
const weave = tex(256, 128, (q, w, h) => { q.fillStyle = '#b08a56'; q.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 16) { q.fillStyle = ((x + y) / 8) % 2 ? '#8a6738' : '#c9a46c'; q.fillRect(x + (y / 8 % 2) * 8, y, 12, 6); } });
for (const x of [-0.28, 0.0, 0.28]) { const b = mk(new THREE.CylinderGeometry(0.12, 0.1, 0.2, 4, 1, true), std(0xffffff, 0.95, 0, { map: weave, side: THREE.DoubleSide }), g, x, 1.93 + 0.1, 0.15); b.rotation.y = Math.PI / 4; b.scale.set(1, 1, 0.9); }

g.traverse(o => { if (o.isMesh && !o.material.transparent && o.material.side !== THREE.DoubleSide) o.castShadow = o.receiveShadow = true; });
return {};
  } });
