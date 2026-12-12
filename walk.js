/* Walk mode, shared by every room: stand in the room at the eye height of a 5'8" (1.73 m) person and walk around it.
   Left joystick (or W A S D) walks, right joystick (or dragging on the room, or ← →) turns and looks up and down.
   You can't walk through walls or furniture: anything between your knees and your shoulders stops you, and you slide along it.
   A room page calls dreamWalk({ ... }) once, then each frame: if (walk.on) walk.tick(dt); else { its own camera glide; controls.update(); } */
window.dreamWalk = function ({ THREE, camera, controls, renderer, scene, bounds, start, tabs, hide = [], hint, onStop }) {
  const HEIGHT = 1.727, EYE = HEIGHT - 0.11, RADIUS = 0.24, SPEED = 1.4, TURN = 1.9, FOV = 68;   // metres, metres per second, radians per second, degrees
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
    #walk-exit { position: fixed; left: 50%; bottom: 30px; transform: translateX(-50%); display: none; z-index: 5; font: 600 12.5px "Helvetica Neue", Arial, sans-serif;
                 padding: 9px 18px; border-radius: 999px; border: 0; background: #1c1d1f; color: #fff; cursor: pointer; box-shadow: 0 6px 24px rgba(0,0,0,.2); }
    body.walking .walk-stick, body.walking #walk-exit { display: block; }
    @media (max-width: 420px) { .walk-stick { width: 108px; height: 108px; bottom: 76px; } #walk-exit { bottom: 22px; } }`;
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

  const exit = document.createElement('button'); exit.id = 'walk-exit'; exit.textContent = 'High view'; exit.title = 'Back to the view from above (V)'; document.body.appendChild(exit);
  const btn = document.createElement('button'); btn.textContent = 'Eye view'; btn.title = 'Stand in the room at eye level and walk around it (V)'; tabs.appendChild(btn);

  // what can stop you: everything that reaches between your ankles and the top of your head, glass included, looked up once when you start walking
  const ray = new THREE.Raycaster(), box = new THREE.Box3(), o = new THREE.Vector3(), d = new THREE.Vector3();
  let solid = [];
  function gather() {
    solid = []; scene.updateMatrixWorld(true);
    scene.traverse(m => {
      if (!m.isMesh || !m.visible) return;
      for (let p = m.parent; p; p = p.parent) if (!p.visible) return;
      box.setFromObject(m); if (box.isEmpty() || box.min.y > HEIGHT + 0.05 || box.max.y < 0.12) return;
      solid.push(m);
    });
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
      for (const h of HEIGHTS) { o.set(x - d.z * s, h, z + d.x * s); ray.set(o, d); if (ray.intersectObjects(solid, false).length) return true; }
    }
    return false;
  }

  const keys = new Set();
  let yaw = 0, pitch = 0, saved = null, drag = null, spot = null;   // spot: where you stood last time, so eye view picks up where you left off
  const w = { on: false };

  function startWalking() {
    if (w.on) return;
    w.on = true; gather();
    saved = { fov: camera.fov, hint: hint && hint.innerHTML };
    controls.enabled = false;
    camera.rotation.order = 'YXZ';
    if (spot) { camera.position.set(spot.x, EYE, spot.z); yaw = spot.yaw; pitch = spot.pitch; }
    else { camera.position.set(start.x, EYE, start.z); yaw = start.yaw || 0; pitch = -0.08; }
    camera.fov = FOV; camera.updateProjectionMatrix();
    hide.forEach(el => el && (el.style.visibility = 'hidden'));
    if (hint) hint.innerHTML = 'Left stick or W A S D to walk<br>Right stick, drag or ← → to look<br>V or Esc for the high view';
    document.body.classList.add('walking');
  }
  function stopWalking() {
    if (!w.on) return;
    w.on = false; keys.clear(); spot = { x: camera.position.x, z: camera.position.z, yaw, pitch };
    camera.rotation.order = 'XYZ';
    camera.fov = saved.fov; camera.updateProjectionMatrix();
    controls.target.set(camera.position.x - Math.sin(yaw) * 1.5, 1, camera.position.z - Math.cos(yaw) * 1.5);
    controls.enabled = true;
    hide.forEach(el => el && (el.style.visibility = ''));
    if (hint) hint.innerHTML = saved.hint;
    document.body.classList.remove('walking');
    if (onStop) onStop();
  }
  btn.onclick = startWalking; exit.onclick = stopWalking;

  // keys: caught before the page's own arrow-key tab switching while walking
  const KEYS = { w: 1, a: 1, s: 1, d: 1, arrowup: 1, arrowdown: 1, arrowleft: 1, arrowright: 1, q: 1, e: 1 };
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
    yaw += (e.clientX - drag.x) * k; pitch -= (e.clientY - drag.y) * k;   // like the room view: you grab the room and pull it round drag = { x: e.clientX, y: e.clientY };
  });
  addEventListener('pointerup', () => { drag = null; });

  w.tick = dt => {
    const key = k => keys.has(k) ? 1 : 0;
    let fwd = -walkStick.y + key('w') + key('arrowup') - key('s') - key('arrowdown');
    let side = walkStick.x + key('d') - key('a');
    const turn = lookStick.x + key('arrowright') + key('e') - key('arrowleft') - key('q');
    yaw -= turn * Math.abs(turn) * TURN * dt;
    pitch = Math.max(-1.2, Math.min(1.2, pitch - lookStick.y * Math.abs(lookStick.y) * TURN * 0.7 * dt));
    const mag = Math.hypot(fwd, side); if (mag > 1) { fwd /= mag; side /= mag; }
    if (mag > 0.02) {
      const sn = Math.sin(yaw), cs = Math.cos(yaw), step = SPEED * dt;
      const dx = (-sn * fwd + cs * side) * step, dz = (-cs * fwd - sn * side) * step, p = camera.position;
      if (!blocked(p.x, p.z, dx, dz)) { p.x += dx; p.z += dz; }               // straight on,
      else if (!blocked(p.x, p.z, dx, 0)) p.x += dx;                          // or slide along whatever is in the way
      else if (!blocked(p.x, p.z, 0, dz)) p.z += dz;
      p.x = Math.max(bounds.x0 + RADIUS, Math.min(bounds.x1 - RADIUS, p.x));
      p.z = Math.max(bounds.z0 + RADIUS, Math.min(bounds.z1 - RADIUS, p.z));
    }
    camera.position.y = EYE;
    camera.rotation.set(-pitch, yaw, 0);
  };
  w.start = startWalking; w.stop = stopWalking;
  return w;
};
