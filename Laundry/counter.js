/* The counter: light wood cabinets under marble, as in the kitchen. A marble top runs over the washer and dryer for folding, with a
   deep stainless utility sink and a gooseneck tap at the far end over its own cupboard; wall cupboards above the sink and washer;
   over the dryer an open oak shelf of supplies with a rod under it for drip-dry shirts. On the counter a stain spray, a lint bin
   and a jar of coins and odd socks; on the floor a small pedal bin. Click a cupboard door to open it.
   build() works in the room's own coordinates: the back wall is z = -1.47, the right wall x = 1.62, the floor y = 0, metres. */
(window.DREAM_LAUNDRY = window.DREAM_LAUNDRY || []).push({
  name: 'Counter & sink', title: 'Counter, sink and cupboards', line: 'Folding counter over the machines, a deep utility sink, cupboards and a shelf of supplies · click a cupboard door',
  at: [0, 0], view: { target: [0.75, 1.3, -1.1], cam: [0.3, 1.6, 0.95] },
  build({ THREE, scene, sound, kit }) {
const { std, rand, tools, M, front, pull, slab, label, jug, shirt } = kit, g = new THREE.Group(); scene.add(g);
const { mk, box, cyl, grp } = tools(g), rnd = rand(53), parts = {};
const WALL = -1.47, RX = 1.6224, TOP = 1.0, T1 = 1.035, FZ = -0.6, KICK = 0.1;
const door = (name, hx, s, w, y0, h, z, parent = g) => {                          // a cupboard door hinged at x = hx, opening out (s: -1 hinge on its left, +1 on its right)
  const hinge = grp(hx, 0, z, parent), f = front(w - 0.004, h, M.paint, hinge, -s * w / 2, y0 + h / 2, 0.008); pull(f, -s * (w / 2 - 0.05), y0 > 1 ? -h / 2 + 0.07 : h / 2 - 0.07, 0.014, 0.12, true);
  const p = parts[name] = { set: v => { hinge.rotation.y = s * v * 1.7; } }; hinge.userData.click = () => { p.t = p.t ? 0 : 1; sound.tap(); }; return hinge; };

// ── the sink cupboard, against the right wall ──
const SX0 = 1.0;
box(SX0, SX0 + 0.018, 0, TOP, WALL, FZ - 0.02, M.paint); box(RX - 0.018, RX, 0, TOP, WALL, FZ - 0.02, M.paint);
box(SX0, RX, KICK, KICK + 0.018, WALL, FZ - 0.02, M.paint); box(SX0, RX, 0, KICK, WALL, FZ - 0.07, M.black); box(SX0, RX, KICK, TOP, WALL, WALL + 0.012, M.oak);
box(SX0, RX, TOP - 0.05, TOP, FZ - 0.04, FZ - 0.02, M.paint);
const dh = TOP - 0.05 - KICK - 0.01, dw = (RX - SX0) / 2;
door('sinkL', SX0, -1, dw, KICK + 0.005, dh, FZ - 0.02); door('sinkR', RX, 1, dw, KICK + 0.005, dh, FZ - 0.02);
// inside it: the trap under the sink, a bucket and a bottle of bleach
{ const pipe = std(0xf0f0ec, 0.45); cyl(0.022, 0.2, pipe, 1.285, 0.56, -1.08, g, 16); const trap = mk(new THREE.TorusGeometry(0.06, 0.022, 10, 24, Math.PI), pipe, g, 1.225, 0.46, -1.08); trap.rotation.z = Math.PI;
  cyl(0.022, 0.12, pipe, 1.165, 0.52, -1.08, g, 16); const arm = cyl(0.022, 0.32, pipe, 1.165, 0.58, -1.24, g, 16); arm.rotation.x = Math.PI / 2;
  const bucket = mk(new THREE.CylinderGeometry(0.13, 0.11, 0.26, 32, 1, true), std(0x3c7fb5, 0.5, 0, { side: THREE.DoubleSide }), g, 1.42, KICK + 0.148, -0.95); cyl(0.11, 0.006, std(0x3c7fb5, 0.5), 1.42, KICK + 0.021, -0.95, g, 32);
  const bl = jug(0.12, 0.09, 0.27, 0xf7f7f4, 0x2a6fc9, (q, w, h) => { q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a6fc9'; q.font = '800 44px Arial'; q.textAlign = 'center'; q.fillText('BLEACH', w / 2, h * 0.55); q.font = '600 18px Arial'; q.fillText('regular', w / 2, h * 0.8); });
  bl.position.set(1.12, KICK + 0.018, -0.9); bl.rotation.y = 0.3; g.add(bl); }

// ── the counter end, where it stops short of the duct ──
box(-0.45, -0.43, 0, TOP, WALL, FZ - 0.02, M.paint);

// ── the marble top, with the sink cut out of it, and a short marble splash against the wall ──
const BX = [1.06, 1.51], BZ = [-1.36, -0.79], BD = 0.34;
g.add(slab(-0.46, RX, WALL, FZ, TOP, T1, M.marble, [BX[0], BX[1], BZ[0], BZ[1]]));
box(-0.46, RX, T1, T1 + 0.07, WALL, WALL + 0.018, M.marble);
// the utility sink: a deep stainless basin hung under the counter, with a drain in its floor
{ const ss = std(0xd4d7da, 0.4, 0.55, { side: THREE.DoubleSide }), y0 = TOP - BD, cx = (BX[0] + BX[1]) / 2, cz = (BZ[0] + BZ[1]) / 2;
  box(BX[0], BX[1], y0, y0 + 0.004, BZ[0], BZ[1], ss);
  for (const x of BX) box(x - 0.002, x + 0.002, y0, TOP, BZ[0], BZ[1], ss); for (const z of BZ) box(BX[0], BX[1], y0, TOP, z - 0.002, z + 0.002, ss);
  mk(new THREE.CircleGeometry(0.035, 28), M.steel, g, cx, y0 + 0.005, cz + 0.12).rotation.x = -Math.PI / 2;
  mk(new THREE.CircleGeometry(0.018, 20), M.black, g, cx, y0 + 0.006, cz + 0.12).rotation.x = -Math.PI / 2; }
// the gooseneck tap: a tall arched spout with a pull-down spray head, and a single lever
{ const x = 1.285, z0 = WALL + 0.06;
  cyl(0.028, 0.03, M.chrome, x, T1 + 0.015, z0, g, 32);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, T1 + 0.02, z0], [x, T1 + 0.28, z0], [x, T1 + 0.4, z0 + 0.06], [x, T1 + 0.38, z0 + 0.19], [x, T1 + 0.3, z0 + 0.25]].map(p => new THREE.Vector3(...p))), 48, 0.013, 16), M.chrome); g.add(neck);
  cyl(0.019, 0.08, M.chrome, x, T1 + 0.25, z0 + 0.255, g, 24); mk(new THREE.CircleGeometry(0.016, 20), M.black, g, x, T1 + 0.209, z0 + 0.255).rotation.x = Math.PI / 2;
  cyl(0.018, 0.05, M.chrome, x + 0.045, T1 + 0.08, z0, g, 20).rotation.z = Math.PI / 2; box(x + 0.065, x + 0.075, T1 + 0.07, T1 + 0.09, z0 - 0.005, z0 + 0.1, M.chrome); }

