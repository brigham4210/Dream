// The house: a one-story home over a furnished basement. Everything is in feet,
// x to the right and y towards the front of the house (the street is at the bottom).
// Rooms with an href are built; the others are empty, waiting to be made.

const WOOD = '#c9a06a', LINEN = '#e9e4da', PORCELAIN = '#f6f5f1', STEEL = '#c9ccd0', INK = '#1d1e20';

// Fixture helpers. z is the height in feet, used by the 3D view.
const R = (x, y, w, h, c, z = 2.5, r = 0, o = {}) => ({ t: 'rect', x, y, w, h, c, z, r, ...o });
const C = (x, y, r, c, z = 2.5, o = {}) => ({ t: 'circle', x, y, r, c, z, ...o });
const L = (x1, y1, x2, y2) => ({ t: 'line', x1, y1, x2, y2 });

const toilet = (x, y, rot = 'left') => rot === 'left'
  ? [R(x, y, 0.8, 1.8, PORCELAIN, 2.6, 0.2), C(x + 1.45, y + 0.9, 0.75, PORCELAIN, 1.4)]
  : [R(x - 0.9, y, 1.8, 0.8, PORCELAIN, 2.6, 0.2), C(x, y + 1.45, 0.75, PORCELAIN, 1.4)];
const stairs = (x, y, w, n) => Array.from({ length: n + 1 }, (_, i) => L(x + 0.6, y + 0.6 + i, x + w - 0.6, y + 0.6 + i));

export const FLOORS = [
  { id: 'main', name: 'Main floor', outline: [[0, 0], [88, 0], [88, 50], [0, 50]], elevation: 0 },
  { id: 'basement', name: 'Basement', outline: [[0, 0], [88, 0], [88, 24], [58, 24], [58, 50], [0, 50]], elevation: -1,
    slab: [58, 24, 30, 26] },
];

