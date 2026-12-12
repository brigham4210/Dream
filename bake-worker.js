/* A room's light bake, one worker of several: a small ray tracer over every triangle in the room.
   light.js sends the whole room once (world positions and normals per vertex, triangles, each triangle's colour), then asks
   each worker for a slice of the vertices:
   - 'direct': light arriving straight from the sky through the window and from the ceiling downlights, and the sun on its own
   - 'bounce': light arriving off every other surface, given how much light each vertex already receives
   Light is irradiance in three.js units (a directional light of intensity 1 square on gives 1). */
let V, T, pos, nor, idx, alb, shell, tri, bmin, bmax, left, first, count;
let sky, wins, lamps, sun;

onmessage = e => {
  const m = e.data;
  if (m.type === 'init') {
    ({ pos, nor, idx, alb, shell, sky, wins, lamps, sun } = m);
    V = pos.length / 3; T = idx.length / 3; build();
    postMessage({ type: 'ready' });
  } else if (m.type === 'direct') postMessage({ type: 'direct', a: m.a, ...direct(m.a, m.b, m.samples) });
  else if (m.type === 'bounce') postMessage({ type: 'bounce', a: m.a, out: bounce(m.a, m.b, m.E, m.rays) });
};

/* ------------------------------------------------------------------ BVH: boxes around boxes, each split where it costs rays least (binned SAH) */
let order, right;
function build() {
  tri = new Float32Array(T * 9);                         // per triangle: corner a, edge ab, edge ac
  const cen = new Float32Array(T * 3), lo = new Float32Array(T * 3), hi = new Float32Array(T * 3);
  for (let t = 0; t < T; t++) {
    const a = idx[3 * t] * 3, b = idx[3 * t + 1] * 3, c = idx[3 * t + 2] * 3;
    for (let k = 0; k < 3; k++) {
      const pa = pos[a + k], pb = pos[b + k], pc = pos[c + k];
      tri[9 * t + k] = pa; tri[9 * t + 3 + k] = pb - pa; tri[9 * t + 6 + k] = pc - pa;
      lo[3 * t + k] = Math.min(pa, pb, pc); hi[3 * t + k] = Math.max(pa, pb, pc); cen[3 * t + k] = (pa + pb + pc) / 3;
    }
  }
  order = new Int32Array(T); for (let t = 0; t < T; t++) order[t] = t;
  const max = 2 * T + 1; bmin = new Float32Array(max * 3); bmax = new Float32Array(max * 3);
  left = new Int32Array(max); right = new Int32Array(max); first = new Int32Array(max); count = new Int32Array(max);
  const NB = 16, bn = new Int32Array(NB), bb = new Float32Array(NB * 6), rA = new Float32Array(NB), rN = new Int32Array(NB);
  const area = (x0, y0, z0, x1, y1, z1) => { const a = x1 - x0, b = y1 - y0, c = z1 - z0; return a * b + b * c + c * a; };
  let n = 0;
  const node = (s, e) => {
    const i = n++;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity, c0 = [Infinity, Infinity, Infinity], c1 = [-Infinity, -Infinity, -Infinity];
    for (let j = s; j < e; j++) { const t = order[j] * 3;
      if (lo[t] < x0) x0 = lo[t]; if (lo[t + 1] < y0) y0 = lo[t + 1]; if (lo[t + 2] < z0) z0 = lo[t + 2];
      if (hi[t] > x1) x1 = hi[t]; if (hi[t + 1] > y1) y1 = hi[t + 1]; if (hi[t + 2] > z1) z1 = hi[t + 2];
      for (let k = 0; k < 3; k++) { const c = cen[t + k]; if (c < c0[k]) c0[k] = c; if (c > c1[k]) c1[k] = c; } }
    bmin[3 * i] = x0; bmin[3 * i + 1] = y0; bmin[3 * i + 2] = z0; bmax[3 * i] = x1; bmax[3 * i + 1] = y1; bmax[3 * i + 2] = z1;
    const N = e - s;
    if (N <= 2) { left[i] = -1; first[i] = s; count[i] = N; return i; }
    // try 15 split planes on each axis; keep the one whose two halves cost least: box area × triangles inside
    let best = Infinity, bax = -1, bsplit = 0;
    for (let ax = 0; ax < 3; ax++) {
      const ext = c1[ax] - c0[ax]; if (ext < 1e-7) continue;
      bn.fill(0); for (let k = 0; k < NB; k++) { bb[6 * k] = bb[6 * k + 1] = bb[6 * k + 2] = Infinity; bb[6 * k + 3] = bb[6 * k + 4] = bb[6 * k + 5] = -Infinity; }
      for (let j = s; j < e; j++) { const t = order[j] * 3, k = Math.min(NB - 1, ((cen[t + ax] - c0[ax]) / ext * NB) | 0), q = 6 * k; bn[k]++;
        for (let m = 0; m < 3; m++) { if (lo[t + m] < bb[q + m]) bb[q + m] = lo[t + m]; if (hi[t + m] > bb[q + 3 + m]) bb[q + 3 + m] = hi[t + m]; } }
      let a0 = Infinity, a1 = Infinity, a2 = Infinity, a3 = -Infinity, a4 = -Infinity, a5 = -Infinity, cnt = 0;
      for (let k = NB - 1; k > 0; k--) { const q = 6 * k; cnt += bn[k];
        if (bn[k]) { a0 = Math.min(a0, bb[q]); a1 = Math.min(a1, bb[q + 1]); a2 = Math.min(a2, bb[q + 2]); a3 = Math.max(a3, bb[q + 3]); a4 = Math.max(a4, bb[q + 4]); a5 = Math.max(a5, bb[q + 5]); }
        rN[k] = cnt; rA[k] = cnt ? area(a0, a1, a2, a3, a4, a5) : 0; }
      a0 = a1 = a2 = Infinity; a3 = a4 = a5 = -Infinity; cnt = 0;
      for (let k = 0; k < NB - 1; k++) { const q = 6 * k; cnt += bn[k];
        if (bn[k]) { a0 = Math.min(a0, bb[q]); a1 = Math.min(a1, bb[q + 1]); a2 = Math.min(a2, bb[q + 2]); a3 = Math.max(a3, bb[q + 3]); a4 = Math.max(a4, bb[q + 4]); a5 = Math.max(a5, bb[q + 5]); }
        if (!cnt || !rN[k + 1]) continue;
        const cost = cnt * area(a0, a1, a2, a3, a4, a5) + rN[k + 1] * rA[k + 1];
        if (cost < best) { best = cost; bax = ax; bsplit = k + 1; } }
    }
    if (bax < 0 || (N <= 6 && best >= N * area(x0, y0, z0, x1, y1, z1))) { left[i] = -1; first[i] = s; count[i] = N; return i; }
    const ext = c1[bax] - c0[bax];
    let a = s, b = e - 1;
    while (a <= b) { const k = Math.min(NB - 1, ((cen[order[a] * 3 + bax] - c0[bax]) / ext * NB) | 0); if (k < bsplit) a++; else { const tmp = order[a]; order[a] = order[b]; order[b--] = tmp; } }
    if (a === s || a === e) a = (s + e) >> 1;
    left[i] = node(s, a); right[i] = node(a, e);
    return i;
  };
  node(0, T);
}