// ── the wall cupboards over the sink and the washer ──
const WX0 = 0.3, WY0 = 1.5, WY1 = 2.25, WD = 0.33;
box(WX0, WX0 + 0.018, WY0, WY1, WALL, WALL + WD, M.paint); box(RX - 0.018, RX, WY0, WY1, WALL, WALL + WD, M.paint); box(WX0, RX, WY1 - 0.018, WY1, WALL, WALL + WD, M.paint);
box(WX0, RX, WY0, WY0 + 0.018, WALL, WALL + WD, M.paint); box(WX0, RX, WY0, WY1, WALL, WALL + 0.012, M.oak); box(WX0 + 0.018, RX - 0.018, 1.87, 1.888, WALL + 0.012, WALL + WD - 0.02, M.oak);
box(WX0 - 0.01, RX, WY1, WY1 + 0.03, WALL, WALL + WD + 0.02, M.paint);
box(WX0, RX, WY0 - 0.02, WY0, WALL, WALL + WD, M.paint).userData.noCollide = true;                // a light rail under the cupboards
const ww = (RX - WX0) / 2;
door('wallL', WX0, -1, ww, WY0 + 0.004, WY1 - WY0 - 0.008, WALL + WD); door('wallR', RX, 1, ww, WY0 + 0.004, WY1 - WY0 - 0.008, WALL + WD);
// inside: towels folded in stacks, a tub of detergent pods, spare jugs
{ const towel = [0xe9e3d7, 0xbfcbd2, 0xd9c9b0];
  for (let s = 0; s < 3; s++) for (let i = 0; i < 4; i++) { const t = box(0, 0.3, 0, 0.042, 0, 0.24, std(towel[s], 1)); t.position.set(0.55 + s * 0.36 + (rnd() - 0.5) * 0.01, 1.89 + 0.021 + i * 0.044, WALL + 0.16 + (rnd() - 0.5) * 0.01); }
  const tub = cyl(0.08, 0.17, std(0xf3f3f0, 0.4), 0.55, WY0 + 0.018 + 0.085, WALL + 0.17, g, 32); cyl(0.083, 0.03, std(0x2b8a6b, 0.4), 0.55, WY0 + 0.018 + 0.18, WALL + 0.17, g, 32);
  const sp = jug(0.16, 0.11, 0.3, 0x2f6fbf, 0xf2f2ee); sp.position.set(1.0, WY0 + 0.018, WALL + 0.17); g.add(sp);
  const sp2 = jug(0.16, 0.11, 0.3, 0x2f6fbf, 0xf2f2ee); sp2.position.set(1.22, WY0 + 0.018, WALL + 0.17); g.add(sp2); }

