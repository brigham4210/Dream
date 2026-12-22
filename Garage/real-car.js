/* What a real car has that a model doesn't, added to any car in this folder once it is built:

     window.realCar({ THREE, car })     (car: the Group a *.car.js build() returns)

   - the paint: a clearcoat is never perfectly flat (a faint "orange peel" ripple you see in the reflections), and metallic
     paint has aluminium flakes in it that sparkle in the light, finer than a millimetre, fading out with distance;
   - the tyres: rubber that is dark grey rather than black, moulded tread (four grooves round the tyre and cuts across it)
     on any tyre without its own, and raised lettering round the sidewall; and the car's weight on them: each tyre is pressed
     flat where it meets the floor (a contact patch a hand's width long) and its sidewall bulges out a little just above it,
     the whole car sitting that much lower;
   - a few faces so thin they have no direction (zero-length normals) are given one, so they never shade as "not a number",
     which the floor's mirror and the glow round bright light would smear into a black box.
   It works from the materials: clearcoated paint (not lenses, badges or glass), and the tyres, which every car builds as a
   lathe round its local z axis. Add ?realcar=0 to the address to see a car without it.

     window.realCar.reflect({ THREE, car, map })     (map: a PMREM texture the size of scene.environment)

   makes everything smooth on the car but its glass reflect `map` in place of the scene's environment, while its diffuse light still comes from
   the scene's: the showroom uses it so the paint and chrome show its ceiling lights at their real brightness and the
   dark floor under the car, without lighting the car itself any brighter. */