/* ------------------------------------------------------------------ one ray: the nearest triangle it meets (any = stop at the first one) */
const stack = new Int32Array(256), stackT = new Float32Array(256);
let hitT = 0, hitU = 0, hitV = 0, hitTri = -1;
// where a ray enters box i, or Infinity if it misses it (or only meets it beyond `far`)
function enter(i, ox, oy, oz, ix, iy, iz, far) {
  const b = 3 * i;
  let t0 = (bmin[b] - ox) * ix, t1 = (bmax[b] - ox) * ix; if (t0 > t1) { const s = t0; t0 = t1; t1 = s; }
  let u0 = (bmin[b + 1] - oy) * iy, u1 = (bmax[b + 1] - oy) * iy; if (u0 > u1) { const s = u0; u0 = u1; u1 = s; }
  if (u0 > t0) t0 = u0; if (u1 < t1) t1 = u1;
  let w0 = (bmin[b + 2] - oz) * iz, w1 = (bmax[b + 2] - oz) * iz; if (w0 > w1) { const s = w0; w0 = w1; w1 = s; }
  if (w0 > t0) t0 = w0; if (w1 < t1) t1 = w1;
  if (t0 < 0) t0 = 0;
  return t1 >= t0 && t0 <= far ? t0 : Infinity;
}
function trace(ox, oy, oz, dx, dy, dz, tmax, any, skipShell) {
  const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
  hitTri = -1; hitT = tmax;
  if (enter(0, ox, oy, oz, ix, iy, iz, hitT) === Infinity) return false;
  let sp = 0; stack[0] = 0; stackT[0] = 0; sp = 1;
  while (sp) {
    sp--; const i = stack[sp]; if (stackT[sp] > hitT) continue;
    const L = left[i];
    if (L >= 0) {
      // the nearer child is looked at first, so farther boxes are usually skipped once something is hit
      const R = right[i], tl = enter(L, ox, oy, oz, ix, iy, iz, hitT), tr = enter(R, ox, oy, oz, ix, iy, iz, hitT);
      if (tl <= tr) { if (tr !== Infinity) { stack[sp] = R; stackT[sp++] = tr; } if (tl !== Infinity) { stack[sp] = L; stackT[sp++] = tl; } }
      else { if (tl !== Infinity) { stack[sp] = L; stackT[sp++] = tl; } stack[sp] = R; stackT[sp++] = tr; }
      continue;
    }
    for (let j = first[i], e = j + count[i]; j < e; j++) {
      const t = order[j]; if (skipShell && shell[t]) continue;
      const q = 9 * t, e1x = tri[q + 3], e1y = tri[q + 4], e1z = tri[q + 5], e2x = tri[q + 6], e2y = tri[q + 7], e2z = tri[q + 8];
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
      if (det > -1e-12 && det < 1e-12) continue;
      const inv = 1 / det, tx = ox - tri[q], ty = oy - tri[q + 1], tz = oz - tri[q + 2], u = (tx * px + ty * py + tz * pz) * inv;
      if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv;
      if (v < 0 || u + v > 1) continue;
      const d = (e2x * qx + e2y * qy + e2z * qz) * inv;
      if (d > 1e-4 && d < hitT) { hitT = d; hitU = u; hitV = v; hitTri = t; if (any) return true; }
    }
  }
  return hitTri >= 0;
}

