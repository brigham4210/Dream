/* The washer and the dryer, side by side under the counter: white front-loaders with chrome-ringed glass doors, the washer's
   grey rubber gasket and steel drum behind its glass, a dial and a display on each. Behind and around them, the plumbing a
   laundry really has: the washer standing in a drain pan, the recessed valve box on the wall with its hot (red) and cold (blue)
   valves and the drain standpipe, the dryer's 240 V outlet and cord, and the crinkled foil duct from the dryer up into the wall.
   build() works in the room's own coordinates: the back wall is z = -1.47, the floor y = 0, metres. */
(window.DREAM_LAUNDRY = window.DREAM_LAUNDRY || []).push({
  name: 'Washer & dryer', title: 'Washer and dryer', line: 'White front-loaders under the counter, the washer in its drain pan, the valve box and the foil dryer duct behind',
  at: [0, 0], view: { target: [0.25, 0.75, -1.0], cam: [0.55, 1.35, 1.05] },
  build({ THREE, scene, kit }) {
const { std, tex, tools, M, label, duct } = kit, g = new THREE.Group(); scene.add(g);
const { mk, box, cyl, grp } = tools(g);
const WALL = -1.47, Z0 = -1.4, Z1 = -0.62, H = 0.99, W = 0.68;

// the face of a control panel: program names round the dial, the display window, the buttons
const panelFace = washer => label(W - 0.02, 0.1, (q, w, h) => { q.fillStyle = '#ecebe8'; q.fillRect(0, 0, w, h); q.fillStyle = '#d9d8d4'; q.fillRect(0, h - 3, w, 3);
  q.font = '600 9px "Helvetica Neue", Arial'; q.fillStyle = '#5a5c60'; q.textAlign = 'center';
  const progs = washer ? ['Normal', 'Heavy', 'Bulky', 'Delicates', 'Quick', 'Rinse', 'Spin', 'Sanitize'] : ['Normal', 'Heavy', 'Bulky', 'Delicates', 'Timed', 'Air', 'Wrinkle', 'Steam'];
  progs.forEach((p, i) => { const a = Math.PI * (0.62 + i * 1.76 / 7); q.fillText(p, 0.73 * w + Math.cos(a) * 66, h / 2 + 3 + Math.sin(a) * 31); });
  q.fillStyle = '#1b1d20'; q.beginPath(); q.roundRect(0.36 * w, 0.22 * h, 0.2 * w, 0.56 * h, 6); q.fill();
  q.fillStyle = '#7fe0ff'; q.font = '600 22px "Helvetica Neue", Arial'; q.fillText(washer ? '0:52' : '0:44', 0.46 * w, 0.62 * h);
  if (washer) { q.fillStyle = '#d1d0cc'; q.fillRect(6, 8, 0.26 * w, h - 16); q.fillStyle = '#b9b8b4'; q.fillRect(0.2 * w, h / 2 - 6, 0.06 * w, 12);
    q.fillStyle = '#6a6c70'; q.font = '600 9px "Helvetica Neue", Arial'; q.textAlign = 'left'; q.fillText('Detergent  ·  Softener', 14, h / 2 + 3); }
  else { q.fillStyle = '#6a6c70'; q.font = '600 10px "Helvetica Neue", Arial'; q.textAlign = 'left'; q.fillText('Clean lint screen before each load', 12, h / 2 + 3); } }, 512);

const machine = (cx, washer) => {
  const m = grp(cx, washer ? 0.012 : 0, 0), b = (x0, x1, y0, y1, z0, z1, mat) => box(x0, x1, y0, y1, z0, z1, mat, m);
  b(-W / 2, W / 2, 0.07, H - 0.012, Z0, Z1 - 0.01, M.enamel);                            // the cabinet
  b(-W / 2 + 0.005, W / 2 - 0.005, H - 0.012, H, Z0, Z1 - 0.005, M.enamel);               // its top
  b(-W / 2 + 0.03, W / 2 - 0.03, 0.02, 0.07, Z0 + 0.02, Z1 - 0.06, M.rubber);              // the toe kick, set back
  for (const x of [-W / 2 + 0.05, W / 2 - 0.05]) for (const z of [Z0 + 0.06, Z1 - 0.09]) cyl(0.018, 0.04, M.rubber, x, 0.02, z, m, 12);
  b(-W / 2 + 0.004, W / 2 - 0.004, H - 0.13, H - 0.016, Z1 - 0.012, Z1 + 0.008, M.panel); // the control panel
  const face = panelFace(washer); face.position.set(0, H - 0.073, Z1 + 0.0085); m.add(face);
  const dial = grp(0.73 * W - W / 2 - 0.01, H - 0.073, Z1 + 0.01, m);
  mk(new THREE.CylinderGeometry(0.036, 0.038, 0.012, 40), M.chrome, dial, 0, 0, 0.006).rotation.x = Math.PI / 2;
  mk(new THREE.CylinderGeometry(0.03, 0.032, 0.03, 40), M.plasticWhite, dial, 0, 0, 0.022).rotation.x = Math.PI / 2;
  box(-0.003, 0.003, 0.012, 0.026, 0.036, 0.04, M.black, dial);
  for (let i = 0; i < 4; i++) mk(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 20), i === 3 ? M.chrome : M.panel, m, -0.075 + i * 0.03 + 0.12, H - 0.11, Z1 + 0.01).rotation.x = Math.PI / 2;
  // the round door: a chrome ring, a domed glass, and behind it the drum (and on the washer the grey gasket that seals it)
  const dc = grp(0.0, 0.46, Z1 - 0.01, m);
  mk(new THREE.CylinderGeometry(0.265, 0.265, 0.016, 64), M.enamel, dc, 0, 0, 0.012).rotation.x = Math.PI / 2;   // the door's white outer rim
  mk(new THREE.TorusGeometry(0.215, 0.024, 16, 72), M.chrome, dc, 0, 0, 0.03);
  const dome = mk(new THREE.SphereGeometry(0.3, 48, 16, 0, Math.PI * 2, 0, 0.72), washer ? M.glass : M.darkGlass, dc, 0, 0, -0.22); dome.rotation.x = Math.PI / 2; dome.userData.through = true;
  const drumTex = tex(256, 256, (q, w, h) => { q.fillStyle = '#b6babd'; q.fillRect(0, 0, w, h); q.fillStyle = '#5b5e61'; for (let y = 6; y < h; y += 12) for (let x = (y / 12 % 2) * 6; x < w; x += 12) { q.beginPath(); q.arc(x, y, 2.2, 0, 7); q.fill(); } });
  drumTex.wrapS = drumTex.wrapT = THREE.RepeatWrapping; drumTex.repeat.set(6, 2);
  const drumMat = std(0xffffff, 0.35, 0.9, { map: drumTex, side: THREE.BackSide });
  const drum = mk(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 48, 1, true), drumMat, dc, 0, 0, -0.27); drum.rotation.x = Math.PI / 2;
  mk(new THREE.CircleGeometry(0.2, 48), std(0xffffff, 0.35, 0.9, { map: drumTex }), dc, 0, 0, -0.52);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + 0.4, fin = box(-0.012, 0.012, -0.03, 0.0, -0.48, -0.06, M.drum, grp(0, 0, 0, dc)); fin.parent.rotation.z = a; fin.position.y = -0.19; }   // the paddles that lift the clothes
  if (washer) { const gk = mk(new THREE.TorusGeometry(0.2, 0.03, 14, 64), M.gasket, dc, 0, 0, -0.02); gk.scale.z = 1.6; }
  else mk(new THREE.TorusGeometry(0.2, 0.012, 10, 64), M.drum, dc, 0, 0, -0.01);
  box(0.2, 0.235, -0.05, 0.05, 0.02, 0.04, M.chrome, dc);                               // the door handle, on the latch side
  return m;
};
machine(0.64, true); machine(-0.07, false);

