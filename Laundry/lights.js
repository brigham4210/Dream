/* The light and the fan: a flush round LED panel on the ceiling over the machines, a ceiling exhaust fan for the damp, and a
   two-gang switch by the kitchen door. Click the left rocker for the light, the right one for the fan (it hums, and its blades
   spin behind the grille).
   build() works in the room's own coordinates: the ceiling is y = RH, the front (kitchen) wall z = 1.47, metres. */
(window.DREAM_LAUNDRY = window.DREAM_LAUNDRY || []).push({
  name: 'Light & fan', title: 'Ceiling light, exhaust fan and switches', line: 'A flush LED panel and an exhaust fan · click the switches by the kitchen door',
  at: [0, 0], view: { target: [-0.25, 1.45, 1.3], cam: [0.45, 1.75, -0.55] },
  build({ THREE, scene, sound, kit, RH = 2.7 }) {
const { std, tools, M } = kit, g = new THREE.Group(); scene.add(g);
const { mk, box, cyl, grp } = tools(g), parts = {};
const trim = std(0xf6f4f0, 0.45);

// ── the LED panel: a slim white disc with a frosted lens; a real light shines from it ──
const LX = 0.62, LZ = -0.25;
const lens = std(0xffffff, 0.6, 0, { emissive: new THREE.Color(1, 0.93, 0.82), emissiveIntensity: 0 });
const panel = mk(new THREE.CylinderGeometry(0.17, 0.175, 0.022, 64), [trim, trim, lens], g, LX, RH - 0.011, LZ); panel.userData.ceilingFix = true;
const spot = new THREE.SpotLight(0xffe4c4, 0, 0, 1.3, 0.95, 2); spot.position.set(LX, RH - 0.04, LZ); spot.target.position.set(LX, 0, LZ);
spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0005; spot.shadow.normalBias = 0.02; spot.shadow.radius = 5; g.add(spot, spot.target);

// ── the exhaust fan: a square housing just proud of the ceiling, slatted grille, blades behind it ──
const FX = -1.22, FZ = 0.2, S = 0.3;
const fan = grp(FX, RH, FZ); fan.userData.ceilingFix = true;
for (const s of [-1, 1]) { box(-S / 2, S / 2, -0.035, 0, s * S / 2 - (s > 0 ? 0.012 : 0), s * S / 2 + (s < 0 ? 0.012 : 0), trim, fan); box(s * S / 2 - (s > 0 ? 0.012 : 0), s * S / 2 + (s < 0 ? 0.012 : 0), -0.035, 0, -S / 2, S / 2, trim, fan); }
box(-S / 2 + 0.02, S / 2 - 0.02, -0.006, -0.002, -S / 2 + 0.02, S / 2 - 0.02, M.cavity, fan);        // the dark inside, seen between the slats
for (const s of [-1, 1]) { box(-S / 2 - 0.004, S / 2 + 0.004, -0.04, -0.034, s * S / 2 - 0.02, s * S / 2 + 0.004, trim, fan); box(s * S / 2 - 0.02, s * S / 2 + 0.004, -0.04, -0.034, -S / 2, S / 2, trim, fan); }
for (let i = 0; i < 9; i++) { const z = -S / 2 + 0.035 + i * (S - 0.07) / 8, slat = box(-S / 2 + 0.02, S / 2 - 0.02, -0.04, -0.036, z - 0.006, z + 0.006, trim, fan); slat.rotation.x = 0.5; }
const blades = grp(0, -0.018, 0, fan); cyl(0.03, 0.012, std(0x2a2b2d, 0.5), 0, 0, 0, blades, 20);
for (let i = 0; i < 5; i++) { const b = box(0.02, 0.12, -0.002, 0.002, -0.025, 0.025, std(0x9a9ea2, 0.5), grp(0, 0, 0, blades)); b.parent.rotation.y = i * Math.PI * 2 / 5; b.rotation.x = 0.35; }

// ── the switch plate by the kitchen door: two rockers ──
const plate = grp(-0.08, 1.2, 1.47); plate.rotation.y = Math.PI; plate.userData.wallNormal = new THREE.Vector3(0, 0, -1);   // it hides with its wall (the room page)
box(-0.065, 0.065, -0.057, 0.057, 0, 0.007, trim, plate);
const rocker = (x, name, on, apply) => {
  const r = grp(x, 0, 0.007, plate); box(-0.014, 0.014, -0.028, 0.028, 0, 0.006, trim, r);
  const p = parts[name] = { on, set: v => { r.rotation.x = (v > 0.5 ? -1 : 1) * 0.07; apply(v); } };
  r.userData.click = () => { p.t = p.t ? 0 : 1; sound.click(); };
};
rocker(-0.028, 'light', 1, v => { spot.intensity = 9 * v; lens.emissiveIntensity = 2.2 * v; });
let spin = 0;
rocker(0.028, 'fan', 0, v => { spin = v; sound.loop('fan', v); });

g.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.userData.noCollide = true; } });
return { parts, tick(dt) { blades.rotation.y += dt * spin * 38; } };
  } });