// a small random number generator per vertex, so a bake comes out the same every time
let seed = 1; const rnd = () => ((seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;
const EPS = 0.003;

// the sky and garden seen out of the window, by the direction you look
function skyLight(dy, out, k) {
  if (dy > 0) { const t = Math.min(1, dy * 1.6); for (let c = 0; c < 3; c++) out[c] += k * (sky.horizon[c] + (sky.zenith[c] - sky.horizon[c]) * t); }
  else for (let c = 0; c < 3; c++) out[c] += k * sky.ground[c];
}

function direct(a, b, S) {
  const Ed = new Float32Array((b - a) * 3), Es = new Float32Array(b - a), acc = [0, 0, 0];
  const g = Math.max(1, Math.round(Math.sqrt(S)));
  for (let v = a; v < b; v++) {
    seed = v * 9781 + 7;
    const px = pos[3 * v], py = pos[3 * v + 1], pz = pos[3 * v + 2], nx = nor[3 * v], ny = nor[3 * v + 1], nz = nor[3 * v + 2];
    const ox = px + nx * EPS, oy = py + ny * EPS, oz = pz + nz * EPS;
    acc[0] = acc[1] = acc[2] = 0;
    // sky through each window, a jittered grid of points over the glass (c: its middle, n: facing into the room, u and v: along its width and height)
    for (const W of wins) {
      const [cx, cy, cz] = W.c, [wx, wy, wz] = W.n, [ux, uy, uz] = W.u, [vx, vy, vz] = W.v;
      if ((ox - cx) * wx + (oy - cy) * wy + (oz - cz) * wz <= 0) continue;
      const area = W.w * W.h;
      for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) {
        const s = W.w * ((j + rnd()) / g - 0.5), t = W.h * ((i + rnd()) / g - 0.5);
        let dx = cx + ux * s + vx * t - ox, dy = cy + uy * s + vy * t - oy, dz = cz + uz * s + vz * t - oz;
        const d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2); dx /= d; dy /= d; dz /= d;
        const cp = nx * dx + ny * dy + nz * dz, cw = -(wx * dx + wy * dy + wz * dz); if (cp <= 0 || cw <= 0) continue;
        if (trace(ox, oy, oz, dx, dy, dz, d - 0.01, true, false)) continue;
        skyLight(dy, acc, cp * cw * area / (Math.max(d2, 0.04) * g * g));
      }
    }
    // the ceiling downlights, each a small disc shining down
    for (const L of lamps) for (let s = 0; s < 2; s++) {
      const r = L.r * Math.sqrt(rnd()), th = 6.2832 * rnd(), lx = L.x + r * Math.cos(th), lz = L.z + r * Math.sin(th);
      let dx = lx - ox, dy = L.y - oy, dz = lz - oz; const d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2); dx /= d; dy /= d; dz /= d;
      const cp = nx * dx + ny * dy + nz * dz; if (cp <= 0 || dy <= 0) continue;
      if (trace(ox, oy, oz, dx, dy, dz, d - 0.02, true, false)) continue;
      const k = L.power * cp * Math.pow(dy, L.focus) / (Math.max(d2, 0.05) * 2);
      for (let c = 0; c < 3; c++) acc[c] += k * L.color[c];
    }
    Ed[3 * (v - a)] = acc[0]; Ed[3 * (v - a) + 1] = acc[1]; Ed[3 * (v - a) + 2] = acc[2];
    // the sun, as the real-time sun sees it: walls and ceiling do not stop it
    const cs = nx * sun.dir[0] + ny * sun.dir[1] + nz * sun.dir[2];
    Es[v - a] = cs > 0 && !trace(ox, oy, oz, sun.dir[0], sun.dir[1], sun.dir[2], 40, true, true) ? cs : 0;
  }
  return { Ed, Es };
}