// the drain pan under the washer, its lip showing round the feet
{ const pm = std(0xe7e6e1, 0.5); box(0.27, 1.01, 0, 0.012, -1.44, -0.58, pm); box(0.27, 1.01, 0.012, 0.05, -0.6, -0.58, pm); box(0.27, 1.01, 0.012, 0.05, -1.44, -1.42, pm);
  box(0.27, 0.29, 0.012, 0.05, -1.44, -0.58, pm); box(0.99, 1.01, 0.012, 0.05, -1.44, -0.58, pm);
  cyl(0.02, 0.006, M.chrome, 0.95, 0.05, -1.43, g, 16); }

// the valve box, recessed in the wall above the counter: hot on the left, cold on the right, the drain standpipe between
{ const vx = 0.64, vy = 1.245, VW = 0.3, VH = 0.24, z = WALL;
  const frame = M.plasticWhite, inside = std(0xdedcd6, 0.7);
  box(vx - VW / 2, vx + VW / 2, vy - VH / 2, vy + VH / 2, z, z + 0.004, inside);
  for (const s of [-1, 1]) { box(vx + s * VW / 2 - (s > 0 ? 0.015 : 0), vx + s * VW / 2 + (s < 0 ? 0.015 : 0), vy - VH / 2, vy + VH / 2, z, z + 0.03, frame);
    box(vx - VW / 2, vx + VW / 2, vy + s * VH / 2 - (s > 0 ? 0.015 : 0), vy + s * VH / 2 + (s < 0 ? 0.015 : 0), z, z + 0.03, frame); }
  box(vx - VW / 2 - 0.012, vx + VW / 2 + 0.012, vy - VH / 2 - 0.012, vy + VH / 2 + 0.012, z, z + 0.006, frame);   // the flange against the wall
  // the standpipe: a dark 2-inch opening, and the washer's corrugated drain hose hooked over into it
  mk(new THREE.CircleGeometry(0.028, 32), M.black, g, vx, vy - 0.02, z + 0.005);
  mk(new THREE.TorusGeometry(0.03, 0.005, 8, 32), M.plasticWhite, g, vx, vy - 0.02, z + 0.006);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[vx, vy - 0.03, z + 0.03], [vx, vy + 0.06, z + 0.045], [vx + 0.01, vy + 0.03, z + 0.08], [vx + 0.01, vy - 0.1, z + 0.08], [vx + 0.01, 1.03, z + 0.08]].map(p => new THREE.Vector3(...p))), 40, 0.013, 10), std(0x8e9296, 0.7));
  g.add(hose);
  // the two valves: a brass body, a lever handle (red for hot, blue for cold), and a black rubber hose screwed on underneath, down through the counter
  for (const [s, mat] of [[-1, M.red], [1, M.blue]]) { const x = vx + s * 0.095, y = vy + 0.035;
    cyl(0.011, 0.04, M.brassValve, x, y, z + 0.02, g, 16).rotation.x = Math.PI / 2;
    cyl(0.017, 0.04, M.brassValve, x, y, z + 0.05, g, 16);
    box(x - 0.008, x + 0.008, y + 0.02, y + 0.03, z + 0.035, z + 0.1, mat);
    cyl(0.013, 0.025, M.nickel, x, y - 0.03, z + 0.05, g, 6);
    const h2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, y - 0.04, z + 0.05], [x, y - 0.1, z + 0.055], [x + s * -0.02, 1.1, z + 0.07], [x + s * -0.04, 1.03, z + 0.08]].map(p => new THREE.Vector3(...p))), 24, 0.011, 10), M.rubber); g.add(h2); }
  // a chrome grommet in the counter where the hoses and the drain hose go down to the washer
  const gr = mk(new THREE.TorusGeometry(0.045, 0.007, 8, 36), M.chrome, g, vx, 1.035, z + 0.075); gr.rotation.x = Math.PI / 2;
  mk(new THREE.CircleGeometry(0.044, 32), M.black, g, vx, 1.033, z + 0.075).rotation.x = -Math.PI / 2;
}

