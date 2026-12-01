/* 1986 Toyota AE86 Sprinter Trueno: the 3D model.
   Shared by this car's own page (1986 Toyota AE86 Sprinter Trueno.html) and by the garage (index.html).
   build() adds the car, wheels on y = 0 and nose towards +x, to whatever `scene` it is given. */
(window.DREAM_CARS = window.DREAM_CARS || []).push({
  file: '1986 Toyota AE86 Sprinter Trueno.html', name: '1986 Toyota AE86 Sprinter Trueno', line: 'GT-APEX hatchback · white over black · black bonnet · pop-up headlamps', size: 1.2, start: { lights: 1 },   // parked with its headlamps up and on, like the photo
  info: { year: '1986', name: 'TOYOTA SPRINTER TRUENO', sub: 'AE86 · GT-APEX · THREE-DOOR',
    colour: '#efeee9', colourName: 'HIGH-TECH TWO-TONE', colourNote: 'WHITE OVER BLACK · BLACK BONNET',
    big: '1587', bigLabel: 'CUBIC CENTIMETRES', bigNote: '4A-GE TWIN CAM · FIVE-SPEED MANUAL', plate: 'AE 86' },
  build({ THREE, mergeVertices, scene }) {
/* -------------------------------------------------------------- materials */
const DS = THREE.DoubleSide;
const std = (color, roughness = 0.6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const paint = new THREE.MeshPhysicalMaterial({ color: 0xeeede8, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.04, side: DS });
const gloss = new THREE.MeshPhysicalMaterial({ color: 0x0b0b0c, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03, side: DS });
const hoodBlack = std(0x040405, 0.28, 0, { side: DS, envMapIntensity: 0.5 });   // bonnet and lamp lids: glossy black, toned down so they stay black under a bright sky
const chrome = std(0xf3f5f7, 0.045, 1, { side: DS });
const alloy = std(0xc9ccd0, 0.3, 0.85, { side: DS });
const urethane = std(0x151516, 0.6, 0, { side: DS });
const blackSatin = std(0x0d0d0d, 0.45, 0.4, { side: DS });
const matteBlack = std(0x060606, 0.95, 0, { side: DS });
const cloth = std(0x2a2a2e, 1), clothInsert = std(0x45454c, 1), carpet = std(0x161618, 1), dashMat = std(0x131315, 0.7), trim = std(0x1d1d20, 0.8, 0, { side: DS });
const tyreMat = std(0x161618, 0.86, 0, { side: DS }), wheelBlack = std(0x24211e, 0.34, 0.7, { side: DS });
const lens = (c, e = 0) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.18, clearcoat: 1, emissive: c, emissiveIntensity: e });
const amber = lens(0xff8a00, 0.15), fogLens = lens(0xf2d21a, 0.35), clearLens = lens(0xe8eef2, 0.05);
// glass: see-through head-on, mirror-like at a glancing angle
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
const glass = glassMat(0.34), lampGlass = glassMat(0.1);
const bulb = (() => {   // a sealed-beam lamp face: silver prisms when off, glowing when on
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(256, 128, 10, 256, 128, 260); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#dfe2e4'); gr.addColorStop(1, '#9fa4a8');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(60,66,72,.35)'; g.lineWidth = 3;
  for (let x = 16; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let y = 16; y < 256; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(256, 128, 44, 30, 0, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xfff3dc, emissiveIntensity: 0, roughness: 0.25, metalness: 0.4 }); })();

const DROP = 0.035;   // lowered a little, so the tyres fill the arches
const car = new THREE.Group(); car.position.y = -DROP;
scene.add(car);
const mk = (geo, mat, parent = car, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
const hinge = (x, y, z) => { const pivot = new THREE.Group(); pivot.position.set(x, y, z); const g = new THREE.Group(); g.position.set(-x, -y, -z); pivot.add(g); car.add(pivot); return { pivot, g }; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const cyl = (r, h, ax, mat, x, y, z, parent = car, seg = 20) => { const g = new THREE.CylinderGeometry(r, r, h, seg); if (ax === 'x') g.rotateZ(Math.PI / 2); if (ax === 'z') g.rotateX(Math.PI / 2); return mk(g, mat, parent, x, y, z); };
const box = (x0, x1, y0, y1, z0, z1, mat, parent = car) => mk(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat, parent, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
function rod(a, b, r, mat, parent = car) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = mk(new THREE.CylinderGeometry(r, r, d.length(), 14), mat, parent);
  m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
}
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
  mat.customProgramCacheKey = () => 'ae86|' + mask + '|' + color;
  return mat;
}
const SPLIT = 0.485;  // Toyota's "high-tech two-tone": gloss black from the bumper line down, white above
const TONE = `{ float tw = max(fwidth(vOP.y), 1e-4); diffuseColor.rgb = mix(vec3(0.0038), diffuseColor.rgb, smoothstep(${SPLIT} - tw, ${SPLIT} + tw, vOP.y)); }
  if ((vOP.x > 1.90 && vOP.y < 0.672) || (vOP.x < -2.0 && vOP.y < 0.62)) diffuseColor.rgb = vec3(0.0038);   // black band across the nose, under the tail lamps
  if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.018);`;
const toneMat = inject(paint.clone(), '', TONE);

/* ---------------------------------------------- lower body: lofted sections
   x = forward, y = up, z = the car's right (the driver's side: it is a right-hand-drive Japanese car). Metres. */
const XF = 1.99, XR = -2.08, AX = 1.20, WR = 0.289, ARCH = 0.352, TRK = 0.695;
const DX0 = -0.50, DX1 = 0.58, DY0 = 0.255, GAP = 0.004;            // doors
const BX0 = 0.70, BZ = 0.455;                                        // bonnet: from the scuttle to the nose, between the lamp pods
const PX0 = 1.745, PZ0 = 0.478, PZ1 = 0.735;                         // pop-up headlamp pods
const HX1 = -1.86, HY0 = 0.80, HZ = 0.66;                            // hatch: the glass, then the deck and the top of the tail
const CUTZ = 0.745;
const K = {
  yt: [[XR, 0.90], [-1.86, 0.905], [-0.6, 0.89], [0.55, 0.885], [0.70, 0.872], [1.0, 0.84], [1.4, 0.787], [1.75, 0.745], [XF, 0.715]],
  yb: [[XR, 0.36], [-1.85, 0.28], [-1.55, 0.225], [1.5, 0.225], [1.78, 0.28], [XF, 0.36]],
  hw: [[XR, 0.79], [-1.6, 0.808], [-0.5, 0.8125], [0.6, 0.812], [1.5, 0.80], [XF, 0.785]],
  rt: [[XR, 0.04], [-1.8, 0.035], [0.5, 0.03], [0.8, 0.035], [XF, 0.035]],
  crown: [[XR, 0.006], [-1.86, 0.006], [-1.80, 0], [0.60, 0], [0.74, 0.016], [XF, 0.012]],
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
  let yt = smooth(K.yt, x), yb = smooth(K.yb, x), hw = smooth(K.hw, x), rt = smooth(K.rt, x, 0.04), crown = smooth(K.crown, x);
  const df = XF - x, dr = x - XR;
  if (df < 0.3) { hw *= sq(df, 0.16, 4); yt -= roll(df, 0.045); yb += roll(df, 0.06); crown *= sq(df, 0.12, 2); }
  if (dr < 0.3) { hw *= sq(dr, 0.12, 4); yt -= roll(dr, 0.04); yb += roll(dr, 0.06); }
  hw = Math.max(hw, 1e-4);
  const h = yt - yb; rt = Math.min(rt, hw * 0.9, h * 0.45);
  const rb = Math.min(0.05, hw * 0.9, h * 0.45);
  r = { yt, yb, hw, rt, rb, crown }; Pc.set(key, r); return r;
}
const barrel = y => { const t = (y - 0.60) / 0.32; return 1 - 0.03 * t * t; };   // flat sides, tucked in a little at the sill and the shoulder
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

// the shell: wheel arches, the cabin, doors, bonnet, lamp pods and hatch are cut out per pixel
const f3 = v => v.toFixed(4);
const SHELL_MASK = `
  float aZ = abs(vOP.z);
  if (aZ > 0.35) {
    vec2 dA = vOP.xy - vec2(${f3(AX)}, ${f3(WR)}); vec2 dB = vOP.xy - vec2(${f3(-AX)}, ${f3(WR)});
    if (min(dot(dA, dA), dot(dB, dB)) < ${(ARCH * ARCH).toFixed(5)}) discard;
  }
  float zn = aZ / ${f3(CUTZ)};
  if (vOP.y > 0.80 && aZ < ${f3(CUTZ)} && vOP.x > ${f3(HX1)} && vOP.x < 0.60 + 0.04 * (1.0 - zn * zn)) discard;
  if (aZ > 0.55 && vOP.x > ${f3(DX0)} && vOP.x < ${f3(DX1)} && vOP.y > ${f3(DY0)}) discard;
  if (vOP.y > 0.585 && vOP.x > ${f3(BX0)} && aZ < ${f3(BZ)}) discard;
  if (vOP.y > 0.585 && vOP.x > ${f3(PX0)} && aZ > ${f3(PZ0)} && aZ < ${f3(PZ1)}) discard;
  if (vOP.y > ${f3(HY0)} && vOP.x < ${f3(HX1)} && aZ < ${f3(HZ)}) discard;`;
const shellMask = p => {
  const aZ = Math.abs(p.z), zn = aZ / CUTZ;
  if (aZ > 0.35 && Math.min((p.x - AX) ** 2, (p.x + AX) ** 2) + (p.y - WR) ** 2 < ARCH * ARCH) return false;
  if (p.y > 0.80 && aZ < CUTZ && p.x > HX1 && p.x < 0.60 + 0.04 * (1 - zn * zn)) return false;
  if (aZ > 0.55 && p.x > DX0 && p.x < DX1 && p.y > DY0) return false;
  if (p.y > 0.585 && p.x > BX0 && aZ < BZ) return false;
  if (p.y > 0.585 && p.x > PX0 && aZ > PZ0 && aZ < PZ1) return false;
  if (p.y > HY0 && p.x < HX1 && aZ < HZ) return false;
  return true;
};
{
  const xs = [], nE = 44, RE = 0.3;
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
  const shell = mk(g, inject(paint.clone(), SHELL_MASK, TONE));
  shell.customDepthMaterial = inject(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: DS }), SHELL_MASK);
  shell.userData.mask = shellMask;
}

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
const BELT = 0.885;
const zO = y => 0.765 - 0.36 * (y - BELT);                       // the cabin leans in above the belt line
const xA = y => 0.62 - (y - BELT) / 0.5764;                       // A-pillar
const xH = y => -1.0 - (1.30 - y) / 0.4593;                       // hatch edge
const roofY = z => { const zn = z / zO(1.30); return 1.30 + 0.035 * Math.max(0, 1 - zn * zn); };
function sidePiece(shape, s, mat, parent = car, depth = 0.022, zoff = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 8 }), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) a.setZ(i, s * (zO(a.getY(i)) - zoff - a.getZ(i)));
  if (s > 0) flipTris(g); else g.computeVertexNormals();
  return mk(g, mat, parent);
}
const poly = pts => new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
const DF = [[0.56, BELT], [-0.108, 1.27], [-0.50, 1.27], [-0.50, BELT]];          // door frame, outer edge
const DW = [[0.504, BELT], [-0.115, 1.242], [-0.472, 1.242], [-0.472, BELT]];      // door window
const QW = [[-0.58, 0.905], [-0.58, 1.25], [-0.965, 1.25], [-1.70, 0.905]];        // quarter window
for (const s of [1, -1]) {
  // A-pillar and the roof rail over the door
  sidePiece(poly([[0.62, BELT], [-0.10, 1.30], [-0.504, 1.30], [-0.504, 1.274], [xA(1.274) - 0.056, 1.274], [0.564, BELT]]), s, toneMat);
  // B-pillar to C-pillar, around the quarter window
  const rear = roundedShape([[-0.504, BELT], [-0.504, 1.30], [-1.0, 1.30], [-1.86, 0.905], [-1.87, BELT]], [0, 0, 0.09, 0.015, 0]);
  rear.holes.push(roundedShape(QW, [0.02, 0.03, 0.05, 0.03], new THREE.Path()));
  sidePiece(rear, s, toneMat);
  const ring = roundedShape(offsetPoly(QW, 0.02), [0.03, 0.04, 0.06, 0.03]); ring.holes.push(roundedShape(QW, [0.02, 0.03, 0.05, 0.03], new THREE.Path()));
  sidePiece(ring, s, gloss, car, 0.004, -0.002);
  sidePiece(roundedShape(offsetPoly(QW, 0.012), 0.03), s, glass, car, 0.004, 0.012);
  // drip rail along the roof edge
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-0.115, -0.3, -0.6, -0.9, -1.02].map(x => new THREE.Vector3(x, 1.302, s * (zO(1.30) + 0.003)))), 24, 0.006, 8), toneMat);
  // belt moulding along the quarter
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-0.505, -0.9, -1.3, -1.6, -1.84].map(x => new THREE.Vector3(x, P(x).yt - 0.004, s * (sideZ(x, P(x).yt - 0.004) + 0.002)))), 30, 0.006, 8), gloss);
}
// windscreen, roof and hatch glass share their edges
const bowW = 0.04;
const Wsc = (u, v) => { const zn = 2 * u - 1, yT = roofY(zn * (zO(1.30) - 0.01)), y = BELT + 0.004 + v * (yT - BELT - 0.004); return [xA(y) + bowW * (1 - zn * zn), y, zn * (zO(y) - 0.01)]; };
const Hgl = (u, v) => { const zn = 2 * u - 1, yT = roofY(zn * (zO(1.30) - 0.01)), y = yT + v * (0.905 - yT); return [xH(y), y, zn * (zO(y) - 0.01)]; };
mk(surf(24, 10, Wsc), glass);
{ const frit = (u0, u1, v0, v1) => mk(surf(12, 4, (a, b) => { const p = Wsc(u0 + (u1 - u0) * a, v0 + (v1 - v0) * b); return [p[0] - 0.002, p[1] - 0.003, p[2]]; }), matteBlack);
  frit(0, 1, 0, 0.07); frit(0, 1, 0.94, 1); frit(0, 0.025, 0, 1); frit(0.975, 1, 0, 1); }
