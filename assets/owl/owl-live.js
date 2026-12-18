import * as THREE from './three.module.min.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { buildOwl, stage, dust } from './owl3d.js';
const box = document.querySelector('.owl3d');
if (box) {
  const cv = box.querySelector('canvas'); const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    const W = () => Math.max(1, box.clientWidth), H = () => Math.max(1, box.clientHeight);
    const { r, scene, cam } = stage(THREE, RoomEnvironment, cv, { w: W(), h: H(), dpr: Math.min(devicePixelRatio || 1, 2) });
    const O = buildOwl(THREE); scene.add(O.owl); const drift = dust(THREE, scene);
    let draw = () => {}; const fit = () => { r.setSize(W(), H(), false); cam.aspect = W() / H(); cam.updateProjectionMatrix(); draw(performance.now()); };
    new ResizeObserver(fit).observe(box);
    let tx = 0, ty = 0, hx = 0, hy = 0, mood = 0, md = 0, nextBlink = 2.1, waveT = 1.5, tiltT = 5.5; let t0 = performance.now();
    const ease = p => 1 - Math.pow(1 - p, 3);
    addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
    document.querySelectorAll('.ostage .opg').forEach(a => { a.addEventListener('pointerenter', () => mood = 1); a.addEventListener('pointerleave', () => mood = 0); });
    box.addEventListener('click', () => { const t = (performance.now() - t0) / 1000; waveT = t; tiltT = t + 0.2; });
    // replay the fly-in when the intro closes, so it lands on screen
    addEventListener('introdone', () => { t0 = performance.now(); nextBlink = 2.1; waveT = 1.5; tiltT = 5.5; });
    draw = now => {
      const t = rm ? 4 : (now - t0) / 1000;
      // fly-in: drop from above with flapping wings, land with squash and stretch
      const fp = Math.min(1, t / 1.0), fly = 1 - ease(fp);
      const land = t > 1.0 && t < 1.45 ? Math.sin((t - 1.0) / .45 * Math.PI) : 0;
      O.owl.position.y = fly * 4.2 + (t > 1.45 ? Math.sin((t - 1.45) * 1.7) * .07 : 0);
      O.owl.scale.set(1 + land * .09, 1 - land * .13, 1 + land * .09);
      O.owl.rotation.z = fly * .25 * Math.sin(t * 9);
      hx += (tx - hx) * .07; hy += (ty - hy) * .07;
      // curious owl head tilt every few seconds
      const tt = t - tiltT; let tilt = 0; if (tt > 0 && tt < 1.6) tilt = Math.sin(tt / 1.6 * Math.PI) * .38; else if (tt >= 1.6) tiltT = t + 5 + Math.random() * 4;
      O.head.rotation.y = hx * .5; O.head.rotation.x = hy * .2; O.head.rotation.z = -hx * .07 + tilt;
      O.body.scale.y = 1 + Math.sin(t * 1.7) * .012;
      let lid = O.lidOpen; const bt = t - nextBlink;
      if (bt > 0) { if (bt < .1) lid = O.lidOpen + bt / .1 * 2; else if (bt < .24) lid = O.lidOpen + 2 - (bt - .1) / .14 * 2; else nextBlink = t + 2.2 + Math.random() * 3; }
      O.lids.forEach(l => l.rotation.x = lid);
      // wings: flap during fly-in, wave after landing or on tap
      const wt = t - waveT, wave = wt > 0 && wt < 2.2 ? 2.35 + Math.sin(wt * 10) * .3 : 0;
      const flap = fly > .01 ? Math.abs(Math.sin(t * 16)) * 1.3 * fly + .3 * fly : 0;
      O.wingR.rotation.z += ((flap || wave) - O.wingR.rotation.z) * (flap ? .5 : .14);
      O.wingL.rotation.z += ((flap ? -flap : 0) - O.wingL.rotation.z) * (flap ? .5 : .14);
      md += (mood - md) * .12;
      O.brows.forEach(b => { b.position.y = O.browY + md * .08; });
      O.eyes.forEach(e => e.scale.setScalar(1 + md * .07));
      O.owl.rotation.y = Math.sin(t * .5) * .06;
      if (!rm) drift(t);
      r.render(scene, cam);
    };
    if (rm) { draw(performance.now()); box.classList.add("on3d"); }
    else { const loop = now => { requestAnimationFrame(loop); const rc = box.getBoundingClientRect(); if (rc.bottom > 0 && rc.top < innerHeight) draw(now); }; requestAnimationFrame(now => { loop(now); box.classList.add("on3d"); }); }
  } catch (e) { box.classList.remove("on3d"); console.warn("owl3d", e); }
}