// the dryer's 240 V outlet (four slots: two angled, an L for neutral and a round ground) and its heavy cord
{ const ox = 0.03, oy = 1.21, z = WALL;
  const face = label(0.115, 0.115, (q, w, h) => { q.fillStyle = '#f6f4ef'; q.fillRect(0, 0, w, h); q.fillStyle = '#e1ddd4'; q.beginPath(); q.arc(w / 2, h / 2, w * 0.36, 0, 7); q.fill();
    q.fillStyle = '#2a2826'; q.save(); q.translate(w / 2, h / 2); for (const s of [-1, 1]) { q.save(); q.translate(s * w * 0.17, -h * 0.02); q.rotate(s * 0.35); q.fillRect(-3, -12, 6, 24); q.restore(); }
    q.fillRect(-3, h * 0.12, 6, 16); q.fillRect(-3, h * 0.12 + 12, 12, 5); q.beginPath(); q.arc(0, -h * 0.22, 6, 0, 7); q.fill(); q.restore();
    q.fillStyle = '#a19c92'; q.font = '600 9px Arial'; q.textAlign = 'center'; q.fillText('30A 125/250V', w / 2, h - 8); }, 128);
  box(ox - 0.06, ox + 0.06, oy - 0.06, oy + 0.06, z, z + 0.008, M.plasticWhite); face.position.set(ox, oy, z + 0.0085); g.add(face);
  // the plug sits in the lower half, its cord drops into a grommet behind the dryer
  const plug = cyl(0.03, 0.035, M.black, ox, oy - 0.012, z + 0.026, g, 24); plug.rotation.x = Math.PI / 2;
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[ox, oy - 0.02, z + 0.045], [ox, oy - 0.07, z + 0.055], [ox + 0.01, 1.1, z + 0.05], [ox + 0.03, 1.03, z + 0.05]].map(p => new THREE.Vector3(...p))), 20, 0.009, 10), M.black); g.add(cord);
  const gr = mk(new THREE.TorusGeometry(0.03, 0.006, 8, 30), M.chrome, g, ox + 0.03, 1.035, z + 0.05); gr.rotation.x = Math.PI / 2;
  mk(new THREE.CircleGeometry(0.03, 24), M.black, g, ox + 0.03, 1.033, z + 0.05).rotation.x = -Math.PI / 2;
}