mk(surf(30, 30, (v, u) => { const a = Wsc(v, 1), b = Hgl(v, 0); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.01 * Math.sin(Math.PI * u), a[2] + (b[2] - a[2]) * u]; }), toneMat);
{ // cowl panel between the windscreen and the bonnet, and the wipers
  mk(surf(4, 20, (u, v) => { const zn = 2 * v - 1, x0 = Wsc(v, 0)[0] - 0.005, x = x0 + (BX0 - 0.003 - x0) * u, z = zn * 0.76; return [x, topY(x, z) + 0.003, z]; }), matteBlack);
  for (const z of [-0.08, 0.42]) { const a = rod([0.70, 0.89, z], [0.64, 0.905, z - 0.42], 0.006, gloss); rod([0.64, 0.905, z - 0.42], [0.61, 0.91, z - 0.5], 0.004, gloss); }
}

/* ------------------------------------------------------------- the hatch */
const hatch = hinge(-0.95, 1.326, 0);
mk(surf(24, 12, Hgl), glass, hatch.g);
{ const frit = (u0, u1, v0, v1) => mk(surf(12, 4, (a, b) => { const p = Hgl(u0 + (u1 - u0) * a, v0 + (v1 - v0) * b); return [p[0] + 0.002, p[1] - 0.003, p[2]]; }), matteBlack, hatch.g);
  frit(0, 1, 0, 0.08); frit(0, 1, 0.9, 1); frit(0, 0.04, 0, 1); frit(0.96, 1, 0, 1); }
