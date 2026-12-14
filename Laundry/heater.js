/* The water heater, in the corner by the garage door: a 50-gallon electric tank in white enamel standing in its drain pan,
   strapped to the wall against earthquakes, with its rating plate and two element covers on the front, copper hot and cold
   lines up to the ceiling (a shut-off on the cold), the relief valve's copper discharge pipe running down to the pan,
   and the power in flexible conduit.
   build() works in the room's own coordinates: the back wall is z = -1.47, the left wall x = -1.62, the floor y = 0, metres. */
(window.DREAM_LAUNDRY = window.DREAM_LAUNDRY || []).push({
  name: 'Water heater', title: 'Water heater', line: 'A 50-gallon electric tank in its drain pan, strapped to the wall, copper lines to the ceiling',
  at: [-1.17, -1.11], view: { target: [0, 1.0, 0], cam: [1.1, 1.5, 1.9] },
  build({ THREE, scene, kit, RH = 2.7 }) {
const { std, tools, M, label } = kit, g = new THREE.Group(); scene.add(g);
const { mk, box, cyl, grp } = tools(g);
const R = 0.28, H = 1.45, Y0 = 0.07, WZ = -0.36, WX = -0.45;           // the tank on short legs in its pan; where the walls are from its centre

// the pan, its lip, and its drain fitting
const pan = std(0xe2e1dc, 0.5);
mk(new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.008, 48), pan, g, 0, 0.004, 0);
mk(new THREE.CylinderGeometry(R + 0.065, R + 0.065, 0.06, 48, 1, true), std(0xe2e1dc, 0.5, 0, { side: THREE.DoubleSide }), g, 0, 0.03, 0);
cyl(0.014, 0.04, std(0xf0f0ec, 0.45), R + 0.07, 0.03, 0.1, g, 12).rotation.z = Math.PI / 2;
// the tank: enamel jacket, a darker top, the legs
for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; cyl(0.03, Y0, M.black, Math.cos(a) * (R - 0.06), Y0 / 2 + 0.008, Math.sin(a) * (R - 0.06), g, 12); }
mk(new THREE.CylinderGeometry(R, R, H, 64), M.enamel, g, 0, Y0 + H / 2, 0);
mk(new THREE.CylinderGeometry(R - 0.02, R, 0.04, 64), std(0xd6d6d2, 0.4), g, 0, Y0 + H + 0.02, 0);
mk(new THREE.CylinderGeometry(R + 0.003, R + 0.003, 0.025, 64), std(0xd6d6d2, 0.4), g, 0, Y0 + 0.012, 0);
// on the front (towards the room, +x +z): the rating plate and the two element covers
const turn = Math.atan2(1, 0.65), face = grp(0, 0, 0); face.rotation.y = turn;
const plate = label(0.2, 0.26, (q, w, h) => { q.fillStyle = '#f2f1ec'; q.fillRect(0, 0, w, h); q.fillStyle = '#1f3f73'; q.fillRect(0, 0, w, 40); q.fillStyle = '#fff'; q.font = '700 22px Arial'; q.textAlign = 'center'; q.fillText('ELECTRIC WATER HEATER', w / 2, 27);
  q.fillStyle = '#333'; q.font = '15px Arial'; q.textAlign = 'left';
  ['Capacity  50 gal / 189 L', 'Voltage  240 V  1 PH', 'Elements  4500 W upper', '                4500 W lower', 'Max working pressure 150 psi', 'Set temperature 120°F / 49°C'].forEach((t, i) => q.fillText(t, 14, 74 + i * 26));
  q.fillStyle = '#c0281f'; q.fillRect(10, h - 56, w - 20, 44); q.fillStyle = '#fff'; q.font = '700 14px Arial'; q.fillText('DANGER: hot water can scald', 18, h - 36); q.fillText('Turn off power before servicing', 18, h - 19); }, 256);
plate.geometry = new THREE.CylinderGeometry(R + 0.002, R + 0.002, 0.26, 32, 1, true, -0.36, 0.72); plate.position.y = Y0 + 1.0; face.add(plate);
for (const y of [Y0 + 0.3, Y0 + 1.32]) { mk(new THREE.CylinderGeometry(R + 0.004, R + 0.004, 0.15, 24, 1, true, -0.25, 0.5), std(0xe4e3df, 0.35, 0, { side: THREE.DoubleSide }), face, 0, y, 0);
  cyl(0.006, 0.006, M.nickel, 0, y, R + 0.007, face, 8).rotation.x = Math.PI / 2; }
// the seismic straps: two steel bands round the tank, bolted back to the wall
const steel = std(0xa9adb1, 0.45, 1);
for (const y of [Y0 + 0.4, Y0 + 1.15]) { const band = mk(new THREE.CylinderGeometry(R + 0.006, R + 0.006, 0.03, 64, 1, true), std(0xa9adb1, 0.45, 1, { side: THREE.DoubleSide }), g, 0, y, 0);
  for (const [dx, dz, ex, ez] of [[-R * 0.7, -R * 0.7, WX + 0.01, -0.12], [-R * 0.7, -R * 0.7, -0.12, WZ + 0.01]]) {
    const a = new THREE.Vector3(dx, y, dz), b = new THREE.Vector3(ex, y, ez), bar = mk(new THREE.BoxGeometry(0.004, 0.03, a.distanceTo(b)), steel, g); bar.position.copy(a).add(b).multiplyScalar(0.5); bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), b.clone().sub(a).normalize()); }
  box(WX, WX + 0.01, y - 0.03, y + 0.03, -0.16, -0.08, steel); box(-0.16, -0.08, y - 0.03, y + 0.03, WZ, WZ + 0.01, steel); }
