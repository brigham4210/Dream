// The house as a 3D dollhouse: roof off, the main floor stacked over the basement.
// Built from the same plan as the 2D floor plan (plan.js).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { FLOORS, ROOMS, DOORS, WINDOWS, isBuilt, wallRuns } from './plan.js';

const H = 8, T = 0.45, DOOR_TOP = 6.8, SILL = 3, GAP = 13;  // wall height, wall thickness, basement drop
const mid = i => { const v = FLOORS[0].outline.map(p => p[i]); return (Math.min(...v) + Math.max(...v)) / 2; };
const CX = mid(0), CZ = mid(1);                            // centre of the house in plan feet
const P = (x, y) => [x - CX, y - CZ];

const FLOOR_COLOURS = { built: '#e2cba6', empty: '#efece6', hall: '#e6dfd2', wet: '#e3e8ea', garage: '#d3d1cb', stairs: '#d6c3a3' };
const WET = new Set(['primary-bath', 'guest-bath', 'powder', 'bbath', 'laundry', 'mech']);

export function createDollhouse(el, { onHover, onSelect, onEnter }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.appendChild(renderer.domElement);

  const labels = new CSS2DRenderer();
  labels.domElement.className = 'labels3d';
  el.appendChild(labels.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 1, 1000);
  camera.position.set(-36, 84, 91);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = 1.32;
  controls.minDistance = 30;
  controls.maxDistance = 220;
  controls.target.set(0, 0, 0);

  scene.add(new THREE.HemisphereLight('#ffffff', '#b9ad98', 1.6));
  const sun = new THREE.DirectionalLight('#fff6e8', 2.2);
  sun.position.set(-40, 90, 50);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 60, bottom: -60, near: 10, far: 260 });
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  const wallMat = new THREE.MeshStandardMaterial({ color: '#fbfaf7', roughness: 0.9 });
  const capMat = new THREE.MeshStandardMaterial({ color: '#3a3b3e', roughness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#bcdcf2', transparent: true, opacity: 0.35, roughness: 0.1 });
  const earthMat = new THREE.MeshStandardMaterial({ color: '#b9ad98', roughness: 1 });

  const groups = {}, pickables = [], roomFloors = {}, floorLabels = {};

  for (const floor of FLOORS) {
    const g = new THREE.Group();
    g.position.y = floor.elevation < 0 ? -GAP : 0;
    scene.add(g);
    groups[floor.id] = g;
    const rooms = ROOMS.filter(r => r.floor === floor.id);

    // Floors, one tile per room rectangle, and the room's name.
    for (const room of rooms) {
      const kind = room.kind === 'stairs' ? 'stairs' : room.kind === 'hall' ? 'hall' : room.id === 'garage' ? 'garage'
        : isBuilt(room) ? 'built' : WET.has(room.id) ? 'wet' : 'empty';
      const mat = new THREE.MeshStandardMaterial({ color: FLOOR_COLOURS[kind], roughness: 0.85 });
      mat.userData.base = new THREE.Color(FLOOR_COLOURS[kind]);
      roomFloors[room.id] = mat;
      for (const [x, y, w, h] of room.rects) {
        if (room.kind === 'stairs') { addStairs(g, room, mat, floor.elevation < 0); continue; }
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, h), mat);
        const [px, pz] = P(x + w / 2, y + h / 2);
        m.position.set(px, -0.15, pz);
        m.receiveShadow = true;
        m.userData.room = room.id;
        g.add(m);
        pickables.push(m);
      }
      for (const f of room.fixtures || []) {
        const m = fixture(f);
        if (!m) continue;
        m.userData.room = room.id;
        g.add(m);
        pickables.push(m);
      }
      if (room.kind === 'hall' && room.id !== 'entry') continue;
      const div = document.createElement('div');
      div.className = 'lbl' + (isBuilt(room) ? ' built' : '') + (room.small ? ' small' : '');
      div.textContent = room.kind === 'stairs' ? (room.run === 'down' ? 'Stairs ↓' : 'Stairs ↑') : (room.small && room.short) || room.name;
      const [x, y, w, h] = room.rects[0];
      const [lx, ly] = room.label || [x + w / 2, y + h / 2];
      const lbl = new CSS2DObject(div);
      lbl.position.set(lx - CX, 0.5, ly - CZ);
      g.add(lbl);
      (floorLabels[floor.id] ||= []).push(lbl);
    }

    if (floor.slab) {
      const [x, y, w, h] = floor.slab;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, h), earthMat);
      const [px, pz] = P(x + w / 2, y + h / 2);
      m.position.set(px, H / 2 - 0.3, pz);
      m.receiveShadow = true;
      g.add(m);
    }

    // Walls: every room edge, merged, with the doors and windows cut out.
    const runs = wallRuns(floor.id);
    const segs = [...runs.walls.map(w => ({ ...w, lo: 0, hi: H, full: true })),
      ...runs.doors.map(([o, c, a, b]) => ({ o, c, a, b, lo: DOOR_TOP, hi: H })),
      ...runs.windows.flatMap(([o, c, a, b]) => [{ o, c, a, b, lo: 0, hi: SILL }, { o, c, a, b, lo: DOOR_TOP, hi: H },
        { o, c, a, b, lo: SILL, hi: DOOR_TOP, glass: true }])];
    for (const { o, c, a, b, lo, hi, glass, full } of segs) {
      const len = b - a + (full ? T : 0);
      const geo = o === 'h' ? new THREE.BoxGeometry(len, hi - lo, glass ? 0.08 : T) : new THREE.BoxGeometry(glass ? 0.08 : T, hi - lo, len);
      const m = new THREE.Mesh(geo, glass ? glassMat : wallMat);
      const mid = (a + b) / 2;
      const [px, pz] = o === 'h' ? P(mid, c) : P(c, mid);
      m.position.set(px, (lo + hi) / 2, pz);
      m.castShadow = !glass;
      m.receiveShadow = true;
      g.add(m);
      if (hi === H) {
        const cap = new THREE.Mesh(o === 'h' ? new THREE.BoxGeometry(len, 0.06, T + 0.02) : new THREE.BoxGeometry(T + 0.02, 0.06, len), capMat);
        cap.position.set(px, H + 0.03, pz);
        g.add(cap);
      }
    }
  }

  function fixture(f) {
    if (f.t === 'line') return null;
    const mat = f.glass ? glassMat : new THREE.MeshStandardMaterial({ color: f.c, roughness: 0.7 });
    let m;
    if (f.t === 'circle') {
      m = new THREE.Mesh(new THREE.CylinderGeometry(f.r, f.r, f.z, 28), mat);
      const [px, pz] = P(f.x, f.y);
      m.position.set(px, f.z / 2, pz);
    } else {
      const s = new THREE.Shape(), r = Math.min(f.r, f.w / 2, f.h / 2);
      const [x0, z0] = P(f.x, f.y), x1 = x0 + f.w, z1 = z0 + f.h;
      // The shape lies in x / -z, so after turning it flat it extrudes upward.
      s.moveTo(x0 + r, -z0);
      s.lineTo(x1 - r, -z0); s.quadraticCurveTo(x1, -z0, x1, -z0 - r);
      s.lineTo(x1, -z1 + r); s.quadraticCurveTo(x1, -z1, x1 - r, -z1);
      s.lineTo(x0 + r, -z1); s.quadraticCurveTo(x0, -z1, x0, -z1 + r);
      s.lineTo(x0, -z0 - r); s.quadraticCurveTo(x0, -z0, x0 + r, -z0);
      const geo = new THREE.ExtrudeGeometry(s, { depth: f.z, bevelEnabled: false, curveSegments: 6 });
      geo.rotateX(-Math.PI / 2);
      m = new THREE.Mesh(geo, mat);
    }
    m.castShadow = !f.glass && f.z > 0.2;
    m.receiveShadow = true;
    return m;
  }

  function addStairs(g, room, mat, up) {
    const [x, y, w] = room.rects[0];
    // Treads run from the basement floor at the back (y) up to the main floor at the front (y + 12).
    for (let i = 0; i < 12; i++) {
      const top = up ? (GAP * i) / 11 : -(GAP * (11 - i)) / 11;
      const hgt = up ? Math.max(top, 0.3) : 0.3;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, hgt, 1), mat);
      const [px, pz] = P(x + w / 2, y + i + 0.5);
      m.position.set(px, top - hgt / 2, pz);
      m.castShadow = m.receiveShadow = true;
      m.userData.room = room.id;
      g.add(m);
      pickables.push(m);
    }
  }

  // ── interaction ──
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hover = null, selected = null, down = null, floor = 'main';
  const pick = (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(pickables.filter(m => isVisible(m)), false);
    return hits.length ? hits[0].object.userData.room : null;
  };
  const isVisible = (m) => { for (let o = m; o; o = o.parent) if (!o.visible) return false; return true; };
  const paint = () => {
    for (const [id, mat] of Object.entries(roomFloors)) {
      const t = id === selected ? 0.32 : id === hover ? 0.2 : 0;
      mat.color.copy(mat.userData.base).lerp(new THREE.Color('#c98d3f'), t);
    }
  };
  renderer.domElement.addEventListener('pointermove', (e) => {
    const id = pick(e);
    renderer.domElement.style.cursor = id && ROOMS.find(r => r.id === id && r.kind !== 'hall') ? 'pointer' : '';
    if (id !== hover) { hover = id; paint(); onHover?.(id); }
  });
  renderer.domElement.addEventListener('pointerleave', () => { if (hover) { hover = null; paint(); onHover?.(null); } });
  renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const id = pick(e);
    if (id) onSelect?.(id, e.pointerType);
  });
  renderer.domElement.addEventListener('dblclick', (e) => { const id = pick(e); if (id) onEnter?.(id); });

  // ── loop ──
  const liftTarget = { main: 0 }, targetY = { main: 0, basement: -GAP };
  let running = false;
  const bg = () => { scene.background = new THREE.Color(getComputedStyle(el).getPropertyValue('--stage').trim() || '#ecebe7'); };
  bg();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', bg);
  const resize = () => {
    const w = el.clientWidth, h = el.clientHeight;
    renderer.setSize(w, h);
    labels.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(el);
  resize();
  const tick = () => {
    if (!running) return;
    requestAnimationFrame(tick);
    const main = groups.main;
    main.position.y += (liftTarget.main - main.position.y) * 0.12;
    main.visible = main.position.y < 40;
    const ty = targetY[floor];
    controls.target.y += (ty - controls.target.y) * 0.12;
    controls.update();
    renderer.render(scene, camera);
    labels.render(scene, camera);
  };

  return {
    start() { if (!running) { running = true; resize(); tick(); } },
    stop() { running = false; },
    setFloor(id) {
      floor = id;
      liftTarget.main = id === 'basement' ? 60 : 0;
      for (const [f, list] of Object.entries(floorLabels)) for (const l of list) { l.visible = f === id; l.element.style.display = f === id ? '' : 'none'; }
    },
    setSelected(id) { selected = id; paint(); },
    setHover(id) { hover = id; paint(); },
  };
}
