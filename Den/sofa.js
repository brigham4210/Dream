/* The sofa: a low modular sofa in cream bouclé, three deep seats between two low arms on a recessed plinth, with a
   bouclé back cushion per seat and two throw pillows. build() adds it to whatever `scene` it is given: it faces -z
   (in the room, the TV), the floor is y = 0, metres. Click a cushion or a pillow to plump it. */
(window.DREAM_DEN = window.DREAM_DEN || []).push({
  name: 'Sofa', title: 'Modular sofa', line: 'Low and deep, in cream bouclé · click a cushion to plump it',
  at: [0, 1.85], view: { target: [0, 0.45, 0], cam: [2.0, 2.0, -4.6] },
  build({ THREE, scene, sound, kit }) {
const { M, tools, shadows, std, reps } = kit, g = new THREE.Group(); scene.add(g);
const { soft, box, grp } = tools(g), R = reps();
const AW = 0.2, SW = 0.84, W = 2 * AW + 3 * SW, Z0 = -0.53, Z1 = 0.53, BASE = 0.3;

box(-W / 2 + 0.06, W / 2 - 0.06, 0, 0.05, Z0 + 0.06, Z1 - 0.06, std(0x2a2522, 0.8));   // recessed plinth, so it seems to float
const squash = (o, amt = 0.2) => { const go = R.add(0.7, k => o.scale.set(1 + 0.06 * k, 1 - amt * k, 1 + 0.06 * k)); o.userData.click = () => { go(); sound.thump(); }; };
// a cushion that squashes from its base: a soft block inside a group that sits on the bottom face
const cushion = (x0, x1, y0, y1, z0, z1, r, mat, tilt = 0) => { const p = grp((x0 + x1) / 2, y0, (z0 + z1) / 2); p.rotation.x = tilt; soft(x0 - (x0 + x1) / 2, x1 - (x0 + x1) / 2, 0, y1 - y0, z0 - (z0 + z1) / 2, z1 - (z0 + z1) / 2, r, mat, p); squash(p); return p; };

for (const s of [-1, 1]) soft(s > 0 ? W / 2 - AW : -W / 2, s > 0 ? W / 2 : -W / 2 + AW, 0.05, 0.56, Z0, Z1, 0.07, M.boucle);    // arms
for (let i = 0; i < 3; i++) { const x0 = -W / 2 + AW + i * SW, x1 = x0 + SW;
  soft(x0 + 0.004, x1 - 0.004, 0.05, BASE, Z0, Z1, 0.05, M.boucle);                                    // the base of each module
  cushion(x0 + 0.008, x1 - 0.008, BASE, BASE + 0.15, Z0 + 0.01, Z1 - 0.2, 0.06, M.boucle);              // seat
  cushion(x0 + 0.01, x1 - 0.01, BASE + 0.08, BASE + 0.5, Z1 - 0.23, Z1 - 0.02, 0.08, M.boucle, 0.16); }  // back, leaning back a little
// throw pillows: linen, and one in terracotta
[[-W / 2 + AW + 0.3, M.linen, 0.28], [W / 2 - AW - 0.32, std(0xb5654a, 0.95, 0, { map: M.linen.map }), -0.3]].forEach(([x, mat, yaw]) => {
  const p = cushion(x - 0.23, x + 0.23, BASE + 0.13, BASE + 0.55, Z1 - 0.36, Z1 - 0.22, 0.07, mat, 0.3); p.rotation.y = yaw; p.rotation.order = 'YXZ'; });

shadows(g);
return { parts: {}, tick: R.tick };
  } });
