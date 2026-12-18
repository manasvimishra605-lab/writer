import * as THREE from './three.module.min.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { buildOwl, stage } from './owl3d.js';
const box = document.querySelector('.owl3d');
if (box) {
  const cv = box.querySelector('canvas'); const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    const W = () => Math.max(1, box.clientWidth), H = () => Math.max(1, box.clientHeight);
    const { r, scene, cam } = stage(THREE, RoomEnvironment, cv, { w: W(), h: H(), dpr: Math.min(devicePixelRatio || 1, 2) });
    const O = buildOwl(THREE); scene.add(O.owl);
    let draw = () => {}; const fit = () => { r.setSize(W(), H(), false); cam.aspect = W() / H(); cam.updateProjectionMatrix(); draw(performance.now()); };
    new ResizeObserver(fit).observe(box);
    let tx = 0, ty = 0, hx = 0, hy = 0, vis = true, mood = 0, nextBlink = 1.2, waveT = 0.4; const t0 = performance.now();
    addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
    document.querySelectorAll('.ostage .opg').forEach(a => { a.addEventListener('pointerenter', () => mood = 1); a.addEventListener('pointerleave', () => mood = 0); });
    box.addEventListener('click', () => { waveT = (performance.now() - t0) / 1000; });
    draw = now => {
      const t = (now - t0) / 1000;
      hx += (tx - hx) * .07; hy += (ty - hy) * .07;
      O.head.rotation.y = hx * .5; O.head.rotation.x = hy * .2; O.head.rotation.z = -hx * .07;
      O.owl.position.y = Math.sin(t * 1.7) * .07; O.body.scale.y = 1 + Math.sin(t * 1.7) * .012;
      let lid = -1.0; const bt = t - nextBlink;
      if (bt > 0) { if (bt < .12) lid = -1 + bt / .12 * 1.95; else if (bt < .26) lid = .95 - (bt - .12) / .14 * 1.95; else nextBlink = t + 2.2 + Math.random() * 3; }
      O.lids.forEach(l => l.rotation.x = lid);
      const wt = t - waveT, tgt = wt > 0 && wt < 2.2 ? 2.35 + Math.sin(wt * 10) * .3 : 0;
      O.wingR.rotation.z += (tgt - O.wingR.rotation.z) * .14;
      O.brows.forEach(b => { b.position.y += ((mood ? 1.0 : .93) - b.position.y) * .12; });
      O.owl.rotation.y = Math.sin(t * .5) * .06;
      r.render(scene, cam);
    };
    if (rm) { draw(performance.now()); box.classList.add("on3d"); }
    else { const loop = now => { requestAnimationFrame(loop); const rc = box.getBoundingClientRect(); if (rc.bottom > 0 && rc.top < innerHeight) draw(now); }; requestAnimationFrame(now => { loop(now); box.classList.add("on3d"); }); }
  } catch (e) { box.classList.remove("on3d"); console.warn("owl3d", e); }
}