// the dryer duct: out of the back of the dryer, round past the end of the counter and up into a collar in the wall
{ const X = -0.53, z = WALL;
  g.add(duct([[-0.2, 0.3, -1.43], [-0.4, 0.3, -1.42], [X, 0.42, -1.37], [X, 0.8, -1.35], [X, 1.22, -1.36], [X, 1.36, -1.41], [X, 1.4, z + 0.03]]));
  const collar = grp(X, 1.4, z, g); box(-0.08, 0.08, -0.08, 0.08, 0, 0.012, M.plasticWhite, collar);
  for (let i = 0; i < 4; i++) box(-0.07, 0.07, -0.065 + i * 0.04, -0.045 + i * 0.04, 0.012, 0.016, std(0xe3e1dc, 0.5), collar).rotation.x = -0.4;   // a louvred rim round the collar
  mk(new THREE.TorusGeometry(0.056, 0.007, 8, 32), M.nickel, collar, 0, 0, 0.03);
  const clamp = mk(new THREE.TorusGeometry(0.056, 0.006, 8, 32), M.nickel, g, -0.4, 0.3, -1.42); clamp.rotation.y = Math.PI / 2;   // a hose clamp at each end
}

g.traverse(o => { if (o.isMesh && !o.material.transparent && !(o.material.side === THREE.BackSide)) o.castShadow = o.receiveShadow = true; });
return {};
  } });
