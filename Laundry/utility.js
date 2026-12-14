/* The utility wall, beside the kitchen door: a pegboard with a broom, a mop, a dustpan and brush and a few hooks; a wall-mounted
   drying rack folded down on its chains, with a towel and socks drying on it; under it three sorting hampers (lights, darks,
   delicates); and round the corner an ironing board hung on its wall hook, with the iron on a little shelf beside it.
   build() adds it against a wall: the wall is z = 0, the room towards +z, the floor y = 0, metres. Local +x runs towards the
   left wall (the garage door), which is at x = 1.02. */
(window.DREAM_LAUNDRY = window.DREAM_LAUNDRY || []).push({
  name: 'Utility wall', title: 'Pegboard, drying rack, hampers and ironing board', line: 'Broom, mop and dustpan on the pegboard, a fold-down drying rack, sorting hampers and the ironing board on its hook',
  at: [-0.6, 1.47], turn: Math.PI, wall: true, view: { target: [0.2, 1.0, 0.3], cam: [-0.4, 1.5, 2.4] },
  build({ THREE, scene, kit }) {
const { std, tex, rand, tools, M, label } = kit, g = new THREE.Group(); scene.add(g);
const { mk, box, cyl, grp } = tools(g), rnd = rand(83);
const LW = 1.02;                                                                     // where the left wall is, along this wall

// ── the pegboard: hardboard with a grid of holes, on a thin frame ──
const PX = [0.36, 0.96], PY = [0.85, 1.95];
const holes = tex(256, 256, (q, w, h) => { q.fillStyle = '#c4a57c'; q.fillRect(0, 0, w, h); for (let i = 0; i < 1200; i++) { q.fillStyle = `rgba(90,60,30,${rnd() * 0.06})`; q.fillRect(rnd() * w, rnd() * h, 3, 1); }
  q.fillStyle = '#3a2a1a'; for (let y = 8; y < h; y += 16) for (let x = 8; x < w; x += 16) { q.beginPath(); q.arc(x, y, 2.6, 0, 7); q.fill(); } });
holes.wrapS = holes.wrapT = THREE.RepeatWrapping; holes.repeat.set((PX[1] - PX[0]) / 0.4, (PY[1] - PY[0]) / 0.4);
box(PX[0], PX[1], PY[0], PY[1], 0.02, 0.026, std(0xffffff, 0.8, 0, { map: holes, bumpMap: holes, bumpScale: 1 }));
for (const x of PX) box(x - 0.015, x + 0.015, PY[0], PY[1], 0, 0.03, M.oak);
for (const y of PY) box(PX[0] - 0.015, PX[1] + 0.015, y - 0.015, y + 0.015, 0, 0.03, M.oak);
const peg = (x, y, len = 0.08) => { const p = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, y, 0.026], [x, y - 0.004, 0.026 + len * 0.6], [x, y + 0.02, 0.026 + len]].map(q => new THREE.Vector3(...q))), 10, 0.004, 6), M.nickel); g.add(p); };
// a broom and a mop, heads up, their handles hung through hooks
const handle = (x, y0, y1, color) => cyl(0.013, y1 - y0, std(color, 0.45), x, (y0 + y1) / 2, 0.08, g, 14);
{ const x = 0.47; peg(x, 1.75, 0.09); peg(x, 1.2, 0.09); handle(x, 0.06, 1.85, 0x3d6b52);
  const head = grp(x, 1.85, 0.08); box(-0.15, 0.15, 0, 0.05, -0.03, 0.03, std(0x3d6b52, 0.5), head);
  const bristle = mk(new THREE.BoxGeometry(0.29, 0.1, 0.05, 20, 1, 1), std(0x8a7a5e, 1), head, 0, 0.1, 0); const p = bristle.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 1.12); p.setY(i, p.getY(i) + Math.sin(p.getX(i) * 60) * 0.004); } bristle.geometry.computeVertexNormals(); }
{ const x = 0.62; peg(x, 1.65, 0.09); handle(x, 0.08, 1.75, 0xd9dcdf);
  const head = grp(x, 1.75, 0.08); cyl(0.05, 0.05, std(0x8d9196, 0.4, 0.6), 0, 0.02, 0, head, 16);
  for (let i = 0; i < 46; i++) { const a = rnd() * 6.28, r = 0.02 + rnd() * 0.035, s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.18 + rnd() * 0.06, 6), std(0xe9e4d6, 1));
    s.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r * 0.6); s.rotation.set(Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3); head.add(s); } }
