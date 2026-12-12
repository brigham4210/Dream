/* What a real car has that a model doesn't, added to any car in this folder once it is built:

     window.realCar({ THREE, car })     (car: the Group a *.car.js build() returns)

   - the paint: a clearcoat is never perfectly flat (a faint "orange peel" ripple you see in the reflections), and metallic
     paint has aluminium flakes in it that sparkle in the light, finer than a millimetre, fading out with distance;
   - the tyres: rubber that is dark grey rather than black, moulded tread (four grooves round the tyre and cuts across it)
     on any tyre without its own, and raised lettering round the sidewall.
   It works from the materials: clearcoated paint (not lenses, badges or glass), and the tyres, which every car builds as a
   lathe round its local z axis. Add ?realcar=0 to the address to see a car without it. */
window.realCar = function ({ THREE, car }) {
  if (/[?&]realcar=0/.test(location.search)) return;
  const done = new Set();
  const chain = (m, key, fn) => {                    // run after whatever the car already does to this material's shader
    const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey;
    m.onBeforeCompile = function (s, r) { prev.call(this, s, r); fn(s); };
    m.customProgramCacheKey = function () { return prevKey.call(this) + '|' + key; };
    m.needsUpdate = true;
  };
  const NOISE = `
    varying vec3 rcP; varying vec3 rcN;
    float rcHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    vec3 rcHash3(vec3 p) { return vec3(rcHash(p), rcHash(p + 19.19), rcHash(p + 47.47)) * 2.0 - 1.0; }
    float rcNoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(rcHash(i), rcHash(i + vec3(1, 0, 0)), f.x), mix(rcHash(i + vec3(0, 1, 0)), rcHash(i + vec3(1, 1, 0)), f.x), f.y),
                 mix(mix(rcHash(i + vec3(0, 0, 1)), rcHash(i + vec3(1, 0, 1)), f.x), mix(rcHash(i + vec3(0, 1, 1)), rcHash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
  const VERT = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 rcP; varying vec3 rcN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nrcP = position; rcN = objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE);
  };

  // ── paint ──────────────────────────────────────────────────
  const paintOf = m => m.isMeshPhysicalMaterial && m.clearcoat >= 0.3 && !m.transparent && !m.map && !(m.emissive && m.emissive.getHex());
  const paint = m => chain(m, 'rc-paint', s => {
    VERT(s);
    const metallic = m.metalness > 0.3;
    s.fragmentShader = s.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${metallic ? `{ // flakes: each ~1 mm cell tilts its normal its own way; faded out once a cell is smaller than a pixel
          vec3 q = rcP * 900.0; float px = length(fwidth(q));
          vec3 tilt = rcHash3(floor(q)); normal = normalize(normal + tilt * 0.07 * clamp(1.4 - px, 0.0, 1.0)); }` : ''}`)
      .replace('#include <clearcoat_normal_fragment_maps>', `#include <clearcoat_normal_fragment_maps>
        { // orange peel: a soft ripple about a centimetre across in the clear coat
          vec3 q = rcP * 110.0; float px = length(fwidth(q));
          vec3 d = vec3(rcNoise(q), rcNoise(q + 31.7), rcNoise(q + 77.3)) - 0.5;
          clearcoatNormal = normalize(clearcoatNormal + d * 0.012 * clamp(1.6 - px, 0.0, 1.0)); }`);
  });

  // ── tyres ──────────────────────────────────────────────────
  const letters = (() => {     // raised lettering, twice round the sidewall
    const c = document.createElement('canvas'); c.width = 4096; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.textBaseline = 'middle';
    const line = (x, w) => { g.font = '700 76px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.fillText('DREAM  GT  RADIAL', x, 64);
      g.font = '600 40px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.fillText('TUBELESS  ·  STEEL BELTED', x + 900, 64); g.fillText('185/70 R14  88H', x + 1560, 64); };
    line(60, 2048); line(2108, 2048);
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  })();
  const tyre = (m, mesh) => {
    const P = mesh.geometry.attributes.position; let R = 0, RR = Infinity, H = 0;
    for (let i = 0; i < P.count; i++) { const r = Math.hypot(P.getX(i), P.getY(i)); R = Math.max(R, r); RR = Math.min(RR, r); H = Math.max(H, Math.abs(P.getZ(i))); }
    const tread = !m.bumpMap;                         // the Mini's tyres bring their own tread
    m.color.setHex(0x1f1f21); m.roughness = 0.9;
    const u = { rcR: { value: R }, rcRR: { value: RR }, rcH: { value: H }, rcText: { value: letters } };
    chain(m, 'rc-tyre-' + tread, s => {
      VERT(s); Object.assign(s.uniforms, u);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float rcR, rcRR, rcH; uniform sampler2D rcText;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          float rcr = length(rcP.xy), rca = atan(rcP.y, rcP.x), rcSide = abs(normalize(rcN).z);
          float rcGroove = 0.0, rcLetter = 0.0, rcTread = 0.0;
          if (rcSide > 0.55) {                                 // sidewall: the lettering, lighter where it stands proud
            float v = (rcr - rcRR) / (rcR - rcRR);
            float band = smoothstep(0.42, 0.46, v) * (1.0 - smoothstep(0.78, 0.82, v));
            rcLetter = band * texture2D(rcText, vec2(-rca / 6.2831853 * sign(rcP.z) + 0.5, (v - 0.44) / 0.36)).r;
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.04), rcLetter * 0.5);
            float rib = smoothstep(0.012, 0.0, abs(v - 0.9)); diffuseColor.rgb *= 1.0 - rib * 0.25;   // the rim protector ridge
          }
          ${tread ? `else if (rcSide < 0.45) {                   // tread: four grooves round it, and cuts across each rib
            float t = rcP.z / rcH, w = fwidth(t) + 0.02;
            for (int k = 0; k < 4; k++) { float c = (float(k) - 1.5) * 0.42; rcGroove = max(rcGroove, 1.0 - smoothstep(0.045, 0.045 + w, abs(t - c))); }
            float rib = floor((t + 1.0) / 0.42), a = rca / 6.2831853 * 72.0 + rib * 0.37 + t * 0.6;
            float cut = 1.0 - smoothstep(0.06, 0.06 + fwidth(a) * 1.5, abs(fract(a) - 0.5) - 0.38);
            rcGroove = max(rcGroove, cut * step(abs(t), 0.85) * 0.85);
            diffuseColor.rgb *= mix(1.5, 0.25, rcGroove);          // worn rib faces a shade lighter, the grooves dark
            rcTread = 1.0 - rcGroove;
          }` : ''}`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, 0.72, rcTread), 1.0, rcGroove);');
    });
  };

  car.traverse(o => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      if (done.has(m)) continue;
      if (paintOf(m)) { done.add(m); paint(m); }
      else if (o.geometry.type === 'LatheGeometry' && m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial && m.metalness < 0.1 && m.roughness > 0.75 && m.color.getHSL({}).l < 0.06) { done.add(m); tyre(m, o); }
    }
  });
};
