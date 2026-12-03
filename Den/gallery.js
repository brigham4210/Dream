/* The gallery wall: all of Vincent van Gogh's Sunflowers (listed in art.js), framed and hung salon-style on the wall
   above the record player. The seven vases from Arles, 1888 and 1889, along the top in the order he painted them, the
   four cut sunflowers from Paris, 1887 below, each in a dark walnut frame with a cream mat.
   build() adds it to whatever `scene` it is given: the wall is at z = 0, the room is +z, the floor is y = 0, metres.
   Click a painting to step up close and read what it is; click it again to step back. */
(window.DREAM_DEN = window.DREAM_DEN || []).push({
  name: 'Sunflowers', title: 'Van Gogh’s Sunflowers', line: 'All eleven, framed · click a painting to look closely',
  at: [-3.985, 0.55], turn: Math.PI / 2, view: { target: [0, 1.72, 0], cam: [0, 1.6, 6.4] },
  build({ THREE, scene, sound, kit, look }) {
const { tools, shadows, std } = kit, g = new THREE.Group(); scene.add(g);
const { mk } = tools(g), parts = {};
const works = window.DEN_ART || [], wood = std(0x2e231b, 0.5), mat = std(0xf4efe6, 0.92);
const note = text => { const n = document.getElementById('note'); if (n) n.textContent = text; };
const LINE = '· All eleven, framed · click a painting to look closely';

// where each one hangs: the Arles vases in a row along the top, the Paris studies centred under them
const arles = works.filter(w => !/Paris/.test(w.made)), paris = works.filter(w => /Paris/.test(w.made));
const TOP = 2.06, LOW = 1.38, GAP = 0.1, MAT = 0.04, RIM = 0.028;
function row(list, y, size, portrait) {   // size: the painting's height (portrait) or width (landscape), before it loads
  const ws = list.map(w => (portrait ? size * 0.8 : size) + 2 * (MAT + RIM)), total = ws.reduce((a, b) => a + b, 0) + GAP * (list.length - 1);
  let x = -total / 2; list.forEach((w, i) => { hang(w, x + ws[i] / 2, y, size, portrait); x += ws[i] + GAP; });
}
let open = null;
function hang(w, x, y, size, portrait) {
  const f = new THREE.Group(); f.position.set(x, y, 0); g.add(f);
  const frame = mk(new THREE.BoxGeometry(1, 1, 0.032), wood, f, 0, 0, 0.016), m = mk(new THREE.PlaneGeometry(1, 1), mat, f, 0, 0, 0.0322);
  const pic = std(0xffffff, 0.8), p = mk(new THREE.PlaneGeometry(1, 1), pic, f, 0, 0, 0.0326);
  const fit = a => { const pw = portrait ? size * a : size, ph = portrait ? size : size / a;   // a = width / height
    p.scale.set(pw, ph, 1); m.scale.set(pw + 2 * MAT, ph + 2 * MAT, 1); frame.scale.set(pw + 2 * (MAT + RIM), ph + 2 * (MAT + RIM), 1); };
  fit(portrait ? 0.8 : 1.3);
  new THREE.TextureLoader().load(w.src, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; pic.map = t; pic.needsUpdate = true; fit(t.image.width / t.image.height); });
  const label = '· ' + w.title + ' · Vincent van Gogh, ' + w.made + (w.where ? ' · ' + w.where : '');
  const click = () => { sound.click();
    if (open === f) { open = null; note(LINE); look(); return; }
    open = f; note(label); const at = f.localToWorld(new THREE.Vector3(0, 0, 0)), from = f.localToWorld(new THREE.Vector3(0, -0.02, 1.15 + 1.4 * size)); look(at, from); };
  for (const o of [frame, m, p]) o.userData.click = click;
}
row(arles, TOP, 0.52, true);
row(paris, LOW, 0.46, false);

shadows(g);
return { parts };
  } });