export const ROOMS = [
  // ── Main floor ──────────────────────────────────────────────
  { id: 'primary', floor: 'main', name: 'Primary Bedroom', rects: [[0, 0, 22, 17]],
    note: 'The main suite, at the quiet back corner of the house, with the walk-in closet and its own bath off it.' },
  { id: 'primary-bath', floor: 'main', name: 'Primary Bath', rects: [[0, 17, 11, 13]],
    note: 'A soaking tub, a walk-in shower and a double vanity, reached through the closet.',
    fixtures: [R(0.4, 17.4, 5.6, 2.8, PORCELAIN, 2, 1.2), R(7.6, 17.4, 3, 3.2, '#dfe8ec', 0.2), ...toilet(0.4, 22.4),
      R(1, 27.6, 7, 2, LINEN, 3), C(3, 28.6, 0.55, PORCELAIN, 3.05), C(6, 28.6, 0.55, PORCELAIN, 3.05)] },
  { id: 'closet', floor: 'main', name: 'Closet', rects: [[11, 17, 11, 13]], href: 'Closet/', art: 'closet',
    title: 'My Closet', tags: ['three.js', 'WebGL', 'Vanilla JS'],
    desc: 'A walk-in closet with the 18 pieces I wear: T-shirts and shirts, knits, four jackets and three pairs of trousers, hanging in soft folds on three walls.',
    fixtures: [R(11.4, 18.6, 1.8, 6.6, '#d9cbb3', 6), R(20, 18.6, 1.6, 10.6, '#d9cbb3', 6), R(13.6, 27.8, 6, 1.8, '#d9cbb3', 6),
      R(14.6, 21.4, 3.2, 4, WOOD, 3), L(12.3, 18.8, 12.3, 25), L(20.8, 18.8, 20.8, 29)] },
  { id: 'guest', floor: 'main', name: 'Guest Bedroom', rects: [[8, 30, 14, 20]],
    note: 'A bedroom off the entry for visitors, with a bath of its own and a linen closet.' },
  { id: 'guest-bath', floor: 'main', name: 'Guest Bath', rects: [[0, 30, 8, 11]], small: true,
    fixtures: [R(0.4, 30.4, 7.2, 2.6, PORCELAIN, 2, 1), ...toilet(0.4, 35.4), R(4.6, 38.6, 3, 2, LINEN, 3), C(6.1, 39.6, 0.55, PORCELAIN, 3.05)] },
  { id: 'linen', floor: 'main', name: 'Linen', rects: [[0, 41, 8, 9]], small: true,
    fixtures: [R(0.4, 41.4, 1.8, 8.2, '#d9cbb3', 6)] },
  { id: 'hall', floor: 'main', name: 'Hall', kind: 'hall', rects: [[22, 0, 5, 24]] },
  { id: 'entry', floor: 'main', name: 'Entry', kind: 'hall', rects: [[22, 24, 18, 26]], label: [31, 40],
    fixtures: [R(26.5, 41, 6, 6, '#d8c7a8', 0.06, 0.4), R(22.4, 43.5, 1.6, 5, WOOD, 2.6)] },
  { id: 'powder', floor: 'main', name: 'Powder', rects: [[34, 24, 6, 7]], small: true,
    fixtures: [...toilet(38.5, 24.4, 'top'), R(38.6, 28.4, 1, 2.2, LINEN, 3), C(39.1, 29.5, 0.42, PORCELAIN, 3.05)] },
  { id: 'den', floor: 'main', name: 'Den', rects: [[27, 0, 27, 24]], href: 'Den/', art: 'den',
    title: 'My Dream Den', tags: ['three.js', 'Web Audio', 'Vanilla JS'],
    desc: 'A calm lounge in warm neutrals: a floor-to-ceiling oak library wall holding every Brandon Sanderson book, Sherlock Holmes, Agatha Christie and the LDS scriptures, all of Van Gogh’s Sunflowers framed on the wall, a TV showing ambient art, a low bouclé sofa, a travertine table, a record player that plays your own music, and a leather reading chair by a big window.',
    fixtures: [R(33, 9.5, 17, 10, '#e6dccb', 0.06, 0.4), R(33.5, 22.2, 17, 1.6, WOOD, 8), R(39, 22.5, 5, 0.3, INK, 4),
      R(35.5, 9.8, 12, 3.2, '#f1ebe0', 2.6, 0.8), R(38.5, 15.2, 6, 2.6, '#d8cbb6', 1.4, 1.2),
      R(29, 3, 3.2, 3.2, '#9a6436', 3, 0.8), R(29.4, 6.8, 2.4, 1.8, '#9a6436', 1.4, 0.5), C(33.2, 2.6, 0.6, '#efe6d4', 5.4),
      R(46.5, 0.4, 6, 1.6, WOOD, 2.4), C(49.5, 1.2, 0.6, INK, 2.6)] },
  { id: 'kitchen', floor: 'main', name: 'Kitchen', rects: [[54, 0, 34, 24]], href: 'Kitchen/', art: 'kitchen',
    title: 'My Dream Kitchen', tags: ['three.js', 'Web Audio', 'Vanilla JS'],
    desc: 'Light wood cabinets under marble, a clear island, a stand mixer, crêpe maker and rice cooker, a six-burner range with a wok and bamboo steamers, a wood-fired pizza oven, a comal, and a Korean barbecue and hotpot table under copper extractors. Everything opens, lights or rings.',
    fixtures: [R(57, 0.3, 28.6, 2.3, '#e2c79c', 3), R(67, 0.3, 5.2, 2.5, STEEL, 3.1), R(85.6, 0.3, 2.1, 13.5, '#e2c79c', 3),
      R(85.4, 14.6, 2.3, 3.6, STEEL, 6.5), R(63, 8, 13, 4.2, '#f3f1ed', 3, 0.3),
      C(65.5, 13.4, 0.7, '#5a3a22', 2.3), C(69.5, 13.4, 0.7, '#5a3a22', 2.3), C(73.5, 13.4, 0.7, '#5a3a22', 2.3),
      R(57, 14.5, 7, 4.4, '#5a3a22', 2.5, 0.4), C(60.5, 16.7, 0.9, '#3a3b3e', 2.6), C(82.4, 20.4, 2.2, '#b5654a', 4.2)] },
  { id: 'stairs', floor: 'main', name: 'Stairs', kind: 'stairs', rects: [[40, 24, 10, 12]], small: true, run: 'down',
    fixtures: stairs(40, 24, 10, 10) },
  { id: 'laundry', floor: 'main', name: 'Laundry & Mudroom', short: 'Laundry', rects: [[50, 24, 8, 12]], small: true,
    note: 'Washer and dryer, a bench and hooks: the way in from the garage.',
    fixtures: [R(50.4, 32.6, 2.7, 2.9, PORCELAIN, 3), C(51.75, 34, 0.9, STEEL, 3.05), R(53.4, 32.6, 2.7, 2.9, PORCELAIN, 3),
      C(54.75, 34, 0.9, STEEL, 3.05), R(50.4, 25.6, 1.6, 5, WOOD, 1.6)] },
  { id: 'office', floor: 'main', name: 'Office', rects: [[40, 36, 18, 14]],
    note: 'A study at the front of the house, looking out on the street.' },
  { id: 'garage', floor: 'main', name: 'Garage', rects: [[58, 24, 30, 26]], href: 'Garage/', art: 'garage',
    title: 'Dream Garage', tags: ['three.js', 'WebGL', 'Vanilla JS'],
    desc: 'A 3D showroom with a 1977 Leyland Mini 1000, a lowered 1966 Chevrolet C10 stepside and an Initial D–style 1986 Toyota AE86 Trueno with pop-up headlamps, parked side by side under a framed US road map.',
    fixtures: [R(62, 34, 5.2, 10, '#9aa714', 4.4, 1.4), R(70.8, 30.5, 6.4, 16.5, '#c09a66', 5.4, 1.1),
      R(80.6, 32, 5.6, 14, '#f2f2ef', 4.3, 1.4), R(64, 24.4, 12, 2, WOOD, 3)] },

  // ── Basement ────────────────────────────────────────────────
  { id: 'music', floor: 'basement', name: 'Music Room', rects: [[0, 0, 20, 24]], href: 'Music/', art: 'music',
    title: 'My Music Room', tags: ['three.js', 'Web Audio', 'Vanilla JS'],
    desc: 'A grand piano, three guitars on the wall (acoustic, electric and bass), a drum kit and a cajón, all playable, plus a vocal booth and two live video cameras.',
    fixtures: [R(2, 2, 5.2, 7, INK, 3.2, 2), R(3.3, 9.6, 2.6, 1, INK, 1.6), R(9, 0.3, 0.9, 0.5, '#dcae6c', 4.5), R(10.6, 0.3, 0.9, 0.5, '#b3261e', 4.5),
      R(12.2, 0.3, 0.9, 0.5, '#2a2c30', 4.5), C(14.5, 6, 1.2, '#b3261e', 2), C(17, 5, 0.9, '#b3261e', 2.2), C(12.4, 8, 0.9, '#b3261e', 2.2),
      C(15.6, 9.2, 1.1, '#d8c98f', 3.6), C(17.6, 8.8, 1, '#d8c98f', 3.8), R(9.4, 15, 1.2, 1.2, '#dcae6c', 1.6),
      R(13, 15.6, 6.6, 8, '#cfdde2', 7, 0, { glass: true })] },
  { id: 'gym', floor: 'basement', name: 'Workout Room', short: 'Gym', rects: [[20, 0, 20, 24]], href: 'Gym/', art: 'gym',
    title: 'My Workout Room', tags: ['three.js', 'Web Audio', 'Vanilla JS'],
    desc: 'A wall of mirrors that really reflect, a double dance barre, a treadmill, a power rack with a loaded barbell and a lat pulldown on cable and pulleys, dumbbells, kettlebells and a bench.',
    fixtures: [R(20.3, 0.25, 19.4, 0.3, '#cfdde2', 7.5), R(21, 1.4, 18, 0.3, '#c9a06a', 3.5), R(23, 6, 3, 6.5, INK, 1.5, 0.3),
      R(30.5, 5.5, 5, 5, '#3a3b3e', 0.3), C(30.8, 5.8, 0.25, INK, 7.5), C(35.2, 5.8, 0.25, INK, 7.5), C(30.8, 10.2, 0.25, INK, 7.5), C(35.2, 10.2, 0.25, INK, 7.5),
      R(29.6, 7.8, 6.8, 0.3, '#b9bcc0', 4.6), R(36.6, 12, 2.6, 8, '#9aa0a6', 2.8), R(30, 14.5, 1.4, 4.4, INK, 1.5, 0.3),
      C(25, 16, 0.6, '#c4261d', 1), C(25, 18, 0.6, '#1f55b5', 1), C(25, 20, 0.6, '#c4261d', 1)] },
  { id: 'family', floor: 'basement', name: 'Family Room', rects: [[40, 0, 18, 24]],
    note: 'The stairs land here: a big open room for the couch, the board games and whoever is staying over.' },
  { id: 'game', floor: 'basement', name: 'Game Room & Bar', short: 'Game Room', rects: [[58, 0, 30, 24]],
    note: 'Pool table, card table, arcade cabinets and a bar along the back wall, open to the family room.' },
  { id: 'bhall', floor: 'basement', name: 'Hall', kind: 'hall', rects: [[0, 24, 40, 4], [28, 28, 12, 22]] },
  { id: 'bstairs', floor: 'basement', name: 'Stairs', kind: 'stairs', rects: [[40, 24, 10, 12]], small: true, run: 'up',
    fixtures: stairs(40, 24, 10, 10) },
  { id: 'bbed', floor: 'basement', name: 'Bedroom', rects: [[0, 28, 16, 22]],
    note: 'A second guest room downstairs, with egress windows and a bath next door.' },
  { id: 'bbath', floor: 'basement', name: 'Bath', rects: [[16, 28, 12, 10]], small: true,
    fixtures: [R(24.6, 28.4, 3, 3.2, '#dfe8ec', 0.2), ...toilet(16.4, 32.4), R(20, 35.6, 5, 2, LINEN, 3), C(22.5, 36.6, 0.55, PORCELAIN, 3.05)] },
  { id: 'cold', floor: 'basement', name: 'Cold Storage', short: 'Cold', rects: [[16, 38, 12, 12]], small: true,
    note: 'Food storage: shelves of jars, flour and rice, cool all year.' },
  { id: 'mech', floor: 'basement', name: 'Mechanical', short: 'Mech', rects: [[50, 24, 8, 12]], small: true,
    fixtures: [R(55, 24.4, 2.6, 3, '#9aa0a6', 5), C(56.2, 30.8, 1.1, STEEL, 5)] },
  { id: 'storage', floor: 'basement', name: 'Storage', rects: [[40, 36, 18, 14]],
    note: 'Shelving for the bins, the suitcases and the holiday boxes.' },
];