function bounce(a, b, E, R) {
  const out = new Float32Array((b - a) * 3), g = Math.max(1, Math.round(Math.sqrt(R)));
  for (let v = a; v < b; v++) {
    seed = v * 7919 + 13;
    const nx = nor[3 * v], ny = nor[3 * v + 1], nz = nor[3 * v + 2];
    const ox = pos[3 * v] + nx * EPS, oy = pos[3 * v + 1] + ny * EPS, oz = pos[3 * v + 2] + nz * EPS;
    // two directions across the surface
    let tx, ty, tz; if (Math.abs(nx) < 0.9) { tx = 0; ty = nz; tz = -ny; } else { tx = -nz; ty = 0; tz = nx; }
    const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
    const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
    let r = 0, gg = 0, bb = 0;
    for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) {
      const u1 = (i + rnd()) / g, u2 = (j + rnd()) / g, rr = Math.sqrt(u1), ph = 6.2832 * u2, lx = rr * Math.cos(ph), ly = rr * Math.sin(ph), lz = Math.sqrt(Math.max(0, 1 - u1));
      const dx = tx * lx + bx * ly + nx * lz, dy = ty * lx + by * ly + ny * lz, dz = tz * lx + bz * ly + nz * lz;
      if (!trace(ox, oy, oz, dx, dy, dz, 30, false, false)) { const c = [0, 0, 0]; skyLight(dy, c, sky.gaps); r += c[0]; gg += c[1]; bb += c[2]; continue; }
      const t = hitTri, w = 1 - hitU - hitV, ia = idx[3 * t] * 3, ib = idx[3 * t + 1] * 3, ic = idx[3 * t + 2] * 3;
      r += alb[3 * t] * (w * E[ia] + hitU * E[ib] + hitV * E[ic]);
      gg += alb[3 * t + 1] * (w * E[ia + 1] + hitU * E[ib + 1] + hitV * E[ic + 1]);
      bb += alb[3 * t + 2] * (w * E[ia + 2] + hitU * E[ib + 2] + hitV * E[ic + 2]);
    }
    const n = g * g; out[3 * (v - a)] = r / n; out[3 * (v - a) + 1] = gg / n; out[3 * (v - a) + 2] = bb / n;
  }
  return out;
}
