/* Baked light for the den, the way offline renderers do it: once the room is built, a ray tracer (bake-worker.js, one copy per
   CPU core) works out how much light reaches every vertex of every surface: the sky and garden through the window, the
   ceiling downlights, and the light that bounces off the floor, walls and furniture twice over. That replaces the flat fill
   (the hemisphere light, the environment's diffuse light and the glow painted on the walls), so corners, shelves, the gap under
   the sofa and the ceiling fall off softly and the room picks up the colours around it. The sun and the lamps stay real-time.

   bakeDenLight({ THREE, scene, room, sun, fill }) starts the bake and returns { tick }; call tick(dt) every frame.
   It finds the window (the room's 'view' picture) and the downlights (the glowing discs on the ceiling) by itself. While it bakes
   the room shows its old lighting, then fades over. Anything that moves away from where it was baked (a book pulled from the
   shelf, the ottoman) slides back to ordinary lighting as it goes. Add ?bake=0 to the address to see the room without it
   (and ?post=0 to turn off the soft contact shadows and glow added on screen, in index.html). */
window.bakeDenLight = (src => function ({ THREE, scene, room, sun, fill = [] }) {
  const off = { tick() {} };
  if (/[?&]bake=0/.test(location.search) || typeof Worker === 'undefined') return off;

  const LIGHT = {
    sky: { zenith: [2.3, 2.75, 3.4], horizon: [3.3, 3.4, 3.5], ground: [0.8, 0.95, 0.65], gaps: 0.4 },     // radiance seen out of the window
    downlight: { power: 0.7, color: [1, 0.93, 0.84], focus: 1.5 },
    samples: 25, rays: [49, 25], blur: 4,                                                                   // window samples; rays for each bounce; smoothing passes
    tint: 0.55,                                                                                              // how much of a surface's colour its bounced light carries
    scale: 1.55,                                                                                             // overall strength of the baked light
  };
  const uniforms = { bakeMix: { value: 0 }, bakeScale: { value: LIGHT.scale } };

  // the walls, floor and ceiling are single big rectangles: cut them into 10 cm squares so light can change across them
  room.room.traverse(o => {
    const p = o.isMesh && o.userData.shell && o.userData.shell !== 'view' && o.geometry.parameters;
    if (p && p.width) o.geometry = new THREE.PlaneGeometry(p.width, p.height, Math.ceil(p.width / 0.1), Math.ceil(p.height / 0.1));
  });
  scene.updateMatrixWorld(true);

  // the window: the 'view' picture's rectangle, in world space
  let win = null; const lamps = [];
  scene.traverse(o => {
    if (!o.isMesh) return;
    if (o.userData.shell === 'view') {
      const p = o.geometry.parameters, c = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
      win = { x: c.x - 0.004, z: c.z, w: p.width, y0: c.y - p.height / 2, y1: c.y + p.height / 2 };
    } else if (o.geometry.type === 'CircleGeometry' && o.material.isMeshBasicMaterial) {
      const c = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
      if (c.y > 2.5) lamps.push({ x: c.x, y: c.y - 0.012, z: c.z, r: o.geometry.parameters.radius, ...LIGHT.downlight });
    }
  });
  if (!win) return off;

  // every mesh that blocks light; the ones with lit materials also get baked light
  const lin = new THREE.Color(), avgCanvas = document.createElement('canvas'); avgCanvas.width = avgCanvas.height = 4;
  const avgCtx = avgCanvas.getContext('2d', { willReadFrequently: true }), texAvg = new Map();
  const textureColour = map => {
    if (!map || !map.image) return [1, 1, 1];
    if (texAvg.has(map)) return texAvg.get(map);
    let rgb = [1, 1, 1];
    try { avgCtx.clearRect(0, 0, 4, 4); avgCtx.drawImage(map.image, 0, 0, 4, 4); const d = avgCtx.getImageData(0, 0, 4, 4).data; let r = 0, g = 0, b = 0;
      for (let i = 0; i < 64; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
      const c = new THREE.Color().setRGB(r / 4080, g / 4080, b / 4080, THREE.SRGBColorSpace); rgb = [c.r, c.g, c.b]; } catch (e) {}
    texAvg.set(map, rgb); return rgb;
  };
  const albedo = m => { lin.copy(m.color || lin.set(1, 1, 1)); const t = textureColour(m.map); const c = [lin.r * t[0], lin.g * t[1], lin.b * t[2]], y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    return c.map(x => Math.min(0.9, y + (x - y) * LIGHT.tint)); };

  const meshes = [];
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.shell === 'view' || o.userData.through) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (!mats.some(m => m.visible && !m.transparent)) return;
    for (let p = o.parent; p; p = p.parent) if (!p.visible) return;
    if (!o.visible) return;
    meshes.push(o);
  });

  let V = 0, T = 0;
  for (const o of meshes) { const g = o.geometry; V += g.attributes.position.count; T += (g.index ? g.index.count : g.attributes.position.count) / 3; }
  const pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), idx = new Uint32Array(T * 3), alb = new Float32Array(T * 3), shell = new Uint8Array(T);
  const nm = new THREE.Matrix3(), parts = [];
  let vo = 0, to = 0;
  for (const o of meshes) {
    const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, n = P.count, mats = Array.isArray(o.material) ? o.material : [o.material];
    const e = o.matrixWorld.elements, f = nm.getNormalMatrix(o.matrixWorld).elements;
    for (let i = 0; i < n; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = 3 * (vo + i);
      pos[q] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[q + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[q + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      if (N) { const a = N.getX(i), b = N.getY(i), c = N.getZ(i), nx = f[0] * a + f[3] * b + f[6] * c, ny = f[1] * a + f[4] * b + f[7] * c, nz = f[2] * a + f[5] * b + f[8] * c, l = Math.hypot(nx, ny, nz) || 1;
        nor[q] = nx / l; nor[q + 1] = ny / l; nor[q + 2] = nz / l; } else nor[q + 1] = 1;
    }
    const ix = g.index ? g.index.array : null, tc = (ix ? ix.length : n) / 3, sh = o.userData.shell ? 1 : 0;
    const groups = Array.isArray(o.material) && g.groups.length ? g.groups : [{ start: 0, count: Infinity, materialIndex: 0 }];
    for (const gr of groups) {
      const c = mats[gr.materialIndex] && mats[gr.materialIndex].visible ? albedo(mats[gr.materialIndex]) : [0, 0, 0];
      for (let t = Math.floor(gr.start / 3), te = Math.min(tc, Math.ceil((gr.start + gr.count) / 3)); t < te; t++) { const q = 3 * (to + t); alb[q] = c[0]; alb[q + 1] = c[1]; alb[q + 2] = c[2]; }
    }
    for (let t = 0; t < tc; t++) { for (let k = 0; k < 3; k++) idx[3 * (to + t) + k] = vo + (ix ? ix[3 * t + k] : 3 * t + k); shell[to + t] = sh; }
    if (mats.some(m => m.isMeshStandardMaterial)) parts.push({ mesh: o, start: vo, count: n, home: o.matrixWorld.clone(), away: 0 });
    vo += n; to += tc;
  }

  const sunDir = new THREE.Vector3().subVectors(sun.position, sun.target.position).normalize();
  const sunE = [sun.color.r * sun.intensity, sun.color.g * sun.intensity, sun.color.b * sun.intensity];
  const t0 = performance.now();

  // a bake is kept in the browser (IndexedDB) and reused while the room and the light settings stay the same
  let h = 2166136261; const mix = x => { h = Math.imul(h ^ (x | 0), 16777619); };
  mix(V); mix(T); for (let i = 0; i < pos.length; i += 5) mix(pos[i] * 1e4); for (let i = 0; i < alb.length; i += 7) mix(alb[i] * 1e4);
  for (const ch of JSON.stringify([LIGHT, win, lamps, sunDir.toArray(), sunE, 2])) mix(ch.charCodeAt(0));
  const key = 'den-' + (h >>> 0).toString(36);
  const db = new Promise(res => { try { const r = indexedDB.open('dream-light', 1); r.onupgradeneeded = () => r.result.createObjectStore('bakes'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } });
  const load = () => db.then(d => d && new Promise(res => { const r = d.transaction('bakes').objectStore('bakes').get(key); r.onsuccess = () => res(r.result && r.result.length === V * 3 ? r.result : null); r.onerror = () => res(null); }));
  const save = L => db.then(d => { if (!d) return; const s = d.transaction('bakes', 'readwrite').objectStore('bakes'); s.clear(); s.put(L, key); });

  // the workers: each builds its own copy of the ray tracer, then takes a slice of the vertices for each pass
  const trace = async () => {
    const W = Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 4) - 1)), url = new URL('bake-worker.js', src);
    const workers = Array.from({ length: W }, () => new Worker(url));
    const slices = Array.from({ length: W }, (_, i) => [Math.floor(V * i / W), Math.floor(V * (i + 1) / W)]);
    const ask = (w, msg, type) => new Promise(res => { const h = e => { if (e.data.type === type) { w.removeEventListener('message', h); res(e.data); } }; w.addEventListener('message', h); w.postMessage(msg); });
    const init = { type: 'init', pos, nor, idx, alb, shell, sky: LIGHT.sky, win, lamps, sun: { dir: sunDir.toArray() } };
    await Promise.all(workers.map(w => ask(w, init, 'ready')));
    const Ed = new Float32Array(V * 3), Es = new Float32Array(V);
    for (const r of await Promise.all(workers.map((w, i) => ask(w, { type: 'direct', a: slices[i][0], b: slices[i][1], samples: LIGHT.samples }, 'direct'))))
      { Ed.set(r.Ed, 3 * r.a); Es.set(r.Es, r.a); }
    // all the light a surface receives (the sun included), which it then passes on to everything it can see
    const E = new Float32Array(V * 3), B = new Float32Array(V * 3);
    for (const rays of LIGHT.rays) {
      for (let v = 0; v < V; v++) for (let c = 0; c < 3; c++) E[3 * v + c] = Ed[3 * v + c] + Es[v] * sunE[c] + B[3 * v + c];
      for (const r of await Promise.all(workers.map((w, i) => ask(w, { type: 'bounce', a: slices[i][0], b: slices[i][1], E, rays }, 'bounce')))) B.set(r.out, 3 * r.a);
      blur(B, LIGHT.blur);
    }
    workers.forEach(w => w.terminate());
    const L = new Float32Array(V * 3); for (let i = 0; i < V * 3; i++) L[i] = Ed[i] + B[i];
    weld(L);
    console.info(`den light baked: ${V} vertices, ${T} triangles, ${W} workers, ${Math.round(performance.now() - t0)} ms`);
    save(L);
    return L;
  };
  const bake = load().then(L => L || trace());

  // bounced light changes slowly across a surface: average each vertex with its neighbours (those facing much the same way)
  // to smooth away the speckle of a limited number of rays
  function blur(L, times) {
    const sum = new Float32Array(V * 3), wt = new Float32Array(V);
    for (let n = 0; n < times; n++) {
      sum.fill(0); wt.fill(0);
      for (let t = 0; t < T; t++) for (let k = 0; k < 3; k++) {
        const a = idx[3 * t + k], b = idx[3 * t + (k + 1) % 3];
        if (nor[3 * a] * nor[3 * b] + nor[3 * a + 1] * nor[3 * b + 1] + nor[3 * a + 2] * nor[3 * b + 2] < 0.85) continue;
        for (let c = 0; c < 3; c++) { sum[3 * a + c] += L[3 * b + c]; sum[3 * b + c] += L[3 * a + c]; } wt[a]++; wt[b]++;
      }
      for (let v = 0; v < V; v++) if (wt[v]) { const k = 1 / (1 + wt[v]); for (let c = 0; c < 3; c++) L[3 * v + c] = (L[3 * v + c] + sum[3 * v + c]) * k; }
      weld(L);
    }
  }
  // vertices of one mesh at the same spot facing the same way (the seams of a shape) get the same light
  let cells = null;
  function weld(L) {
    if (!cells) { cells = [];
      for (const p of parts) { const m = new Map();
        for (let v = p.start; v < p.start + p.count; v++) {
          const k = Math.round(pos[3 * v] * 500) + ',' + Math.round(pos[3 * v + 1] * 500) + ',' + Math.round(pos[3 * v + 2] * 500) + ',' + Math.round(nor[3 * v] * 4) + ',' + Math.round(nor[3 * v + 1] * 4) + ',' + Math.round(nor[3 * v + 2] * 4);
          let c = m.get(k); if (!c) m.set(k, c = []); c.push(v); }
        for (const c of m.values()) if (c.length > 1) cells.push(c); } }
    for (const c of cells) for (let k = 0; k < 3; k++) { let s = 0; for (const v of c) s += L[3 * v + k]; s /= c.length; for (const v of c) L[3 * v + k] = s; }
  }

  // lit materials read the baked light from a vertex attribute instead of their usual soft fill light
  const patched = new WeakSet();
  const patch = m => {
    if (!m.isMeshStandardMaterial || patched.has(m)) return; patched.add(m);
    m.defaultAttributeValues = { ...(m.defaultAttributeValues || {}), baked: [0, 0, 0, 1] };   // anything without baked light keeps the ordinary light
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 baked;\nvarying vec4 vBaked;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBaked = baked;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vBaked;\nuniform float bakeMix, bakeScale;')
        .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
          { float k = bakeMix * (1.0 - vBaked.w);
            vec3 b = vBaked.rgb * bakeScale;
            irradiance = mix(irradiance, b, k);
            iblIrradiance = mix(iblIrradiance, vec3(0.0), k);
            #if defined( RE_IndirectSpecular )
              radiance *= mix(1.0, clamp(dot(b, vec3(0.2126, 0.7152, 0.0722)) * 0.9, 0.12, 1.0), k);   // reflections dim where little light reaches
            #endif
          }`);
    };
    m.customProgramCacheKey = () => 'den-baked';
    m.needsUpdate = true;
  };

  const shellMats = []; room.room.traverse(o => { if (o.isMesh && o.userData.shell && o.material.emissiveIntensity) shellMats.push([o.material, o.material.emissiveIntensity]); });
  const fills = fill.map(l => [l, l.intensity]);
  let ready = false, frame = 0;

  bake.then(L => {
    for (const p of parts) {
      const a = new Float32Array(p.count * 4);
      for (let i = 0; i < p.count; i++) { const v = p.start + i; a[4 * i] = L[3 * v]; a[4 * i + 1] = L[3 * v + 1]; a[4 * i + 2] = L[3 * v + 2]; a[4 * i + 3] = 0; }
      p.attr = new THREE.BufferAttribute(a, 4); p.mesh.geometry.setAttribute('baked', p.attr);
      (Array.isArray(p.mesh.material) ? p.mesh.material : [p.mesh.material]).forEach(patch);
    }
    scene.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(patch); });
    ready = true;
  });

  return {
    tick(dt) {
      if (!ready) return;
      if (uniforms.bakeMix.value < 1) {
        const k = uniforms.bakeMix.value = Math.min(1, uniforms.bakeMix.value + dt / 0.8);
        for (const [m, e] of shellMats) m.emissiveIntensity = e * (1 - k);
        for (const [l, i] of fills) l.intensity = i * (1 - k);
      }
      // a few meshes a frame: has it moved away from where its light was baked?
      if (++frame % 4) return;
      for (const p of parts) {
        const a = p.mesh.matrixWorld.elements, h = p.home.elements;
        let d = Math.hypot(a[12] - h[12], a[13] - h[13], a[14] - h[14]);
        d += 0.15 * (Math.abs(a[0] - h[0]) + Math.abs(a[5] - h[5]) + Math.abs(a[10] - h[10]) + Math.abs(a[2] - h[2]) + Math.abs(a[8] - h[8]));
        const away = Math.min(1, Math.max(0, (d - 0.01) / 0.12));
        if (Math.abs(away - p.away) < 0.02 && !(away === 0 && p.away > 0) && !(away === 1 && p.away < 1)) continue;
        p.away = away; const arr = p.attr.array; for (let i = 3; i < arr.length; i += 4) arr[i] = away; p.attr.needsUpdate = true;
      }
    },
  };
})(document.currentScript ? document.currentScript.src : location.href);
