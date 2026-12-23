// The house: a one-story home over a furnished basement. Everything is in feet,
// x to the right and y towards the front of the house (the street is at the bottom).
// Rooms with an href are built, each drawn at the size of its 3D room so the walk-through house (House/) fits them exactly.
// Rooms with a note and no fixtures are spaces not decided yet: the house keeps their doors locked.

const WOOD = '#c9a06a', LINEN = '#e9e4da', PORCELAIN = '#f6f5f1', STEEL = '#c9ccd0', INK = '#1d1e20';

// Fixture helpers. z is the height in feet, used by the 3D view.
const R = (x, y, w, h, c, z = 2.5, r = 0, o = {}) => ({ t: 'rect', x, y, w, h, c, z, r, ...o });
const C = (x, y, r, c, z = 2.5, o = {}) => ({ t: 'circle', x, y, r, c, z, ...o });
const L = (x1, y1, x2, y2) => ({ t: 'line', x1, y1, x2, y2 });

const toilet = (x, y, rot = 'left') => rot === 'left'
  ? [R(x, y, 0.8, 1.8, PORCELAIN, 2.6, 0.2), C(x + 1.45, y + 0.9, 0.75, PORCELAIN, 1.4)]
  : [R(x - 0.9, y, 1.8, 0.8, PORCELAIN, 2.6, 0.2), C(x, y + 1.45, 0.75, PORCELAIN, 1.4)];
const stairs = (x, y, w, n) => Array.from({ length: n + 1 }, (_, i) => L(x + 0.6, y + 0.6 + i, x + w - 0.6, y + 0.6 + i));


// Switchback stairs in a 12 × 12 ft well: two flights side by side with a landing at the back.
const switchback = (x, y) => [...Array.from({ length: 8 }, (_, i) => L(x + 0.4, y + 4 + i * 0.79, x + 11.6, y + 4 + i * 0.79)), L(x + 6, y + 4, x + 6, y + 12)];

export const FLOORS = [
  { id: 'main', name: 'Main floor', outline: [[0, 0], [88, 0], [88, 24], [99, 24], [99, 50], [0, 50]], elevation: 0 },
  { id: 'basement', name: 'Basement', outline: [[0, 0], [88, 0], [88, 26.5], [56, 26.5], [56, 50], [0, 50]], elevation: -1,
    slab: [56, 26.5, 43, 23.5] },
];