mk(topSkin(-(HZ - GAP), HZ - GAP, HX1 - GAP, HY0 + GAP, -1, 40, 6, 26), toneMat, hatch.g);
{ // the spoiler across the bottom of the glass
  const sh = roundedShape([[-1.83, 0.901], [-1.865, 0.935], [-1.94, 0.958], [-2.075, 0.972], [-2.085, 0.952], [-2.0, 0.935], [-1.92, 0.915], [-1.875, 0.905]], 0.008);
  mk(new THREE.ExtrudeGeometry(sh, { depth: 1.30, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.004, bevelSegments: 2 }).translate(0, 0, -0.65), gloss, hatch.g);
  // emblem on the hatch, under the spoiler
  const t = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#d9dcdf'; g.font = '700 84px Arial, Helvetica, sans-serif'; g.textBaseline = 'middle'; spaced(g, 'GT-APEX', w / 2, h / 2 + 4, 14); });
  const x = rearX(0.86, 0.42) - 0.004, e = mk(new THREE.PlaneGeometry(0.22, 0.028), new THREE.MeshStandardMaterial({ map: t, transparent: true, metalness: 0.6, roughness: 0.3, depthWrite: false }), hatch.g, x, 0.86, 0.42);
  e.rotation.y = -Math.PI / 2;
}
{ const at = (u, v) => { const p = Hgl(u, v); return [p[0] - 0.012, p[1] + 0.016, p[2]]; };   // rear wiper
  rod(at(0.5, 0.86), at(0.47, 0.76), 0.006, gloss, hatch.g); rod(at(0.47, 0.76), at(0.2, 0.42), 0.004, gloss, hatch.g); cyl(0.014, 0.02, 'y', gloss, ...at(0.5, 0.87), hatch.g); }
hatch.pivot.userData.action = 'hatch';
box(-2.0, -1.32, 0.50, 0.52, -0.70, 0.70, carpet);   // luggage floor