// ── the open shelf over the dryer, and the rod under it ──
const SY = 1.99, SD = 0.34, SX = [-0.62, 0.28];
box(SX[0], SX[1], SY, SY + 0.032, WALL, WALL + SD, M.oak);
for (const x of [SX[0] + 0.1, SX[1] - 0.1]) { box(x - 0.012, x + 0.012, SY - 0.2, SY, WALL, WALL + 0.025, M.brass); const br = box(x - 0.01, x + 0.01, SY - 0.006, SY, WALL, WALL + SD - 0.05, M.brass);
  const diag = box(x - 0.008, x + 0.008, -0.12, 0.12, -0.006, 0.006, M.brass); diag.position.set(x, SY - 0.1, WALL + 0.12); diag.rotation.x = -0.9; }
const RZ = -1.18, RY = 1.93;
for (const x of [-0.42, 0.24]) box(x - 0.006, x + 0.006, RY - 0.01, SY, RZ - 0.006, RZ + 0.006, M.chrome);
cyl(0.0125, 0.7, M.chrome, -0.09, RY, RZ, g, 16).rotation.z = Math.PI / 2;
[[-0.33, 0xb9cfe3], [-0.2, 0xf5f4f0], [-0.07, 0x7d8a5e], [0.06, 0xe9d9c0], [0.17, 0x2e3e5c]].forEach(([x, c]) => { const sh = shirt(c, rnd); sh.position.set(x, RY + 0.014, RZ); g.add(sh); });
// on the shelf: detergent, fabric softener, a box of dryer sheets, a jug of bleach
{ const det = jug(0.2, 0.13, 0.3, 0x1f5fb8, 0xf2c230, (q, w, h) => { q.fillStyle = '#1f5fb8'; q.fillRect(0, 0, w, h); q.fillStyle = '#f2c230'; q.beginPath(); q.arc(w / 2, h * 0.45, h * 0.36, 0, 7); q.fill();
    q.fillStyle = '#1f5fb8'; q.font = '800 34px Arial'; q.textAlign = 'center'; q.fillText('WASH', w / 2, h * 0.55); q.fillStyle = '#fff'; q.font = '600 16px Arial'; q.fillText('laundry detergent', w / 2, h * 0.95); });
  det.position.set(-0.46, SY + 0.032, WALL + 0.17); det.rotation.y = 0.15; g.add(det);
  const sof = jug(0.12, 0.09, 0.27, 0xb69ad3, 0xffffff, (q, w, h) => { q.fillStyle = '#b69ad3'; q.fillRect(0, 0, w, h); q.fillStyle = '#fff'; q.font = '700 30px Arial'; q.textAlign = 'center'; q.fillText('SOFT', w / 2, h * 0.45); q.font = '600 16px Arial'; q.fillText('fabric softener', w / 2, h * 0.75); });
  sof.position.set(-0.24, SY + 0.032, WALL + 0.17); sof.rotation.y = -0.1; g.add(sof);
  const sheetsFace = label(0.2, 0.12, (q, w, h) => { q.fillStyle = '#f08a2c'; q.fillRect(0, 0, w, h); q.fillStyle = '#fff'; q.font = '800 46px Arial'; q.textAlign = 'center'; q.fillText('DRYER', w / 2, h * 0.42); q.font = '600 30px Arial'; q.fillText('sheets · 120', w / 2, h * 0.78); });
  const sheets = box(-0.1, 0.1, 0, 0.12, -0.055, 0.055, std(0xf08a2c, 0.6)); sheets.position.set(-0.03, SY + 0.032 + 0.06, WALL + 0.2); sheetsFace.position.set(0, 0, 0.0555); sheets.add(sheetsFace);
  const bl = jug(0.13, 0.1, 0.29, 0xf7f7f4, 0x2a6fc9, (q, w, h) => { q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a6fc9'; q.font = '800 44px Arial'; q.textAlign = 'center'; q.fillText('BLEACH', w / 2, h * 0.55); });
  bl.position.set(0.17, SY + 0.032, WALL + 0.17); g.add(bl); }

// ── on the counter: a stain spray, a lint bin, a jar of coins and lost socks ──
{ const sp = grp(0.4, T1, -0.86); cyl(0.032, 0.17, std(0xf4f4f1, 0.35), 0, 0.085, 0, sp, 24); cyl(0.014, 0.03, std(0xf4f4f1, 0.35), 0, 0.185, 0, sp, 16);
  box(-0.018, 0.018, 0.2, 0.235, -0.02, 0.06, std(0xe8642c, 0.4), sp); box(-0.008, 0.008, 0.16, 0.205, 0.035, 0.05, std(0xe8642c, 0.4), sp).rotation.x = 0.3;
  const sl = label(0.09, 0.09, (q, w, h) => { q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8642c'; q.font = '800 30px Arial'; q.textAlign = 'center'; q.fillText('STAIN', w / 2, h * 0.42); q.font = '600 20px Arial'; q.fillText('remover', w / 2, h * 0.7); }, 128);
  sl.geometry = new THREE.CylinderGeometry(0.0325, 0.0325, 0.09, 24, 1, true, -0.9, 1.8); sl.position.set(0, 0.08, 0); sp.add(sl); sp.rotation.y = -0.5;
  const lb = grp(-0.33, T1, -0.78); mk(new THREE.CylinderGeometry(0.075, 0.065, 0.14, 32), std(0xf0efea, 0.4), lb, 0, 0.07, 0); mk(new THREE.CylinderGeometry(0.08, 0.08, 0.018, 32), std(0x8a8f94, 0.4), lb, 0, 0.149, 0);
  mk(new THREE.TorusGeometry(0.02, 0.005, 6, 16, Math.PI), std(0x8a8f94, 0.4), lb, 0, 0.158, 0);
  const lbl = label(0.07, 0.03, (q, w, h) => { q.fillStyle = '#f0efea'; q.fillRect(0, 0, w, h); q.fillStyle = '#6a6e72'; q.font = '700 40px Arial'; q.textAlign = 'center'; q.fillText('LINT', w / 2, h * 0.75); }, 128); lbl.position.set(0, 0.08, 0.073); lb.add(lbl);
  // the jar: clear glass, a layer of coins, two odd socks, a cork lid
  const jr = grp(0.92, T1, -0.92); const glassJar = mk(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 32, 1, true), M.glass, jr, 0, 0.1, 0); glassJar.userData.through = true;
  mk(new THREE.CircleGeometry(0.07, 32), M.glass, jr, 0, 0.002, 0).rotation.x = -Math.PI / 2; cyl(0.073, 0.025, M.oak, 0, 0.212, 0, jr, 32);
  const coin = [std(0xb87333, 0.35, 1), std(0xc9c9c4, 0.3, 1)];
  for (let i = 0; i < 46; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * 0.058, c = mk(new THREE.CylinderGeometry(0.0095 + rnd() * 0.003, 0.0095, 0.0017, 14), coin[rnd() < 0.4 ? 0 : 1], jr, Math.cos(a) * d, 0.004 + rnd() * 0.035, Math.sin(a) * d); c.rotation.set((rnd() - 0.5) * 0.9, 0, (rnd() - 0.5) * 0.9); }
  for (const [c, y, r] of [[0xc23b3b, 0.07, 0.4], [0x3a6aa8, 0.115, -0.7]]) { const sock = mk(new THREE.TorusGeometry(0.032, 0.018, 10, 20, Math.PI * 1.3), std(c, 1), jr, 0, y, 0); sock.rotation.set(Math.PI / 2 + 0.3, r, 0.5); sock.scale.set(1, 1.2, 0.8); } }

// ── a small pedal bin on the floor by the counter end ──
{ const tb = grp(-0.72, 0, -0.5), brushed = std(0xbfc2c5, 0.38, 1);
  mk(new THREE.CylinderGeometry(0.115, 0.105, 0.34, 40), brushed, tb, 0, 0.17, 0); mk(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 40), std(0x2a2b2d, 0.5), tb, 0, 0.35, 0);
  box(-0.03, 0.03, 0.01, 0.025, 0.09, 0.15, std(0x2a2b2d, 0.5), tb); tb.rotation.y = 0.6; }

g.traverse(o => { if (o.isMesh && !o.material.transparent && o.material.side !== THREE.DoubleSide) o.castShadow = o.receiveShadow = true; });
return { parts };
  } });