export const ROOMS = [
  // ── Main floor ──────────────────────────────────────────────
  { id: 'primary', floor: 'main', name: 'Primary Bedroom', rects: [[0, 0, 22, 17]],
    note: 'The main suite, at the quiet back corner of the house, with the walk-in closet and its own bath off it.' },
  { id: 'primary-bath', floor: 'main', name: 'Primary Bath', rects: [[0, 17, 10, 16]],
    note: 'A soaking tub, a walk-in shower and a double vanity, reached through the closet.',
    fixtures: [R(0.4, 17.4, 5.6, 2.8, PORCELAIN, 2, 1.2), R(6.6, 17.4, 3, 3.2, '#dfe8ec', 0.2), ...toilet(0.4, 24),
      R(1, 30.6, 7, 2, LINEN, 3), C(3, 31.6, 0.55, PORCELAIN, 3.05), C(6, 31.6, 0.55, PORCELAIN, 3.05)] },
  { id: 'closet', floor: 'main', name: 'Closet', rects: [[10, 17, 12, 16]], href: 'Closet/', art: 'closet',
    title: 'My Closet', tags: ['three.js', 'WebGL', 'Vanilla JS'],
    desc: 'A walk-in closet with the 18 pieces I wear: T-shirts and shirts, knits, four jackets and three pairs of trousers, hanging in soft folds on three walls.',
    fixtures: [R(10.4, 30.8, 11.2, 1.9, '#d9cbb3', 6), R(10.4, 24, 2, 6.8, '#d9cbb3', 6), R(19.6, 24, 2, 6.8, '#d9cbb3', 6),
      L(11.4, 24.2, 11.4, 30.6), L(20.6, 24.2, 20.6, 30.6), L(11, 31.6, 21, 31.6)] },
  { id: 'guest', floor: 'main', name: 'Guest Bedroom', rects: [[10, 33, 12, 17]],
    note: 'A bedroom off the entry for visitors, with a bath of its own and a linen closet.' },
  { id: 'guest-bath', floor: 'main', name: 'Guest Bath', rects: [[0, 33, 10, 9]], small: true,
    fixtures: [R(0.4, 33.4, 9.2, 2.6, PORCELAIN, 2, 1), ...toilet(0.4, 37), R(6.6, 39.6, 3, 2, LINEN, 3), C(8.1, 40.6, 0.55, PORCELAIN, 3.05)] },
  { id: 'linen', floor: 'main', name: 'Linen', rects: [[0, 42, 10, 8]], small: true,
    fixtures: [R(0.4, 42.4, 1.8, 7.2, '#d9cbb3', 6)] },
  { id: 'hall', floor: 'main', name: 'Hall', kind: 'hall', rects: [[22, 0, 5, 26.5]] },
  { id: 'entry', floor: 'main', name: 'Entry', kind: 'hall', rects: [[22, 26.5, 18, 23.5]], label: [30, 40],
    fixtures: [R(26.5, 41, 6, 6, '#d8c7a8', 0.06, 0.4), R(22.4, 43.5, 1.6, 5, WOOD, 2.6)] },
  { id: 'powder', floor: 'main', name: 'Powder', rects: [[34, 26.5, 6, 7]], small: true,
    fixtures: [...toilet(38.5, 26.9, 'top'), R(38.6, 30.9, 1, 2.2, LINEN, 3), C(39.1, 32, 0.42, PORCELAIN, 3.05)] },
  { id: 'den', floor: 'main', name: 'Den', rects: [[27, 0, 25, 26.5]], href: 'Den/', art: 'den',
    title: 'My Dream Den', tags: ['three.js', 'Web Audio', 'Vanilla JS'],
    desc: 'A calm lounge in warm neutrals: a floor-to-ceiling oak library wall holding every Brandon Sanderson book, Sherlock Holmes, Agatha Christie and the LDS scriptures, all of Van Gogh’s Sunflowers framed on the wall, a TV showing ambient art, a low bouclé sofa, a travertine table, a record player that plays your own music, and a leather reading chair by a big window.',
    fixtures: [R(33, 6, 12, 15, '#e6dccb', 0.06, 0.4), R(27.2, 0.4, 1.4, 25.6, WOOD, 8), R(28.4, 10.9, 0.3, 4.8, INK, 4),
      R(41.3, 8.5, 3.6, 9.7, '#f1ebe0', 2.6, 0.8), R(37.5, 10.8, 2.6, 4.6, '#d8cbb6', 1.4, 1.2),
      R(31.6, 25.9, 14.5, 0.3, '#c9a64a', 5), R(36, 24.6, 6, 1.4, WOOD, 2.4), C(39, 25.3, 0.6, INK, 2.6),
      R(32.2, 1.6, 3.2, 3.2, '#9a6436', 3, 0.8), C(50.8, 1.8, 0.9, '#8a9a72', 6)] },
  { id: 'kitchen', floor: 'main', name: 'Kitchen', rects: [[52, 0, 36, 24]], href: 'Kitchen/', art: 'kitchen',
    title: 'My Dream Kitchen', tags: ['three.js', 'Web Audio', 'Vanilla JS'],
    desc: 'Light wood cabinets under marble, a clear island, a stand mixer, crêpe maker and rice cooker, a six-burner range with a wok and bamboo steamers, a wood-fired pizza oven, a comal, and a Korean barbecue and hotpot table under copper extractors. Everything opens, lights or rings.',
    fixtures: [R(85.6, 3.2, 2.2, 20.4, '#e2c79c', 3), R(85.4, 10.8, 2.4, 4.3, STEEL, 3.1), R(85.4, 0.2, 2.4, 3, STEEL, 6.5),
      R(75.5, 8.6, 4.2, 8.4, '#f3f1ed', 3, 0.3), R(75.4, 0.2, 4, 1.5, '#e2c79c', 7), R(67.6, 0.2, 6, 2.1, '#3a3b3e', 3),
      R(78.6, 22.4, 5.7, 1.4, '#b5654a', 6), C(72, 21.6, 2, '#b5654a', 4.2),
      R(68.2, 14, 4.4, 5.2, '#5a3a22', 2.5, 0.4), C(70.4, 16.6, 0.9, '#3a3b3e', 2.6)] },
  { id: 'stairs', floor: 'main', name: 'Stairs', kind: 'stairs', rects: [[40, 26.5, 12, 12]], small: true, run: 'down',
    fixtures: switchback(40, 26.5) },
  { id: 'laundry', floor: 'main', name: 'Laundry & Mudroom', short: 'Laundry', rects: [[52, 24, 11, 10]], href: 'Laundry/', art: 'laundry',
    title: 'My Laundry Room', tags: ['three.js', 'Web Audio', 'Vanilla JS'], skylight: [58.5, 26.5, 2, 3.5],
    desc: 'The way in from the garage: a white washer and dryer under a marble folding counter, a deep utility sink, the valve box and the foil dryer duct, a water heater, a mudroom bench with boots and coats, a pegboard, a fold-down drying rack, sorting hampers and an ironing board, on black-and-white checkerboard tile under a skylight.',
    fixtures: [R(52.2, 31, 2, 2.8, '#e2c79c', 3), R(52.5, 31.4, 1.5, 1.9, STEEL, 3.05), R(54.3, 31, 2.2, 2.6, PORCELAIN, 3), C(55.4, 32.3, 0.8, STEEL, 3.05),
      R(56.6, 31, 2.2, 2.6, PORCELAIN, 3), C(57.7, 32.3, 0.8, STEEL, 3.05), C(61.3, 32.6, 0.92, PORCELAIN, 5), R(52.2, 27.2, 1.3, 3.6, WOOD, 1.6),
      R(58.5, 26.5, 2, 3.5, '#cfdde2', 0.02, 0, { glass: true })] },
  { id: 'office', floor: 'main', name: 'Office', rects: [[52, 34, 11, 16], [40, 38.5, 12, 11.5]], label: [54, 44],
    note: 'A study at the front of the house, looking out on the street, with a deep end that runs back to the laundry.' },
  { id: 'garage', floor: 'main', name: 'Garage', rects: [[63, 24, 36, 26]], href: 'Garage/', art: 'garage',
    title: 'Dream Garage', tags: ['three.js', 'WebGL', 'Vanilla JS'], label: [81.1, 26.7],
    desc: 'Four cars backed into their bays: a 1977 Leyland Mini 1000, an Initial D–style 1986 Toyota AE86 Trueno with pop-up headlamps, a 1964 Aston Martin DB5 and a lowered 1966 Chevrolet C10 stepside. Every door, bonnet and boot opens.',
    fixtures: [R(65.2, 32, 4.6, 10, '#9aa714', 4.4, 1.4), R(73.8, 30.1, 5.4, 13.8, '#f2f2ef', 4.3, 1.4),
      R(83.1, 29.5, 4.8, 15, '#c4c8c4', 4.3, 1.4), R(91.3, 29.2, 6.4, 15.7, '#c09a66', 5.4, 1.1)] },

  // ── Basement ────────────────────────────────────────────────
  { id: 'music', floor: 'basement', name: 'Music Room', rects: [[0, 0, 25, 26.5]], href: 'Music/', art: 'music',
    title: 'My Music Room', tags: ['three.js', 'Web Audio', 'Vanilla JS'],
    desc: 'A grand piano, three guitars on the wall (acoustic, electric and bass), a drum kit and a cajón, all playable, plus a vocal booth and two live video cameras.',
    fixtures: [R(4.2, 3, 6.8, 9, INK, 3.2, 2), R(9.8, 0.3, 0.9, 0.5, '#2a2c30', 4.5), R(11.8, 0.3, 0.9, 0.5, '#b3261e', 4.5), R(13.4, 0.3, 0.9, 0.5, '#dcae6c', 4.5),
      C(18.5, 13, 1.2, '#b3261e', 2), C(21, 12, 0.9, '#b3261e', 2.2), C(17.5, 15.4, 0.9, '#d8c98f', 3.6), C(21.6, 15.4, 0.9, '#d8c98f', 3.8),
      R(12, 17.4, 1.6, 1.6, '#dcae6c', 1.6), R(17.3, 0.2, 7.2, 6.3, '#cfdde2', 7, 0, { glass: true })] },
  { id: 'gym', floor: 'basement', name: 'Workout Room', short: 'Gym', rects: [[25, 0, 25, 26.5]], href: 'Gym/', art: 'gym',
    title: 'My Workout Room', tags: ['three.js', 'Web Audio', 'Vanilla JS'],
    desc: 'A wall of mirrors that really reflect, a double dance barre, a treadmill, a power rack with a loaded barbell and a lat pulldown on cable and pulleys, dumbbells, kettlebells and a bench.',
    fixtures: [R(25.3, 0.15, 24.4, 0.3, '#cfdde2', 7.5), R(26.3, 0.7, 14.5, 0.3, WOOD, 3.5), R(29.6, 13.7, 3, 6.9, INK, 1.5, 0.3),
      R(42.5, 4.6, 6, 6.5, '#3a3b3e', 0.3), C(42.8, 4.9, 0.25, INK, 7.5), C(48.2, 4.9, 0.25, INK, 7.5), C(42.8, 10.8, 0.25, INK, 7.5), C(48.2, 10.8, 0.25, INK, 7.5),
      R(41.8, 7.6, 7.6, 0.3, '#b9bcc0', 4.6), R(25.4, 3, 1.6, 8, '#9aa0a6', 2.8), R(28, 6, 1.4, 4.4, INK, 1.5, 0.3)] },
  { id: 'family', floor: 'basement', name: 'Family Room', rects: [[50, 0, 20, 26.5]],
    note: 'Off the foot of the stairs: a big open room for the couch, the board games and whoever is staying over.' },
  { id: 'game', floor: 'basement', name: 'Game Room & Bar', short: 'Game Room', rects: [[70, 0, 18, 26.5]],
    note: 'Pool table, card table, arcade cabinets and a bar along the back wall, open to the family room.' },
  { id: 'bhall', floor: 'basement', name: 'Hall', kind: 'hall', rects: [[0, 26.5, 40, 4], [28, 30.5, 12, 19.5]] },
  { id: 'bstairs', floor: 'basement', name: 'Stairs', kind: 'stairs', rects: [[40, 26.5, 12, 12]], small: true, run: 'up',
    fixtures: switchback(40, 26.5) },
  { id: 'blobby', floor: 'basement', name: 'Hall', kind: 'hall', rects: [[52, 26.5, 4, 12]], small: true },
  { id: 'bbed', floor: 'basement', name: 'Bedroom', rects: [[0, 30.5, 16, 19.5]],
    note: 'A second guest room downstairs, with egress windows and a bath next door.' },
  { id: 'bbath', floor: 'basement', name: 'Bath', rects: [[16, 30.5, 12, 10]], small: true,
    fixtures: [R(24.6, 30.9, 3, 3.2, '#dfe8ec', 0.2), ...toilet(16.4, 34.9), R(20, 38.1, 5, 2, LINEN, 3), C(22.5, 39.1, 0.55, PORCELAIN, 3.05)] },
  { id: 'cold', floor: 'basement', name: 'Cold Storage', short: 'Cold', rects: [[16, 40.5, 12, 9.5]], small: true,
    note: 'Food storage: shelves of jars, flour and rice, cool all year.' },
  { id: 'storage', floor: 'basement', name: 'Storage', rects: [[40, 38.5, 16, 11.5]],
    note: 'Shelving for the bins, the suitcases, the holiday boxes, and the furnace and water heater in the corner.' },
];