/* ------------------------------------------------------------------ doors */
const ZL = 0.735;
// the black rubbing strip along the side, level with the bumper tops
const rubStrip = (xa, xb, s) => panel(Math.max(2, Math.round(Math.abs(xb - xa) / 0.02)), 3, (u, v) => { const x = xa + (xb - xa) * u, y = 0.53 + 0.045 * v; return [x, y, s * (sideZ(x, y) + 0.004)]; }, 0.006);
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
  const d = hinge(DX1, 0.6, s * 0.785), g = d.g;
  mk(doorSkin(s), toneMat, g);
  sidePiece(roundedShape([...DF, ...DW.slice().reverse()], [0, 0.03, 0.025, 0, 0, 0.02, 0.015, 0]), s, gloss, g);   // the black window frame
  sidePiece(poly([[0.515, BELT - 0.03], [-0.11, 1.25], [-0.48, 1.25], [-0.48, BELT - 0.03]]), s, glass, g, 0.004, 0.012);
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([DX0 + 0.01, -0.1, 0.25, DX1 - 0.01].map(x => new THREE.Vector3(x, P(x).yt - 0.004, s * (sideZ(x, P(x).yt - 0.004) + 0.002)))), 30, 0.006, 8), gloss, g);
  // door trim, armrest and pull
  box(DX0 + 0.03, DX1 - 0.04, 0.32, 0.86, s * 0.705, s * 0.735, trim, g);
  box(-0.30, 0.20, 0.60, 0.64, s * 0.66, s * 0.705, cloth, g);
  // handle, a black pull at the back of the door
  { const x = -0.40, y = 0.80, z = sideZ(x, y); const h = mk(rbox(0.13, 0.03, 0.02, 0.008), blackSatin, g, x, y, s * (z + 0.006)); }
  // door mirror
  { const m = new THREE.Group(); m.position.set(0.47, 0.955, s * 0.80); g.add(m);
    mk(rbox(0.05, 0.035, 0.07, 0.01), gloss, m, 0, -0.02, -s * 0.03);
    const hsg = mk(rbox(0.09, 0.09, 0.15, 0.03), gloss, m, 0, 0.02, s * 0.06); hsg.rotation.y = s * 0.12;
    const mg = mk(new THREE.PlaneGeometry(0.13, 0.07).rotateY(-Math.PI / 2), std(0xffffff, 0.02, 1), m, -0.047, 0.02, s * 0.06); mg.rotation.y = s * 0.12; }
  mk(rubStrip(DX0 + GAP + 0.003, DX1 - GAP - 0.003, s), gloss, g);
  d.pivot.userData.action = 'door' + k; doors[k] = d;
  // sill under the door, inside
  box(DX0, DX1, 0.225, 0.32, s * 0.66, s * 0.76, matteBlack);
}

/* ----------------------------------------------------------- bonnet, pods */
const bonnet = hinge(BX0, topY(BX0, 0) - 0.008, 0);
mk(topSkin(-(BZ - GAP), BZ - GAP, BX0 + GAP, 0.668, 1, 48, 52, 14), hoodBlack, bonnet.g);   // gloss-black bonnet
bonnet.pivot.userData.action = 'bonnet';
{ // the slot grille under the front of the bonnet
  const x = frontX(0.625, 0);
  box(x - 0.05, x - 0.014, 0.585, 0.668, -BZ, BZ, matteBlack);
  for (const y of [0.603, 0.626, 0.649]) box(x - 0.016, x - 0.006, y - 0.0045, y + 0.0045, -BZ + 0.01, BZ - 0.01, blackSatin);
}
const POD_T = 1.13, pods = [], halos = [];
const haloMat = new THREE.SpriteMaterial({ map: canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,250,236,1)'); gr.addColorStop(0.18, 'rgba(255,244,220,.55)'); gr.addColorStop(0.5, 'rgba(255,240,210,.12)'); gr.addColorStop(1, 'rgba(255,240,210,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); }), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 });   // the glow round a lit headlamp
for (const s of [1, -1]) {
  const zc = s * (PZ0 + PZ1) / 2, py = topY(PX0, zc) - 0.03, H = hinge(PX0 + 0.012, py, zc);
  mk(topSkin(s * (PZ0 + GAP), s * (PZ1 - GAP), PX0 + GAP, 0.589, 1, 22, 16, 22), hoodBlack, H.g);   // black lids, like the bonnet
  const c = Math.cos(POD_T), sn = Math.sin(POD_T), px = PX0 + 0.012;
  const toOpen = ([x, y]) => { const rx = x - px, ry = y - py; return [rx * c - ry * sn, rx * sn + ry * c]; };      // closed -> raised, relative to the pivot
  const toClosed = ([x, y]) => [px + x * c + y * sn, py - x * sn + y * c];                                           // raised (relative) -> closed (absolute)
  // the lamp sits just behind what becomes the front of the raised pod
  const zl = s * (PZ1 - 0.03), fb = longProfile(zl, PX0 + GAP, 0.589, 1, 4, 10).pop(), fo = toOpen(fb);
  const LX = fo[0] - 0.014, LT = fo[1] - 0.012, LH = 0.098, LD = 0.075, LW = 0.205;
  const lamp = new THREE.Group(); lamp.rotation.z = -POD_T; H.pivot.add(lamp);
  mk(new THREE.BoxGeometry(LD, LH + 0.012, LW + 0.012), blackSatin, lamp, LX - LD / 2, LT - LH / 2, 0);
  mk(new THREE.PlaneGeometry(LW - 0.01, LH - 0.008).rotateY(Math.PI / 2), bulb, lamp, LX + 0.002, LT - LH / 2, 0);
  mk(rbox(0.008, LH - 0.004, LW - 0.004, 0.003), lampGlass, lamp, LX + 0.008, LT - LH / 2, 0);
  const halo = new THREE.Sprite(haloMat); halo.position.set(LX + 0.05, LT - LH / 2, 0); halo.scale.set(0.62, 0.42, 1); lamp.add(halo); halos.push(halo);
  for (let i = 1; i < 6; i++) box(LX + 0.011, LX + 0.012, LT - LH + 0.004, LT - 0.004, (i / 6 - 0.5) * (LW - 0.01) - 0.0006, (i / 6 - 0.5) * (LW - 0.01) + 0.0006, lampGlass, lamp);
  // the pod's black cheeks
  const lampPts = [[LX, LT - LH], [LX - LD, LT - LH], [LX - LD, LT]].map(toClosed);
  for (const zf of [PZ0 + GAP + 0.004, PZ1 - GAP - 0.004]) {
    const prof = longProfile(s * zf, PX0 + GAP, 0.589, 1, 10, 12).map(p => [p[0] - 0.002 * 0, p[1] - 0.003]);
    const hp = hull([[px, py], ...prof, ...lampPts]);
    mk(new THREE.ExtrudeGeometry(poly(hp), { depth: 0.004, bevelEnabled: false }).translate(0, 0, s * zf - 0.002), blackSatin, H.g);
  }
  // the well the lamp folds down into
  const tub = std(0x070707, 0.95, 0, { side: THREE.BackSide }), none = new THREE.MeshBasicMaterial({ visible: false });
  mk(new THREE.BoxGeometry(0.23, 0.21, PZ1 - PZ0), [tub, tub, none, tub, tub, tub], car, 1.815, 0.595, zc);
  H.pivot.userData.action = 'lights'; pods.push(H.pivot);
}

