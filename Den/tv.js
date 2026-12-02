/* The TV: a slim 65-inch screen in the library wall's niche, with a soundbar on the cupboards below. Turned on, it shows
   ambient art: soft blots of warm colour drifting and blending, with a thin ring and a line moving slowly over them,
   never the same twice. build() adds it to whatever `scene` it is given: the wall is at z = 0, the room is +z,
   the floor is y = 0, metres. Click the screen to turn it on or off. */
(window.DREAM_DEN = window.DREAM_DEN || []).push({
  name: 'TV', title: 'TV', line: 'Ambient art that keeps changing · click the screen to turn it on or off',
  at: [0, -3], view: { target: [0, 1.25, 0.1], cam: [0.6, 1.45, 4.7] },
  build({ THREE, scene, sound, kit }) {
const { M, tools, shadows, std, rand } = kit, g = new THREE.Group(); scene.add(g);
const { mk, box, soft } = tools(g), parts = {}, rnd = rand(7);
const W = 1.45, H = 0.83, CY = 1.28, Z = 0.05;

box(-0.12, 0.12, CY - 0.15, CY + 0.15, 0.015, Z - 0.015, M.black);                 // wall bracket
soft(-W / 2 - 0.006, W / 2 + 0.006, CY - H / 2 - 0.006, CY + H / 2 + 0.006, Z - 0.015, Z + 0.012, 0.004, std(0x1d1d1f, 0.4, 0.5));
const led = mk(new THREE.CircleGeometry(0.003, 12), new THREE.MeshBasicMaterial({ color: 0xff3020 }), g, W / 2 - 0.03, CY - H / 2 - 0.004, Z + 0.0125);
soft(-0.5, 0.5, 0.65, 0.72, 0.16, 0.26, 0.02, std(0x2a2a2c, 0.95));                   // soundbar on the cupboards

// the picture, painted on a canvas a dozen times a second while the TV is on
const cv = document.createElement('canvas'); cv.width = 768; cv.height = 432; const c = cv.getContext('2d');
const art = new THREE.CanvasTexture(cv); art.colorSpace = THREE.SRGBColorSpace;
const screen = mk(new THREE.PlaneGeometry(W, H), std(0x050506, 0.32, 0.1, { emissive: 0xffffff, emissiveMap: art, emissiveIntensity: 0 }), g, 0, CY, Z + 0.0125);
const PAL = ['#d9774f', '#e9c08a', '#a9b79a', '#7f9bb5', '#c99a7d', '#f1dfc4', '#b5654a', '#d8b36a'];
const blots = Array.from({ length: 7 }, (_, i) => ({ col: PAL[i % PAL.length], r: 110 + rnd() * 130, fx: 0.03 + rnd() * 0.05, fy: 0.025 + rnd() * 0.05, px: rnd() * 7, py: rnd() * 7 }));
let time = rnd() * 500, since = 1;
function paint() {
  const w = cv.width, h = cv.height, bg = c.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#efe3cf'); bg.addColorStop(1, '#d9c2a3'); c.filter = 'none'; c.globalAlpha = 1; c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.filter = 'blur(38px)';
  for (const b of blots) { c.globalAlpha = 0.85; c.fillStyle = b.col; c.beginPath();
    c.arc(w / 2 + Math.sin(time * b.fx + b.px) * w * 0.38, h / 2 + Math.cos(time * b.fy + b.py) * h * 0.36, b.r * (0.85 + 0.15 * Math.sin(time * 0.07 + b.px)), 0, 7); c.fill(); }
  c.filter = 'none'; c.globalAlpha = 0.9; c.strokeStyle = '#3b2f27'; c.lineWidth = 2;
  c.beginPath(); c.arc(w * (0.5 + 0.22 * Math.sin(time * 0.021)), h * (0.48 + 0.12 * Math.cos(time * 0.017)), 64, 0, 7); c.stroke();
  c.beginPath(); const yy = h * (0.72 + 0.06 * Math.sin(time * 0.013)); c.moveTo(w * 0.12, yy); c.lineTo(w * 0.88, yy - 30 * Math.sin(time * 0.009)); c.stroke();
  c.globalAlpha = 1; art.needsUpdate = true;
}
paint();
const glow = new THREE.PointLight(0xffd9b0, 0, 4, 1.5); glow.position.set(0, 0.95, 1.3); g.add(glow);
parts.tv = { set: v => { screen.material.emissiveIntensity = 1.05 * v; glow.intensity = 1.2 * v; led.material.color.setHex(v > 0.5 ? 0x30d050 : 0xff3020); } };
screen.userData.click = () => { const p = parts.tv; p.t = p.t ? 0 : 1; sound.blip(!!p.t); };

shadows(g); screen.castShadow = false;
function tick(dt) { if (!parts.tv.t && !parts.tv.v) return; time += dt; since += dt; if (since > 1 / 12) { since = 0; paint(); } }
return { parts, tick };
  } });
