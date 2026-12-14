/* Shared bits for the laundry. It is the kitchen's kit (../Kitchen/kit.js: the light wood, the marble, brass, shaker fronts and pulls,
   so the two rooms match) with what a laundry adds: white appliance enamel, chrome, rubber, copper, crinkled foil duct,
   printed labels, and a shirt on a hanger. laundryKit(THREE) makes them once. */
window.laundryKit = (() => { let K = null; return THREE => K || (K = make(THREE));
function make(THREE) {
  const base = window.kitchenKit(THREE), { std, tex, rand } = base, rnd = rand(29);

  // crinkled foil: tight rings along the duct, each a little uneven, as a height map
  const crinkle = tex(512, 32, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) { const v = 120 + rnd() * 120 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 2, h); }
    for (let i = 0; i < 900; i++) { const v = rnd() < 0.5 ? 30 : 230; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 6); } });
  crinkle.colorSpace = THREE.NoColorSpace; crinkle.wrapS = crinkle.wrapT = THREE.RepeatWrapping;

  const M = { ...base.M,
    enamel: new THREE.MeshPhysicalMaterial({ color: 0xf6f6f3, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.12 }),   // appliance white
    plasticWhite: std(0xefefec, 0.45),
    panel: std(0xe9e9e7, 0.35),
    chrome: std(0xe4e6e8, 0.1, 1),
    nickel: std(0xc9c7c1, 0.3, 1),
    stainless: std(0xc8cbce, 0.32, 1),
    drum: std(0xbfc3c6, 0.35, 1),
    rubber: std(0x2b2c2e, 0.85),
    gasket: std(0xa5a9ad, 0.75),
    copper: std(0xc27c4e, 0.32, 1),
    brassValve: std(0xb8964a, 0.35, 1),
    red: std(0xc0281f, 0.45), blue: std(0x1f5fb8, 0.45),
    darkGlass: new THREE.MeshPhysicalMaterial({ color: 0x9aa3a8, roughness: 0.04, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }),
    foil: std(0xdcdddd, 0.32, 1, { bumpMap: crinkle, bumpScale: 3 }),
    cavity: std(0x34302b, 0.95),
  };

  // a printed label: draw(g, w, h) on a canvas of px pixels across, laid on a plane w by h metres
  const label = (w, h, draw, px = 256, extra = {}) => { const t = tex(px, Math.max(4, Math.round(px * h / w)), draw); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), std(0xffffff, 0.5, 0, { map: t, ...extra })); };

  // a duct of crinkled foil along a list of points: real corrugations pressed into it, so it catches the light ring by ring
  const duct = (points, r = 0.052) => { const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.3), L = curve.getLength();
    const segs = Math.max(40, Math.round(L / 0.006)), rad = 18, geo = new THREE.TubeGeometry(curve, segs, r, rad, false), pos = geo.attributes.position, nor = geo.attributes.normal;
    for (let i = 0; i <= segs; i++) { const ring = Math.sin(i * L / segs / 0.011 * Math.PI * 2) * 0.0035, wob = (rnd() - 0.5) * 0.003;
      for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j, a = ring + wob + Math.sin(j * 1.7 + i * 0.13) * 0.0012; pos.setXYZ(k, pos.getX(k) + nor.getX(k) * a, pos.getY(k) + nor.getY(k) * a, pos.getZ(k) + nor.getZ(k) * a); } }
    geo.computeVertexNormals(); const m = M.foil.clone(); m.bumpMap = crinkle.clone(); m.bumpMap.needsUpdate = true; m.bumpMap.repeat.set(L / 0.09, 1);
    return new THREE.Mesh(geo, m); };

  // a shirt on a wire hanger, its plane facing +x (hung from a rod running along x); the hook's tip is the origin
  const shirt = (color, rnd2 = rnd) => { const g = new THREE.Group(), cloth = std(color, 0.9, 0, { side: THREE.DoubleSide });
    const s = new THREE.Shape(), W = 0.21, L = 0.72;
    s.moveTo(-0.05, 0); s.lineTo(-W + 0.02, -0.035); s.lineTo(-W - 0.05, -0.12); s.lineTo(-W - 0.02, -0.29); s.lineTo(-W + 0.035, -0.27); s.lineTo(-W + 0.03, -L);
    s.quadraticCurveTo(0, -L - 0.03, W - 0.03, -L); s.lineTo(W - 0.035, -0.27); s.lineTo(W + 0.02, -0.29); s.lineTo(W + 0.05, -0.12); s.lineTo(W - 0.02, -0.035); s.lineTo(0.05, 0);
    s.quadraticCurveTo(0, -0.06, -0.05, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 8 });
    geo.translate(0, -0.075, -0.0175); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) * (1 + Math.max(0, -y - 0.3) * 0.9) + Math.sin(p.getX(i) * 22 + y * 9) * 0.004 * (-y)); }   // the hem hangs a little fuller, in soft folds
    geo.computeVertexNormals(); const body = new THREE.Mesh(geo, cloth); body.rotation.y = Math.PI / 2; g.add(body);
    const wire = M.chrome, hook = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0018, 6, 20, Math.PI * 1.3), wire); hook.rotation.y = Math.PI / 2; hook.position.y = -0.018; g.add(hook);
    for (const k of [-1, 1]) { const a = new THREE.Vector3(0, -0.04, 0), b = new THREE.Vector3(0, -0.085, k * 0.2), bar = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, a.distanceTo(b), 6), wire);
      bar.position.copy(a).add(b).multiplyScalar(0.5); bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(bar); }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.025, 6), wire); stem.position.y = -0.03; g.add(stem);
    g.rotation.x = (rnd2() - 0.5) * 0.04; return g; };

  // a jug with a moulded handle: body, shoulder, cap; returns the group (base at y = 0)
  const jug = (w, d, h, color, cap, labelDraw) => { const g = new THREE.Group(), mat = std(color, 0.35), r = Math.min(w, d) * 0.18;
    const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -d / 2); s.lineTo(w / 2 - r, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r); s.lineTo(w / 2, d / 2 - r); s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
    s.lineTo(-w / 2 + r, d / 2); s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r); s.lineTo(-w / 2, -d / 2 + r); s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: h * 0.78, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.012, bevelSegments: 3 }), mat); body.rotation.x = -Math.PI / 2; body.position.y = 0.012; g.add(body);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.16, Math.min(w, d) * 0.48, h * 0.14, 24), mat); sh.position.set(-w * 0.22, h * 0.86, 0); g.add(sh);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.16, w * 0.16, h * 0.09, 24), std(cap, 0.4)); c.position.set(-w * 0.22, h * 0.97, 0); g.add(c);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(h * 0.1, Math.min(w, d) * 0.1, 8, 20, Math.PI), mat); hd.position.set(w * 0.2, h * 0.8, 0); g.add(hd);
    if (labelDraw) { const l = label(w * 0.8, h * 0.45, labelDraw, 256); l.position.set(0, h * 0.42, d / 2 + 0.013); g.add(l); }
    return g; };

  return { ...base, M, label, duct, shirt, jug, crinkle };
}
})();