// the dustpan and its brush, and a pair of rubber gloves
{ const x = 0.82; peg(x, 1.4, 0.06); const pan = grp(x, 1.06, 0.05); box(-0.13, 0.13, 0, 0.22, -0.004, 0.004, std(0x2d3a4a, 0.5), pan);
  box(-0.13, 0.13, 0, 0.006, 0, 0.05, std(0x2d3a4a, 0.5), pan); for (const s of [-1, 1]) box(s * 0.13 - 0.003, s * 0.13 + 0.003, 0, 0.12, 0, 0.04, std(0x2d3a4a, 0.5), pan);
  box(-0.02, 0.02, 0.22, 0.36, -0.006, 0.006, std(0x2d3a4a, 0.5), pan);
  peg(x - 0.12, 1.78, 0.06); const br = grp(x - 0.12, 1.55, 0.05); box(-0.016, 0.016, 0.06, 0.22, -0.01, 0.01, M.oak, br); box(-0.04, 0.04, -0.05, 0.06, -0.02, 0.02, M.oak, br);
  box(-0.038, 0.038, -0.12, -0.05, -0.016, 0.016, std(0x8a7a5e, 1), br);
  peg(x + 0.07, 1.8, 0.05); for (const s of [-1, 1]) { const gl = mk(new THREE.CapsuleGeometry(0.035, 0.16, 4, 10), std(0xf2c230, 0.5), g, x + 0.07 + s * 0.025, 1.66, 0.06); gl.scale.z = 0.4; gl.rotation.z = s * 0.1; } }

// ── the fold-down drying rack: a frame hinged at the bottom, held level by two chains, with dowels across ──
const DX = [-0.32, 0.3], DY = 1.38, DL = 0.45;
box(DX[0] - 0.02, DX[1] + 0.02, DY - 0.03, DY + 0.03, 0, 0.022, M.oak);                       // the wall batten it hinges on
const rack = grp(0, DY, 0.03); rack.rotation.x = 0;                                              // lies level, sticking out from the wall
for (const x of DX) box(x - 0.015, x + 0.015, -0.012, 0.012, 0, DL, M.oak, rack);
box(DX[0], DX[1], -0.015, 0.015, DL - 0.03, DL, M.oak, rack);
for (let i = 0; i < 6; i++) cyl(0.008, DX[1] - DX[0], M.oak, (DX[0] + DX[1]) / 2, 0, 0.06 + i * 0.065, rack, 10).rotation.z = Math.PI / 2;
for (const x of DX) { const a = new THREE.Vector3(x, DY + 0.48, 0.02), b = new THREE.Vector3(x, DY + 0.012, 0.03 + DL - 0.02), n = 22;   // the chains, link by link
  for (let i = 0; i < n; i++) { const l = mk(new THREE.TorusGeometry(0.008, 0.0018, 4, 10), M.nickel, g); l.position.lerpVectors(a, b, (i + 0.5) / n); l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); l.rotateY(i % 2 ? Math.PI / 2 : 0); }
  box(x - 0.012, x + 0.012, DY + 0.47, DY + 0.5, 0, 0.015, M.nickel); }
// a hand towel and three socks drying over the dowels
{ const t = mk(new THREE.PlaneGeometry(0.3, 0.6, 6, 24), std(0x8fb3a6, 1, 0, { side: THREE.DoubleSide }), rack, -0.12, 0, 0); const p = t.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getY(i) + 0.3, x = p.getX(i); if (u < 0.3) p.setXYZ(i, x, 0.012, 0.12 + u); else p.setXYZ(i, x, 0.012 - (u - 0.3), 0.435 + Math.sin(x * 30) * 0.004); }
  t.geometry.computeVertexNormals();
  [[0.1, 0xf2f2f0], [0.17, 0x5a6b7a], [0.24, 0xc23b3b]].forEach(([x, c]) => { const s = mk(new THREE.BoxGeometry(0.06, 0.2, 0.012, 1, 6, 1), std(c, 1), rack, x, -0.09, 0.255); s.rotation.x = 0.05; }); }

// ── three sorting hampers under the rack ──
const hamperTex = (c, word) => tex(256, 128, (q, w, h) => { q.fillStyle = c; q.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { q.fillStyle = 'rgba(0,0,0,.08)'; q.fillRect(0, y, w, 2); }
  q.fillStyle = 'rgba(255,255,255,.9)'; q.font = '700 22px "Helvetica Neue", Arial'; q.textAlign = 'center'; q.fillText(word, w * 0.25, h * 0.35); });
