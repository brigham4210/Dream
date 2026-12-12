/* The den itself: warm white plaster walls, a wide-plank light oak floor, a ceiling with recessed lights, a big black-framed
   window on the right wall looking out on a garden, and an olive tree in a clay pot in the corner beside it.
   buildDenRoom({ THREE, scene, renderer, kit }) builds it around x = 0 (y up, +z towards you, metres).
   Walls face inward only, so a wall between the camera and the room simply disappears. */
window.buildDenRoom = function ({ THREE, scene, renderer, kit }) {
  const HX = 4, ZB = -3, ZF = 4.4, RH = 2.8, ZC = (ZB + ZF) / 2, DZ = ZF - ZB;
  const room = new THREE.Group(); scene.add(room);
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const { std, M, tools, shadows } = kit;
  const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
  let seed = 41; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  const wallMat = std(0xffffff, 0.95, 0, { emissive: 0xffffff, emissiveIntensity: 0.14, map: tex(8, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fbf8f2'); gr.addColorStop(0.15, '#efe9df'); gr.addColorStop(0.75, '#e2dacd'); gr.addColorStop(1, '#c9bfb0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) });
  wallMat.emissiveMap = wallMat.map;
  const skirt = std(0xf3eee6, 0.6);
  const wall = (w, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, RH), wallMat); m.position.set(x, RH / 2, z); m.rotation.y = ry; m.receiveShadow = true; m.userData.shell = 'wall'; room.add(m);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.09), skirt); s.position.set(0, -RH / 2 + 0.045, 0.004); m.add(s); return m; };
  wall(2 * HX, 0, ZB, 0); wall(2 * HX, 0, ZF, Math.PI); wall(DZ, -HX, ZC, Math.PI / 2); wall(DZ, HX, ZC, -Math.PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX, DZ), std(0xf6f3ee, 1, 0, { emissive: 0xffffff, emissiveIntensity: 0.4 })); ceil.rotation.x = Math.PI / 2; ceil.userData.shell = 'ceiling'; ceil.position.set(0, RH, ZC); room.add(ceil);
  for (const z of [-1.2, 1.0, 3.2]) for (const x of [-2.6, 0, 2.6]) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.06, 32), glow(3.2, 3, 2.7)); p.rotation.x = Math.PI / 2; p.position.set(x, RH - 0.01, z); room.add(p); }

  // wide planks of pale oak, laid front to back
  const floorTex = tex(1024, 1024, (g, w, h) => {
    const cols = 6, cw = w / cols;
    for (let c = 0; c < cols; c++) { const off = rnd() * h; for (let k = 0; k < 2; k++) {
      const y = (off + k * h / 2) % h; g.fillStyle = `hsl(${33 + rnd() * 5}, ${30 + rnd() * 8}%, ${72 + rnd() * 6}%)`;
      for (const oy of [-h, 0]) g.fillRect(c * cw, y + oy, cw, h / 2);
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(120,80,40,${0.03 + rnd() * 0.05})`; const gx = c * cw + rnd() * cw, gy = y + rnd() * h / 2, gl = 80 + rnd() * 260; for (const oy of [-h, 0, h]) g.fillRect(gx, gy + oy, 1.5, Math.min(gl, y + h / 2 - gy)); }
      g.fillStyle = 'rgba(70,45,20,.22)'; for (const oy of [-h, 0]) g.fillRect(c * cw, y + oy, cw, 2); }
      g.fillStyle = 'rgba(70,45,20,.2)'; g.fillRect(c * cw, 0, 2, h); } });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(2 * HX / 1.3, DZ / 2.6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX, DZ), std(0xffffff, 0.42, 0, { map: floorTex })); floor.rotation.x = -Math.PI / 2; floor.userData.shell = 'floor'; floor.position.set(0, 0, ZC); floor.receiveShadow = true; room.add(floor);

  // the big window: a garden in daylight behind three tall black-framed panes, set into a deep plaster reveal
  const WZ = 1.55, WW = 2.5, Y0 = 0.32, Y1 = 2.52, WH = Y1 - Y0;
  const view = tex(1024, 900, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.62); sky.addColorStop(0, '#9cc3e4'); sky.addColorStop(1, '#e4eef2'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(255,255,255,.55)'; const cx = rnd() * w, cy = 60 + rnd() * 220; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(cx + (k - 3) * 30, cy + Math.sin(k) * 8, 50 + rnd() * 30, 18 + rnd() * 10, 0, 0, 7); g.fill(); } }
    g.fillStyle = '#a9b9a1'; g.beginPath(); g.moveTo(0, h * 0.58); for (let x = 0; x <= w; x += 32) g.lineTo(x, h * 0.55 - Math.sin(x / 170) * 26 - Math.sin(x / 61) * 8); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.fillStyle = '#7f9a6c'; g.fillRect(0, h * 0.66, w, h); g.fillStyle = '#8eab78'; g.fillRect(0, h * 0.8, w, h);
    for (let i = 0; i < 14; i++) { const x = rnd() * w, y = h * (0.6 + rnd() * 0.08), r = 24 + rnd() * 40; g.fillStyle = '#5b6f47'; g.fillRect(x - 3, y, 6, r * 0.9);
      g.fillStyle = `hsl(${88 + rnd() * 20}, 25%, ${30 + rnd() * 10}%)`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(WW, WH), new THREE.MeshBasicMaterial({ map: view, color: new THREE.Color(1.15, 1.15, 1.12) }));
  pane.position.set(HX - 0.002, (Y0 + Y1) / 2, WZ); pane.rotation.y = -Math.PI / 2; pane.userData.shell = 'view'; room.add(pane);   // the house swaps this picture for a real window
  { const w = new THREE.Group(); w.position.set(HX, 0, WZ); w.rotation.y = -Math.PI / 2; room.add(w); const { box } = tools(w), D = 0.16;
    box(-WW / 2 - 0.02, WW / 2 + 0.02, Y0 - 0.03, Y0, 0, D + 0.03, M.oak);                       // oak sill
    box(-WW / 2 - 0.02, WW / 2 + 0.02, Y1, Y1 + 0.01, 0, D, M.plaster);
    for (const s of [-1, 1]) box(s * WW / 2, s * (WW / 2 + 0.02), Y0, Y1, 0, D, M.plaster);
    const f = 0.03, frame = std(0x202022, 0.5, 0.4);
    box(-WW / 2, WW / 2, Y0, Y0 + f, 0.02, 0.06, frame); box(-WW / 2, WW / 2, Y1 - f, Y1, 0.02, 0.06, frame);
    for (const x of [-WW / 2, -WW / 6, WW / 6, WW / 2]) box(x - f / 2, x + f / 2, Y0, Y1, 0.02, 0.06, frame);
    box(-WW / 2, WW / 2, 2.0, 2.02, 0.025, 0.055, frame);
    shadows(w); }
  // daylight from the window: a soft wash across the floor
  const day = new THREE.SpotLight(0xfff3df, 7, 9, 0.9, 0.8, 1.2); day.position.set(HX + 1.2, 2.6, WZ); day.target.position.set(0.5, 0, WZ - 0.3); room.add(day, day.target);

  // an olive tree in a big clay pot, in the corner past the window
  { const t = new THREE.Group(); t.position.set(HX - 0.45, 0, ZF - 0.7); room.add(t); const { mk, tube } = tools(t);
    mk(new THREE.CylinderGeometry(0.27, 0.2, 0.5, 40), M.clay, t, 0, 0.25, 0); mk(new THREE.CircleGeometry(0.25, 32), std(0x3b2c20, 1), t, 0, 0.47, 0).rotation.x = -Math.PI / 2;
    const bark = std(0x6d5f4f, 0.9);
    tube([0, 0.45, 0], [0.04, 1.2, 0.02], 0.035, bark, t); tube([0.04, 1.2, 0.02], [-0.18, 1.75, 0.05], 0.022, bark, t); tube([0.04, 1.2, 0.02], [0.22, 1.85, -0.04], 0.022, bark, t); tube([0.04, 1.3, 0.02], [0.05, 2.05, 0.1], 0.018, bark, t);
    const olive = std(0x8a9a72, 0.75, 0, { side: THREE.DoubleSide }), leaf = new THREE.CircleGeometry(1, 8); leaf.scale(0.22, 1, 1);
    for (const [cx, cy, cz, r] of [[-0.18, 1.85, 0.05, 0.36], [0.22, 1.95, -0.04, 0.38], [0.05, 2.15, 0.1, 0.34], [0.02, 1.6, 0, 0.3]])
      for (let i = 0; i < 70; i++) { const l = new THREE.Mesh(leaf, olive); l.scale.setScalar(0.045 + rnd() * 0.02); const a = rnd() * 7, b = Math.acos(2 * rnd() - 1), rr = r * Math.cbrt(rnd());
        l.position.set(cx + rr * Math.sin(b) * Math.cos(a), cy + rr * Math.cos(b) * 0.7, cz + rr * Math.sin(b) * Math.sin(a)); l.rotation.set(rnd() * 3, rnd() * 6, rnd() * 3); t.add(l); }
    shadows(t); }

  return { room, RH, HX, ZB, ZF, resize() {} };
};