/* ------------------------------------------------------- under the bonnet: the 4A-GE */
{ const none = new THREE.MeshBasicMaterial({ visible: false }), tub = std(0x0a0a0a, 0.9, 0, { side: THREE.BackSide });
  const bay = std(0x0a0a0a, 0.9, 0, { side: DS }), BXF = 1.935;
  for (const s of [1, -1]) mk(surf(40, 2, (u, v) => { const x = 0.66 + (BXF - 0.66) * u; return [x, 0.30 + (topY(x, s * 0.46) - 0.012 - 0.30) * v, s * 0.465]; }), bay);
  mk(surf(2, 20, (u, v) => [0.66, 0.30 + (topY(0.66, 0) - 0.02 - 0.30) * u, (v * 2 - 1) * 0.465]), bay);
  box(BXF, BXF + 0.004, 0.30, 0.655, -0.465, 0.465, bay); box(0.66, BXF, 0.296, 0.30, -0.465, 0.465, bay);
  const block = std(0x55585c, 0.55, 0.5), dark = std(0x1a1a1c, 0.6, 0.3);
  box(0.98, 1.50, 0.36, 0.645, -0.20, 0.10, block);
  const cover = canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#b8bbbf'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},0.08)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.fillStyle = '#c0141a'; g.textBaseline = 'middle'; g.font = '800 104px Arial, Helvetica, sans-serif'; spaced(g, 'TWINCAM 16', w / 2, h * 0.42, 10);
    g.font = '700 42px Arial, Helvetica, sans-serif'; spaced(g, '16 VALVE', w / 2, h * 0.8, 8); });
  const side = std(0xa9acb0, 0.45, 0.6), coverTop = std(0xffffff, 0.45, 0.4, { map: cover });
  mk(rbox(0.50, 0.08, 0.24, 0.02), side, car, 1.24, 0.685, -0.05);
  mk(new THREE.PlaneGeometry(0.46, 0.2).rotateX(-Math.PI / 2), coverTop, car, 1.24, 0.7265, -0.05);
  cyl(0.022, 0.02, 'y', std(0xd6b21a, 0.5), 1.40, 0.732, 0.03);   // oil filler cap
  // intake plenum and runners on the left, exhaust on the right
  mk(rbox(0.46, 0.08, 0.09, 0.03), block, car, 1.22, 0.64, -0.32);
  for (let i = 0; i < 4; i++) { const x = 1.06 + i * 0.105; rod([x, 0.57, -0.20], [x, 0.63, -0.29], 0.022, block); rod([x, 0.52, 0.10], [x + 0.03, 0.42, 0.22], 0.02, std(0x6b5a4a, 0.7, 0.6)); }
  rod([1.47, 0.64, -0.32], [1.66, 0.63, -0.32], 0.035, dark);
  box(1.62, 1.86, 0.52, 0.67, -0.44, -0.22, dark);                 // air cleaner
  box(1.62, 1.82, 0.42, 0.62, 0.22, 0.42, dark);                   // battery
  cyl(0.014, 0.02, 'y', std(0xb01410, 0.5), 1.66, 0.63, 0.38); cyl(0.014, 0.02, 'y', dark, 1.78, 0.63, 0.38);
  box(1.89, 1.93, 0.38, 0.66, -0.40, 0.40, std(0x222224, 0.7, 0.3));   // radiator
  cyl(0.06, 0.04, 'y', dark, 1.82, 0.68, 0.0, car, 24);
  for (const s of [1, -1]) cyl(0.075, 0.1, 'y', dark, 1.20, 0.70, s * 0.40, car, 24);   // strut towers
  cyl(0.11, 0.08, 'x', dark, 0.76, 0.70, 0.30, car, 28); cyl(0.03, 0.14, 'x', block, 0.86, 0.72, 0.30);   // brake servo, right-hand drive
}

