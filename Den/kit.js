/* Shared bits for the den: the materials everything is made of (light oak, cream bouclé, travertine, caramel leather,
   linen, brass, black steel) and a few small builders (boxes, rods, tubes between two points, soft rounded blocks,
   a squash that goes down and comes back). denKit(THREE) makes them once. */
window.denKit = (() => { let K = null; return THREE => K || (K = make(THREE));
function make(THREE) {
  const std = (color, roughness = 0.6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const rand = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const rnd = rand(19), Y = new THREE.Vector3(0, 1, 0);

  // a block w × h × d with every edge rounded by r, centred on its middle
  const softGeo = (w, h, d, r) => { r = Math.max(0.002, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
    const a = w / 2 - r, b = h / 2 - r, c = Math.min(a, b) * 0.35, s = new THREE.Shape();
    s.moveTo(-a + c, -b); s.lineTo(a - c, -b); s.quadraticCurveTo(a, -b, a, -b + c); s.lineTo(a, b - c); s.quadraticCurveTo(a, b, a - c, b);
    s.lineTo(-a + c, b); s.quadraticCurveTo(-a, b, -a, b - c); s.lineTo(-a, -b + c); s.quadraticCurveTo(-a, -b, -a + c, -b);
    const dep = Math.max(0.001, d - 2 * r), geo = new THREE.ExtrudeGeometry(s, { depth: dep, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 5, curveSegments: 6 });
    geo.translate(0, 0, -dep / 2); geo.computeVertexNormals(); return geo; };

  const tools = g => {
    const mk = (geo, mat, parent = g, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
    const box = (x0, x1, y0, y1, z0, z1, mat, parent = g) => mk(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, parent, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const soft = (x0, x1, y0, y1, z0, z1, r, mat, parent = g) => mk(softGeo(x1 - x0, y1 - y0, z1 - z0, r), mat, parent, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const cyl = (r, h, mat, x, y, z, parent = g, seg = 32) => mk(new THREE.CylinderGeometry(r, r, h, seg), mat, parent, x, y, z);
    const rod = (r, len, mat, x, y, z, parent = g, seg = 24) => mk(new THREE.CylinderGeometry(r, r, len, seg).rotateZ(Math.PI / 2), mat, parent, x, y, z);
    const tube = (a, b, r, mat, parent = g, seg = 12) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = mk(new THREE.CylinderGeometry(r, r, A.distanceTo(B), seg), mat, parent);
      m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(Y, B.clone().sub(A).normalize()); return m; };
    const grp = (x = 0, y = 0, z = 0, parent = g) => { const o = new THREE.Group(); o.position.set(x, y, z); parent.add(o); return o; };
    return { mk, box, soft, cyl, rod, tube, grp };
  };

  /* -------------------------------------------------------------- materials */
  const grain = (base, line, n = 70, w = 256, h = 512) => tex(w, h, (x, W, H) => { x.fillStyle = base; x.fillRect(0, 0, W, H);
    for (let i = 0; i < n; i++) { x.strokeStyle = line.replace('A', (0.04 + rnd() * 0.1).toFixed(3)); x.lineWidth = 0.6 + rnd() * 1.8; x.beginPath(); const x0 = rnd() * W;
      x.moveTo(x0, 0); x.bezierCurveTo(x0 + 10 - rnd() * 20, H / 3, x0 + 12 - rnd() * 24, 2 * H / 3, x0 + 8 - rnd() * 16, H); x.stroke(); } });
  const oak = grain('#d6b98f', 'rgba(140,95,50,A)');
  const noisy = (base, spots, n, size, w = 512) => { const t = tex(w, w, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H);
    for (let i = 0; i < n; i++) { g.fillStyle = spots[(rnd() * spots.length) | 0]; const s = size * (0.5 + rnd()); g.beginPath(); g.arc(rnd() * W, rnd() * H, s, 0, 7); g.fill(); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const boucle = noisy('#e9e2d4', ['rgba(255,255,255,.55)', 'rgba(170,150,120,.22)', 'rgba(120,100,80,.12)'], 9000, 2.2);
  boucle.repeat.set(3, 3);
  const travertine = tex(512, 512, (g, W, H) => { g.fillStyle = '#ddcfb6'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${150 + rnd() * 40},${125 + rnd() * 30},${90 + rnd() * 30},${0.05 + rnd() * 0.1})`; g.fillRect(0, rnd() * H, W, 1 + rnd() * 6); }
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(120,95,60,${0.1 + rnd() * 0.2})`; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 1 + rnd() * 5, 0.6 + rnd() * 1.2, 0, 0, 7); g.fill(); } });
  const leather = noisy('#9a6436', ['rgba(255,220,170,.035)', 'rgba(60,30,10,.04)'], 6000, 1.6);
  const linen = tex(256, 256, (g, W, H) => { g.fillStyle = '#ece4d4'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < W; i += 2) { g.fillStyle = `rgba(150,130,100,${0.03 + rnd() * 0.05})`; g.fillRect(i, 0, 1, H); g.fillRect(0, i, W, 1); } });
  linen.wrapS = linen.wrapT = THREE.RepeatWrapping;

  const M = {
    oak: std(0xffffff, 0.5, 0, { map: oak }),
    oakDark: std(0xb89a74, 0.55, 0, { map: oak }),
    boucle: std(0xffffff, 0.98, 0, { map: boucle }),
    travertine: std(0xffffff, 0.55, 0, { map: travertine }),
    leather: std(0xffffff, 0.48, 0, { map: leather }),
    linen: std(0xffffff, 0.9, 0, { map: linen }),
    plaster: std(0xf1ebe1, 0.9),
    ceramic: std(0xf2ede4, 0.35), clay: std(0xc58f68, 0.8), stone: std(0x8d877d, 0.7),
    brass: std(0xc9a252, 0.3, 1), steel: std(0xb9bcc0, 0.35, 1), black: std(0x1c1c1d, 0.5, 0.3),
    leaf: std(0x5d7348, 0.7, 0, { side: THREE.DoubleSide }),
    unseen: new THREE.MeshBasicMaterial({ visible: false }),
  };

  // everything in a group throws and takes shadows, except see-through and unseen things
  const shadows = g => g.traverse(o => { if (o.isMesh && o.material.visible && !o.material.transparent && !o.userData.noShadow) o.castShadow = o.receiveShadow = true; });
  // reps: add(secs, apply, done) returns a function that starts one go; apply(k) is called with k going 0 → 1 → 0
  const reps = () => { const list = [];
    const add = (secs, apply, done) => { const r = { t: -1 }; list.push(r); r.step = dt => { r.t += dt / secs; if (r.t >= 1) { r.t = -1; apply(0); if (done) done(); } else apply(0.5 - 0.5 * Math.cos(2 * Math.PI * r.t)); };
      return () => { if (r.t < 0) r.t = 0; }; };
    return { add, tick: dt => { for (const r of list) if (r.t >= 0) r.step(dt); } }; };
  // a small leafy plant: a stem with flat leaves, for pots on shelves and the floor
  const plant = (parent, x, y, z, h, n = 14, seed = 5) => { const r = rand(seed), p = new THREE.Group(); p.position.set(x, y, z); parent.add(p);
    const leaf = new THREE.CircleGeometry(1, 12); leaf.scale(0.35, 1, 1); leaf.translate(0, 1, 0);
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, t = 0.4 + r() * 0.6, l = new THREE.Mesh(leaf, M.leaf), s = h * (0.18 + r() * 0.12);
      l.scale.setScalar(s); l.position.set(0, h * t * 0.8, 0); l.rotation.set(0.5 + r() * 0.7, a, 0, 'YXZ'); p.add(l); }
    return p; };

  return { std, tex, rand, tools, softGeo, M, shadows, reps, plant };
}
})();