[['Lights', '#e8e1d2', -0.22], ['Darks', '#4a4c52', 0.0], ['Delicates', '#c9b8c8', 0.22]].forEach(([word, c, x]) => {
  const t = hamperTex(c, word); t.wrapS = THREE.RepeatWrapping;
  const h = mk(new THREE.CylinderGeometry(0.105, 0.095, 0.56, 4, 1, true), std(0xffffff, 1, 0, { map: t, side: THREE.DoubleSide }), g, x, 0.28, 0.17); h.rotation.y = Math.PI / 4; h.scale.set(1, 1, 1.35);
  box(x - 0.075, x + 0.075, 0.0, 0.01, 0.07, 0.27, std(0x2a2b2d, 0.6));
  for (let i = 0; i < 4; i++) { const cl = mk(new THREE.SphereGeometry(0.05 + rnd() * 0.02, 10, 8), std(c === '#4a4c52' ? [0x2d3a4a, 0x1d1e20, 0x4d3a3a][i % 3] : c === '#e8e1d2' ? [0xf4f2ec, 0xdcd8cc, 0xb9cfe3][i % 3] : [0xe8c9d6, 0xf2e6da, 0xcab8d9][i % 3], 1), g, x + (rnd() - 0.5) * 0.07, 0.5 + rnd() * 0.05, 0.17 + (rnd() - 0.5) * 0.1); cl.scale.y = 0.55; } });

// ── round the corner on the left wall: the ironing board on its hook, the iron on a shelf ──
const side = grp(LW, 0, 0.5); side.rotation.y = -Math.PI / 2;                                // now z = 0 is the left wall, +z into the room
{ const hook = grp(0, 1.72, 0, side); box(-0.06, 0.06, -0.03, 0.03, 0, 0.012, M.nickel, hook); for (const s of [-1, 1]) cyl(0.006, 0.1, M.nickel, s * 0.045, 0, 0.06, hook, 8).rotation.x = Math.PI / 2;
  const b = grp(0, 0.28, 0.045, side);
  const shape = new THREE.Shape(); shape.moveTo(-0.19, 0); shape.lineTo(0.19, 0); shape.lineTo(0.19, 1.05); shape.quadraticCurveTo(0.17, 1.33, 0, 1.4); shape.quadraticCurveTo(-0.17, 1.33, -0.19, 1.05); shape.closePath();
  const cover = tex(256, 512, (q, w, h) => { q.fillStyle = '#e9e5dc'; q.fillRect(0, 0, w, h); q.strokeStyle = '#8fa7b8'; q.lineWidth = 3; for (let y = 10; y < h; y += 28) { q.beginPath(); q.moveTo(0, y); for (let x = 0; x <= w; x += 16) q.lineTo(x, y + Math.sin(x / 16) * 5); q.stroke(); } });
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 0.2) / 0.4, uv.getY(i) / 1.4);
  mk(geo, std(0xffffff, 1, 0, { map: cover }), b, 0, 0, 0);
  for (const s of [-1, 1]) { const leg = box(-0.01, 0.01, 0.1, 1.0, -0.012, 0.008, M.nickel, b); leg.position.x = s * 0.09; leg.rotation.z = s * 0.06; }
  // a little shelf for the iron, beside the board
  const sh = grp(0, 1.9, 0, side); box(-0.13, 0.13, 0, 0.018, 0, 0.16, M.oak, sh); for (const s of [-1, 1]) box(s * 0.1 - 0.008, s * 0.1 + 0.008, -0.08, 0, 0, 0.015, M.brass, sh);
  const iron = grp(0, 0.018, 0.08, sh); iron.rotation.y = 0.3;
  const sole = new THREE.Shape(); sole.moveTo(-0.11, -0.05); sole.lineTo(0.06, -0.05); sole.quadraticCurveTo(0.13, -0.02, 0.14, 0); sole.quadraticCurveTo(0.13, 0.02, 0.06, 0.05); sole.lineTo(-0.11, 0.05); sole.closePath();
  const ig = new THREE.ExtrudeGeometry(sole, { depth: 0.05, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 3 }); ig.rotateX(-Math.PI / 2);
  mk(ig, std(0x2f7fa8, 0.3), iron, 0, 0.01, 0); const plate = mk(new THREE.ExtrudeGeometry(sole, { depth: 0.008, bevelEnabled: false }), M.steel, iron, 0, 0.0, 0); plate.geometry.rotateX(-Math.PI / 2);
  const hdl = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.08, 0.06, 0], [-0.07, 0.11, 0], [0.04, 0.11, 0], [0.07, 0.06, 0]].map(p => new THREE.Vector3(...p))), 16, 0.014, 8), std(0xf2f2f0, 0.4)); iron.add(hdl);
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.1, 0.07, 0], [-0.16, 0.06, 0.02], [-0.18, 0.0, 0.05], [-0.15, -0.1, 0.08], [-0.05, -0.15, 0.06]].map(p => new THREE.Vector3(...p))), 24, 0.004, 6), std(0x2a2b2d, 0.6)); iron.add(cord); }

g.traverse(o => { if (o.isMesh && !o.material.transparent && o.material.side !== THREE.DoubleSide) o.castShadow = o.receiveShadow = true; });
return {};
  } });