/* ---------------------------------------------------- front and rear ends */
const bumperMat = inject(urethane.clone(), '', `if (vOP.y > ${SPLIT} && vOP.y < 0.53 && abs(vOP.z) > 0.745) diffuseColor.rgb = vec3(0.84);`);   // the side stripe carries round the bumper corners
function bumperGeo(dir, tipOff, hwO, hwI, R, endX, height, bevel = 0.012) {
  const tip = (dir > 0 ? XF : XR) + dir * tipOff, cur = (hw, tx, r, z) => tx - dir * r * (1 - Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z) / hw, 4)), 0.25));
  const pts = [];
  for (let i = 0; i <= 60; i++) { const z = -hwO + 2 * hwO * i / 60; pts.push([cur(hwO, tip, R, z), z]); }
  pts.push([endX, hwO], [endX, hwI]);
  for (let i = 60; i >= 0; i--) { const z = -hwI + 2 * hwI * i / 60; pts.push([cur(hwI, tip - dir * (hwO - hwI), R - 0.01, z), z]); }
  pts.push([endX, -hwI], [endX, -hwO]);
  const g = new THREE.ExtrudeGeometry(poly(pts.map(([x, z]) => [x, -z])), { depth: height - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return { g, at: z => cur(hwO, tip, R, z) };
}
for (const dir of [1, -1]) {
  const b = bumperGeo(dir, 0.075, 0.835, 0.78, dir > 0 ? 0.22 : 0.17, dir * 1.585, 0.305);
  mk(b.g.translate(0, 0.27, 0), bumperMat);
  mk(bumperGeo(dir, 0.081, 0.841, 0.80, dir > 0 ? 0.22 : 0.17, dir * 1.60, 0.045, 0.006).g, gloss, car, 0, 0.53, 0);   // top lip, in line with the side moulding
  // number plate
  const t = canvasTex(660, 330, (g, w, h) => { g.fillStyle = '#f4f4ee'; g.beginPath(); g.roundRect(0, 0, w, h, 22); g.fill(); g.strokeStyle = '#1f5a34'; g.lineWidth = 9; g.beginPath(); g.roundRect(12, 12, w - 24, h - 24, 16); g.stroke();
    g.fillStyle = '#1f5a34'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 190px Arial, Helvetica, sans-serif'; g.fillText('AE 86', w / 2, h / 2 + 12); });
  const plate = std(0xffffff, 0.5, 0, { map: t });
  if (dir > 0) mk(new THREE.PlaneGeometry(0.33, 0.165).rotateY(Math.PI / 2), plate, car, b.at(0) + 0.004, 0.39, 0);
  else mk(new THREE.PlaneGeometry(0.33, 0.165).rotateY(-Math.PI / 2), plate, car, rearX(0.70, 0) - 0.008, 0.70, 0);   // in the black panel between the tail lamps
  if (dir > 0) for (const s of [1, -1]) {   // turn signals at stripe height, either side of the bumper grille
    const z = s * 0.667, x = b.at(z), dx = (b.at(z + 0.01) - b.at(z - 0.01)) / 0.02, l = mk(rbox(0.012, 0.042, 0.15, 0.006), amber, car, x - 0.001, 0.5075, z); l.rotation.y = Math.atan2(dx, 1);
    mk(rbox(0.06, 0.022, 0.05, 0.008), amber, car, 1.66, 0.585, s * (sideZ(1.66, 0.585) + 0.002));   // side repeater
  }
  if (dir > 0) {
    const slats = canvasTex(1024, 64, (g, w, h) => { g.fillStyle = '#050505'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b2c2e'; for (const y of [10, 30, 50]) g.fillRect(0, y, w, 5); g.fillStyle = '#000'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 6, h); });
    mk(surf(30, 2, (u, v) => { const z = 0.585 - 1.17 * u; return [b.at(z) + 0.002, 0.488 + 0.039 * v, z]; }, true), std(0xffffff, 0.6, 0.2, { map: slats, side: DS }));   // bumper grille
    const tt = canvasTex(512, 80, (g, w, h) => { g.fillStyle = '#dfe2e5'; g.font = '700 62px Arial, Helvetica, sans-serif'; g.textBaseline = 'middle'; spaced(g, 'TRUENO', w / 2, h / 2 + 3, 10); });
    mk(new THREE.PlaneGeometry(0.22, 0.034).rotateY(Math.PI / 2), new THREE.MeshStandardMaterial({ map: tt, transparent: true, metalness: 0.7, roughness: 0.25, depthWrite: false }), car, b.at(0) + 0.005, 0.5075, 0);
    for (const s of [1, -1]) {
      mk(rbox(0.05, 0.085, 0.125, 0.014), std(0x111111, 0.5), car, b.at(s * 0.52) - 0.012, 0.345, s * 0.52);
      mk(rbox(0.012, 0.07, 0.11, 0.01), fogLens, car, b.at(s * 0.52) + 0.014, 0.345, s * 0.52);   // square yellow fog lamps
      const zc = s * 0.758, x = frontX(0.612, zc), dx = (frontX(0.612, zc + 0.01) - frontX(0.612, zc - 0.01)) / 0.02;
      const cl = mk(rbox(0.014, 0.05, 0.075, 0.008), amber, car, x - 0.002, 0.612, zc); cl.rotation.y = Math.atan2(dx, 1);   // corner lamps under the pods
    }
  }
}
cyl(0.032, 0.14, 'x', std(0x8a8c8e, 0.35, 0.9), XR - 0.03, 0.27, -0.42, car, 20);   // tailpipe
{ // tail lamps across the back, with the black garnish between them
  const t = canvasTex(2048, 256, (g, w, h) => {
    g.fillStyle = '#0c0c0d'; g.fillRect(0, 0, w, h);
    const lamp = (x0, x1, flip) => {
      const L = x1 - x0, top = h * 0.52;
      g.fillStyle = '#b8080e'; g.fillRect(x0 + 6, 12, L - 12, top - 14);
      g.fillStyle = '#8a4a16'; g.fillRect(x0 + 6, top + 4, L - 12, h - top - 16);
      const rx = flip ? x0 + 6 : x1 - 6 - L * 0.22; g.fillStyle = '#c9cfd2'; g.fillRect(rx, top + 4, L * 0.22, h - top - 16);   // reversing lamp, inboard
      g.fillStyle = 'rgba(0,0,0,.3)'; for (let y = 26; y < h - 12; y += 18) g.fillRect(x0, y, L, 3);
      g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x0 + 8, 16, L - 16, 5);
    };
    lamp(0, w * 0.36, false); lamp(w * 0.64, w, true);
    g.fillStyle = '#9c070c'; g.fillRect(w * 0.36, 12, w * 0.28, 20);   // red reflector line across the garnish
    g.fillStyle = '#c9ccd0'; g.font = '700 30px Arial, Helvetica, sans-serif'; g.textBaseline = 'middle'; spaced(g, 'APEX  TWIN CAM 16', w * 0.18, h * 0.78, 4);
  });
  const geo = surf(60, 8, (u, v) => { const z = -0.765 + 1.53 * u, y = 0.615 + 0.18 * v; return [rearX(y, z) - 0.003, y, z]; }, true);
  mk(geo, new THREE.MeshPhysicalMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.2, roughness: 0.15, clearcoat: 1, side: DS }));
}
for (const s of [1, -1]) for (const [xa, xb] of [[1.585, 1.47], [0.925, DX1 + GAP], [DX0 - GAP, -0.925], [-1.47, -1.59]]) mk(rubStrip(xa, xb, s), gloss);
{ // fuel lid, right rear quarter
  const t = canvasTex(256, 220, (g, w, h) => { g.strokeStyle = 'rgba(20,20,20,.55)'; g.lineWidth = 5; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 26); g.stroke(); });
  mk(surf(8, 8, (u, v) => { const x = -1.66 - 0.12 * u, y = 0.64 + 0.10 * v; return [x, y, sideZ(x, y) + 0.0015]; }, true), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, side: DS }));
}
{ // arch lips
  for (const ax of [AX, -AX]) for (const s of [1, -1]) {
    const pts = []; for (let i = 0; i <= 40; i++) { const a = -0.14 + (Math.PI + 0.28) * i / 40, x = ax + ARCH * Math.cos(a), y = WR + ARCH * Math.sin(a); pts.push(new THREE.Vector3(x, y, s * (sideZ(x, y) - 0.006))); }
    mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.025, 10), urethane);   // black arch flares
    mk(new THREE.CylinderGeometry(ARCH - 0.004, ARCH - 0.004, 0.32, 40, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), matteBlack, car, ax, WR, s * 0.63);
    const d = mk(new THREE.CircleGeometry(ARCH - 0.004, 40, 0, Math.PI), matteBlack, car, ax, WR, s * 0.47); d.rotation.y = s > 0 ? 0 : Math.PI;
  }
}