(() => {
const OFF = /[?&]realcar=0/.test(location.search);
const chain = (m, key, fn) => {                    // run after whatever the car already does to this material's shader
  const prev = m.onBeforeCompile, base = m.customProgramCacheKey() + '|' + key;   // the key names what ran before, taken now: once wrapped, every material's onBeforeCompile reads the same
  m.onBeforeCompile = function (s, r) { prev.call(this, s, r); fn(s); };
  m.customProgramCacheKey = () => base;
  m.needsUpdate = true;
};

window.realCar = function ({ THREE, car }) {
  if (OFF) return;
  const done = new Set(), tyreMats = new Set();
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
  const paint = m => { const metallic = m.metalness > 0.3; chain(m, 'rc-paint-' + metallic, s => {
    VERT(s);
    s.fragmentShader = s.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${metallic ? `{ // flakes: each ~1 mm cell tilts its normal its own way; faded out once a cell is smaller than a pixel
          vec3 q = rcP * 900.0; float px = length(fwidth(q));
          vec3 tilt = rcHash3(floor(q)); normal = normalize(normal + tilt * 0.07 * clamp(1.4 - px, 0.0, 1.0)); }` : ''}`)
      .replace('#include <clearcoat_normal_fragment_maps>', `#include <clearcoat_normal_fragment_maps>
        { // orange peel: a soft ripple about a centimetre across in the clear coat
          vec3 q = rcP * 110.0; float px = length(fwidth(q));
          vec3 d = vec3(rcNoise(q), rcNoise(q + 31.7), rcNoise(q + 77.3)) - 0.5;
          clearcoatNormal = normalize(clearcoatNormal + d * 0.0035 * clamp(1.6 - px, 0.0, 1.0)); }`);
  }); };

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
      else if (o.geometry.type === 'LatheGeometry' && m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial && m.metalness < 0.1 && m.roughness > 0.75 && m.color.getHSL({}).l < 0.06) { done.add(m); tyreMats.add(m); tyre(m, o); }
    }
  });

  // ── faces with no direction ────────────────────────────────
  const normals = new Set();
  car.traverse(o => {
    const N = o.isMesh && o.geometry.attributes.normal; if (!N || normals.has(N)) return; normals.add(N);
    let bad = false;
    for (let i = 0; i < N.count; i++) { const x = N.getX(i), y = N.getY(i), z = N.getZ(i), l = x * x + y * y + z * z; if (!(l > 1e-12)) { N.setXYZ(i, 0, 1, 0); bad = true; } }
    if (bad) N.needsUpdate = true;
  });

  // ── the weight on the tyres ────────────────────────────────
  // The floor is y = 0 in the frame of whatever the car was built into. Lower the car by the tyres' deflection (a twelfth
  // of the sidewall's height: enough to see, short of looking soft), then press flat every bit of tyre that would go below
  // the floor and push the sidewall out a little where it is squeezed. Only the tyres change shape: the wheels go down with
  // the car, as the axle does.
  const tyres = []; car.traverse(o => { if (o.isMesh && tyreMats.has([].concat(o.material)[0])) tyres.push(o); });
  if (tyres.length && car.parent) {
    car.updateWorldMatrix(true, true);
    const toFloor = new THREE.Matrix4(), info = tyres.map(o => {
      const P = o.geometry.attributes.position, M = toFloor.copy(car.parent.matrixWorld).invert().multiply(o.matrixWorld), v = new THREE.Vector3();
      let R = 0, RR = Infinity, H = 0, low = Infinity;
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const r = Math.hypot(v.x, v.y); R = Math.max(R, r); RR = Math.min(RR, r); H = Math.max(H, Math.abs(v.z)); low = Math.min(low, v.applyMatrix4(M).y); }
      return { o, R, RR, H, low };
    });
    const side = info.reduce((s, t) => s + t.R - t.RR, 0) / info.length, low = Math.min(...info.map(t => t.low));
    const d = THREE.MathUtils.clamp(side / 12, 0.005, 0.014);
    const drop = THREE.MathUtils.clamp(d + low, 0, 0.04);     // and a tyre that floated a little above the floor comes down to it
    car.position.y -= drop; car.updateWorldMatrix(false, true);
    const shared = new Map(), v = new THREE.Vector3(), M = new THREE.Matrix4(), Mi = new THREE.Matrix4(), down = new THREE.Vector3();
    for (const { o, H } of info) {
      if (shared.has(o.geometry)) o.geometry = o.geometry.clone(); shared.set(o.geometry, true);   // four tyres may share one shape; each is pressed its own way
      M.copy(car.parent.matrixWorld).invert().multiply(o.matrixWorld); Mi.copy(M).invert();
      down.set(0, -1, 0).transformDirection(Mi);
      const P = o.geometry.attributes.position, N = o.geometry.attributes.normal; let moved = false;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i); const z = v.z; v.applyMatrix4(M);
        if (v.y > 3 * d) continue;
        const squeeze = Math.min(1, (3 * d - v.y) / (3 * d)) ** 2;      // 0 three deflections up, 1 at the floor and below it
        const flat = v.y < 0; if (flat) v.y = 0;
        v.applyMatrix4(Mi);
        const wall = THREE.MathUtils.smoothstep(Math.abs(z) / H, 0.35, 0.9);
        v.z = z + Math.sign(z) * wall * squeeze * d * 0.45;
        P.setXYZ(i, v.x, v.y, v.z); moved = true;
        if (flat && N) N.setXYZ(i, down.x, down.y, down.z);
      }
      if (moved) { P.needsUpdate = true; if (N) N.needsUpdate = true; o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); }
    }
  }
};

// ── what the car reflects ────────────────────────────────────
window.realCar.reflect = function ({ THREE, car, map }) {
  if (OFF || !map) return;
  const seen = new Set();
  const lookups = THREE.ShaderChunk.lights_fragment_maps.replace(/getIBLRadiance\(/g, 'rcRadiance(');
  car.traverse(o => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      if (seen.has(m) || !m.isMeshStandardMaterial || m.envMap || m.transparent) continue; seen.add(m);   // not glass: it fogs over where it catches a bright light
      chain(m, 'rc-reflect', s => {
        s.uniforms.rcSpec = { value: map };
        s.fragmentShader = s.fragmentShader
          .replace('#include <envmap_physical_pars_fragment>', `#include <envmap_physical_pars_fragment>
            #ifdef USE_ENVMAP
            uniform sampler2D rcSpec;
            vec3 rcRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
              #ifdef ENVMAP_TYPE_CUBE_UV
                // only a smooth surface (clear coat, chrome) sees the map: a rough one's reflection is a haze that the
                // scene's own environment already gives in balance with its diffuse light
                vec3 r = normalize( mix( reflect( - viewDir, normal ), normal, roughness * roughness ) );
                r = envMapRotation * inverseTransformDirection( r, viewMatrix );
                float sharp = 1.0 - smoothstep( 0.06, 0.26, roughness );
                if ( sharp <= 0.0 ) return getIBLRadiance( viewDir, normal, roughness );
                vec3 shine = textureCubeUV( rcSpec, r, roughness ).rgb * envMapIntensity;
                return sharp >= 1.0 ? shine : mix( getIBLRadiance( viewDir, normal, roughness ), shine, sharp );
              #else
                return getIBLRadiance( viewDir, normal, roughness );
              #endif
            }
            #endif`)
          .replace('#include <lights_fragment_maps>', lookups);
      });
    }
  });
};
})();
