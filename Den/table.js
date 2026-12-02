/* The coffee table: a low travertine slab on a solid travertine plinth, on a big oatmeal wool rug that runs under the
   sofa. On it, two art books, a stoneware vase with a dried branch and a little bowl. build() adds it to whatever
   `scene` it is given, the floor is y = 0, metres. Click the top book to open it. */
(window.DREAM_DEN = window.DREAM_DEN || []).push({
  name: 'Coffee table', title: 'Travertine coffee table', line: 'On a wool rug · click the top book to open it',
  at: [0, 0.4], view: { target: [0, 0.35, 0], cam: [2.6, 1.7, 1.4] },
  build({ THREE, scene, sound, kit }) {
const { M, tools, shadows, std, tex, rand } = kit, g = new THREE.Group(); scene.add(g);
const { mk, soft, box, tube, grp } = tools(g), parts = {}, rnd = rand(88);

// the rug: oatmeal wool, a faint woven texture and a wide border a shade darker
const rugTex = tex(1024, 830, (c, w, h) => { c.fillStyle = '#d3c4ab'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2d6c1'; c.fillRect(52, 52, w - 104, h - 104);
  for (let i = 0; i < 26000; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(110,90,60,.08)'; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 1.5); }
  c.strokeStyle = 'rgba(140,115,85,.35)'; c.lineWidth = 3; c.strokeRect(70, 70, w - 140, h - 140); });
const rug = mk(new THREE.BoxGeometry(4.2, 0.012, 3.4), std(0xffffff, 1, 0, { map: rugTex }), g, 0, 0.006, 0.2); rug.receiveShadow = true;

// the table
const TW = 1.15, TD = 0.62, TOP = 0.36;
soft(-TW / 2, TW / 2, TOP - 0.06, TOP, -TD / 2, TD / 2, 0.025, M.travertine);
soft(-TW / 2 + 0.14, TW / 2 - 0.14, 0.012, TOP - 0.06, -TD / 2 + 0.12, TD / 2 - 0.12, 0.02, M.travertine);

// two books, the top one opens like a cover on its spine
box(-0.42, -0.08, TOP, TOP + 0.03, -0.16, 0.1, std(0xe9e3d6, 0.8));
const spine = grp(-0.4, TOP + 0.03, 0); spine.rotation.y = 0.12;
box(0, 0.28, 0, 0.012, -0.11, 0.11, std(0xf5f1e8, 0.9), spine);                                     // pages
const cover = grp(0, 0.012, 0, spine); box(0, 0.28, 0, 0.004, -0.112, 0.112, std(0x5f6b52, 0.8), cover);
box(-0.004, 0, -0.004, 0.016, -0.112, 0.112, std(0x5f6b52, 0.8), spine);
parts.book = { set: v => { cover.rotation.z = v * Math.PI * 0.97; } };
spine.userData.click = () => { const p = parts.book; p.t = p.t ? 0 : 1; sound.slide(); };

// a stoneware vase with a dried branch, and a small bowl
const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(0.03 + 0.055 * Math.sin(Math.PI * Math.min(1, t * 1.1)) + (t > 0.85 ? 0.01 : 0), t * 0.24)); }
mk(new THREE.LatheGeometry(pts, 40), std(0x9b8a76, 0.85), g, 0.3, TOP, -0.08);
const twig = std(0x6b5440, 0.9); tube([0.3, TOP + 0.2, -0.08], [0.26, TOP + 0.62, -0.1], 0.004, twig); tube([0.28, TOP + 0.4, -0.09], [0.38, TOP + 0.58, -0.05], 0.003, twig); tube([0.27, TOP + 0.5, -0.1], [0.18, TOP + 0.66, -0.14], 0.003, twig);
mk(new THREE.SphereGeometry(0.07, 32, 12, 0, 7, Math.PI / 2, Math.PI / 2), std(0x34302c, 0.5, 0, { side: THREE.DoubleSide }), g, 0.2, TOP + 0.045, 0.14).scale.y = 0.65;

shadows(g); rug.castShadow = false;
return { parts };
  } });
