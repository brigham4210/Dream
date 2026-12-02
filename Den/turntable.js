/* The record player: a turntable in an oak plinth on a long low oak credenza, two cream speakers whose cones move with
   the music, a stack of record sleeves leaning on the wall, records filed in the open middle bay, and a big abstract print
   above. It plays your own music: the files listed in records.js, or files you choose or drop on the page.
   build() adds it to whatever `scene` it is given: the wall is at z = 0, the room is +z, the floor is y = 0, metres.
   Click the turntable to play or pause, the sleeves to choose music from your computer. */
(window.DREAM_DEN = window.DREAM_DEN || []).push({
  name: 'Record player', title: 'Record player', line: 'Plays your own music · click the turntable to play or pause, the sleeves to choose files',
  at: [-3.95, 0.55], turn: Math.PI / 2, view: { target: [0, 1.05, 0.2], cam: [0.7, 1.75, 3.6] },
  build({ THREE, scene, sound, kit }) {
const { M, tools, shadows, std, rand, tex } = kit, g = new THREE.Group(); scene.add(g);
const { mk, box, soft, cyl, tube, grp } = tools(g), parts = {}, rnd = rand(33);
const L = 1.9, D = 0.45, H = 0.6, LEG = 0.14;

/* --------------------------------------------------------------- credenza */
for (const x of [-L / 2 + 0.08, L / 2 - 0.08]) for (const z of [0.08, D - 0.08]) mk(new THREE.CylinderGeometry(0.018, 0.012, LEG, 16), M.oak, g, x, LEG / 2, z);
box(-L / 2, L / 2, LEG, LEG + 0.025, 0.02, D, M.oak); box(-L / 2, L / 2, H - 0.025, H, 0.02, D, M.oak);
for (const x of [-L / 2, -0.32, 0.32, L / 2 - 0.025]) box(x, x + 0.025, LEG, H, 0.02, D, M.oak);
box(-L / 2, L / 2, LEG, H, 0.02, 0.035, M.oakDark);
// slatted doors either side of the open bay
const slat = std(0xffffff, 0.5, 0, { map: M.oak.map });
for (const [x0, x1] of [[-L / 2 + 0.025, -0.32], [0.345, L / 2 - 0.025]]) for (let x = x0 + 0.004; x < x1 - 0.01; x += 0.032) box(x, x + 0.026, LEG + 0.03, H - 0.03, D - 0.02, D, slat);
// records filed in the middle bay
const SLEEVES = ['#e8dfcc', '#1f1f20', '#b5654a', '#7f9bb5', '#d8b36a', '#f1ede6', '#5f6b52', '#c7a096', '#2f3a4f', '#e9c08a'];
for (let x = -0.29; x < 0.29; x += 0.007 + rnd() * 0.004) box(x, x + 0.004, LEG + 0.026, LEG + 0.026 + 0.31, 0.06, 0.37, std(SLEEVES[(rnd() * SLEEVES.length) | 0], 0.7));

/* ---------------------------------------------------------------- speakers */
const cones = [];
for (const s of [-1, 1]) { const sp = grp(s * 0.74, H, 0.22); sp.rotation.y = -s * 0.15;
  soft(-0.12, 0.12, 0, 0.36, -0.13, 0.13, 0.03, std(0xeee7da, 0.6), sp);
  const face = std(0x2b2a29, 0.8);
  for (const [y, r] of [[0.11, 0.07], [0.27, 0.032]]) { mk(new THREE.CylinderGeometry(r + 0.008, r + 0.008, 0.004, 32).rotateX(Math.PI / 2), M.oakDark, sp, 0, y, 0.131);
    const c = mk(new THREE.CylinderGeometry(r * 0.25, r, 0.02, 32, 1, true).rotateX(-Math.PI / 2), std(0x1f1e1d, 0.85, 0, { side: THREE.DoubleSide }), sp, 0, y, 0.124); cones.push(c);
    mk(new THREE.SphereGeometry(r * 0.28, 16, 8, 0, 7, 0, Math.PI / 2).rotateX(Math.PI / 2), face, c, 0, 0, 0.002); } }

/* --------------------------------------------------------------- turntable */
const tt = grp(-0.16, H, 0.24), PY = 0.09;
soft(-0.23, 0.23, 0, PY, -0.18, 0.18, 0.015, M.oak, tt);
for (const x of [-0.19, 0.19]) for (const z of [-0.14, 0.14]) cyl(0.022, 0.012, M.black, x, -0.004, z, tt, 16);
const CX = -0.04, CZ = 0.0, platter = grp(CX, PY, CZ, tt);
cyl(0.152, 0.022, M.steel, 0, 0.011, 0, platter, 64);
const label = document.createElement('canvas'); label.width = label.height = 512; const lc = label.getContext('2d'), labelTex = new THREE.CanvasTexture(label); labelTex.colorSpace = THREE.SRGBColorSpace;
function drawRecord(title) { lc.fillStyle = '#0e0e0f'; lc.fillRect(0, 0, 512, 512);
  for (let r = 100; r < 252; r += 2.5) { lc.strokeStyle = `rgba(255,255,255,${0.025 + (r % 10 < 2.5 ? 0.03 : 0)})`; lc.lineWidth = 1; lc.beginPath(); lc.arc(256, 256, r, 0, 7); lc.stroke(); }
  lc.fillStyle = '#d9774f'; lc.beginPath(); lc.arc(256, 256, 88, 0, 7); lc.fill();
  lc.fillStyle = '#f5ead8'; lc.textAlign = 'center'; lc.font = '600 22px "Helvetica Neue", Helvetica, Arial, sans-serif';
  const words = (title || 'Your record').split(' '), lines = ['']; for (const w of words) { if ((lines[lines.length - 1] + ' ' + w).length > 16) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim(); }
  lines.slice(0, 3).forEach((l, i, a) => lc.fillText(l, 256, 256 - 44 + (i - (a.length - 1) / 2) * 26 + 10));
  lc.fillStyle = '#0e0e0f'; lc.beginPath(); lc.arc(256, 256, 6, 0, 7); lc.fill(); labelTex.needsUpdate = true; }
drawRecord();
mk(new THREE.CylinderGeometry(0.15, 0.15, 0.003, 64), [std(0x0e0e0f, 0.4), std(0xffffff, 0.35, 0, { map: labelTex }), std(0x0e0e0f, 0.4)], platter, 0, 0.024, 0);
cyl(0.003, 0.02, M.steel, 0, 0.03, 0, platter, 12);
// the tonearm, swinging on its pivot from its rest onto the record
const pivot = grp(CX + 0.19, PY, CZ - 0.12, tt);
cyl(0.018, 0.03, M.steel, 0, 0.015, 0, pivot); cyl(0.008, 0.05, M.steel, 0, 0.045, 0, pivot);
const arm = grp(0, 0.062, 0, pivot); tube([0, 0, -0.06], [0, 0, 0.2], 0.0045, M.steel, arm); cyl(0.014, 0.03, M.black, 0, 0, -0.07, arm).rotation.x = Math.PI / 2;
box(-0.008, 0.008, -0.012, 0.004, 0.2, 0.235, M.black, arm);
mk(new THREE.CylinderGeometry(0.006, 0.006, 0.05), M.steel, tt, CX + 0.19, PY + 0.025, CZ + 0.1);   // arm rest
parts.arm = { set: v => { arm.rotation.y = -0.5 * v; arm.rotation.x = 0.04 * Math.sin(Math.PI * v); } };
cyl(0.012, 0.008, M.steel, 0.19, PY + 0.004, 0.13, tt, 20);                                       // start knob

// record sleeves leaning on the wall: click them to choose music
const sleeves = grp(0.36, H, 0.06);
['#e8dfcc', '#b5654a', '#2f3a4f'].forEach((c, i) => { const s = box(-0.155, 0.155, 0, 0.31, -0.002, 0.002, std(c, 0.75), sleeves); s.position.set(i * 0.012, 0.155, 0.02 + i * 0.012); s.rotation.x = -0.12 + i * 0.01; });

/* -------------------------------------------------------------- the print */
const art = tex(600, 800, (c, w, h) => { c.fillStyle = '#f2ebde'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#d9774f'; c.beginPath(); c.arc(w * 0.42, h * 0.38, 150, 0, 7); c.fill();
  c.fillStyle = '#a9b79a'; c.fillRect(w * 0.18, h * 0.55, w * 0.64, h * 0.22);
  c.fillStyle = '#3b2f27'; c.fillRect(w * 0.58, h * 0.2, 6, h * 0.6);
  c.fillStyle = '#e9c08a'; c.beginPath(); c.arc(w * 0.66, h * 0.66, 70, Math.PI, 0); c.fill(); });
{ const pr = grp(0, 1.68, 0); box(-0.42, 0.42, -0.56, 0.56, 0, 0.03, M.oak, pr); mk(new THREE.PlaneGeometry(0.76, 1.04), std(0xffffff, 0.8, 0, { map: art }), pr, 0, 0, 0.031); }

/* ------------------------------------------------------------------- music */
let audio = null, list = [], index = 0, playing = false, an = null, buf = null, picker = null, level = 0, speed = 0, turn = 0;
const name = src => decodeURIComponent(String(src).split('/').pop()).replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ');
function route() { if (an) return; const { ctx } = sound.context(); const src = ctx.createMediaElementSource(audio); an = ctx.createAnalyser(); an.fftSize = 256; buf = new Uint8Array(an.fftSize); src.connect(an); an.connect(ctx.destination); }
function load(i) { index = (i + list.length) % list.length; const item = list[index];
  if (!audio) { audio = new Audio(); audio.preload = 'auto'; audio.addEventListener('ended', () => { if (list.length > 1) { load(index + 1); audio.play(); } else { audio.currentTime = 0; audio.play(); } });
    audio.addEventListener('error', () => { drawRecord('Could not play ' + list[index].title); stop(); }); }
  audio.src = item.src; drawRecord(item.title); }
function play() { if (!list.length) { choose(); return; } if (!audio || !audio.src) load(0); route(); audio.play().catch(() => {}); playing = true; parts.arm.t = 1; sound.click(); }
function stop() { playing = false; parts.arm.t = 0; if (audio) audio.pause(); }
function take(files) { const fs = [...files].filter(f => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|ogg|oga|wav|flac|webm)$/i.test(f.name)); if (!fs.length) return;
  for (const it of list) if (it.mine) URL.revokeObjectURL(it.src);
  list = fs.map(f => ({ src: URL.createObjectURL(f), title: name(f.name), mine: true })); if (audio) audio.pause(); load(0); play(); }
function choose() { if (!picker) { picker = document.createElement('input'); picker.type = 'file'; picker.accept = 'audio/*'; picker.multiple = true; picker.style.display = 'none'; document.body.appendChild(picker); picker.onchange = () => { take(picker.files); picker.value = ''; }; }
  sound.context(); picker.click(); }
list = (window.DEN_RECORDS || []).filter(Boolean).map(src => ({ src, title: name(src) }));
if (list.length) drawRecord(list[0].title);
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer && e.dataTransfer.files.length) take(e.dataTransfer.files); });

tt.userData.click = () => { if (playing) { stop(); sound.click(); } else play(); };
sleeves.userData.click = choose;

shadows(g);
function tick(dt) {
  speed += ((playing ? 1 : 0) - speed) * Math.min(1, dt * (playing ? 1.6 : 2.4)); turn += speed * dt * 2 * Math.PI * 33.3 / 60; platter.rotation.y = -turn;
  let target = 0; if (an && playing) { an.getByteTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; s += v * v; } target = Math.min(1, Math.sqrt(s / buf.length) * 4); }
  level += (target - level) * Math.min(1, dt * 18); for (const c of cones) c.position.z = 0.124 + level * 0.006;
}
return { parts, tick };
  } });