// Doors sit on a wall: orient 'h' runs along x at y, 'v' runs along y at x.
// into: which way the leaf swings (+1 towards +x/+y). type: 'door' | 'open' | 'garage'.
export const DOORS = {
  main: [
    { x: 27, y: 50, len: 4, o: 'h', into: -1, front: true },
    { x: 22, y: 11, len: 3, o: 'v', into: -1 },
    { x: 14.5, y: 17, len: 3, o: 'h', into: 1 },
    { x: 22, y: 18.5, len: 3, o: 'v', into: -1 },
    { x: 10, y: 18.5, len: 3, o: 'v', into: -1, hinge: 'end' },
    { x: 22, y: 40, len: 3, o: 'v', into: -1 },
    { x: 10, y: 36, len: 2.8, o: 'v', into: -1 },
    { x: 10, y: 45, len: 2.6, o: 'v', into: -1 },
    { x: 22.3, y: 26.5, len: 4.4, o: 'h', type: 'open' },
    { x: 27.5, y: 26.5, len: 3.5, o: 'h', type: 'open' },
    { x: 34, y: 28.5, len: 2.6, o: 'v', into: 1, hinge: 'end' },
    { x: 40, y: 35.5, len: 3, o: 'v', type: 'open' },
    { x: 40, y: 43, len: 3, o: 'v', into: 1 },
    { x: 52, y: 1, len: 22, o: 'v', type: 'open' },
    { x: 54, y: 24, len: 3, o: 'h', into: 1 },
    { x: 63, y: 27, len: 3, o: 'v', into: 1 },
    { x: 64, y: 50, len: 16, o: 'h', type: 'garage' },
    { x: 82, y: 50, len: 16, o: 'h', type: 'garage' },
  ],
  basement: [
    { x: 8, y: 26.5, len: 3, o: 'h', into: -1 },
    { x: 30, y: 26.5, len: 3, o: 'h', into: -1 },
    { x: 40, y: 35.5, len: 3, o: 'v', type: 'open' },
    { x: 52, y: 35.5, len: 3, o: 'v', type: 'open' },
    { x: 53, y: 26.5, len: 2.6, o: 'h', into: -1 },
    { x: 70, y: 3, len: 20, o: 'v', type: 'open' },
    { x: 4, y: 30.5, len: 3, o: 'h', into: 1 },
    { x: 20, y: 30.5, len: 3, o: 'h', into: 1, hinge: 'end' },
    { x: 28, y: 44, len: 3, o: 'v', into: -1 },
    { x: 40, y: 44, len: 3, o: 'v', into: 1 },
  ],
};

