/* The reading corner: a low lounge chair with caramel leather cushions in a light oak frame, a round leather ottoman,
   a little oak side table with a cup on it, and a tall oak tripod lamp with a linen drum shade. build() adds them to
   whatever `scene` it is given: the chair faces +z, the floor is y = 0, metres. Click the lamp to switch it on or off. */
(window.DREAM_DEN = window.DREAM_DEN || []).push({
  name: 'Reading chair', title: 'Reading chair and lamp', line: 'Caramel leather and oak, with a linen lamp · click the lamp to switch it',
  at: [2.75, -0.7], turn: -1.15, view: { target: [0, 0.8, 0.15], cam: [0.9, 1.85, 3.7] },
  build({ THREE, scene, sound, kit }) {
const { M, tools, shadows, std } = kit, g = new THREE.Group(); scene.add(g);
const { mk, box, soft, cyl, tube, grp } = tools(g), parts = {};

/* -------------------------------------------------------------------- chair */
for (const s of [-1, 1]) { const x = s * 0.38;
  soft(x - 0.025, x + 0.025, 0.03, 0.56, -0.42, 0.4, 0.02, M.oak);              // side frames, arms on top
  soft(x - 0.05, x + 0.05, 0.54, 0.575, -0.38, 0.42, 0.012, M.oak); }
box(-0.36, 0.36, 0.17, 0.2, -0.38, 0.36, M.oak);                                 // seat deck
soft(-0.35, 0.35, 0.2, 0.36, -0.34, 0.38, 0.05, M.leather);
{ const b = grp(0, 0.24, -0.36); b.rotation.x = -0.28; soft(-0.35, 0.35, 0, 0.6, -0.04, 0.12, 0.05, M.leather, b); box(-0.36, 0.36, 0, 0.55, -0.07, -0.04, M.oak, b); }
// the ottoman
cyl(0.27, 0.32, M.leather, 0, 0.17, 0.78, g, 48); mk(new THREE.TorusGeometry(0.255, 0.02, 12, 48).rotateX(Math.PI / 2), M.leather, g, 0, 0.33, 0.78);
cyl(0.25, 0.02, M.oakDark, 0, 0.01, 0.78, g, 48);

/* --------------------------------------------------------------- side table */
{ const t = grp(-0.68, 0, 0.12); const { cyl: c, mk: m } = tools(t);
  c(0.22, 0.03, M.oak, 0, 0.5, 0, t, 48); c(0.03, 0.48, M.oak, 0, 0.25, 0, t, 24); c(0.16, 0.02, M.oak, 0, 0.01, 0, t, 48);
  m(new THREE.CylinderGeometry(0.04, 0.034, 0.085, 32, 1, true), std(0xf2ede4, 0.35, 0, { side: THREE.DoubleSide }), t, 0.06, 0.5575, 0.03); c(0.034, 0.004, M.ceramic, 0.06, 0.517, 0.03, t, 32);
  m(new THREE.TorusGeometry(0.022, 0.005, 8, 20), M.ceramic, t, 0.105, 0.56, 0.03);
  box(-0.13, 0.03, 0.515, 0.54, -0.12, 0.08, std(0x34425a, 0.8), t); }

/* --------------------------------------------------------------------- lamp */
const lamp = grp(0.55, 0, -0.5), TOPY = 1.42;
for (let i = 0; i < 3; i++) { const a = i * 2 * Math.PI / 3 + 0.3; tube([Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28], [0, TOPY, 0], 0.014, M.oak, lamp); }
cyl(0.006, 0.18, M.brass, 0, TOPY + 0.08, 0, lamp, 12);
const shadeMat = std(0xffffff, 0.95, 0, { map: M.linen.map, side: THREE.DoubleSide, emissive: 0xffd7a0, emissiveIntensity: 0 });
mk(new THREE.CylinderGeometry(0.2, 0.22, 0.3, 48, 1, true), shadeMat, lamp, 0, TOPY + 0.2, 0).userData.noShadow = true;
const bulb = mk(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshBasicMaterial({ color: 0x777777 }), lamp, 0, TOPY + 0.16, 0);
const light = new THREE.PointLight(0xffc98a, 0, 6, 1.4); light.position.set(0, TOPY + 0.1, 0); lamp.add(light);
parts.lamp = { on: 1, set: v => { light.intensity = 2.4 * v; shadeMat.emissiveIntensity = 0.75 * v; bulb.material.color.setRGB(0.45 + 2.6 * v, 0.45 + 2.2 * v, 0.45 + 1.5 * v); } };
lamp.userData.click = () => { const p = parts.lamp; p.t = p.t ? 0 : 1; sound.click(); };

shadows(g);
return { parts };
  } });
