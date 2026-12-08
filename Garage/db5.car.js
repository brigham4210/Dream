/* 1964 Aston Martin DB5: the 3D model.
   Shared by this car's own page (1964 Aston Martin DB5.html) and by the garage (index.html).
   build() adds the car, wheels on y = 0 and nose towards +x, to whatever `scene` it is given. */
(window.DREAM_CARS = window.DREAM_CARS || []).push({
  file: '1964 Aston Martin DB5.html', name: '1964 Aston Martin DB5', line: 'Silver Birch · chrome wire wheels · 4.0-litre straight six', size: 1.3,
  info: { year: '1964', name: 'ASTON MARTIN DB5', sub: 'SPORTS SALOON · SUPERLEGGERA',
    colour: '#a7aca6', colourName: 'SILVER BIRCH', colourNote: 'METALLIC',
    big: '3995', bigLabel: 'CUBIC CENTIMETRES', bigNote: 'STRAIGHT SIX · TRIPLE SU CARBURETTORS', plate: 'DB5 64' },
  build({ THREE, mergeVertices, scene }) {
/* -------------------------------------------------------------- materials */
const DS = THREE.DoubleSide;
const std = (color, roughness = 0.6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const paint = new THREE.MeshPhysicalMaterial({ color: 0xa2a7a1, metalness: 0.55, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, side: DS });   // Silver Birch
const chrome = std(0xf4f6f8, 0.04, 1, { side: DS });
const blackSatin = std(0x0d0d0d, 0.45, 0.4, { side: DS });
const matteBlack = std(0x060606, 0.95, 0, { side: DS });
const leather = std(0x141212, 0.55, 0, { side: DS }), carpet = std(0x151515, 1), dashMat = std(0x101011, 0.6), wood = std(0x6a3d1c, 0.35);
const tyreMat = std(0x161618, 0.86, 0, { side: DS });
const lens = (c, e = 0) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.15, clearcoat: 1, emissive: c, emissiveIntensity: e });
const amber = lens(0xff8a00, 0.18), red = lens(0xc00a0a, 0.18), clearLens = lens(0xe8eef2, 0.05);
function glassMat(opacity) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0x1b2824, roughness: 0.03, metalness: 0, transparent: true, opacity, side: DS, depthWrite: false, envMapIntensity: 0.8 });
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 gSp = min(totalSpecular, vec3(0.6));
      float gA = clamp(diffuseColor.a + max(gSp.r, max(gSp.g, gSp.b)), 0.0, 1.0);
      gl_FragColor = vec4((totalDiffuse * diffuseColor.a + gSp) / max(gA, 1e-4), gA);`);
  };
  return m;
}
const glass = glassMat(0.32), lampGlass = glassMat(0.08);
const bulb = std(0xf2f4f6, 0.12, 0.9, { emissive: 0xfff1d0, emissiveIntensity: 0 });   // the lamp reflector, glowing when the lights are on

const car = new THREE.Group();
scene.add(car);
const mk = (geo, mat, parent = car, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
const hinge = (x, y, z) => { const pivot = new THREE.Group(); pivot.position.set(x, y, z); const g = new THREE.Group(); g.position.set(-x, -y, -z); pivot.add(g); car.add(pivot); return { pivot, g }; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const cyl = (r, h, ax, mat, x, y, z, parent = car, seg = 20) => { const g = new THREE.CylinderGeometry(r, r, h, seg); if (ax === 'x') g.rotateZ(Math.PI / 2); if (ax === 'z') g.rotateX(Math.PI / 2); return mk(g, mat, parent, x, y, z); };
const box = (x0, x1, y0, y1, z0, z1, mat, parent = car) => mk(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, parent, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
function rod(a, b, r, mat, parent = car, seg = 14) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = mk(new THREE.CylinderGeometry(r, r, d.length(), seg), mat, parent);
  m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
}
const tube = (pts, r, mat, parent = car, closed = false) => mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), Math.max(8, pts.length * 3), r, 8, closed), mat, parent);
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const spaced = (g, s, x, y, gap) => { let w = 0; for (const ch of s) w += g.measureText(ch).width + gap; let cx = x - (w - gap) / 2; g.textAlign = 'left'; for (const ch of s) { g.fillText(ch, cx, y); cx += g.measureText(ch).width + gap; } };

/* ------------------------------------------------------- shape utilities */
function roundedShape(pts, r, target = new THREE.Shape()) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], ri = Array.isArray(r) ? r[i] : r;
    if (ri <= 0) { i ? target.lineTo(p1[0], p1[1]) : target.moveTo(p1[0], p1[1]); continue; }
    const v1 = [p0[0] - p1[0], p0[1] - p1[1]], v2 = [p2[0] - p1[0], p2[1] - p1[1]];
    const l1 = Math.hypot(...v1), l2 = Math.hypot(...v2), d = Math.min(ri, l1 / 2, l2 / 2);
    const a = [p1[0] + v1[0] / l1 * d, p1[1] + v1[1] / l1 * d], b = [p1[0] + v2[0] / l2 * d, p1[1] + v2[1] / l2 * d];
    i ? target.lineTo(a[0], a[1]) : target.moveTo(a[0], a[1]);
    target.quadraticCurveTo(p1[0], p1[1], b[0], b[1]);
  }
  target.closePath(); return target;
}
function offsetPoly(pts, d) {            // convex polygon, +d grows it
  const n = pts.length; let area = 0;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const sg = area > 0 ? 1 : -1, out = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
    const e1 = [p1[0] - p0[0], p1[1] - p0[1]], e2 = [p2[0] - p1[0], p2[1] - p1[1]];
    const l1 = Math.hypot(...e1), l2 = Math.hypot(...e2);
    const n1 = [e1[1] / l1 * sg, -e1[0] / l1 * sg], n2 = [e2[1] / l2 * sg, -e2[0] / l2 * sg];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    out.push([p1[0] + (n1[0] + n2[0]) * k, p1[1] + (n1[1] + n2[1]) * k]);
  }
  return out;
}
function rbox(sx, sy, sz, r) {           // box with softened edges, centred
  const rect = [[-sx / 2, -sy / 2], [sx / 2, -sy / 2], [sx / 2, sy / 2], [-sx / 2, sy / 2]];
  const g = new THREE.ExtrudeGeometry(roundedShape(rect, r), { depth: sz - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: 3, curveSegments: 6 });
  return g.translate(0, 0, -(sz - 2 * r) / 2);
}
function hull(P) {                       // convex hull of 2D points, counter-clockwise
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function geoFrom(pos, idx, uv) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
function surf(nu, nv, f, uv = false) {   // a gridded surface from f(u, v) -> [x, y, z]
  const pos = [], idx = [], tc = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { pos.push(...f(i / nu, j / nv)); tc.push(i / nu, j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  return geoFrom(pos, idx, uv ? tc : null);
}
const flipTris = g => {                  // reverse the winding of a non-indexed geometry
  for (const k in g.attributes) { const a = g.attributes[k], n = a.itemSize;
    for (let i = 0; i < a.count; i += 3) for (let c = 0; c < n; c++) { const t = a.array[(i + 1) * n + c]; a.array[(i + 1) * n + c] = a.array[(i + 2) * n + c]; a.array[(i + 2) * n + c] = t; } }
  g.computeVertexNormals(); return g;
};

/* ------------------------------------- per-pixel cut-outs and the two-tone paint */
function inject(mat, mask, color = '') {
  mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + mask);
    if (color) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + color)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (!gl_FrontFacing) roughnessFactor = 0.85;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nif (!gl_FrontFacing) material.clearcoat = 0.0;\n#endif');
    s.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => 'db5|' + mask + '|' + color;
  return mat;
}

const BACK = 'if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.018);';
const bodyMat = inject(paint.clone(), '', BACK);

/* ---------------------------------------------- the body: lofted sections
   x = forward, y = up, z = the car's right (the driver's side: a right-hand-drive British car). Metres. */
const XF = 2.23, XR = -2.25, AX = 1.245, WR = 0.345, ARCH = 0.40, TRK = 0.69;
const DX0 = -0.50, DX1 = 0.76, DY0 = 0.27, GAP = 0.004;              // doors
const BX0 = 0.88, BXF = 2.06;                                        // bonnet, hinged at the front
const bonZ = x => 0.56 - 0.16 * Math.pow(clamp((x - 1.3) / 0.76, 0, 1), 1.6);   // it narrows towards the nose
const LX1 = -1.60, LY0 = 0.56, LZ = 0.50;                            // boot lid
const BELT = 0.875, CUTZ = 0.665;
const K = {
  yt: [[XR, 0.84], [-2.05, 0.90], [-1.80, 0.955], [-1.60, 0.975], [-1.2, 0.915], [-0.5, 0.882], [0.6, 0.875], [0.9, 0.87], [1.2, 0.855], [1.6, 0.835], [1.9, 0.80], [2.1, 0.765], [XF, 0.73]],
  yb: [[XR, 0.40], [-1.95, 0.30], [-1.70, 0.245], [1.70, 0.245], [1.95, 0.30], [XF, 0.30]],
  hw: [[XR, 0.76], [-1.9, 0.81], [-1.4, 0.84], [-0.8, 0.832], [0.3, 0.828], [1.2, 0.835], [1.8, 0.80], [XF, 0.74]],
  rt: [[XR, 0.12], [-1.5, 0.14], [-0.6, 0.10], [0.8, 0.10], [1.5, 0.12], [XF, 0.10]],
  crown: [[XR, 0.03], [-1.62, 0.05], [-1.52, 0.0], [0.84, 0], [0.95, 0.045], [XF, 0.035]],
};
function lin(k, x) {
  if (x <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (x <= k[i][0]) { const t = (x - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return k[i - 1][1] + t * (k[i][1] - k[i - 1][1]); }
  return k[k.length - 1][1];
}
function smooth(k, x, w = 0.06) { let s = 0; for (let i = -4; i <= 4; i++) s += lin(k, x + i * w / 4); return s / 9; }
const sq = (d, R, p) => d >= R ? 1 : d <= 0 ? 0 : Math.pow(1 - Math.pow(1 - d / R, p), 1 / p);
const roll = (d, R) => d >= R ? 0 : R - Math.sqrt(Math.max(0, R * R - (R - d) * (R - d)));   // how far a rounded edge of radius R has dropped, d from the tip

const Pc = new Map();
function P(x) {
  const key = Math.round(x * 2e4); let r = Pc.get(key); if (r) return r;
  let yt = smooth(K.yt, x), yb = smooth(K.yb, x), hw = smooth(K.hw, x), rt = smooth(K.rt, x, 0.1), crown = smooth(K.crown, x, 0.1);
  const df = XF - x, dr = x - XR;
  if (df < 0.5) { hw *= sq(df, 0.40, 3.0); yt -= roll(df, 0.15); yb += roll(df, 0.10); crown *= sq(df, 0.2, 2); }   // the nose: a rounded snout round the grille
  if (dr < 0.5) { hw *= sq(dr, 0.30, 2.6); yt -= roll(dr, 0.10); yb += roll(dr, 0.10); }
  hw = Math.max(hw, 1e-4);
  const h = yt - yb; rt = Math.min(rt, hw * 0.9, h * 0.45);
  const rb = Math.min(0.07, hw * 0.9, h * 0.45);
  r = { yt, yb, hw, rt, rb, crown }; Pc.set(key, r); return r;
}
const barrel = y => { const t = (y - 0.58) / 0.36; return 1 - 0.065 * t * t; };   // round sides: tucked under at the sill, leaning in above the waist
function halfSection(p) {              // [z, y] from bottom centre round to top centre
  const { yt, yb, hw, rt, rb, crown } = p, pts = [];
  const NB = 6, NA = 8, NS = 30, NT = 12, NC = 18;
  for (let i = 0; i < NB; i++) pts.push([(hw - rb) * i / NB, yb]);
  for (let i = 0; i < NA; i++) { const a = -Math.PI / 2 + Math.PI / 2 * i / NA; pts.push([hw - rb + rb * Math.cos(a), yb + rb + rb * Math.sin(a)]); }
  for (let i = 0; i < NS; i++) pts.push([hw, yb + rb + (yt - rt - yb - rb) * i / NS]);
  for (let i = 0; i < NT; i++) { const a = Math.PI / 2 * i / NT; pts.push([hw - rt + rt * Math.cos(a), yt - rt + rt * Math.sin(a)]); }
  for (let i = 0; i <= NC; i++) { const u = 1 - i / NC; pts.push([(hw - rt) * u, yt + crown * (1 - u * u)]); }
  return pts.map(([z, y]) => [z * barrel(y), y]);
}
function halfW(p, y) {                 // half-width of a section at height y (-1 if outside)
  const { yt, yb, hw, rt, rb, crown } = p; let z;
  if (y < yb || y > yt + crown) return -1;
  if (y > yt) z = (hw - rt) * Math.sqrt(Math.max(0, 1 - (y - yt) / Math.max(crown, 1e-6)));
  else if (y > yt - rt) { const dy = y - (yt - rt); z = hw - rt + Math.sqrt(Math.max(0, rt * rt - dy * dy)); }
  else if (y < yb + rb) { const dy = yb + rb - y; z = hw - rb + Math.sqrt(Math.max(0, rb * rb - dy * dy)); }
  else z = hw;
  return z * barrel(y);
}
const sideZ = (x, y) => halfW(P(x), y);
const inside = (x, y, z) => x <= XF && x >= XR && halfW(P(x), y) >= Math.abs(z);
function topY(x, z) {                  // height of the upper surface at (x, z)
  const p = P(x), az = Math.abs(z); let lo = p.yt - p.rt, hi = p.yt + p.crown;
  if (halfW(p, hi) >= az) return hi;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (halfW(p, m) >= az) lo = m; else hi = m; }
  return lo;
}
function endX(tip, dir, y, z) {         // x of the nose (dir = -1, scanning back) or of the tail (dir = +1)
  let x = tip; if (inside(x, y, z)) return x;
  while (!inside(x, y, z) && Math.abs(x - tip) < 1.2) x += dir * 0.004;
  let a = x - dir * 0.004, b = x;
  for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (inside(m, y, z)) b = m; else a = m; }
  return b;
}
const frontX = (y, z) => endX(XF, -1, y, z), rearX = (y, z) => endX(XR, 1, y, z);
function resample(pts, n) {            // n + 1 points evenly spaced along a polyline
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const out = []; let k = 1;
  for (let i = 0; i <= n; i++) { const s = L[L.length - 1] * i / n; while (k < L.length - 1 && L[k] < s) k++;
    const t = (s - L[k - 1]) / Math.max(L[k] - L[k - 1], 1e-9); out.push([pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * t, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * t]); }
  return out;
}
// the body's outline in a vertical slice at fixed z: along the top from x0, over the rounded edge and down the nose or tail to yStop
function longProfile(z, x0, yStop, dir, nTop, nEnd) {
  const tip = dir > 0 ? XF : XR, xs = tip - dir * 0.15, top = [], end = [];
  const k = Math.max(2, Math.ceil(Math.abs(xs - x0) / 0.01));
  for (let i = 0; i <= k; i++) { const x = x0 + (xs - x0) * i / k; top.push([x, topY(x, z)]); }
  for (let i = 0; i <= 48; i++) {
    const a = Math.PI / 2 * (1 - i / 48), dx = dir * Math.cos(a), dy = Math.sin(a);
    let lo = 0, hi = 0.02; while (inside(xs + dx * hi, yStop + dy * hi, z) && hi < 0.8) { lo = hi; hi += 0.02; }
    for (let it = 0; it < 18; it++) { const m = (lo + hi) / 2; if (inside(xs + dx * m, yStop + dy * m, z)) lo = m; else hi = m; }
    end.push([xs + dx * lo, yStop + dy * lo]);
  }
  return resample(top, nTop).concat(resample(end, nEnd).slice(1));
}

// the grille opening, in (y, |z|) on the nose: the Aston shape, a wide mouth with two soft humps along the top
const GW = 0.36, G_T = 0.635, G_B = 0.45, gTop = az => G_T + 0.016 * Math.sin(Math.PI * az / GW) - 0.07 * Math.pow(az / GW, 6), gBot = az => G_B + 0.05 * Math.pow(az / GW, 4);
const f3 = v => v.toFixed(4);
const SHELL_MASK = `
  float aZ = abs(vOP.z);
  if (aZ > 0.35) {
    vec2 dA = vOP.xy - vec2(${f3(AX)}, ${f3(WR)}); vec2 dB = vOP.xy - vec2(${f3(-AX)}, ${f3(WR)});
    if (min(dot(dA, dA), dot(dB, dB)) < ${(ARCH * ARCH).toFixed(5)}) discard;
  }
  float zn = aZ / ${f3(CUTZ)};
  if (vOP.y > 0.86 && aZ < ${f3(CUTZ)} && vOP.x > ${f3(LX1)} && vOP.x < 0.78 + 0.05 * (1.0 - zn * zn)) discard;
  if (aZ > 0.55 && vOP.x > ${f3(DX0)} && vOP.x < ${f3(DX1)} && vOP.y > ${f3(DY0)}) discard;
  if (vOP.y > 0.6 && vOP.x > ${f3(BX0)} && vOP.x < ${f3(BXF)} && aZ < 0.56 - 0.16 * pow(clamp((vOP.x - 1.3) / 0.76, 0.0, 1.0), 1.6)) discard;
  if (vOP.y > ${f3(LY0)} && vOP.x < ${f3(LX1)} && aZ < ${f3(LZ)}) discard;
  if (vOP.x > 1.95 && aZ < ${f3(GW)}) { float gz = aZ / ${f3(GW)};
    if (vOP.y > ${f3(G_B)} + 0.05 * pow(gz, 4.0) && vOP.y < ${f3(G_T)} + 0.016 * sin(3.14159265 * gz) - 0.07 * pow(gz, 6.0)) discard; }`;
const shellMask = p => {
  const aZ = Math.abs(p.z), zn = aZ / CUTZ;
  if (aZ > 0.35 && Math.min((p.x - AX) ** 2, (p.x + AX) ** 2) + (p.y - WR) ** 2 < ARCH * ARCH) return false;
  if (p.y > 0.86 && aZ < CUTZ && p.x > LX1 && p.x < 0.78 + 0.05 * (1 - zn * zn)) return false;
  if (aZ > 0.55 && p.x > DX0 && p.x < DX1 && p.y > DY0) return false;
  if (p.y > 0.6 && p.x > BX0 && p.x < BXF && aZ < bonZ(p.x)) return false;
  if (p.y > LY0 && p.x < LX1 && aZ < LZ) return false;
  if (p.x > 1.95 && aZ < GW && p.y > gBot(aZ) && p.y < gTop(aZ)) return false;
  return true;
};
{
  const xs = [], nE = 60, RE = 0.5;
  for (let i = 0; i <= nE; i++) xs.push(XR + RE * (1 - Math.cos(Math.PI / 2 * i / nE)));
  for (let x = XR + RE + 0.0125; x < XF - RE - 0.001; x += 0.0125) xs.push(x);
  for (let i = nE; i >= 0; i--) xs.push(XF - RE * (1 - Math.cos(Math.PI / 2 * i / nE)));
  const pos = []; let M = 0, N = 0;
  for (const x of xs) {
    const h = halfSection(P(x)); N = h.length; M = 2 * N - 2;
    for (let j = 0; j < N; j++) pos.push(x, h[j][1], h[j][0]);
    for (let j = N - 2; j >= 1; j--) pos.push(x, h[j][1], -h[j][0]);
  }
  const idx = [];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + (j + 1) % M, c = (i + 1) * M + j, d = (i + 1) * M + (j + 1) % M;
    idx.push(a, c, b, b, c, d);
  }
  let g = geoFrom(pos, idx);
  if (g.attributes.normal.getY((xs.length >> 1) * M + N - 1) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g = geoFrom(pos, idx); }
  const nrm = g.attributes.normal;
  for (let j = 0; j < M; j++) { nrm.setXYZ(j, -1, 0, 0); nrm.setXYZ((xs.length - 1) * M + j, 1, 0, 0); }
  const shell = mk(g, inject(paint.clone(), SHELL_MASK, BACK));
  shell.customDepthMaterial = inject(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: DS }), SHELL_MASK);
  shell.userData.mask = shellMask;
}
// a point on the body's surface and its outward normal, for mounting lamps
function onNose(y, z, dir = 1) {   // dir = +1 on the nose, -1 on the tail
  const fx = dir > 0 ? frontX : rearX, x = fx(y, z), h = 0.004, dy = (fx(y + h, z) - fx(y - h, z)) / (2 * h), dz = (fx(y, z + h) - fx(y, z - h)) / (2 * h);
  return { p: new THREE.Vector3(x, y, z), n: new THREE.Vector3(dir, -dir * dy, -dir * dz).normalize() };
}
const facing = (obj, n) => { obj.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), n); return obj; };   // local +x along n

/* --------------------------- thick panels generated from the same surface */
function panel(nu, nv, f, t = 0.01) {
  const W = nu + 1, pos = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...f(i / nu, j / nv));
  let idx = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i; idx.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  let g = geoFrom(pos, idx), n = g.attributes.normal, dot = 0;
  for (let k = 0; k < n.count; k++) dot += n.getX(k) * pos[3 * k] * 0.5 + n.getY(k) * (pos[3 * k + 1] - 0.5) + n.getZ(k) * pos[3 * k + 2];
  if (dot < 0) { for (let i = 0; i < idx.length; i += 3) { const q = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = q; } g = geoFrom(pos, idx); n = g.attributes.normal; }
  const NV = pos.length / 3, all = pos.slice(), I = idx.slice();
  for (let k = 0; k < NV; k++) all.push(pos[3 * k] - n.getX(k) * t, pos[3 * k + 1] - n.getY(k) * t, pos[3 * k + 2] - n.getZ(k) * t);
  for (let q = 0; q < idx.length; q += 3) I.push(idx[q] + NV, idx[q + 2] + NV, idx[q + 1] + NV);
  const ring = [];
  for (let i = 0; i <= nu; i++) ring.push(i);
  for (let j = 1; j <= nv; j++) ring.push(j * W + nu);
  for (let i = nu - 1; i >= 0; i--) ring.push(nv * W + i);
  for (let j = nv - 1; j >= 1; j--) ring.push(j * W);
  const S = all.length / 3, R = ring.length;
  for (const k of ring) all.push(all[3 * k], all[3 * k + 1], all[3 * k + 2], all[3 * (k + NV)], all[3 * (k + NV) + 1], all[3 * (k + NV) + 2]);
  for (let k = 0; k < R; k++) { const a = S + 2 * k, b = S + 2 * ((k + 1) % R); I.push(a, a + 1, b, b, a + 1, b + 1); }
  return geoFrom(all, I);
}
function topSkin(z0, z1, x0, yStop, dir, nu, nTop, nEnd) {   // bonnet, lamp lid or hatch deck: over the top and down the end
  const cache = [];
  return panel(nu, nTop + nEnd, (u, v) => {
    const i = Math.round(u * nu), z = z0 + (z1 - z0) * u;
    const pr = cache[i] || (cache[i] = longProfile(z, x0, yStop, dir, nTop, nEnd));
    const [x, y] = pr[Math.round(v * (nTop + nEnd))]; return [x, y, z];
  });
}

/* ------------------------------------------------------------ greenhouse */
const zO = y => 0.68 - 0.30 * (y - BELT);                         // the cabin leans in above the waist
const xA = y => 0.80 - (y - BELT) * 1.7297;                       // A-pillar
const xH = y => -0.62 - (1.30 - y) / 0.3316;                      // rear window edge
const roofY = z => { const zn = z / zO(1.30); return 1.30 + 0.04 * Math.max(0, 1 - zn * zn); };
function sidePiece(shape, s, mat, parent = car, depth = 0.022, zoff = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 }), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) a.setZ(i, s * (zO(a.getY(i)) - zoff - a.getZ(i)));
  if (s > 0) flipTris(g); else g.computeVertexNormals();
  return mk(g, mat, parent);
}
const poly = pts => new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));

const DF = [[0.75, BELT], [xA(1.27) - 0.055, 1.27], [-0.50, 1.27], [-0.50, BELT]];          // door frame, outer edge
const DW = (() => { const o = offsetPoly(DF, -0.02); return [[o[0][0] + 0.02 * 1.7297, BELT], o[1], o[2], [o[3][0], BELT]]; })();   // door window
const QW = [[-0.585, BELT + 0.02], [-0.585, 1.25], [-0.80, 1.25], [-1.12, BELT + 0.02]];   // quarter window
for (const s of [1, -1]) {
  sidePiece(poly([[0.80, BELT], [xA(1.30), 1.30], [-0.504, 1.30], [-0.504, 1.274], [xA(1.274) - 0.051, 1.274], [0.754, BELT]]), s, bodyMat);
  const rear = roundedShape([[-0.504, BELT], [-0.504, 1.30], [-0.62, 1.30], [-1.60, 0.975], [-1.62, BELT]], [0, 0, 0.18, 0.02, 0]);
  rear.holes.push(roundedShape(QW, [0.02, 0.04, 0.06, 0.02], new THREE.Path()));
  sidePiece(rear, s, bodyMat);
  const ring = roundedShape(offsetPoly(QW, 0.014), [0.03, 0.05, 0.07, 0.03]); ring.holes.push(roundedShape(QW, [0.02, 0.04, 0.06, 0.02], new THREE.Path()));
  sidePiece(ring, s, chrome, car, 0.004, -0.002);
  sidePiece(roundedShape(offsetPoly(QW, 0.008), 0.04), s, glass, car, 0.004, 0.012);
  tube([-0.0, -0.2, -0.4, -0.55, -0.62].map(x => [x, 1.302, s * (zO(1.30) + 0.003)]), 0.006, chrome);   // drip rail
  tube([-0.505, -0.8, -1.1, -1.4, -1.58].map(x => [x, P(x).yt - 0.004, s * (sideZ(x, P(x).yt - 0.004) + 0.002)]), 0.005, chrome);   // waist line
}
{ // fuel filler flap on the right rear pillar
  const t = canvasTex(256, 200, (g, w, h) => { g.strokeStyle = 'rgba(30,32,30,.6)'; g.lineWidth = 5; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 30); g.stroke(); g.fillStyle = 'rgba(230,232,235,.9)'; g.fillRect(w * 0.3, h * 0.45, w * 0.4, 10); });
  mk(surf(6, 6, (u, v) => { const x = -1.13 - 0.11 * u, y = 1.0 + 0.085 * v; return [x, y, zO(y) + 0.001]; }, true), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, metalness: 0.5, roughness: 0.3, side: DS }));
}
// windscreen, roof and rear window share their edges
const bowW = 0.05;
const Wsc = (u, v) => { const zn = 2 * u - 1, yT = roofY(zn * (zO(1.30) - 0.01)), y = BELT + 0.004 + v * (yT - BELT - 0.004); return [xA(y) + bowW * (1 - zn * zn), y, zn * (zO(y) - 0.01)]; };
const Hgl = (u, v) => { const zn = 2 * u - 1, yT = roofY(zn * (zO(1.30) - 0.01)), y = yT + v * (0.978 - yT); return [xH(y) - 0.04 * (1 - zn * zn) * v, y, zn * (zO(y) - 0.01)]; };
mk(surf(24, 10, Wsc), glass); mk(surf(24, 12, Hgl), glass);
for (const F of [Wsc, Hgl]) {   // chrome surrounds
  const at = (u, v) => { const p = F(u, v); return [p[0], p[1] + 0.002, p[2]]; };
  tube(Array.from({ length: 17 }, (_, i) => at(i / 16, 0)), 0.008, chrome); tube(Array.from({ length: 17 }, (_, i) => at(i / 16, 1)), 0.008, chrome);
  for (const u of [0, 1]) tube(Array.from({ length: 9 }, (_, i) => at(u, i / 8)), 0.008, chrome);
}
mk(surf(30, 30, (v, u) => { const a = Wsc(v, 1), b = Hgl(v, 0); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.012 * Math.sin(Math.PI * u), a[2] + (b[2] - a[2]) * u]; }), bodyMat);   // roof
{ // scuttle between windscreen and bonnet, wipers
  mk(surf(4, 20, (u, v) => { const zn = 2 * v - 1, x0 = Wsc(v, 0)[0] - 0.005, x = x0 + (BX0 - 0.003 - x0) * u, z = zn * 0.66; return [x, topY(x, z) + 0.003, z]; }), bodyMat);
  for (const z of [-0.12, 0.40]) { rod([0.89, BELT + 0.007, z], [0.84, BELT + 0.02, z - 0.44], 0.005, chrome); }
}

/* ------------------------------------------------------------------ doors */
const ZL = 0.665;
function doorSkin(s) {
  const nu = 70, nv = 46, cache = [];
  return panel(nu, nv, (u, v) => {
    const i = Math.round(u * nu);
    let c = cache[i];
    if (!c) {
      const x = DX0 + GAP + (DX1 - DX0 - 2 * GAP) * u, pts = halfSection(P(x)), L = [0];
      for (let k = 1; k < pts.length; k++) L.push(L[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      const cross = test => { for (let k = 1; k < pts.length; k++) { const t = test(pts[k - 1], pts[k]); if (t !== null) return L[k - 1] + (L[k] - L[k - 1]) * t; } return 0; };
      const yA = DY0 + GAP;
      const sA = cross((p, q) => p[1] < yA && q[1] >= yA && q[0] > 0.5 ? (yA - p[1]) / (q[1] - p[1]) : null);
      const sB = cross((p, q) => p[0] >= ZL && q[0] < ZL && p[1] > 0.7 ? (p[0] - ZL) / (p[0] - q[0]) : null);
      c = cache[i] = { x, pts, L, sA, sB };
    }
    const s0 = c.sA + (c.sB - c.sA) * v; let k = 1; while (k < c.L.length - 1 && c.L[k] < s0) k++;
    const t = (s0 - c.L[k - 1]) / Math.max(c.L[k] - c.L[k - 1], 1e-9), p = c.pts[k - 1], q = c.pts[k];
    return [c.x, p[1] + (q[1] - p[1]) * t, s * (p[0] + (q[0] - p[0]) * t)];
  });
}

const doors = {};
for (const [k, s] of [['R', 1], ['L', -1]]) {
  const d = hinge(DX1, 0.6, s * 0.80), g = d.g;
  mk(doorSkin(s), bodyMat, g);
  sidePiece(roundedShape([...DF, ...DW.slice().reverse()], [0, 0.035, 0.03, 0, 0, 0.025, 0.02, 0]), s, chrome, g, 0.016);   // chrome window frame
  { const o = offsetPoly(DW, 0.008); o[0] = [o[0][0] + 0.066, BELT - 0.03]; o[3] = [o[3][0], BELT - 0.03]; sidePiece(poly(o), s, glass, g, 0.004, 0.01); }   // door glass, running down into the door
  tube([DX0 + 0.01, -0.1, 0.3, DX1 - 0.01].map(x => [x, P(x).yt - 0.004, s * (sideZ(x, P(x).yt - 0.004) + 0.002)]), 0.005, chrome, g);
  box(DX0 + 0.03, DX1 - 0.05, 0.32, 0.85, s * 0.62, s * 0.65, leather, g);   // trim
  box(-0.32, 0.25, 0.62, 0.66, s * 0.58, s * 0.62, leather, g);             // armrest
  { const x = -0.40, y = 0.82, z = sideZ(x, y); mk(rbox(0.11, 0.022, 0.024, 0.009), chrome, g, x, y, s * (z + 0.008)); cyl(0.011, 0.01, 'z', chrome, -0.32, 0.82, s * (z + 0.012), g, 16); }   // handle and push-button
  d.pivot.userData.action = 'door' + k; doors[k] = d;
  box(DX0, DX1, 0.245, 0.33, s * 0.60, s * 0.70, matteBlack);   // sill, inside
}
// chrome sill strips and the front-wing vents
for (const s of [1, -1]) {
  tube([-0.83, -0.4, 0, 0.4, 0.83].map(x => [x, 0.258, s * (sideZ(x, 0.258) + 0.004)]), 0.007, chrome);
  const vx0 = 0.80, vx1 = 0.915, vy0 = 0.575, vy1 = 0.645, on = (x, y, o = 0) => [x, y, s * (sideZ(x, y) + o)];
  mk(surf(6, 4, (u, v) => on(vx0 + (vx1 - vx0) * u, vy0 + (vy1 - vy0) * v, -0.004)), matteBlack);
  const rim = []; for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); rim.push(on((vx0 + vx1) / 2 + (vx1 - vx0) / 2 * Math.sign(c) * Math.pow(Math.abs(c), 0.3), (vy0 + vy1) / 2 + (vy1 - vy0) / 2 * Math.sign(sn) * Math.pow(Math.abs(sn), 0.3), 0.003)); }
  tube(rim, 0.0055, chrome, car, true);
  for (const y of [0.598, 0.621]) tube([0, 0.25, 0.5, 0.75, 1].map(u => on(vx0 + 0.006 + (vx1 - vx0 - 0.012) * u, y, 0.002)), 0.004, chrome);
}

/* ------------------------------------------------- bonnet, scoop, grille, lamps */
const bonnet = hinge(BXF, topY(BXF, 0) - 0.01, 0);
mk(panel(50, 30, (u, v) => { const x = BX0 + GAP + (BXF - BX0 - 2 * GAP) * u, z = (2 * v - 1) * (bonZ(x) - GAP); return [x, topY(x, z), z]; }), bodyMat, bonnet.g);
{ // the air scoop: a flat bulge rising towards a slot that faces forward
  const sx0 = 1.24, sx1 = 1.70, sz = 0.21, hS = (x, z) => 0.034 * Math.pow(clamp((x - sx0) / (sx1 - sx0), 0, 1), 0.7) * Math.max(0, 1 - Math.pow(Math.abs(z) / sz, 4));
  mk(surf(30, 20, (u, v) => { const x = sx0 + (sx1 - sx0) * u, z = (2 * v - 1) * sz; return [x, topY(x, z) + hS(x, z) + 0.001, z]; }), bodyMat, bonnet.g);
  mk(surf(2, 20, (u, v) => { const z = (2 * v - 1) * sz; return [sx1, topY(sx1, z) + hS(sx1, z) * u + 0.001, z]; }), matteBlack, bonnet.g);
}
{ // the winged badge at the front of the bonnet
  const t = canvasTex(512, 160, (g, w, h) => { g.fillStyle = '#e8eaec'; g.strokeStyle = '#e8eaec'; g.lineWidth = 6;
    for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(w / 2 + sd * 70, 50 + i * 16); g.lineTo(w / 2 + sd * (240 - i * 34), 34 + i * 18); g.stroke(); }
    g.fillStyle = '#1b2a4a'; g.fillRect(w / 2 - 70, 40, 140, 80); g.fillStyle = '#e8eaec'; g.font = '700 26px Arial, Helvetica, sans-serif'; g.textBaseline = 'middle'; spaced(g, 'ASTON', w / 2, 66, 3); spaced(g, 'MARTIN', w / 2, 96, 2); });
  const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, metalness: 0.7, roughness: 0.25, depthWrite: false, side: DS });
  mk(surf(6, 2, (u, v) => { const x = 2.03 - 0.05 * v, z = (u - 0.5) * 0.16; return [x, topY(x, z) + 0.002, z]; }, true), m, bonnet.g);
}
bonnet.pivot.userData.action = 'bonnet';
{ // grille: a black mouth behind chrome bars, in a chrome surround
  const outline = [];   // round the mouth: along the top from right to left, back along the bottom
  for (let i = 0; i <= 40; i++) { const z = GW * (1 - 2 * i / 40); outline.push([gTop(Math.abs(z)), z]); }
  for (let i = 1; i < 40; i++) { const z = GW * (-1 + 2 * i / 40); outline.push([gBot(Math.abs(z)), z]); }
  tube(outline.map(([y, z]) => [frontX(clamp(y, 0.452, 0.66), z) + 0.006, y, z]), 0.009, chrome, car, true);
  mk(surf(30, 8, (u, v) => { const z = (2 * u - 1) * GW, az = Math.abs(z), y = gBot(az) - 0.01 + (gTop(az) - gBot(az) + 0.02) * v; return [frontX(clamp(y, 0.452, 0.66), z) - 0.07, y, z]; }), matteBlack);
  for (let i = 1; i < 9; i++) { const y = G_B + 0.005 + i * 0.0195, zs = []; for (let k = 0; k <= 20; k++) { const z = (2 * k / 20 - 1) * GW, az = Math.abs(z); if (y > gBot(az) + 0.004 && y < gTop(az) - 0.004) zs.push(z); }
    if (zs.length > 1) rod([frontX(y, zs[0]) - 0.012, y, zs[0]], [frontX(y, zs[zs.length - 1]) - 0.012, y, zs[zs.length - 1]], 0.0035, chrome); }
  for (let k = -8; k <= 8; k++) { const z = k * GW / 9, az = Math.abs(z); rod([frontX(0.53, z) - 0.03, gBot(az) + 0.002, z], [frontX(0.53, z) - 0.03, gTop(az) - 0.002, z], 0.0016, chrome); }
  // inside: the box behind the opening, so the mouth reads dark
  box(XF - 0.25, XF - 0.07, 0.43, 0.68, -GW - 0.01, GW + 0.01, matteBlack);
}
const POD = { y: 0.66, z: 0.585 };   // headlamps in the wing tips, under clear covers
const halos = [], haloMat = new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,250,236,1)'); gr.addColorStop(0.2, 'rgba(255,244,220,.5)'); gr.addColorStop(0.55, 'rgba(255,240,210,.1)'); gr.addColorStop(1, 'rgba(255,240,210,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); }), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 });
for (const s of [1, -1]) {
  const { p, n } = onNose(POD.y, s * POD.z), lamp = new THREE.Group(); lamp.position.copy(p); facing(lamp, n.clone().lerp(new THREE.Vector3(1, 0, 0), 0.75).normalize()); car.add(lamp);
  mk(new THREE.CylinderGeometry(0.094, 0.094, 0.06, 40, 1, true).rotateZ(Math.PI / 2), matteBlack, lamp, -0.03, 0, 0);
  mk(new THREE.SphereGeometry(0.086, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-Math.PI / 2).scale(0.45, 1, 1), bulb, lamp, -0.035, 0, 0);
  mk(new THREE.TorusGeometry(0.088, 0.008, 12, 48).rotateY(Math.PI / 2), chrome, lamp, 0.004, 0, 0);
  mk(new THREE.SphereGeometry(0.09, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-Math.PI / 2).scale(0.32, 1, 1), lampGlass, lamp, 0.0, 0, 0);
  mk(new THREE.SphereGeometry(0.112, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-Math.PI / 2).scale(0.42, 0.95, 1.05), lampGlass, lamp, -0.004, 0, 0);   // the cover over the lamp
  const halo = new THREE.Sprite(haloMat); halo.position.set(0.06, 0, 0); halo.scale.set(0.5, 0.42, 1); lamp.add(halo); halos.push(halo);
  lamp.userData.action = 'lights';
  // amber indicator on the wing corner, below and outboard of the headlamp
  { const q = onNose(0.53, s * 0.635), l = new THREE.Group(); l.position.copy(q.p); facing(l, q.n); car.add(l);
    mk(new THREE.SphereGeometry(0.03, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-Math.PI / 2).scale(0.5, 1, 1), amber, l, 0.002, 0, 0);
    mk(new THREE.TorusGeometry(0.03, 0.004, 8, 32).rotateY(Math.PI / 2), chrome, l, 0.003, 0, 0); }
}
// a chrome wing mirror on the driver's front wing
{ const x = 1.05, z = 0.60, y = topY(x, z); rod([x, y, z], [x - 0.02, y + 0.07, z + 0.02], 0.007, chrome); mk(new THREE.SphereGeometry(0.045, 24, 14).scale(0.8, 0.85, 1), chrome, car, x - 0.025, y + 0.09, z + 0.025);
  mk(new THREE.CircleGeometry(0.04, 24).rotateY(-Math.PI / 2), std(0xffffff, 0.02, 1), car, x - 0.062, y + 0.09, z + 0.025); }

/* ------------------------------------------------------------- the boot */
const boot = hinge(LX1 - 0.02, topY(LX1, 0) - 0.01, 0);
mk(topSkin(-(LZ - GAP), LZ - GAP, LX1 - GAP, LY0 + GAP, -1, 40, 18, 26), bodyMat, boot.g);
{ const q = onNose(0.745, 0, -1);   // handle and badge across the lid
  rod([q.p.x - 0.012, 0.745, -0.12], [q.p.x - 0.012, 0.745, 0.12], 0.011, chrome, boot.g);
  const q2 = onNose(0.665, 0, -1);   // number plate on the lid, with its lamp above
  const t = canvasTex(640, 220, (g, w, h) => { g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9ccd0'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#e9ebee'; g.font = '700 150px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DB5 64', w / 2, h / 2 + 8); });
  const pl = mk(new THREE.PlaneGeometry(0.34, 0.12).rotateY(-Math.PI / 2), std(0xffffff, 0.45, 0, { map: t }), boot.g, q2.p.x - 0.01, 0.635, 0);
  mk(rbox(0.04, 0.025, 0.18, 0.01), chrome, boot.g, q2.p.x - 0.012, 0.708, 0); }
boot.pivot.userData.action = 'boot';
box(-2.05, LX1 + 0.05, 0.50, 0.52, -0.62, 0.62, carpet);   // boot floor
for (const s of [1, -1]) for (const [y, mat] of [[0.752, amber], [0.682, red], [0.612, clearLens]]) {   // three round lamps on each rear wing
  const q = onNose(y, s * 0.63, -1), l = new THREE.Group(); l.position.copy(q.p); facing(l, q.n); car.add(l);
  mk(new THREE.SphereGeometry(0.032, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateZ(-Math.PI / 2).scale(0.55, 1, 1), mat, l, 0.004, 0, 0);
  mk(new THREE.TorusGeometry(0.033, 0.006, 10, 36).rotateY(Math.PI / 2), chrome, l, 0.005, 0, 0);
}

/* ------------------------------------------------------------- bumpers */
function bumper(dir, y0, h, zMin) {   // a chrome blade following the body's plan, 1.5 to 6 cm off it
  const xs = [], tip = dir > 0 ? XF : XR, end = dir > 0 ? 1.70 : -1.68;
  for (let i = 0; i <= 80; i++) { const t = i / 80, x = end + (tip - end) * (1 - Math.pow(1 - t, 2.2)); xs.push(x); }
  const yy = y0 + h / 2, pts = xs.map(x => [x, Math.max(halfW(P(x), yy), 0)]);
  const half = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1;
    half.push({ p: pts[i], n: [-dir * tz / l, dir * tx / l] }); }   // outward, in plan
  const off = (q, d) => [q.p[0] + q.n[0] * d, q.p[1] + q.n[1] * d];
  const keep = half.filter(q => q.p[1] >= zMin - 1e-6);
  let outer = keep.map(q => off(q, 0.06)), inner = keep.map(q => off(q, 0.018));
  if (!zMin) { const mir = a => a.slice().reverse().map(([x, z]) => [x, -z]); outer = [...outer, ...mir(outer).slice(1)]; inner = [...inner, ...mir(inner).slice(1)]; }
  const ring = [...outer, ...inner.reverse()];
  const g = new THREE.ExtrudeGeometry(poly(ring.map(([x, z]) => [x, -z])), { depth: h - 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelOffset: -0.012, bevelSegments: 4 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0 + 0.015, 0);
  return g;
}
for (const s of [1, -1]) {
  const g = bumper(1, 0.405, 0.072, 0.20); if (s < 0) flipTris(g.scale(1, 1, -1)); mk(g, chrome);
  const ox = frontX(0.47, s * 0.235) + 0.06; mk(rbox(0.06, 0.21, 0.042, 0.02), chrome, car, ox, 0.46, s * 0.235);   // overriders
}
mk(bumper(-1, 0.41, 0.072, 0), chrome);
for (const s of [1, -1]) { const ox = rearX(0.47, s * 0.43) - 0.06; mk(rbox(0.06, 0.20, 0.042, 0.02), chrome, car, ox, 0.47, s * 0.43); }
{ // front number plate under the grille
  const t = canvasTex(1040, 220, (g, w, h) => { g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9ccd0'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#e9ebee'; g.font = '700 150px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DB5 64', w / 2, h / 2 + 8); });
  mk(new THREE.PlaneGeometry(0.40, 0.085).rotateY(Math.PI / 2), std(0xffffff, 0.45, 0, { map: t }), car, frontX(0.37, 0) + 0.05, 0.37, 0);
  box(frontX(0.37, 0) + 0.01, frontX(0.37, 0) + 0.048, 0.32, 0.42, -0.2, 0.2, blackSatin);
}
for (const z of [-0.36, -0.46]) cyl(0.026, 0.12, 'x', chrome, XR + 0.02, 0.30, z, car, 20);   // twin tailpipes

/* ------------------------------------------------- wheel arches, engine bay */
for (const ax of [AX, -AX]) for (const s of [1, -1]) {
  const pts = []; for (let i = 0; i <= 40; i++) { const a = -0.12 + (Math.PI + 0.24) * i / 40, x = ax + ARCH * Math.cos(a), y = WR + ARCH * Math.sin(a), z = sideZ(x, y); if (z > 0) pts.push([x, y, s * (z - 0.004)]); }
  tube(pts, 0.008, bodyMat);
  mk(new THREE.CylinderGeometry(ARCH - 0.004, ARCH - 0.004, 0.34, 40, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), matteBlack, car, ax, WR, s * 0.67);
  const d = mk(new THREE.CircleGeometry(ARCH - 0.004, 40, 0, Math.PI), matteBlack, car, ax, WR, s * 0.50); d.rotation.y = s > 0 ? 0 : Math.PI;
}
{ const bay = std(0x0a0a0a, 0.9, 0, { side: DS }), BXE = 1.97;
  for (const s of [1, -1]) mk(surf(40, 2, (u, v) => { const x = BX0 - 0.02 + (BXE - BX0 + 0.02) * u, z = s * (bonZ(x) + 0.01); return [x, 0.30 + (topY(x, z) - 0.015 - 0.30) * v, z]; }), bay);
  mk(surf(2, 20, (u, v) => [BX0 - 0.02, 0.30 + (topY(BX0, 0) - 0.02 - 0.30) * u, (v * 2 - 1) * 0.57]), bay);
  mk(surf(2, 20, (u, v) => [BXE, 0.30 + 0.33 * u, (v * 2 - 1) * 0.41]), bay); box(BX0 - 0.02, BXE, 0.296, 0.30, -0.57, 0.57, bay);
  // the straight six: polished twin-cam covers, three SU carburettors on the left
  const block = std(0x4c4f52, 0.55, 0.5), alloyP = std(0xd9dcdf, 0.18, 0.95), dark = std(0x1a1a1c, 0.6, 0.3);
  box(1.00, 1.78, 0.40, 0.66, -0.17, 0.13, block);
  for (const z of [-0.085, 0.055]) { mk(rbox(0.80, 0.07, 0.11, 0.03), alloyP, car, 1.39, 0.70, z); for (let i = 0; i < 6; i++) cyl(0.01, 0.012, 'y', alloyP, 1.06 + i * 0.13, 0.738, z); }
  const plate = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, w, h); g.fillStyle = '#dfe2e5'; g.font = '700 40px Arial, Helvetica, sans-serif'; g.textBaseline = 'middle'; spaced(g, 'ASTON MARTIN', w / 2, h / 2 + 2, 8); });
  mk(new THREE.PlaneGeometry(0.34, 0.035).rotateX(-Math.PI / 2), std(0xffffff, 0.4, 0.3, { map: plate }), car, 1.39, 0.737, -0.015);
  for (let i = 0; i < 3; i++) { const x = 1.13 + i * 0.25; rod([x, 0.60, -0.17], [x, 0.62, -0.30], 0.035, alloyP); cyl(0.04, 0.09, 'y', alloyP, x, 0.66, -0.33, car, 24); }
  mk(rbox(0.72, 0.09, 0.08, 0.03), dark, car, 1.38, 0.62, -0.42);   // air box
  box(1.96, 2.00, 0.36, 0.64, -0.38, 0.38, std(0x222224, 0.7, 0.3));   // radiator
  box(1.68, 1.88, 0.40, 0.60, 0.26, 0.46, dark);                      // battery
  for (const s of [1, -1]) cyl(0.07, 0.1, 'y', dark, 1.25, 0.72, s * 0.47, car, 24);
  cyl(0.10, 0.08, 'x', dark, 0.95, 0.72, 0.34, car, 28);              // brake servo, right-hand drive
}

/* --------------------------------------------------------------- interior */
box(-1.10, 0.80, 0.25, 0.27, -0.66, 0.66, carpet);
box(-0.95, 0.75, 0.27, 0.43, -0.14, 0.14, carpet);   // transmission tunnel
for (const s of [1, -1]) {   // leather bucket seats with fluted centres
  const z = s * 0.37;
  mk(rbox(0.50, 0.12, 0.48, 0.04), leather, car, -0.12, 0.38, z);
  for (let i = -2; i <= 2; i++) mk(rbox(0.42, 0.025, 0.05, 0.012), leather, car, -0.12, 0.447, z + i * 0.055);
  const back = new THREE.Group(); back.position.set(-0.38, 0.42, z); back.rotation.z = 0.24; car.add(back);
  mk(rbox(0.11, 0.62, 0.48, 0.045), leather, back, 0, 0.32, 0);
  for (let i = -2; i <= 2; i++) mk(rbox(0.025, 0.48, 0.05, 0.012), leather, back, 0.06, 0.32, i * 0.055);
}
mk(rbox(0.40, 0.12, 1.10, 0.04), leather, car, -0.92, 0.40, 0);
{ const b = mk(rbox(0.10, 0.46, 1.10, 0.04), leather, car, -1.15, 0.66, 0); b.rotation.z = 0.40; }
mk(rbox(0.28, 0.20, 1.32, 0.05), dashMat, car, 0.60, 0.785, 0);
{ const t = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, w, h);
    for (const [cx, r] of [[150, 64], [300, 64], [450, 36], [560, 36], [670, 36], [780, 36], [890, 36]]) { g.fillStyle = '#111'; g.beginPath(); g.arc(cx, 80, r, 0, 7); g.fill(); g.strokeStyle = '#d0d0d0'; g.lineWidth = 3; g.beginPath(); g.arc(cx, 80, r, 0, 7); g.stroke();
      g.lineWidth = 2; for (let i = 0; i <= 8; i++) { const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 8; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.78, 80 + Math.sin(a) * r * 0.78); g.lineTo(cx + Math.cos(a) * r * 0.95, 80 + Math.sin(a) * r * 0.95); g.stroke(); }
      g.strokeStyle = '#f0f0f0'; g.beginPath(); g.moveTo(cx, 80); g.lineTo(cx + Math.cos(2.4) * r * 0.75, 80 + Math.sin(2.4) * r * 0.75); g.stroke(); } });
  mk(new THREE.PlaneGeometry(0.90, 0.14).rotateY(-Math.PI / 2), std(0xffffff, 0.4, 0, { map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.12 }), car, 0.456, 0.83, 0.16); }
box(0.30, 0.60, 0.43, 0.74, -0.13, 0.13, dashMat);
{ // wood-rimmed steering wheel with alloy spokes, right-hand drive
  rod([0.56, 0.83, 0.37], [0.30, 0.90, 0.37], 0.022, dashMat);
  const w = new THREE.Group(); w.position.set(0.30, 0.90, 0.37); w.rotation.z = 0.42; car.add(w);
  mk(new THREE.TorusGeometry(0.20, 0.014, 12, 56).rotateY(Math.PI / 2), wood, w);
  for (const a of [0, 2 * Math.PI / 3, 4 * Math.PI / 3]) { const sp = mk(new THREE.BoxGeometry(0.006, 0.19, 0.026), std(0xd5d8db, 0.25, 0.9), w); sp.position.set(0.01, Math.cos(a) * 0.095, Math.sin(a) * 0.095); sp.rotation.x = -a; }
  mk(new THREE.CylinderGeometry(0.045, 0.05, 0.03, 24).rotateZ(Math.PI / 2), chrome, w, 0.01, 0, 0);
}
rod([0.18, 0.43, 0], [0.12, 0.64, 0], 0.008, chrome); mk(new THREE.SphereGeometry(0.024, 20, 14), wood, car, 0.12, 0.655, 0);   // gear lever
rod([0.08, 1.33, 0], [0.12, 1.25, 0], 0.008, chrome); mk(rbox(0.03, 0.06, 0.22, 0.012), dashMat, car, 0.12, 1.22, 0);           // rear-view mirror

/* ------------------------------------------------- chrome wire wheels */
const spokeGeo = new THREE.CylinderGeometry(0.0022, 0.0022, 1, 5);
function wheel(x, s) {   // 15 in wire wheel with a two-eared knock-off spinner, on a 6.70-15 tyre
  const R = WR, w = 0.17, RR = 0.19, h = w / 2;
  const g = new THREE.Group(); g.position.set(x, R, s * TRK); if (s < 0) g.rotation.y = Math.PI; car.add(g);
  const lathe = (pts, mat, seg = 72) => mk(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg).rotateX(Math.PI / 2), mat, g);
  lathe([[RR, -h], [RR + 0.03, -h - 0.012], [R - 0.03, -h - 0.008], [R, -h + 0.04], [R, h - 0.04], [R - 0.03, h + 0.008], [RR + 0.03, h + 0.012], [RR, h]], tyreMat);
  lathe([[RR + 0.008, h + 0.004], [RR, h - 0.008], [RR - 0.010, h - 0.02], [RR - 0.012, h - 0.04], [RR - 0.012, -h], [RR, -h - 0.004]], chrome);   // rim
  mk(new THREE.CylinderGeometry(0.05, 0.065, 0.11, 32).rotateX(Math.PI / 2), chrome, g, 0, 0, h - 0.01);                                         // hub shell
  // seventy-two spokes in three rows, crossing from the hub flanges out to the rim
  const n = 72, inst = new THREE.InstancedMesh(spokeGeo, chrome, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (let k = 0; k < n; k++) {
    const ar = k / n * Math.PI * 2, row = k % 3, lace = (k % 2 ? 1 : -1) * 0.42, ah = ar + lace;
    const hz = [h + 0.02, -0.02, h - 0.035][row], hr = [0.052, 0.06, 0.06][row];
    const A = new THREE.Vector3(hr * Math.cos(ah), hr * Math.sin(ah), hz), B = new THREE.Vector3((RR - 0.014) * Math.cos(ar), (RR - 0.014) * Math.sin(ar), -0.005 + (row - 1) * 0.012);
    const d = B.clone().sub(A), L = d.length(); q.setFromUnitVectors(up, d.normalize());
    M.compose(A.clone().add(B).multiplyScalar(0.5), q, new THREE.Vector3(1, L, 1)); inst.setMatrixAt(k, M);
  }
  g.add(inst);
  // knock-off spinner
  mk(new THREE.CylinderGeometry(0.042, 0.046, 0.03, 8).rotateX(Math.PI / 2), chrome, g, 0, 0, h + 0.055);
  for (const sd of [1, -1]) { const e = mk(rbox(0.11, 0.022, 0.016, 0.008), chrome, g, sd * 0.055, 0, h + 0.06); e.rotation.z = 0.0; }
  mk(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 40).rotateX(Math.PI / 2), std(0x55585c, 0.45, 0.8), g, 0, 0, -0.04);   // brake disc behind the spokes
}
for (const s of [1, -1]) { wheel(AX, s); wheel(-AX, s); }

{ // ambient occlusion under the car, darkest where the tyres touch down (200 px per metre)
  const c = document.createElement('canvas'); c.width = 1100; c.height = 520;
  const g = c.getContext('2d'), far = 3000;
  const soft = (blur, alpha, draw) => { g.shadowColor = `rgba(0,0,0,${alpha})`; g.shadowBlur = blur; g.shadowOffsetX = far; g.fillStyle = '#000'; g.beginPath(); draw(); g.fill(); };
  soft(70, 0.55, () => g.roundRect(550 + XR * 200 + 14 - far, 260 - 160, (XF - XR) * 200 - 28, 320, 70));
  soft(34, 0.55, () => g.roundRect(550 + XR * 200 + 30 - far, 260 - 148, (XF - XR) * 200 - 60, 296, 60));
  for (const x of [AX, -AX]) for (const sz of [1, -1]) soft(13, 0.95, () => g.ellipse(550 + x * 200 - far, 260 + sz * TRK * 200, 26, 17, 0, 0, 7));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.003; scene.add(m);
}

car.traverse(o => { if (o.isMesh) { const m = Array.isArray(o.material) ? o.material[0] : o.material; o.castShadow = !m.transparent && !m.alphaTest && m.visible !== false && m.side !== THREE.BackSide; o.receiveShadow = !m.transparent; } });
const parts = {
  doorR: { set: v => doors.R.pivot.rotation.y = v * 1.1 },
  doorL: { set: v => doors.L.pivot.rotation.y = -v * 1.1 },
  bonnet: { set: v => bonnet.pivot.rotation.z = -v * 0.95 },
  boot: { set: v => boot.pivot.rotation.z = -v * 1.1 },
  lights: { set: v => { const on = v * v; bulb.emissiveIntensity = on * 2.6; haloMat.opacity = on * 0.85; for (const h of halos) h.visible = on > 0.01; } },
};
return { car, parts };
  } });