// sill and head: window heights in feet where they differ from the usual 3 ft to 6 ft 11 in.
// room: true where the built room has its own frame around the glass (the den's big window, the kitchen's window over the sink).
export const WINDOWS = {
  main: [
    { x: 6, y: 0, len: 10, o: 'h' }, { x: 0, y: 4, len: 8, o: 'v' }, { x: 0, y: 23, len: 4, o: 'v' },
    { x: 38, y: 0, len: 8.2, o: 'h', sill: 1.05, head: 8.27, room: true }, { x: 56, y: 0, len: 8, o: 'h' },
    { x: 88, y: 16.6, len: 4.6, o: 'v', sill: 4.72, head: 7.74, room: true },
    { x: 12, y: 50, len: 7, o: 'h' }, { x: 43, y: 50, len: 6, o: 'h' }, { x: 54.5, y: 50, len: 6, o: 'h' }, { x: 99, y: 37, len: 8, o: 'v' },
    { x: 34, y: 50, len: 4, o: 'h' },
  ],
  basement: [
    { x: 54, y: 0, len: 8, o: 'h' }, { x: 74, y: 0, len: 8, o: 'h' }, { x: 0, y: 36, len: 6, o: 'v' },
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
    // a wall that carries on past a corner of the house is outside on one stretch and inside on the other: split it there
    for (const [x, y] of outline) if ((o === 'h' ? y : x) === c) full = split(full, o === 'h' ? x : y);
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
function split(spans, at) { return spans.flatMap(([a, b]) => at > a && at < b ? [[a, at], [at, b]] : [[a, b]]); }
