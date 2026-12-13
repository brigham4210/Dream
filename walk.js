/* Walk mode, shared by every room: stand in the room at the eye height of a 5'8" (1.73 m) person and walk around it.
   Left joystick (or W A S D) walks, right joystick (or dragging on the room, or ← →) turns and looks up and down.
   You can't walk through walls or furniture: anything between your knees and your shoulders stops you, and you slide along it.
   A room page calls dreamWalk({ ... }) once, then each frame: if (walk.on) walk.tick(dt); else { its own camera glide; controls.update(); } */
window.dreamWalk = function ({ THREE, camera, controls, renderer, scene, bounds, start, tabs, hide = [], hint, onStop }) {
  const HEIGHT = 1.727, EYE = HEIGHT - 0.11, RADIUS = 0.24, SPEED = 2.2, RUN = 1.9, TURN = 1.9, FOV = 68;   // metres, metres per second (a brisk walk; Shift jogs at RUN times that), radians per second, degrees
  const canvas = renderer.domElement;

  const css = document.createElement('style');
  css.textContent = `
    .walk-stick { position: fixed; bottom: 26px; width: 124px; height: 124px; border-radius: 50%; display: none; touch-action: none; z-index: 5;
                  background: rgba(255,255,255,.42); backdrop-filter: blur(10px); box-shadow: 0 6px 24px rgba(0,0,0,.18), inset 0 0 0 1px rgba(0,0,0,.08); cursor: grab; }
    .walk-stick.l { left: 26px; } .walk-stick.r { right: 26px; }
    .walk-stick i { position: absolute; left: 50%; top: 50%; width: 54px; height: 54px; margin: -27px 0 0 -27px; border-radius: 50%;
                    background: #1c1d1f; opacity: .82; box-shadow: 0 3px 10px rgba(0,0,0,.3); pointer-events: none; }
    .walk-stick b { position: absolute; left: 0; right: 0; top: -22px; text-align: center; font: 600 10.5px "Helvetica Neue", Arial, sans-serif;
                    letter-spacing: .14em; text-transform: uppercase; color: #1c1d1f; opacity: .55; pointer-events: none; }
    #walk-view { position: fixed; right: 20px; top: 16px; z-index: 6; display: flex; padding: 4px; border-radius: 999px; background: rgba(255,255,255,.78);
                 backdrop-filter: blur(14px); box-shadow: 0 6px 24px rgba(0,0,0,.14); font: 600 12px "Helvetica Neue", Arial, sans-serif; }
    #walk-view button { font: inherit; padding: 7px 13px; border-radius: 999px; border: 0; background: transparent; color: #1c1d1f; cursor: pointer; white-space: nowrap; }
    #walk-view button:hover { background: rgba(0,0,0,.07); }
    #walk-view button.on { background: #1c1d1f; color: #fff; }
    body.walking .walk-stick { display: block; }
    #hint { top: 64px !important; }
    @media (max-width: 420px) { .walk-stick { width: 108px; height: 108px; bottom: 30px; } #walk-view { right: 12px; top: 12px; } }`;
  document.head.appendChild(css);

  // a joystick: x and y run from -1 to 1 while it is held, and spring back to 0 when it is let go
  function stick(side, label) {
    const el = document.createElement('div'), knob = document.createElement('i'), tag = document.createElement('b');
    el.className = 'walk-stick ' + side; tag.textContent = label; el.append(tag, knob); document.body.appendChild(el);
    const s = { x: 0, y: 0 }; let id = null;
    const move = e => {
      const r = el.getBoundingClientRect(), max = r.width / 2 - 14;
      let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const d = Math.hypot(dx, dy);
      if (d > max) { dx *= max / d; dy *= max / d; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`; s.x = dx / max; s.y = dy / max;
    };
    const end = () => { id = null; s.x = s.y = 0; knob.style.transform = ''; };
    el.addEventListener('pointerdown', e => { id = e.pointerId; el.setPointerCapture(id); move(e); e.preventDefault(); });
    el.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); });
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    return s;
  }
  const walkStick = stick('l', 'Walk'), lookStick = stick('r', 'Look');

  // the switch, top right: High view (the room from above) or Eye view (standing in it)
  const sw = document.createElement('div'); sw.id = 'walk-view'; document.body.appendChild(sw);
  const high = document.createElement('button'), eye = document.createElement('button');
  high.textContent = 'High view'; high.title = 'The room from above (V)'; eye.textContent = 'Eye view'; eye.title = 'Stand in the room at eye level and walk around it (V)';
  sw.append(high, eye); high.classList.add('on');
  const mark = () => { high.classList.toggle('on', !w.on); eye.classList.toggle('on', w.on); };

  // what can stop you: everything you could bump into, glass included, looked up when you start walking. Floors and stair treads
  // (userData.floor) are what you stand on instead. Only the things near you are tested, and that short list is refreshed as you move.
  const ray = new THREE.Raycaster(), box = new THREE.Box3(), o = new THREE.Vector3(), d = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);
  let all = [], solid = [], floors = [], near = { x: 1e9, z: 1e9, y: 1e9 };
  function gather() {
    all = []; floors = []; scene.updateMatrixWorld(true);
    scene.traverse(m => {
      if (!m.isMesh || !m.visible || m.userData.noCollide) return;
      if (m.userData.floor) { floors.push(m); return; }
      box.setFromObject(m); if (!box.isEmpty()) all.push({ m, box: box.clone() });
    });
    near = { x: 1e9, z: 1e9, y: 1e9 }; nearby();
  }
  function nearby() {
    const p = camera.position;
    if (Math.hypot(p.x - near.x, p.z - near.z) < 0.8 && Math.abs(feet - near.y) < 0.15) return;
    near = { x: p.x, z: p.z, y: feet }; const r = 2.2;
    solid = all.filter(({ m, box: b }) => {
      for (let q = m; q; q = q.parent) if (!q.visible) return false;
      return b.max.y > feet + 0.12 && b.min.y < feet + HEIGHT + 0.05 && b.max.x > p.x - r && b.min.x < p.x + r && b.max.z > p.z - r && b.min.z < p.z + r;
    }).map(e => e.m);
  }
  // your body is swept forward as a column 2 × RADIUS wide, checked from the knees to above the eyes,
  // so neither your head nor a shoulder can go into a cabinet, a shelf or a car and look out the other side
  const HEIGHTS = [0.15, 0.35, 0.55, 0.75, 0.95, 1.15, 1.35, 1.55, EYE, HEIGHT];
  const SIDES = [0, -RADIUS * 0.9, RADIUS * 0.9];
  function blocked(x, z, dx, dz) {
    const len = Math.hypot(dx, dz); if (len < 1e-6) return false;
    d.set(dx / len, 0, dz / len); ray.near = 0;
    for (const s of SIDES) {
      ray.far = (s ? RADIUS * 0.5 : RADIUS) + len;            // the edges of the column are rounded off, like a body
      for (const h of HEIGHTS) { o.set(x - d.z * s, feet + h, z + d.x * s); ray.set(o, d); if (ray.intersectObjects(solid, false).length) return true; }
    }
    return false;
  }
  // what is under your feet: the highest floor or tread no more than a step above them (a room page with no floors is all at 0)
  const STEP = 0.42;
  function groundAt(x, z) {
    if (!floors.length) return 0;
    o.set(x, feet + STEP, z); ray.set(o, down); ray.near = 0; ray.far = 40;
    const h = ray.intersectObjects(floors, false)[0];
    return h ? h.point.y : null;
  }

  const keys = new Set();
  let yaw = 0, pitch = 0, saved = null, drag = null, spot = null, feet = start.y || 0, fall = 0;   // spot: where you stood last time, so eye view picks up where you left off
  const w = { on: false };

  function startWalking() {
    if (w.on) return;
    w.on = true;
    saved = { fov: camera.fov, hint: hint && hint.innerHTML };
    controls.enabled = false;
    camera.rotation.order = 'YXZ';
    if (spot) { feet = spot.y; camera.position.set(spot.x, feet + EYE, spot.z); yaw = spot.yaw; pitch = spot.pitch; }
    else { feet = start.y || 0; camera.position.set(start.x, feet + EYE, start.z); yaw = start.yaw || 0; pitch = -0.08; }
    gather(); fall = 0; last = 0;
    camera.fov = FOV; camera.updateProjectionMatrix();
    hide.forEach(el => el && (el.style.visibility = 'hidden'));
    if (hint) hint.innerHTML = 'Left stick or W A S D to walk, Shift to jog<br>Right stick, drag or the arrow keys to look<br>V or Esc for the high view';
    document.body.classList.add('walking'); mark();
  }
  function stopWalking() {
    if (!w.on) return;
    w.on = false; keys.clear(); spot = { x: camera.position.x, y: feet, z: camera.position.z, yaw, pitch };
    camera.rotation.order = 'XYZ';
    camera.fov = saved.fov; camera.updateProjectionMatrix();
    controls.target.set(camera.position.x - Math.sin(yaw) * 1.5, feet + 1, camera.position.z - Math.cos(yaw) * 1.5);
    controls.enabled = true;
    hide.forEach(el => el && (el.style.visibility = ''));
    if (hint) hint.innerHTML = saved.hint;
    document.body.classList.remove('walking'); mark();
    if (onStop) onStop();
  }
  eye.onclick = startWalking; high.onclick = stopWalking;

  // keys: caught before the page's own arrow-key tab switching while walking
  const KEYS = { w: 1, a: 1, s: 1, d: 1, arrowup: 1, arrowdown: 1, arrowleft: 1, arrowright: 1, q: 1, e: 1, shift: 1 };
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, textarea, [contenteditable]')) return;
    if (e.key === 'v' || e.key === 'V') { w.on ? stopWalking() : startWalking(); e.stopImmediatePropagation(); return; }
    if (!w.on) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') { stopWalking(); e.stopImmediatePropagation(); return; }
    if (KEYS[k]) { keys.add(k); e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()), true);
  addEventListener('blur', () => keys.clear());

  // dragging on the room turns your head
  canvas.addEventListener('pointerdown', e => { if (w.on) drag = { x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', e => {
    if (!w.on || !drag) return;
    const k = 2.4 / Math.max(innerHeight, 1);
    yaw += (e.clientX - drag.x) * k; pitch -= (e.clientY - drag.y) * k;   // like the room view: you grab the room and pull it round
    drag = { x: e.clientX, y: e.clientY };
  });
  addEventListener('pointerup', () => { drag = null; });

  // walking keeps its own clock: the pages cap a frame at 0.05 s for their animations, which on a slow computer
  // (under 20 frames a second) would make you walk slower than you should; here a frame counts for up to 0.25 s
  let last = 0;
  w.tick = () => {
    const now = performance.now(), dt = last ? Math.min(0.25, (now - last) / 1000) : 1 / 60; last = now;
    const key = k => keys.has(k) ? 1 : 0;
    let fwd = -walkStick.y + key('w') - key('s');
    let side = walkStick.x + key('d') - key('a');
    const turn = lookStick.x + key('arrowright') + key('e') - key('arrowleft') - key('q');
    yaw -= turn * Math.abs(turn) * TURN * dt;
    const tilt = lookStick.y * Math.abs(lookStick.y) + key('arrowdown') - key('arrowup');      // keyboard: W A S D walk, the arrows look
    pitch = Math.max(-1.2, Math.min(1.2, pitch + tilt * TURN * 0.7 * dt));
    const mag = Math.hypot(fwd, side); if (mag > 1) { fwd /= mag; side /= mag; }
    const p = camera.position;
    if (mag > 0.02) {
      nearby();
      const sn = Math.sin(yaw), cs = Math.cos(yaw), dist = SPEED * (key('shift') ? RUN : 1) * dt;
      const n = Math.max(1, Math.ceil(dist / 0.08)), step = dist / n;           // in short steps, so a slow frame can't carry you through a thin wall
      const dx = (-sn * fwd + cs * side) * step, dz = (-cs * fwd - sn * side) * step;
      const ok = (ax, az) => !blocked(p.x, p.z, ax, az) && groundAt(p.x + ax, p.z + az) !== null;
      for (let i = 0; i < n; i++) {
        if (i) nearby();
        if (ok(dx, dz)) { p.x += dx; p.z += dz; }                              // straight on,
        else if (ok(dx, 0)) p.x += dx;                                         // or slide along whatever is in the way
        else if (ok(0, dz)) p.z += dz;
        else break;
      }
      if (bounds) {
        p.x = Math.max(bounds.x0 + RADIUS, Math.min(bounds.x1 - RADIUS, p.x));
        p.z = Math.max(bounds.z0 + RADIUS, Math.min(bounds.z1 - RADIUS, p.z));
      }
    }
    // up a step, gently down one, or a fall if the floor drops away
    const g = groundAt(p.x, p.z);
    if (g !== null) {
      if (g > feet) { feet += (g - feet) * Math.min(1, dt * 14); fall = 0; if (g - feet < 0.003) feet = g; }
      else if (feet - g < 0.25) { feet += (g - feet) * Math.min(1, dt * 14); fall = 0; if (feet - g < 0.003) feet = g; }
      else { fall += 9.8 * dt; feet = Math.max(g, feet - fall * dt); if (feet === g) fall = 0; }
    }
    p.y = feet + EYE;
    camera.rotation.set(-pitch, yaw, 0);
  };
  w.feet = () => feet;
  w.face = (y, p = pitch) => { yaw = y; pitch = p; };   // turn to a heading (radians, 0 looks towards -z)
  w.start = startWalking; w.stop = stopWalking;
  return w;
};