// Doors sit on a wall: orient 'h' runs along x at y, 'v' runs along y at x.
// into: which way the leaf swings (+1 towards +x/+y). type: 'door' | 'open' | 'garage'.
export const DOORS = {
  main: [
    { x: 27, y: 50, len: 4, o: 'h', into: -1, front: true },
    { x: 22, y: 11, len: 3, o: 'v', into: -1 },
    { x: 15, y: 17, len: 3, o: 'h', into: 1 },
    { x: 11, y: 26, len: 3, o: 'v', into: -1 },
    { x: 22, y: 38, len: 3, o: 'v', into: -1 },
    { x: 8, y: 33, len: 2.8, o: 'v', into: -1 },
    { x: 8, y: 44, len: 2.6, o: 'v', into: -1 },
    { x: 27, y: 4, len: 16, o: 'v', type: 'open' },
    { x: 22.3, y: 24, len: 4.4, o: 'h', type: 'open' },
    { x: 28, y: 24, len: 5, o: 'h', type: 'open' },
    { x: 34, y: 26, len: 2.6, o: 'v', into: 1, hinge: 'end' },
    { x: 40, y: 31.4, len: 4.2, o: 'v', type: 'open' },
    { x: 40, y: 40, len: 3, o: 'v', into: 1 },
    { x: 55, y: 24, len: 2.6, o: 'h', into: 1 },
    { x: 58, y: 28, len: 3, o: 'v', into: 1 },
    { x: 54, y: 4, len: 16, o: 'v', type: 'open' },
    { x: 60.5, y: 50, len: 8, o: 'h', type: 'garage' },
    { x: 69.5, y: 50, len: 9, o: 'h', type: 'garage' },
    { x: 79.5, y: 50, len: 8, o: 'h', type: 'garage' },
  ],
  basement: [
    { x: 8, y: 24, len: 3, o: 'h', into: -1 },
    { x: 30, y: 24, len: 3, o: 'h', into: -1 },
    { x: 40, y: 8, len: 3, o: 'v', into: 1 },
    { x: 58, y: 3, len: 18, o: 'v', type: 'open' },
    { x: 41, y: 24, len: 8, o: 'h', type: 'open' },
    { x: 40, y: 25, len: 10, o: 'v', type: 'open' },
    { x: 4, y: 28, len: 3, o: 'h', into: 1 },
    { x: 20, y: 28, len: 3, o: 'h', into: 1, hinge: 'end' },
    { x: 28, y: 42, len: 3, o: 'v', into: -1 },
    { x: 40, y: 42, len: 3, o: 'v', into: 1 },
    { x: 50, y: 30, len: 2.8, o: 'v', into: 1 },
  ],
};

