/* The library wall: light oak shelving from floor to ceiling and wall to wall, low cupboards along the bottom, an open
   niche in the middle for the TV, Brandon Sanderson's books, Sherlock Holmes and Agatha Christie (listed in books.js), all one height and nothing else on the shelves.
   build() adds it to whatever `scene` it is given: the wall is at z = 0, the room is +z,
   the floor is y = 0, metres. Click a book to pull it out (again to push it back), or a shelf to step up close to it; with one out, ‹ › or the arrow keys go
   along the shelf. */
(window.DREAM_DEN = window.DREAM_DEN || []).push({
  name: 'Library', title: 'Library wall', line: 'Brandon Sanderson, Sherlock Holmes, Agatha Christie and the scriptures · click a shelf to look closer, a book to pull it out',
  at: [0, -3], view: { target: [-2.95, 1.68, 0.3], cam: [-2.85, 1.78, 4.5] },
  build({ THREE, scene, sound, kit, RH, look }) {
const { M, tools, shadows, std, rand } = kit, g = new THREE.Group(); scene.add(g);
const { mk, box } = tools(g), parts = {};
const X = 3.95, D = 0.38, T = 0.025, BASE = 0.62, NX = 1.0, NTOP = 1.9;
const back = std(0xffffff, 0.55, 0, { map: M.oak.map }); back.color.setHex(0xd9c6a8);

/* ------------------------------------------------------------------ carcass */
box(-X, X, 0, RH, 0, 0.015, back);
box(-X, X, 0, 0.06, 0.02, D + 0.02, std(0xcdb48d, 0.6));                                  // plinth
box(-X, X, 0.06, BASE, 0.015, D + 0.04, M.oak);                                            // cupboards
for (let x = -X + 0.66; x < X; x += 0.66 * 1.0) box(x - 0.002, x + 0.002, 0.08, BASE - 0.02, D + 0.04, D + 0.042, std(0x8a7050, 0.7));   // door joints
box(-X, X, BASE, BASE + T, 0.015, D + 0.05, M.oak);
box(-X, X, RH - 0.2, RH, 0.015, D + 0.02, M.oak);                                           // a deep top rail up to the ceiling
const uprights = [-X, -X + 0.98, -X + 1.965, -NX, NX, X - 1.965, X - 0.98, X];
for (const x of uprights) { const a = Math.max(-X, x - T / 2), b = Math.min(X, x + T / 2); box(x === -X ? -X : a, x === X ? X : b, BASE, RH - 0.2, 0.015, D, M.oak); }
const LEVELS = [BASE + T, 1.03, 1.41, 1.79, 2.17], TOP = RH - 0.2;
const rows = [];
for (const [x0, x1] of [[-X, -X + 0.98], [-X + 0.98, -X + 1.965], [-X + 1.965, -NX], [NX, X - 1.965], [X - 1.965, X - 0.98], [X - 0.98, X]]) {
  for (let i = 0; i < LEVELS.length; i++) { const y = LEVELS[i], top = i + 1 < LEVELS.length ? LEVELS[i + 1] : TOP;
    if (i > 0) box(x0 + T / 2, x1 - T / 2, y - T, y, 0.015, D - 0.005, M.oak);
    rows.push({ x0: x0 + T / 2 + 0.008, x1: x1 - T / 2 - 0.008, y, h: top - y - (i + 1 < LEVELS.length ? T : 0) }); } }
// the niche: open for the TV, with two rows of books above it
box(-NX + T / 2, NX - T / 2, NTOP - T, NTOP, 0.015, D - 0.005, M.oak); box(-NX + T / 2, NX - T / 2, 2.3 - T, 2.3, 0.015, D - 0.005, M.oak);
rows.push({ x0: -NX + T / 2 + 0.008, x1: NX - T / 2 - 0.008, y: NTOP, h: 2.3 - T - NTOP }, { x0: -NX + T / 2 + 0.008, x1: NX - T / 2 - 0.008, y: 2.3, h: TOP - 2.3 });

/* -------------------------------------------------------------------- books */
// the books come from books.js; they fill the shelves in order, from the eye-level shelf of the left-hand bays down,
// then the right-hand bays. Shelves without books stay bare.
const pages = std(0xf1ead9, 0.9);
const BOOK_H = 0.24, BOOK_D = 0.16;   // every book the same height and depth, so the rows line up
const lum = hex => { const c = new THREE.Color(hex); return 0.3 * c.r + 0.59 * c.g + 0.11 * c.b; };
// the spine: the title and author down it; in the book's colour, or in colours taken from its cover image (see palette)
function spine(title, author, col, w, h, pal) {
  const H = 512, W = Math.max(36, Math.round(H * w / h)), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const ink = pal ? pal.ink : lum(col) > 0.55 ? '#2a2623' : '#f3ead8', gold = pal ? pal.accent : lum(col) > 0.55 ? '#8a6a2a' : '#d8b25a';
  const face = pal ? '"Times New Roman", Georgia, serif' : '"Helvetica Neue", Helvetica, Arial, sans-serif';
  if (pal) { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, pal.top); gr.addColorStop(1, pal.bottom); c.fillStyle = gr; c.fillRect(0, 0, W, H); col = 'rgba(0,0,0,0)'; }
  c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = gold; c.fillRect(0, 16, W, 2); c.fillRect(0, H - 18, W, 2);
  c.save(); c.translate(W / 2, 0); c.rotate(Math.PI / 2); c.textBaseline = 'middle'; c.fillStyle = ink;
  const font = (wt, px) => `${wt} ${px}px ${face}`;
  c.font = font(600, 11); const aw = c.measureText(author).width; const as = Math.min(W * 0.34, 11 * (110 / Math.max(aw, 1)));
  c.font = font(600, as); c.textAlign = 'right'; c.fillText(author, H - 26, 0);
  const room = H - 60 - Math.min(aw * as / 11, 110) - 18; c.font = font(700, 20); const tw = c.measureText(title).width, ts = Math.min(W * 0.5, 20 * room / Math.max(tw, 1));
  c.font = font(700, ts); c.textAlign = 'left'; c.fillText(title, 30, 0); c.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// every cover brought to the same brightness: a gamma lift (or dip) that moves its average lightness to one level,
// so dark scans and pale ones sit together on the shelf
const LEVEL = 0.5;
function level(img) {
  const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0); const im = c.getImageData(0, 0, W, H), px = im.data;
  let sum = 0; for (let i = 0; i < px.length; i += 16) sum += (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 255;
  const mean = Math.min(0.95, Math.max(0.02, sum / (px.length / 16))), g = Math.min(1.6, Math.max(0.4, Math.log(LEVEL) / Math.log(mean)));
  if (Math.abs(g - 1) < 0.03) return cv;
  const lut = new Uint8ClampedArray(256); for (let v = 0; v < 256; v++) lut[v] = 255 * Math.pow(v / 255, g);
  for (let i = 0; i < px.length; i += 4) { px[i] = lut[px[i]]; px[i + 1] = lut[px[i + 1]]; px[i + 2] = lut[px[i + 2]]; }
  c.putImageData(im, 0, 0); return cv;
}
// colours from a cover image, for its spine and back: the colour that fills the cover's left edge (next to the spine),
// top and bottom; the colour that stands out most from it, for the lettering; and a bright one for the rules
function palette(img) {
  const W = 48, H = 72, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d', { willReadFrequently: true });
  c.drawImage(img, 0, 0, W, H); const px = c.getImageData(0, 0, W, H).data;   // img: an image or a canvas
  const hex = ([r, g, b]) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const L = ([r, g, b]) => (0.3 * r + 0.59 * g + 0.11 * b) / 255, sat = ([r, g, b]) => (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
  const tally = (x0, x1, y0, y1) => { const m = new Map();
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4, k = (px[i] >> 5) * 64 + (px[i + 1] >> 5) * 8 + (px[i + 2] >> 5);
      const e = m.get(k) || [0, 0, 0, 0]; e[0] += px[i]; e[1] += px[i + 1]; e[2] += px[i + 2]; e[3]++; m.set(k, e); }
    return [...m.values()].map(e => [e[0] / e[3], e[1] / e[3], e[2] / e[3], e[3]]).sort((a, b) => b[3] - a[3]); };
  const edge = (y0, y1) => tally(0, Math.round(W * 0.3), y0, y1)[0];
  const top = edge(0, H / 2), bottom = edge(H / 2, H), mid = edge(0, H), all = tally(0, W, 0, H), n = W * H;
  const big = all.filter(e => e[3] > n * 0.01);
  const ink = big.reduce((b, e) => { const s = Math.abs(L(e) - L(mid)) + 0.25 * sat(e); return s > b[0] ? [s, e] : b; }, [0, null])[1];
  const lettering = ink && Math.abs(L(ink) - L(mid)) > 0.45 ? hex(ink) : L(mid) > 0.5 ? '#1e1b18' : '#f3ead8';
  const accent = big.filter(e => Math.abs(L(e) - L(mid)) > 0.2).sort((a, b) => sat(b) + L(b) - sat(a) - L(a))[0];
  return { top: hex(top), bottom: hex(bottom), mid: hex(mid), ink: lettering, accent: accent ? hex(accent) : lettering };
}
const order = [];
for (const y of [1.79, 1.41, 1.03, 2.17, BASE + T]) for (const side of [-1, 1]) for (const r of rows) if (Math.abs(r.y - y) < 1e-6 && Math.sign(r.x0 + r.x1) === side) order.push(r);
for (const r of rows) if (!order.includes(r)) order.push(r);
// the front cover, all in one matching set: a dark mottled ground glowing in the book's colour, the author's name huge in
// bevelled cream capitals, a gold medallion with an emblem for the series, the series line in gold and the title below;
// or an image, if one is saved for the book (see books.js)
const emblems = {};
function emblem(series) {   // a symmetric glyph of curved blades, the same for every book in a series
  if (emblems[series]) return emblems[series];
  let seed = 11; for (const ch of series || 'cosmere') seed = (seed * 37 + ch.charCodeAt(0)) % 2147483647; const r = rand(seed || 1);
  const n = 3 + ((r() * 4) | 0), blades = [];
  for (let i = 0; i < 2 + ((r() * 2) | 0); i++) blades.push({ r0: 0.08 + r() * 0.18, r1: (i ? 0.55 : 0.82) + r() * 0.14, bend: (r() - 0.5) * 1.8, wid: (i ? 0.45 : 0.7) + r() * 0.35, off: r() * Math.PI });
  return emblems[series] = { n, blades, core: 0.08 + r() * 0.1, ring: r() < 0.5 };
}
function coverArt(title, series, author, col, d, h) {
  const W = 400, H = Math.round(W * h / d), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  let seed = 7; for (const ch of title) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647; const r = rand(seed || 1);
  // the ground: the colour deepened, a soft glow behind the medallion, near black at the edges, and a stony mottle
  const base = new THREE.Color(col); const L = lum(col), k = L > 0.32 ? 0.32 / L : 1;
  const mid = base.clone().multiplyScalar(0.85 * k), edge = base.clone().multiplyScalar(0.12 * k);
  c.fillStyle = edge.getStyle(); c.fillRect(0, 0, W, H);
  const glow = c.createRadialGradient(W / 2, H * 0.56, 10, W / 2, H * 0.56, H * 0.62); glow.addColorStop(0, mid.getStyle()); glow.addColorStop(0.55, mid.clone().lerp(edge, 0.55).getStyle()); glow.addColorStop(1, edge.getStyle());
  c.fillStyle = glow; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, rr = 20 + r() * 70, g = c.createRadialGradient(x, y, 0, x, y, rr), a = 0.05 + r() * 0.08;
    g.addColorStop(0, r() < 0.5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a * 0.5})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 5000; i++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.13)' : 'rgba(255,255,255,0.05)'; c.fillRect(r() * W, r() * H, 1 + r() * 1.5, 1 + r() * 1.5); }
  const serif = (wt, px) => `${wt} ${px}px "Cinzel", "Trajan Pro", "Times New Roman", Georgia, serif`;
  const cream = (y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#f6f2df'); g.addColorStop(0.5, '#e4dfc4'); g.addColorStop(1, '#bdb696'); return g; };
  const goldFill = (y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#f3dfa0'); g.addColorStop(0.45, '#c9a75a'); g.addColorStop(0.7, '#a9883f'); g.addColorStop(1, '#e8cf8a'); return g; };
  // text squeezed to fit a width, with a raised, bevelled look
  const raised = (text, x, y, size, maxW, fill, tall = 1) => {
    c.font = serif(700, size); const tw = c.measureText(text).width, sx = Math.min(1, maxW / tw);
    c.save(); c.translate(x, y); c.scale(sx, tall);
    c.shadowColor = 'rgba(0,0,0,0.75)'; c.shadowBlur = size * 0.12; c.shadowOffsetX = size * 0.03; c.shadowOffsetY = size * 0.05;
    c.fillStyle = fill(-size * 0.8, 0); c.fillText(text, 0, 0); c.shadowColor = 'transparent';
    c.lineWidth = Math.max(1, size * 0.018); c.strokeStyle = 'rgba(255,255,240,0.45)'; c.strokeText(text, -0.5, -0.8);
    c.strokeStyle = 'rgba(40,30,10,0.35)'; c.strokeText(text, 0.6, 0.8); c.restore(); };
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = '#efe9d6'; c.font = serif(600, 13); c.letterSpacing = '1px';
  if (/Sanderson/.test(author)) c.fillText('#1 NEW YORK TIMES BESTSELLING AUTHOR', W / 2, 30); c.letterSpacing = '0px';
  // the author: one name over two big lines, or two names on a line each
  const names = author.split('&').map(n => n.trim().toUpperCase());
  if (names.length === 1) { const [first, ...rest] = names[0].split(' '); raised(first, W / 2, 128, 92, W - 70, cream, 1.18); raised(rest.join(' '), W / 2, 232, 92, W - 34, cream, 1.18); }
  else { raised(names[0], W / 2, 110, 64, W - 50, cream, 1.15); c.fillStyle = '#d8bd78'; c.font = serif(600, 22); c.fillText('&', W / 2, 150); raised(names[1], W / 2, 222, 64, W - 40, cream, 1.15); }
  // the medallion
  const mx = W / 2, my = H * 0.6, R = 98, e = emblem(series);
  c.save(); c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
  c.lineWidth = 7; c.strokeStyle = goldFill(my - R, my + R); c.beginPath(); c.arc(mx, my, R, 0, 7); c.stroke(); c.restore();
  c.lineWidth = 1.2; c.strokeStyle = 'rgba(30,20,5,0.6)'; c.beginPath(); c.arc(mx, my, R - 4, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,245,210,0.5)'; c.beginPath(); c.arc(mx, my, R + 3.5, 0, 7); c.stroke();
  if (e.ring) { c.lineWidth = 2; c.strokeStyle = goldFill(my - R, my + R); c.beginPath(); c.arc(mx, my, R * 0.86, 0, 7); c.stroke(); }
  const S = R * (e.ring ? 0.8 : 0.9), glyph = new Path2D();
  for (let i = 0; i < e.n; i++) for (const b of e.blades) {
    const a = b.off + i * Math.PI * 2 / e.n, wa = b.wid, p = (rr, aa) => [mx + Math.cos(aa) * rr * S, my + Math.sin(aa) * rr * S];
    const [x0, y0] = p(b.r0, a - wa * 0.5), [x1, y1] = p(b.r1, a + b.bend * 0.3), [x2, y2] = p(b.r0, a + wa * 0.5);
    const [c1x, c1y] = p((b.r0 + b.r1) * 0.55, a + b.bend * 0.45 - wa * 0.6), [c2x, c2y] = p((b.r0 + b.r1) * 0.5, a + b.bend * 0.2 + wa * 0.2);
    glyph.moveTo(x0, y0); glyph.quadraticCurveTo(c1x, c1y, x1, y1); glyph.quadraticCurveTo(c2x, c2y, x2, y2); glyph.closePath(); }
  glyph.moveTo(mx + e.core * S, my); glyph.arc(mx, my, e.core * S, 0, Math.PI * 2);
  c.save(); c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 8; c.shadowOffsetX = 2; c.shadowOffsetY = 4; c.fillStyle = goldFill(my - R, my + R); c.fill(glyph, 'nonzero'); c.restore();
  c.lineWidth = 1.4; c.strokeStyle = 'rgba(40,28,8,0.75)'; c.stroke(glyph);
  c.save(); c.translate(-0.8, -1); c.lineWidth = 0.8; c.strokeStyle = 'rgba(255,248,220,0.55)'; c.stroke(glyph); c.restore();
  // the series line and the title
  let ty = H - 34;
  const words = title.toUpperCase().split(' '); let size = 58, lines;
  for (; size > 22; size -= 2) { c.font = serif(700, size); lines = ['']; for (const w of words) { const t = (lines[lines.length - 1] + ' ' + w).trim(); if (c.measureText(t).width > W - 40 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = t; }
    if (lines.length <= 2 && lines.every(l => c.measureText(l).width <= W - 40)) break; }
  lines = lines.filter(Boolean); for (let i = lines.length - 1; i >= 0; i--) { raised(lines[i], W / 2, ty, size, W - 40, cream); ty -= size * 1.02; }
  if (series && !/standalone/i.test(series)) {
    const S2 = series.toUpperCase(), line = /^the /i.test(series) ? 'FROM ' + S2 : /^(mistborn|skyward|elantris|warbreaker|legion|alcatraz)/i.test(series) ? 'FROM ' + S2 : /^(reckoners|cosmere|secret projects)/i.test(series) ? 'FROM THE ' + S2 : S2;
    c.font = serif(600, 17); c.letterSpacing = '2px'; c.fillStyle = '#d9bc72'; let fs = 17; while (c.measureText(line).width > W - 40 && fs > 10) { fs--; c.font = serif(600, fs); }
    c.fillText(line, W / 2, ty - 2); c.letterSpacing = '0px'; }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// a leather-bound book: grained leather in the book's colour, a blind-tooled border, the title and a line under it
// stamped in gold on the front, and on the spine raised bands with the title between them
function leather(c, W, H, col) {
  const base = new THREE.Color(col); c.fillStyle = col; c.fillRect(0, 0, W, H);
  let seed = 3; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < W * H / 9; i++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.05)'; c.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 1.4); }
  const g = c.createRadialGradient(W * 0.45, H * 0.4, 10, W / 2, H / 2, Math.max(W, H) * 0.8); g.addColorStop(0, 'rgba(255,255,255,0.07)'); g.addColorStop(1, 'rgba(0,0,0,0.28)');
  c.fillStyle = g; c.fillRect(0, 0, W, H); return base;
}
const GOLD = h => { const g = (h.c).createLinearGradient(0, h.y0, 0, h.y1); g.addColorStop(0, '#f6e3a4'); g.addColorStop(0.5, '#c9a24f'); g.addColorStop(1, '#a77f33'); return g; };
function leatherCover(title, sub, col, d, h) {
  const W = 400, H = Math.round(W * h / d), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  leather(c, W, H, col);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 3; c.strokeRect(22, 22, W - 44, H - 44); c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1; c.strokeRect(24, 24, W - 48, H - 48);
  const serif = (wt, px) => `${wt} ${px}px "Times New Roman", Georgia, serif`, words = title.toUpperCase().replace(/^THE /, 'THE\n').split('\n');
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  let y = H * 0.36; words.forEach((l, i) => { const size = i === 0 && words.length > 1 ? 22 : 40; c.font = serif(700, size); let s2 = size; while (c.measureText(l).width > W - 90 && s2 > 16) { s2--; c.font = serif(700, s2); }
    c.letterSpacing = '3px'; c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowOffsetY = 1.5; c.shadowBlur = 2; c.fillStyle = GOLD({ c, y0: y - s2, y1: y }); c.fillText(l, W / 2, y); y += s2 * 1.35; });
  c.shadowColor = 'transparent'; c.letterSpacing = '0px';
  c.fillStyle = GOLD({ c, y0: y, y1: y + 2 }); c.fillRect(W / 2 - 46, y - 6, 92, 1.5);
  c.font = serif('italic 400', 15); const lines = ['']; for (const w of sub.split(' ')) { const t = (lines[lines.length - 1] + ' ' + w).trim(); if (c.measureText(t).width > W - 110) lines.push(w); else lines[lines.length - 1] = t; }
  lines.forEach((l, i) => { c.fillStyle = '#d9b968'; c.fillText(l, W / 2, y + 22 + i * 20); });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function leatherSpine(title, col, w, h) {
  const H = 512, W = Math.max(36, Math.round(H * w / h)), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  leather(c, W, H, col);
  for (const by of [52, 120, H - 120, H - 52]) { const g = c.createLinearGradient(0, by - 7, 0, by + 7); g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(0.45, 'rgba(255,255,255,0.14)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); c.fillStyle = g; c.fillRect(0, by - 7, W, 14);
    c.fillStyle = '#c9a24f'; c.fillRect(0, by - 9, W, 1.2); c.fillRect(0, by + 8, W, 1.2); }
  c.save(); c.translate(W / 2, H / 2); c.rotate(Math.PI / 2); c.textAlign = 'center'; c.textBaseline = 'middle';
  const T = title.toUpperCase().replace(/^THE /, ''); let s = Math.min(W * 0.5, 26); c.font = `700 ${s}px "Times New Roman", Georgia, serif`;
  while (c.measureText(T).width > H - 280 && s > 8) { s--; c.font = `700 ${s}px "Times New Roman", Georgia, serif`; }
  c.letterSpacing = '2px'; c.fillStyle = GOLD({ c, y0: -s / 2, y1: s / 2 }); c.fillText(T, 0, 0); c.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const gilt = std(0xd8b25a, 0.35, 0.6);

const list = (window.DEN_BOOKS || []), books = [], LINE = '· ' + 'Brandon Sanderson, Sherlock Holmes, Agatha Christie and the scriptures · click a shelf to look closer, a book to pull it out';
const note = text => { const n = document.getElementById('note'); if (n) n.textContent = text; };
let ri = 0, x = order[0].x0 + 0.01, series = '', writer = 'Brandon Sanderson';
for (const it of list) {
  if (typeof it === 'string') { if (it[0] === '@') { writer = it.slice(1).trim(); series = '';   // a new author starts on the next shelf down
      if (books.length) { const y = order[ri].y; while (ri < order.length && order[ri].y === y) ri++; if (ri < order.length) x = order[ri].x0 + 0.01; } continue; }
    x += 0.025; if (it[0] === '#') series = it.slice(1).trim(); continue; }
  const [title, year, pp, col, , opts = {}] = it, h = BOOK_H, d = BOOK_D, w = 0.008 + pp * 0.000045;
  const author = opts.author || writer, short = author.split('&').map(n => n.trim().split(' ').pop().toUpperCase()).join(' · ');
  while (ri < order.length && x + w > order[ri].x1) { ri++; if (ri < order.length) x = order[ri].x0 + 0.01; }
  if (ri >= order.length) break;
  const lea = opts.leather, row = order[ri], back = std(col, lea ? 0.7 : 0.6), front = std(0xffffff, lea ? 0.7 : 0.55, 0, { map: lea ? leatherCover(title, lea, col, d, h) : coverArt(title, series, author, col, d, h) });
  // BoxGeometry faces: +x, -x, +y, -y, +z, -z. The spine faces the room (+z), so the front cover is the -x side
  const side = std(0xffffff, lea ? 0.7 : 0.6, 0, { map: lea ? leatherSpine(title, col, w, h) : spine(title, short, col, w, h) }), edge = lea ? gilt : pages;
  const m = mk(new THREE.BoxGeometry(w, h, d), [back, front, edge, edge, side, edge], g, x + w / 2, row.y + h / 2, D - 0.02 - d / 2);
  // a real cover, if there is one: the file books.js names, or else covers/<title-in-lowercase-with-dashes>.jpg, .webp or .png.
  // The spine and back cover then take its colours, so the book matches it
  const slug = title.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const findCover = (names = opts.cover ? [(window.DEN_DIR || '') + opts.cover] : ['jpg', 'webp', 'png'].map(e => (window.DEN_DIR || '') + 'covers/' + slug + '.' + e)) => { if (!names.length) return;
    new THREE.ImageLoader().load(names[0], img => { const lit = level(img), t = new THREE.CanvasTexture(lit); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      front.map.dispose(); front.map = t; front.needsUpdate = true;
      const pal = palette(lit); side.map.dispose(); side.map = spine(title, short, col, w, h, pal); side.needsUpdate = true; back.color.set(pal.mid); }, undefined, () => findCover(names.slice(1))); };
  if (!lea) findCover();
  const bz = m.position.z, by = m.position.y, k = 'book' + books.length, label = '· ' + title + ' · ' + (series ? series + ', ' : '') + year;
  // pulled out: it slides off the shelf, then turns a quarter so its front cover faces you, and rises a little
  const p = { set: v => { const out = Math.min(1, v / 0.45), turn = Math.max(0, (v - 0.35) / 0.65), e = turn * turn * (3 - 2 * turn);
    m.position.z = bz + 0.36 * out; m.position.y = by + 0.04 * e; m.rotation.y = Math.PI / 2 * e; } };
  m.userData.click = () => { const q = parts[k]; q.t = q.t ? 0 : 1;
    for (const o in parts) if (o !== k && o.startsWith('book') && parts[o].t) parts[o].t = 0;   // only one book out at a time
    sound.slide(); note(q.t ? label : LINE);
    cur = q.t ? books.indexOf(m) : -1; bar.hidden = cur < 0; if (cur >= 0) { const sp = bar.querySelector('span'); const mine = books.filter(b => b.userData.shelf === m.userData.shelf); sp.textContent = (mine.indexOf(m) + 1) + ' of ' + mine.length + ' · ' + title; sp.title = title; }
    // come close to read the cover, or step back when it goes in
    if (q.t) { const at = scene.localToWorld(new THREE.Vector3(m.position.x, by + 0.04, bz + 0.36)); look(at, at.clone().add(new THREE.Vector3(0.04, 0.06, 0.62))); } else back2(); };
  m.userData.shelf = writer; parts[k] = p; books.push(m); x += w + 0.0015;   // counted within its author's shelf
}

/* ------------------------------------------------------------------ cells */
// click the back of a shelf (anywhere that isn't a book) to step up close to that one cell; click it again to step back
let zoomed = null;
const fitCell = r => { const cx = (r.x0 + r.x1) / 2, cy = r.y + r.h / 2, w = r.x1 - r.x0 + 0.08, hh = r.h + 0.08, tan = Math.tan(15 * Math.PI / 180), aspect = innerWidth / innerHeight;
  const dist = Math.max(w / (2 * tan * aspect), hh / (2 * tan)) * 1.12 + D;
  const at = scene.localToWorld(new THREE.Vector3(cx, cy, D / 2)); return [at, scene.localToWorld(new THREE.Vector3(cx, cy + 0.03, D / 2 + dist))]; };
const back2 = () => zoomed ? look(...fitCell(zoomed)) : look();
for (const r of rows) {
  const pane = mk(new THREE.PlaneGeometry(r.x1 - r.x0, r.h), M.unseen, g, (r.x0 + r.x1) / 2, r.y + r.h / 2, 0.03);
  pane.userData.click = () => { sound.click(); zoomed = zoomed === r ? null : r; back2(); };
}

/* --------------------------------------------------------------- browsing */
// with a book out, ‹ and › (or the arrow keys) swap it for the next one along the shelf; × or Esc puts it back
let cur = -1;
const bar = document.createElement('div'); bar.id = 'booknav'; bar.hidden = true;
bar.innerHTML = '<button data-d="-1" title="Previous book (←)">‹</button><span></span><button data-d="1" title="Next book (→)">›</button><button data-d="0" title="Put it back (Esc)">×</button>';
const css = document.createElement('style');
css.textContent = `#booknav{position:fixed;left:50%;top:74px;transform:translateX(-50%);display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:999px;background:rgba(250,246,238,.92);box-shadow:0 4px 18px rgba(60,40,20,.18);font:13px/1 "Helvetica Neue",Helvetica,Arial,sans-serif;color:#3a3129;z-index:5}
#booknav[hidden]{display:none}#booknav span{width:300px;max-width:calc(100vw - 170px);text-align:center;padding:0 6px;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#booknav button{width:34px;height:34px;border:0;border-radius:50%;background:#2b2520;color:#f6efe3;font-size:20px;line-height:1;cursor:pointer}
#booknav button:hover{background:#5a4a3c}#booknav button[data-d="0"]{background:transparent;color:#3a3129;font-size:18px}`;
document.head.append(css); document.body.append(bar);
const go = i => { if (i < 0 || i >= books.length) return; if (i === cur) return; books[i].userData.click(); };
const putBack = () => { if (cur >= 0) books[cur].userData.click(); };
bar.addEventListener('click', e => { const d = e.target.dataset && e.target.dataset.d; if (d === undefined) return; e.stopPropagation(); +d ? go((cur + +d + books.length) % books.length) : putBack(); });
bar.addEventListener('pointerdown', e => e.stopPropagation());
addEventListener('keydown', e => { if (cur < 0) return; const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (d) go((cur + d + books.length) % books.length); else if (e.key === 'Escape') putBack(); else return;
  e.preventDefault(); e.stopImmediatePropagation(); }, true);

shadows(g);
return { parts };
  } });