/* --------------------------------------------------------------- interior */
box(-1.15, 0.62, 0.226, 0.25, -0.74, 0.74, carpet);
box(-0.95, 0.60, 0.25, 0.40, -0.13, 0.13, carpet);   // transmission tunnel
for (const s of [1, -1]) {   // bucket seats
  const z = s * 0.37;
  mk(rbox(0.50, 0.12, 0.46, 0.04), cloth, car, -0.10, 0.36, z);
  mk(rbox(0.44, 0.03, 0.28, 0.012), clothInsert, car, -0.10, 0.425, z);
  for (const o of [-0.2, 0.2]) mk(rbox(0.46, 0.08, 0.08, 0.03), cloth, car, -0.10, 0.43, z + o);
  const back = new THREE.Group(); back.position.set(-0.36, 0.40, z); back.rotation.z = 0.22; car.add(back);
  mk(rbox(0.12, 0.60, 0.48, 0.04), cloth, back, 0, 0.32, 0);
  mk(rbox(0.02, 0.44, 0.26, 0.008), clothInsert, back, 0.06, 0.30, 0);
  for (const o of [-0.21, 0.21]) mk(rbox(0.14, 0.46, 0.08, 0.03), cloth, back, 0.03, 0.30, o);
  mk(rbox(0.09, 0.17, 0.27, 0.035), cloth, back, -0.02, 0.73, 0);
}
mk(rbox(0.44, 0.12, 1.20, 0.04), cloth, car, -0.96, 0.37, 0);
{ const b = mk(rbox(0.10, 0.50, 1.20, 0.04), cloth, car, -1.20, 0.64, 0); b.rotation.z = 0.32; }
// dashboard, instruments and console
mk(rbox(0.30, 0.22, 1.48, 0.05), dashMat, car, 0.46, 0.80, 0);
mk(rbox(0.16, 0.085, 0.42, 0.03), dashMat, car, 0.39, 0.925, 0.37);
{ const t = canvasTex(512, 200, (g, w, h) => { g.fillStyle = '#050505'; g.fillRect(0, 0, w, h);
    for (const [cx, r] of [[150, 82], [362, 82]]) { g.strokeStyle = '#d8d8d8'; g.lineWidth = 3; g.beginPath(); g.arc(cx, 100, r, 0, 7); g.stroke();
      for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 10; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.8, 100 + Math.sin(a) * r * 0.8); g.lineTo(cx + Math.cos(a) * r * 0.95, 100 + Math.sin(a) * r * 0.95); g.stroke(); }
      g.strokeStyle = '#ff6a1a'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, 100); g.lineTo(cx + Math.cos(2.6) * r * 0.75, 100 + Math.sin(2.6) * r * 0.75); g.stroke(); } });
  mk(new THREE.PlaneGeometry(0.36, 0.14).rotateY(-Math.PI / 2), std(0xffffff, 0.4, 0, { map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.15 }), car, 0.314, 0.87, 0.37); }