export const WINDOWS = {
  main: [
    { x: 6, y: 0, len: 10, o: 'h' }, { x: 0, y: 4, len: 8, o: 'v' }, { x: 0, y: 21, len: 4, o: 'v' },
    { x: 31, y: 0, len: 19, o: 'h' }, { x: 62, y: 0, len: 18, o: 'h' }, { x: 88, y: 5, len: 8, o: 'v' },
    { x: 12, y: 50, len: 7, o: 'h' }, { x: 44, y: 50, len: 10, o: 'h' }, { x: 88, y: 32, len: 8, o: 'v' },
    { x: 34, y: 50, len: 4, o: 'h' },
  ],
  basement: [
    { x: 4, y: 0, len: 6, o: 'h' }, { x: 44, y: 0, len: 8, o: 'h' }, { x: 64, y: 0, len: 8, o: 'h' },
    { x: 76, y: 0, len: 8, o: 'h' }, { x: 0, y: 34, len: 6, o: 'v' },
  ],
};

export const area = (room) => room.rects.reduce((s, [, , w, h]) => s + w * h, 0);
export const isBuilt = (room) => !!room.href;

// Merge every room edge on a floor into wall runs, then cut the doorways and windows out.
// Returns { walls, doors, windows } as [orient, coord, from, to] runs, each with exterior flags on walls.
export function wallRuns(floorId) {
  const rooms = ROOMS.filter(r => r.floor === floorId);
  const lines = new Map();
  const add = (o, c, a, b) => {
    const k = o + c;
    if (!lines.has(k)) lines.set(k, { o, c, spans: [] });
    lines.get(k).spans.push([a, b]);
  };
  for (const room of rooms) {
    const edges = [];
    for (const [x, y, w, h] of room.rects) edges.push(['h', y, x, x + w], ['h', y + h, x, x + w], ['v', x, y, y + h], ['v', x + w, y, y + h]);
    // Drop the seams between a room's own rectangles.
    for (const [o, c, a, b] of edges) {
      let spans = [[a, b]];
      for (const [o2, c2, a2, b2] of edges) if (o2 === o && c2 === c && !(a2 === a && b2 === b)) spans = cut(spans, a2, b2);
      for (const [s, e] of spans) add(o, c, s, e);
    }
  }
  const outline = FLOORS.find(f => f.id === floorId).outline;
  const onOutline = (o, c, a, b) => outline.some((p, i) => {
    const q = outline[(i + 1) % outline.length];
    if (o === 'h' && p[1] === q[1] && p[1] === c) return a >= Math.min(p[0], q[0]) - 0.01 && b <= Math.max(p[0], q[0]) + 0.01;
    if (o === 'v' && p[0] === q[0] && p[0] === c) return a >= Math.min(p[1], q[1]) - 0.01 && b <= Math.max(p[1], q[1]) + 0.01;
    return false;
  });
  const walls = [], doors = [], windows = [];
  for (const { o, c, spans } of lines.values()) {
    let full = union(spans);
    for (const d of DOORS[floorId] || []) if (d.o === o && (o === 'h' ? d.y : d.x) === c) {
      const [a, b] = o === 'h' ? [d.x, d.x + d.len] : [d.y, d.y + d.len];
      full = cut(full, a, b);
      doors.push([o, c, a, b]);
    }
    for (const w of WINDOWS[floorId] || []) if (w.o === o && (o === 'h' ? w.y : w.x) === c) {
      const [a, b] = o === 'h' ? [w.x, w.x + w.len] : [w.y, w.y + w.len];
      full = cut(full, a, b);
      windows.push([o, c, a, b]);
    }
    for (const [a, b] of full) walls.push({ o, c, a, b, exterior: onOutline(o, c, a, b) });
  }
  return { walls, doors, windows };
}
function union(spans) {
  const s = [...spans].sort((p, q) => p[0] - q[0]), out = [];
  for (const [a, b] of s) {
    if (out.length && a <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], b);
    else out.push([a, b]);
  }
  return out;
}
function cut(spans, a, b) {
  const out = [];
  for (const [s, e] of spans) {
    if (b <= s || a >= e) { out.push([s, e]); continue; }
    if (a > s) out.push([s, a]);
    if (b < e) out.push([b, e]);
  }
  return out;
}
