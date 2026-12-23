/* The laundry and mudroom itself: plaster walls, a black-and-white checkerboard tile floor with a floor drain, a rubber mat
   in front of the machines, and a skylight in the ceiling (the room has no outside wall, so the daylight comes from above).
   buildLaundryRoom({ THREE, scene, renderer, house }) builds it around x = 0 (y up, +z towards you, metres).
   Looking in from the kitchen door: the machines' wall (the office behind it) is at the back, the door to the garage on the left,
   the mudroom bench on the right, the kitchen door in the front wall. With house: true it leaves out what the house brings
   itself (the two doors and the painted sky over the skylight: the real sky is outside).
   Walls face inward only, so a wall between the camera and the room simply disappears. */
window.buildLaundryRoom = function ({ THREE, scene, renderer, house = false }) {
  const HX = 1.6224, ZB = -1.47, ZF = 1.47, RH = 2.7, DZ = ZF - ZB, ZC = (ZB + ZF) / 2;
  // the skylight, a 2 by 3½ ft opening (in the plan: x 58.5 to 60.5 ft, y 26.5 to 30 ft); the shaft rises 25 cm to the glass
  const SKY = { x0: -0.9144, x1: -0.3048, z0: -0.3048, z1: 0.762, up: 0.25 };
  const room = new THREE.Group(); scene.add(room);
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const std = (color, roughness = 0.7, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
  let seed = 41; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const add = (geo, mat, x, y, z, parent = room) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const box = (x0, x1, y0, y1, z0, z1, mat, parent = room) => add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, parent);

  // ── walls ──
  const wallMat = std(0xffffff, 0.94, 0, { emissive: 0xffffff, emissiveIntensity: 0.16, map: tex(8, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.1, '#ecebe6'); gr.addColorStop(0.7, '#dedcd5'); gr.addColorStop(1, '#bfbcb3'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) });
  wallMat.emissiveMap = wallMat.map;
  const skirt = std(0xf4f2ee, 0.6);
  const walls = [];
  const wall = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, RH), wallMat); m.position.set(x, RH / 2, z); m.rotation.y = ry; m.receiveShadow = m.castShadow = true; m.userData.shell = 'wall'; room.add(m); walls.push(m);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.1), skirt); s.position.set(0, -RH / 2 + 0.05, 0.004); m.add(s); };
  wall(2 * HX, 0, ZB, 0); wall(2 * HX, 0, ZF, Math.PI); wall(DZ, -HX, ZC, Math.PI / 2); wall(DZ, HX, ZC, -Math.PI / 2);

  // ── the ceiling, with the skylight's opening cut out of it (an alpha map, so it stays one even sheet for the light bake) ──
  const holeMap = (() => { const W = 512, H = Math.round(512 * DZ / (2 * HX)), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#000';
    const px = x => (x + HX) / (2 * HX) * W, py = z => (ZF - z) / DZ * H;          // the canvas top is the front of the room
    g.fillRect(px(SKY.x0), py(SKY.z1), px(SKY.x1) - px(SKY.x0), py(SKY.z0) - py(SKY.z1));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t; })();
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX, DZ), std(0xf4f4f2, 1, 0, { emissive: 0xffffff, emissiveIntensity: 0.45, alphaMap: holeMap, alphaTest: 0.5 }));
  ceil.rotation.x = Math.PI / 2; ceil.userData.shell = 'ceiling'; ceil.position.set(0, RH, ZC); ceil.castShadow = true; room.add(ceil);

  // ── the skylight: a short white shaft, a slim frame and the glass; over it a painted sky (the real one outside, in the house) ──
  const sky = new THREE.Group(); sky.userData.ceilingFix = true; room.add(sky);
  const shaftMat = std(0xf2f1ee, 0.95, 0, { emissive: 0xffffff, emissiveIntensity: 0.25 });
  const sw = SKY.x1 - SKY.x0, sd = SKY.z1 - SKY.z0, sx = (SKY.x0 + SKY.x1) / 2, sz = (SKY.z0 + SKY.z1) / 2, sy = RH + SKY.up / 2;
  for (const [w, x, z, ry] of [[sw, sx, SKY.z0, 0], [sw, sx, SKY.z1, Math.PI], [sd, SKY.x0, sz, Math.PI / 2], [sd, SKY.x1, sz, -Math.PI / 2]]) {
    const p = add(new THREE.PlaneGeometry(w, SKY.up), shaftMat, x, sy, z, sky); p.rotation.y = ry; p.castShadow = p.receiveShadow = true; }
  const frame = std(0xf7f6f3, 0.4), fy = RH + SKY.up - 0.03;
  box(SKY.x0, SKY.x1, fy, fy + 0.03, SKY.z0, SKY.z0 + 0.035, frame, sky); box(SKY.x0, SKY.x1, fy, fy + 0.03, SKY.z1 - 0.035, SKY.z1, frame, sky);
  box(SKY.x0, SKY.x0 + 0.035, fy, fy + 0.03, SKY.z0, SKY.z1, frame, sky); box(SKY.x1 - 0.035, SKY.x1, fy, fy + 0.03, SKY.z0, SKY.z1, frame, sky);
  const pane = box(SKY.x0 + 0.03, SKY.x1 - 0.03, fy + 0.012, fy + 0.018, SKY.z0 + 0.03, SKY.z1 - 0.03, new THREE.MeshPhysicalMaterial({ color: 0xe6f1f5, roughness: 0.04, transparent: true, opacity: 0.16, depthWrite: false }), sky);
  pane.userData.through = true;
  // the casing where the shaft meets the ceiling
  for (const [x0, x1, z0, z1] of [[SKY.x0 - 0.05, SKY.x1 + 0.05, SKY.z0 - 0.05, SKY.z0], [SKY.x0 - 0.05, SKY.x1 + 0.05, SKY.z1, SKY.z1 + 0.05], [SKY.x0 - 0.05, SKY.x0, SKY.z0, SKY.z1], [SKY.x1, SKY.x1 + 0.05, SKY.z0, SKY.z1]])
    box(x0, x1, RH - 0.014, RH, z0, z1, frame, sky);
  if (!house) {
    const skyTex = tex(64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fc3e6'); gr.addColorStop(0.6, '#c3daee'); gr.addColorStop(1, '#e6eff5'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(w * 0.3, h * 0.7, 26, 14, 0.2, 0, 7); g.fill(); });
    const s = add(new THREE.PlaneGeometry(sw, sd), new THREE.MeshBasicMaterial({ map: skyTex, color: new THREE.Color(1.6, 1.6, 1.6) }), sx, RH + SKY.up + 0.02, sz, sky); s.rotation.x = Math.PI / 2;
  }
  // for the light bake, the opening is a window looking at the sky (invisible: the shaft and glass are what you see)
  const view = add(new THREE.PlaneGeometry(sw, sd), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), sx, RH - 0.004, sz);
  view.rotation.x = Math.PI / 2; view.userData.shell = 'view'; view.userData.through = true; view.userData.noCollide = true;

  // ── the floor: 30 cm tiles in black and white, each a little different, with pale grout ──
  const floorTex = tex(1024, 1024, (g, w, h) => { const n = 4, s = w / n; g.fillStyle = '#c9c6bf'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const dark = (i + j) % 2, x = i * s + 3, y = j * s + 3, gr = g.createLinearGradient(x, y, x + s, y + s);
      if (dark) { const l = 13 + rnd() * 4; gr.addColorStop(0, `hsl(220, 4%, ${l + 2}%)`); gr.addColorStop(1, `hsl(220, 4%, ${l - 2}%)`); }
      else { const l = 91 + rnd() * 3; gr.addColorStop(0, `hsl(40, 12%, ${l + 1}%)`); gr.addColorStop(1, `hsl(40, 10%, ${l - 3}%)`); }
      g.fillStyle = gr; g.fillRect(x, y, s - 6, s - 6);
      for (let k = 0; k < 220; k++) { g.fillStyle = dark ? `rgba(255,255,255,${0.02 + rnd() * 0.04})` : `rgba(90,85,75,${0.02 + rnd() * 0.05})`; g.fillRect(x + rnd() * (s - 8), y + rnd() * (s - 8), 2, 2); } } });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(2 * HX / 1.2, DZ / 1.2); floorTex.offset.set(0.04, 0.1);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX, DZ), std(0xffffff, 0.22, 0, { map: floorTex })); floor.rotation.x = -Math.PI / 2; floor.userData.shell = 'floor'; floor.position.set(0, 0, ZC); floor.receiveShadow = true; room.add(floor);

  // a round floor drain: a stainless grate with slots, set in a ring
  const grate = tex(128, 128, (g, w, h) => { g.fillStyle = '#b9bcbf'; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill(); g.fillStyle = '#26282a';
    for (let r = 14; r < 56; r += 10) for (let a = 0; a < 6.28; a += 0.5) { g.save(); g.translate(64, 64); g.rotate(a + r * 0.1); g.fillRect(r, -1.8, 6, 3.6); g.restore(); } });
  const drain = add(new THREE.CircleGeometry(0.065, 40), std(0xffffff, 0.3, 1, { map: grate, transparent: true }), 0.3, 0.0025, 0.32); drain.rotation.x = -Math.PI / 2;
  const ring = add(new THREE.TorusGeometry(0.068, 0.005, 6, 40), std(0xc9ccd0, 0.3, 1), 0.3, 0.0015, 0.32); ring.rotation.x = Math.PI / 2;
  drain.userData.noCollide = ring.userData.noCollide = true;

  // a ribbed rubber mat in front of the washer and the dryer
  const ribs = tex(256, 256, (g, w, h) => { g.fillStyle = '#2d2e30'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = '#3a3b3e'; g.fillRect(0, y, w, 4); }
    g.fillStyle = '#26272a'; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6); });
  const mat = box(-0.42, 0.98, 0, 0.011, -0.6, -0.08, std(0xffffff, 0.9, 0, { map: ribs, bumpMap: ribs, bumpScale: 1.5 })); mat.receiveShadow = true; mat.userData.noCollide = true;

  // ── the two doors (the house makes its own): to the kitchen in the front wall, to the garage on the left ──
  if (!house) {
    const trim = std(0xf6f3ed, 0.42), nickel = std(0xc9c7c1, 0.32, 1), paint = std(0xffffff, 0.5);
    const door = (x, z, ry, hinge, panels) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.userData.wallNormal = new THREE.Vector3(Math.sin(ry), 0, Math.cos(ry)); room.add(g);
      const DW = 0.84, DH = 2.03, CW = 0.07, b = (x0, x1, y0, y1, z0, z1, m) => { const o = box(x0, x1, y0, y1, z0, z1, m, g); o.receiveShadow = true; return o; };
      const leafMap = tex(256, 620, (c, cw, ch) => { c.fillStyle = '#f1eee8'; c.fillRect(0, 0, cw, ch);
        if (panels) for (const [y0, y1] of [[44, 286], [330, 576]]) { c.fillStyle = '#c9c4ba'; c.fillRect(38, y0, cw - 76, y1 - y0); c.fillStyle = '#fbf9f5'; c.fillRect(44, y0 + 6, cw - 88, y1 - y0 - 12);
          c.fillStyle = '#e4e0d8'; c.fillRect(54, y0 + 16, cw - 108, y1 - y0 - 32); c.fillStyle = '#f1eee8'; c.fillRect(58, y0 + 20, cw - 116, y1 - y0 - 40); } });
      const face = paint.clone(); face.map = leafMap;
      b(-DW / 2 - 0.005, DW / 2 + 0.005, 0, DH + 0.005, 0.001, 0.003, std(0x3a3631, 0.9));
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(DW, DH - 0.008, 0.035), [paint, paint, paint, paint, face, paint]); leaf.position.set(0, 0.008 + (DH - 0.008) / 2, 0.0205); g.add(leaf);
      for (const s of [-1, 1]) b(s * (DW / 2 + 0.005), s * (DW / 2 + 0.005 + CW), 0, DH + 0.005 + CW, 0, 0.02, trim);
      b(-DW / 2 - 0.005 - CW, DW / 2 + 0.005 + CW, DH + 0.005, DH + 0.005 + CW, 0, 0.02, trim);
      const lx = -hinge * (DW / 2 - 0.065);
      const rose = add(new THREE.CylinderGeometry(0.028, 0.028, 0.01, 32), nickel, lx, 0.98, 0.043, g); rose.rotation.x = Math.PI / 2;
      const neck = add(new THREE.CylinderGeometry(0.009, 0.009, 0.055, 16), nickel, lx, 0.98, 0.07, g); neck.rotation.x = Math.PI / 2;
      b(hinge > 0 ? lx - 0.006 : lx - 0.12, hinge > 0 ? lx + 0.12 : lx + 0.006, 0.971, 0.989, 0.086, 0.104, nickel);
      if (!panels) { const bolt = add(new THREE.CylinderGeometry(0.03, 0.03, 0.014, 32), nickel, lx, 1.12, 0.045, g); bolt.rotation.x = Math.PI / 2;   // the garage door locks with a deadbolt too
        b(lx - 0.004, lx + 0.004, 1.105, 1.135, 0.052, 0.062, nickel); }
      for (const y of [0.25, 1.0, 1.75]) add(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 12), nickel, hinge * (DW / 2 + 0.002), y, 0.035, g);
      g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
    };
    door(0.611, ZF, Math.PI, -1, true);                // to the kitchen: hinged on the bench side
    door(-HX, 0.152, Math.PI / 2, -1, false);          // to the garage: a plain fire-rated slab with a deadbolt
  }

  return { room, RH, HX, ZB, ZF, SKY };
};