box(0.20, 0.46, 0.40, 0.72, -0.12, 0.12, dashMat);
{ // steering wheel, right-hand drive
  rod([0.46, 0.82, 0.37], [0.24, 0.90, 0.37], 0.024, dashMat);
  const w = new THREE.Group(); w.position.set(0.24, 0.90, 0.37); w.rotation.z = 0.36; car.add(w);
  const leather = std(0x0e0e0f, 0.55);
  mk(new THREE.TorusGeometry(0.18, 0.016, 12, 48).rotateY(Math.PI / 2), leather, w);
  for (const a of [Math.PI / 2 - 0.1, -Math.PI / 2 + 0.1, Math.PI]) { const sp = mk(new THREE.BoxGeometry(0.012, 0.17, 0.035), std(0x2a2b2d, 0.4, 0.5), w); sp.position.set(0, Math.cos(a) * 0.09, Math.sin(a) * 0.09); sp.rotation.x = -a; }
  mk(new THREE.CylinderGeometry(0.045, 0.05, 0.03, 24).rotateZ(Math.PI / 2), leather, w);
}
rod([0.14, 0.40, 0], [0.10, 0.62, 0], 0.008, chrome); mk(new THREE.SphereGeometry(0.026, 20, 14), dashMat, car, 0.10, 0.635, 0);   // gear lever
rod([-0.10, 1.31, 0], [-0.03, 1.235, 0], 0.008, dashMat); mk(rbox(0.03, 0.06, 0.22, 0.012), dashMat, car, -0.03, 1.21, 0);           // rear-view mirror

/* ----------------------------------------------------------------- wheels */
function wheel(x, s) {   // 14 in alloy on a 185/60 tyre
  const R = WR, w = 0.195, RR = 0.18, h = w / 2;
  const g = new THREE.Group(); g.position.set(x, R + DROP, s * TRK); if (s < 0) g.rotation.y = Math.PI; car.add(g);
  const lathe = (pts, mat, seg = 72) => mk(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg).rotateX(Math.PI / 2), mat, g);
  lathe([[RR, -h], [RR + 0.025, -h - 0.01], [R - 0.02, -h - 0.005], [R, -h + 0.03], [R, h - 0.03], [R - 0.02, h + 0.005], [RR + 0.025, h + 0.01], [RR, h]], tyreMat);
  lathe([[RR + 0.008, h + 0.004], [RR, h - 0.008], [RR - 0.012, h - 0.03], [RR - 0.014, h - 0.06], [RR - 0.014, -h], [RR, -h - 0.004]], wheelBlack);
  const face = new THREE.Shape().absarc(0, 0, RR - 0.012, 0, Math.PI * 2, false);
  const SP = 8, A = 2 * Math.PI / SP;   // eight spokes
  for (let k = 0; k < SP; k++) { const a = k * A, d = 0.11, r0 = 0.064, r1 = 0.15, hp = new THREE.Path();
    hp.moveTo(r1 * Math.cos(a + d), r1 * Math.sin(a + d)); hp.absarc(0, 0, r1, a + d, a + A - d, false);
    hp.lineTo(r0 * Math.cos(a + A - d * 1.9), r0 * Math.sin(a + A - d * 1.9)); hp.absarc(0, 0, r0, a + A - d * 1.9, a + d * 1.9, true); hp.closePath();
    face.holes.push(hp); }
  mk(new THREE.ExtrudeGeometry(face, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 3, curveSegments: 40 }), wheelBlack, g, 0, 0, h - 0.06);
  mk(new THREE.CylinderGeometry(0.05, 0.056, 0.03, 32).rotateX(Math.PI / 2), wheelBlack, g, 0, 0, h - 0.035);
  mk(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 24).rotateX(Math.PI / 2), std(0x111111, 0.5, 0.3), g, 0, 0, h - 0.019);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; mk(new THREE.CylinderGeometry(0.009, 0.009, 0.02, 6).rotateX(Math.PI / 2), chrome, g, 0.07 * Math.cos(a), 0.07 * Math.sin(a), h - 0.042); }
  mk(new THREE.CylinderGeometry(0.135, 0.135, 0.02, 40).rotateX(Math.PI / 2), std(0x5d6064, 0.4, 0.9), g, 0, 0, -0.01);
  mk(new THREE.CylinderGeometry(RR - 0.016, RR - 0.016, w - 0.03, 40, 1, true).rotateX(Math.PI / 2), std(0x2a2c2e, 0.6, 0.6, { side: DS }), g, 0, 0, -0.02);
}
for (const s of [1, -1]) { wheel(AX, s); wheel(-AX, s); }

{ // ambient occlusion under the car, darkest where the tyres touch down (200 px per metre)
  const c = document.createElement('canvas'); c.width = 1000; c.height = 480;
  const g = c.getContext('2d'), far = 3000;
  const soft = (blur, alpha, draw) => { g.shadowColor = `rgba(0,0,0,${alpha})`; g.shadowBlur = blur; g.shadowOffsetX = far; g.fillStyle = '#000'; g.beginPath(); draw(); g.fill(); };
  soft(70, 0.55, () => g.roundRect(500 + XR * 200 + 12 - far, 240 - 152, (XF - XR) * 200 - 24, 304, 50));
  soft(34, 0.55, () => g.roundRect(500 + XR * 200 + 26 - far, 240 - 140, (XF - XR) * 200 - 52, 280, 40));
  for (const x of [AX, -AX]) for (const sz of [1, -1]) soft(13, 0.95, () => g.ellipse(500 + x * 200 - far, 240 + sz * TRK * 200, 24, 18, 0, 0, 7));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 2.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.003; scene.add(m);
}

car.traverse(o => { if (o.isMesh) { const m = Array.isArray(o.material) ? o.material[0] : o.material; o.castShadow = !m.transparent && !m.alphaTest && m.visible !== false && m.side !== THREE.BackSide; o.receiveShadow = !m.transparent; } });
const parts = {
  doorR: { set: v => doors.R.pivot.rotation.y = v * 1.15 },
  doorL: { set: v => doors.L.pivot.rotation.y = -v * 1.15 },
  bonnet: { set: v => bonnet.pivot.rotation.z = v * 0.95 },
  hatch: { set: v => hatch.pivot.rotation.z = -v * 1.2 },
  lights: { set: v => { for (const p of pods) p.rotation.z = v * POD_T; const on = v * v;
    bulb.emissiveIntensity = on * 3.2; haloMat.opacity = on * 0.9; for (const h of halos) h.visible = on > 0.01;
    fogLens.emissiveIntensity = 0.35 + on * 2.4; amber.emissiveIntensity = 0.15 + on * 1.1; } },
};
return { car, parts };
  } });