// copper hot and cold lines up to the ceiling, with a quarter-turn shut-off on the cold and coloured rings
const top = Y0 + H + 0.04;
for (const [x, z, ring] of [[-0.09, 0.1, M.blue], [0.1, -0.08, M.red]]) {
  cyl(0.016, 0.06, M.brassValve, x, top + 0.03, z, g, 16); cyl(0.012, RH - top - 0.06, M.copper, x, (top + 0.06 + RH) / 2, z, g, 14);
  cyl(0.016, 0.012, ring, x, top + 0.1, z, g, 16); cyl(0.02, 0.025, M.brassValve, x, top + 0.3, z, g, 16); }
{ const vx = -0.09, vz = 0.1, vy = top + 0.5; cyl(0.022, 0.06, M.brassValve, vx, vy, vz, g, 16); box(vx - 0.008, vx + 0.008, vy - 0.006, vy + 0.006, vz, vz + 0.1, M.blue); }
// the temperature and pressure relief valve on the side, and its discharge pipe to the pan
{ const a = 0.05, x = Math.cos(a) * R, z = Math.sin(a) * R, y = Y0 + H - 0.12;
  const v = cyl(0.018, 0.08, M.brassValve, x + Math.cos(a) * 0.03, y, z + Math.sin(a) * 0.03, g, 16); v.rotation.set(0, -a, Math.PI / 2);
  box(-0.01, 0.01, 0, 0.05, -0.004, 0.004, M.brassValve, grp(x + Math.cos(a) * 0.05, y + 0.02, z + Math.sin(a) * 0.05));
  const px = x + Math.cos(a) * 0.08, pz = z + Math.sin(a) * 0.08;
  cyl(0.012, y - 0.15, M.copper, px, (y + 0.15) / 2, pz, g, 14); mk(new THREE.TorusGeometry(0.03, 0.012, 8, 16, Math.PI / 2), M.copper, g, px, y, pz).rotation.set(0, -a + Math.PI / 2, Math.PI); }
// the power: grey flexible conduit from the junction cover on top up to the ceiling
{ const cv = cyl(0.05, 0.03, std(0xd6d6d2, 0.4), 0.02, top + 0.015, 0.14, g, 24); cv.rotation.x = 0;
  const flex = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.02, top + 0.02, 0.14], [0.02, top + 0.2, 0.17], [-0.05, top + 0.6, 0.08], [-0.1, RH - 0.15, -0.1], [-0.12, RH, -0.12]].map(p => new THREE.Vector3(...p))), 40, 0.011, 8), std(0x8d9196, 0.5, 0.7)); g.add(flex); }

g.traverse(o => { if (o.isMesh && !o.material.transparent && o.material.side !== THREE.DoubleSide) o.castShadow = o.receiveShadow = true; });
return {};
  } });
