/* The small things that make a room read as a real one, shared by every room page. Call it once the room and everything in
   it are built and before the light is baked (../light.js), so the bake sees them too:

     const dress = window.dressRoom({ THREE, scene, renderer });   ...   every frame: dress.tick(camera)

   It works from the meshes the room marks userData.shell ('wall', 'floor', 'ceiling', 'view' for a window picture):
   - plaster walls get the faint unevenness of trowelled plaster, tiled walls their grout lines in relief;
   - floors get their board seams and grain in relief, and a sheen that is never quite even (worn where people walk);
   - the flat skirting strips become real boards that stand off the wall;
   - a panelled door with its casing and lever, on the first stretch of wall that is clear of furniture and windows
     (the wall nearest the viewer first, near a corner), with a light switch by its latch;
   - sockets along the walls, every few metres, where nothing stands in front of them;
   - a smoke alarm and an air vent on the ceiling.
   Walls face inward only, so the room hides a wall between the camera and the room; tick hides what is fixed to that wall
   with it, and what hangs from the ceiling while the camera is above it. Add ?dress=0 to the address to see a room without. */
window.dressRoom = function ({ THREE, scene, renderer, door = true }) {
  const off = { tick() {} };
  if (/[?&]dress=0/.test(location.search)) return off;
  const aniso = renderer.capabilities.getMaxAnisotropy();
  let seed = 97; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const canvasTex = (w, h, draw, colour) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const std = (color, roughness = 0.6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

  const walls = [], floors = [], ceilings = [], views = [];
  scene.traverse(o => { if (!o.isMesh) return; const s = o.userData.shell;
    if (s === 'wall') walls.push(o); else if (s === 'floor') floors.push(o); else if (s === 'ceiling') ceilings.push(o); else if (s === 'view') views.push(o); });
  if (!walls.length) return off;
  scene.updateMatrixWorld(true);

  // ── surfaces ───────────────────────────────────────────────
  // trowelled plaster: soft cloudy hollows and a fine grit, as a height map (grey, 1.5 m square)
  const plasterBump = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 80, v = rnd() < 0.5 ? 255 : 0;
      for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        gr.addColorStop(0, `rgba(${v},${v},${v},${0.05 + rnd() * 0.06})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } }
    for (let i = 0; i < 26000; i++) { const v = rnd() < 0.5 ? 40 : 220; g.fillStyle = `rgba(${v},${v},${v},${0.05 + rnd() * 0.12})`; g.fillRect(rnd() * w, rnd() * h, 1.2, 1.2); } });
  // the sheen of a floor that is lived on: broad patches a little duller or glossier, and faint scuffs (2 m square)
  const wear = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * h, r = 30 + rnd() * 110, v = rnd() < 0.55 ? 255 : 150;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${v},${v},${v},${0.1 + rnd() * 0.15})`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.lineCap = 'round'; for (let i = 0; i < 140; i++) { const x = rnd() * w, y = rnd() * h, a = rnd() * 7, l = 6 + rnd() * 30;
      g.strokeStyle = `rgba(255,255,255,${0.12 + rnd() * 0.2})`; g.lineWidth = 0.6 + rnd(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
  const size = o => { const p = o.geometry.parameters || {}; return [p.width || 1, p.height || 1]; };
  const seen = new Set();
  const wallMats = []; for (const o of walls) for (const m of [].concat(o.material)) if (!seen.has(m)) { seen.add(m); wallMats.push([m, o]); }
  for (const [m, o] of wallMats) {
    if (!m.isMeshStandardMaterial || m.bumpMap || m.normalMap) continue;
    if (m.map && m.map.image && m.map.image.width > 16) { m.bumpMap = m.map; m.bumpScale = 0.6; }      // a pattern of its own (tiles): its joints in relief
    else { const t = plasterBump.clone(); const [w, h] = size(o); t.repeat.set(w / 1.5, h / 1.5); t.needsUpdate = true; m.bumpMap = t; m.bumpScale = 0.35; }
    m.needsUpdate = true;
  }
  for (const o of floors) for (const m of [].concat(o.material)) {
    if (!m.isMeshStandardMaterial || seen.has(m)) continue; seen.add(m);
    if (m.map && !m.bumpMap) { m.bumpMap = m.map; m.bumpScale = 0.8; }                                // seams and grain in relief
    if (!m.roughnessMap) { const t = wear.clone(), [w, h] = size(o); t.repeat.set(w / 2, h / 2); t.needsUpdate = true; m.roughnessMap = t; m.roughness = Math.min(1, m.roughness * 1.12); }
    m.needsUpdate = true;
  }

  // ── skirting boards with some depth ───────────────────────
  for (const o of walls) for (const s of [...o.children]) {
    const p = s.geometry && s.geometry.parameters;
    if (!s.isMesh || s.geometry.type !== 'PlaneGeometry' || !p || p.height > 0.12 || s.position.y > 0 || s.material.isMeshBasicMaterial) continue;
    s.geometry = new THREE.BoxGeometry(p.width, p.height + 0.012, 0.014); s.position.y += 0.006; s.position.z = 0.007;
    s.castShadow = false; s.receiveShadow = true; s.userData.noCollide = true;
  }

  // ── the walls in world space: where each one is, which way it faces, how wide and tall ──
  const W = walls.map(o => { const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); o.matrixWorld.decompose(p, q, sc);
    const [w, h] = size(o); return { o, p, n: new THREE.Vector3(0, 0, 1).applyQuaternion(q), u: new THREE.Vector3(1, 0, 0).applyQuaternion(q), w: w * sc.x, h: h * sc.y, y0: p.y - h * sc.y / 2, used: [] }; })
    .filter(w => Math.abs(w.n.y) < 0.1);
  // a window picture on a wall: the span it covers along that wall and how low it comes
  for (const v of views) { const c = new THREE.Vector3().setFromMatrixPosition(v.matrixWorld), [vw, vh] = size(v);
    for (const w of W) if (Math.abs(c.clone().sub(w.p).dot(w.n)) < 0.08) { const a = c.clone().sub(w.p).dot(w.u); w.used.push([a - vw / 2 - 0.15, a + vw / 2 + 0.15, c.y - vh / 2]); } }

  // is the stretch of wall from a to b (along it), between heights y0 and y1, clear of anything standing within reach in front of it?
  const blockers = []; scene.traverse(o => { if (o.isMesh && !o.userData.shell && !(o.parent && o.parent.userData.shell) && o.visible && !(o.material && o.material.transparent)) blockers.push(o); });   // not the walls' own skirting and light coves
  const ray = new THREE.Raycaster(), from = new THREE.Vector3(), back = new THREE.Vector3();
  const clear = (w, a, b, y0, y1, reach) => {
    if (w.used.some(([p, q, low]) => p < b && q > a && low < y1)) return false;
    for (let x = a; x <= b + 1e-6; x += Math.max(0.1, (b - a) / 6)) for (let y = y0; y <= y1 + 1e-6; y += Math.max(0.1, (y1 - y0) / 5)) {
      from.copy(w.p).addScaledVector(w.u, x).addScaledVector(w.n, 0.02); from.y = w.y0 + y;
      ray.far = reach; ray.set(from, w.n); if (ray.intersectObjects(blockers, false).length) return false;                   // something standing in front
      from.addScaledVector(w.n, reach); ray.far = reach + 0.019; ray.set(from, back.copy(w.n).negate()); if (ray.intersectObjects(blockers, false).length) return false;   // or built against the wall
    }
    return true;
  };

  const groups = [];   // { g, wall } or { g, ceilingY }
  const onWall = (w, a) => { const g = new THREE.Group(); g.position.copy(w.p).addScaledVector(w.u, a); g.position.y = w.y0;
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(w.u, new THREE.Vector3(0, 1, 0), w.n)); scene.add(g); groups.push({ g, wall: w }); return g; };
  const box = (g, x0, x1, y0, y1, z0, z1, mat, cast = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; };
  const trim = std(0xf6f3ed, 0.42), nickel = std(0xc9c7c1, 0.32, 1), slot = std(0x2a2826, 0.7);
  // a face drawn on the front of a box, the rest of it plain
  const faced = (map, base) => { const f = base.clone(); f.map = map; f.bumpMap = map; f.bumpScale = 1; return [base, base, base, base, f, base]; };

  // ── a door ─────────────────────────────────────────────────
  if (door) {
    const DW = 0.84, DH = 2.03, CW = 0.07, need = DW + 2 * CW + 0.04;
    const order = [...W].sort((p, q) => p.n.z - q.n.z);     // the wall nearest the viewer (facing back into the room) first
    let spot = null;
    for (const w of order) {
      if (w.w < need + 0.3 || w.h < DH + 0.15) continue;
      const half = w.w / 2, cands = [];
      for (let a = -half + 0.15 + need / 2; a <= half - 0.15 - need / 2; a += 0.1) cands.push(a);
      cands.sort((p, q) => (half - Math.abs(p)) - (half - Math.abs(q)));   // near a corner first, as most doors are
      for (const a of cands) if (clear(w, a - need / 2, a + need / 2, 0.05, DH + 0.1, 0.75)) { spot = { w, a }; break; }
      if (spot) break;
    }
    if (spot) {
      const { w, a } = spot, g = onWall(w, a), hx = a > 0 ? 1 : -1;          // hinged on the side towards the corner (+1: the +x side)
      w.used.push([a - need / 2 - 0.02, a + need / 2 + 0.02, 0]);
      const leafMap = canvasTex(256, 620, (c, cw, ch) => { c.fillStyle = '#f1eee8'; c.fillRect(0, 0, cw, ch);
        for (const [y0, y1] of [[44, 286], [330, 576]]) { c.fillStyle = '#c9c4ba'; c.fillRect(38, y0, cw - 76, y1 - y0); c.fillStyle = '#fbf9f5'; c.fillRect(44, y0 + 6, cw - 88, y1 - y0 - 12);
          c.fillStyle = '#e4e0d8'; c.fillRect(54, y0 + 16, cw - 108, y1 - y0 - 32); c.fillStyle = '#f1eee8'; c.fillRect(58, y0 + 20, cw - 116, y1 - y0 - 40); } }, true);
      leafMap.wrapS = leafMap.wrapT = THREE.ClampToEdgeWrapping;
      const paint = std(0xffffff, 0.5);
      box(g, -DW / 2 - 0.005, DW / 2 + 0.005, 0, DH + 0.005, 0.001, 0.003, std(0x3a3631, 0.9), false);        // the shadowy gap round the leaf
      box(g, -DW / 2, DW / 2, 0.008, DH, 0.003, 0.038, faced(leafMap, paint), false);   // flat against the wall: no shadow of its own (it only speckled its edges)
      for (const s of [-1, 1]) box(g, s * (DW / 2 + 0.005), s * (DW / 2 + 0.005 + CW), 0, DH + 0.005 + CW, 0, 0.02, trim, false);   // casing, both sides
      box(g, -DW / 2 - 0.005 - CW, DW / 2 + 0.005 + CW, DH + 0.005, DH + 0.005 + CW, 0, 0.02, trim, false);
      const lx = -hx * (DW / 2 - 0.065);                                      // the lever, on the latch side
      const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.01, 32), nickel); rose.rotation.x = Math.PI / 2; rose.position.set(lx, 0.98, 0.043); rose.castShadow = true; g.add(rose);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.055, 16), nickel); neck.rotation.x = Math.PI / 2; neck.position.set(lx, 0.98, 0.07); neck.castShadow = true; g.add(neck);
      box(g, hx > 0 ? lx - 0.006 : lx - 0.12, hx > 0 ? lx + 0.12 : lx + 0.006, 0.971, 0.989, 0.086, 0.104, nickel);   // pointing back from the latch edge
      for (const y of [0.25, 1.75]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 12), nickel); k.position.set(hx * (DW / 2 + 0.002), y, 0.035); g.add(k); }   // hinge knuckles
      // a light switch on the wall beside the latch side
      const sa = a - hx * (need / 2 + 0.12);
      if (Math.abs(sa) < w.w / 2 - 0.1 && clear(w, sa - 0.05, sa + 0.05, 1.1, 1.3, 0.1)) {
        const sw = onWall(w, sa), plateMap = canvasTex(64, 104, (c, cw, ch) => { c.fillStyle = '#f7f5f0'; c.fillRect(0, 0, cw, ch); c.fillStyle = '#d9d5cc'; c.fillRect(17, 21, 30, 62); c.fillStyle = '#fbfaf7'; c.fillRect(19, 23, 26, 58); }, true);
        plateMap.wrapS = plateMap.wrapT = THREE.ClampToEdgeWrapping;
        box(sw, -0.036, 0.036, 1.143, 1.257, 0, 0.007, faced(plateMap, trim), false);
        box(sw, -0.014, 0.014, 1.172, 1.228, 0.006, 0.011, trim, false).rotation.x = -0.06;   // the rocker, pressed at the top
        w.used.push([sa - 0.1, sa + 0.1, 1.1]);
      }
    }
  }

  // ── sockets: a duplex outlet a foot off the floor every few metres, wherever there is room ──
  const outletMap = canvasTex(64, 64, (c, cw, ch) => { c.fillStyle = '#f7f5f0'; c.fillRect(0, 0, cw, ch);
    for (const y of [16, 44]) { c.fillStyle = '#e2ded5'; c.beginPath(); c.roundRect(18, y - 10, 28, 20, 7); c.fill(); c.fillStyle = '#3a3733';
      c.fillRect(25, y - 6, 2.5, 8); c.fillRect(37, y - 6, 2.5, 8); c.beginPath(); c.arc(32, y + 5, 2.4, 0, 7); c.fill(); } }, true);
  outletMap.wrapS = outletMap.wrapT = THREE.ClampToEdgeWrapping;
  const outletMat = faced(outletMap, trim);
  for (const w of W) {
    const half = w.w / 2, n = Math.max(1, Math.round(w.w / 2.6));
    for (let i = 0; i < n; i++) {
      let a = -half + w.w * (i + 0.5) / n; const tries = [0, 0.3, -0.3, 0.6, -0.6];
      const ok = tries.map(d => a + d).find(x => Math.abs(x) < half - 0.25 && clear(w, x - 0.05, x + 0.05, 0.27, 0.35, 0.12));
      if (ok === undefined) continue;
      const g = onWall(w, ok); box(g, -0.036, 0.036, 0.264, 0.336, 0, 0.007, outletMat, false); w.used.push([ok - 0.05, ok + 0.05, 0.27]);
    }
  }

  // ── on the ceiling: a smoke alarm in the middle and a supply-air vent near the wall facing the viewer ──
  for (const c of ceilings) {
    const p = new THREE.Vector3().setFromMatrixPosition(c.matrixWorld), [cw, cd] = size(c), y = p.y, g = new THREE.Group(); scene.add(g); groups.push({ g, ceilingY: y - 0.05 });
    const lamps = []; scene.traverse(o => { if (o.isMesh && o.geometry.type === 'CircleGeometry' && o.material.isMeshBasicMaterial) { const q = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); if (Math.abs(q.y - y) < 0.08) lamps.push(q); } });
    const free = (x, z, r) => !lamps.some(q => Math.hypot(q.x - x, q.z - z) < r);
    let sx = p.x, sz = p.z; for (const [dx, dz] of [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0.6, 0.6], [-0.6, -0.6]]) if (free(p.x + dx, p.z + dz, 0.35)) { sx = p.x + dx; sz = p.z + dz; break; }
    const alarm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.034, 40), std(0xf4f2ee, 0.55)); alarm.position.set(sx, y - 0.017, sz); g.add(alarm);
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.003, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 1.6, 0.3) })); led.rotation.x = Math.PI / 2; led.position.set(sx + 0.03, y - 0.0345, sz); g.add(led);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.002, 6, 40), std(0xdedbd4, 0.6)); ring.rotation.x = Math.PI / 2; ring.position.set(sx, y - 0.034, sz); g.add(ring);
    const ventMap = canvasTex(128, 128, (q, w, h) => { q.fillStyle = '#ecebe7'; q.fillRect(0, 0, w, h); q.fillStyle = '#d4d2cc'; q.fillRect(10, 10, w - 20, h - 20);
      for (let i = 0; i < 12; i++) { q.fillStyle = '#8d8b86'; q.fillRect(16, 16 + i * 8.2, w - 32, 4); q.fillStyle = '#f6f5f2'; q.fillRect(16, 20 + i * 8.2, w - 32, 1.5); } }, true);
    ventMap.wrapS = ventMap.wrapT = THREE.ClampToEdgeWrapping;
    const vz = p.z + cd / 2 - 0.45, vx = free(p.x, vz, 0.4) ? p.x : p.x + 0.8;
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.3), [trim, trim, trim, (() => { const f = trim.clone(); f.map = ventMap; f.bumpMap = ventMap; f.bumpScale = 1.5; return f; })(), trim, trim]);
    vent.position.set(vx, y - 0.006, vz); g.add(vent);
    g.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.userData.noCollide = true; } });
  }
  for (const { g } of groups) g.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.userData.noCollide = true; } });   // all of it sits against a wall or the ceiling
  scene.updateMatrixWorld(true);

  const v = new THREE.Vector3(), d = new THREE.Vector3();
  return {
    tick(camera) {
      const c = camera.getWorldPosition(v);
      for (const { g, wall, ceilingY } of groups) g.visible = wall ? d.subVectors(c, wall.p).dot(wall.n) > 0 : c.y < ceilingY;
    },
  };
};
