// Pixel the owl: a Pixar-style 3D owl with glasses, built from primitives + shell-textured fur.
const furTex = (THREE) => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16000; i++) { const g = 110 + Math.random() * 145 | 0; x.fillStyle = `rgb(${g},${g},${g})`; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, 0.6 + Math.random() * 0.8, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 10); return t;
};

export function buildOwl(THREE) {
  const P = (o) => new THREE.MeshPhysicalMaterial(o);
  const C = (h) => new THREE.Color(h);
  const feather = P({ color: 0x9a5f38, roughness: 0.62, sheen: 1, sheenColor: C(0xffc590), sheenRoughness: 0.4 });
  const dark = P({ color: 0x6b3c22, roughness: 0.66, sheen: 1, sheenColor: C(0xd8946a), sheenRoughness: 0.45 });
  const cream = P({ color: 0xfbead0, roughness: 0.75, sheen: 1, sheenColor: C(0xffffff), sheenRoughness: 0.5 });
  const faceM = P({ color: 0xf8e3c2, roughness: 0.72, sheen: 1, sheenColor: C(0xffffff), sheenRoughness: 0.5 });
  const chev = P({ color: 0xc8966a, roughness: 0.7 });
  const beakM = P({ color: 0xffb347, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.15 });
  const toeM = P({ color: 0xffa531, roughness: 0.35, clearcoat: 0.4 });
  const frame = P({ color: 0x1a1214, metalness: 0.2, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06 });
  const lens = P({ color: 0xe6f7ff, transparent: true, opacity: 0.12, roughness: 0, clearcoat: 1, envMapIntensity: 2.6, depthWrite: false });

  // big Pixar eye: iris centred where a sphere faces +z (u = .25, v = .5)
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const x = c.getContext("2d"); x.fillStyle = "#fffdf8"; x.fillRect(0, 0, 1024, 512);
  const cx = 256, cy = 262;
  let gr = x.createRadialGradient(cx, cy, 8, cx, cy, 150);
  gr.addColorStop(0, "#fff2b0"); gr.addColorStop(0.35, "#ffbf2e"); gr.addColorStop(0.75, "#d9780a"); gr.addColorStop(0.93, "#7a3a05"); gr.addColorStop(1, "#2a1202");
  x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, 150, 0, 7); x.fill();
  for (let i = 0; i < 110; i++) { const a = i / 110 * Math.PI * 2; x.strokeStyle = `rgba(140,70,0,${0.12 + Math.random() * 0.18})`; x.lineWidth = 2.2;
    x.beginPath(); x.moveTo(cx + Math.cos(a) * 80, cy + Math.sin(a) * 80); x.lineTo(cx + Math.cos(a) * (138 + Math.random() * 8), cy + Math.sin(a) * (138 + Math.random() * 8)); x.stroke(); }
  x.fillStyle = "#040202"; x.beginPath(); x.arc(cx, cy, 82, 0, 7); x.fill();
  x.fillStyle = "#fff"; x.beginPath(); x.ellipse(cx - 46, cy - 50, 34, 28, -0.5, 0, 7); x.fill();
  x.globalAlpha = 0.9; x.beginPath(); x.arc(cx + 44, cy + 42, 13, 0, 7); x.fill();
  x.globalAlpha = 0.55; x.beginPath(); x.arc(cx - 6, cy - 82, 7, 0, 7); x.fill(); x.globalAlpha = 1;
  const eyeTex = new THREE.CanvasTexture(c); eyeTex.colorSpace = THREE.SRGBColorSpace; eyeTex.anisotropy = 8;
  const eyeM = P({ map: eyeTex, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.01 });

  const S = (r, m, sx = 1, sy = 1, sz = 1, px = 0, py = 0, pz = 0, seg = 64) => {
    const o = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), m); o.scale.set(sx, sy, sz); o.position.set(px, py, pz); return o; };

  // shell fur: N copies pushed outward, each alpha-tested a bit harder, so strands taper and soften
  const ft = furTex(THREE);
  const fur = (base, color, len = 0.05, n = 12) => {
    const col = C(color);
    for (let k = 1; k <= n; k++) {
      const f = k / n;
      const m = new THREE.MeshStandardMaterial({ color: col.clone().multiplyScalar(0.8 + 0.26 * f), roughness: 0.9, alphaMap: ft, alphaTest: 0.25 + 0.6 * f });
      const s = new THREE.Mesh(base.geometry, m); s.position.copy(base.position); s.rotation.copy(base.rotation);
      s.scale.copy(base.scale).multiplyScalar(1 + len * f); s.renderOrder = k; base.parent.add(s);
    }
  };

  const owl = new THREE.Group();
  const body = new THREE.Group(); owl.add(body);
  const bodyM = S(1, feather, 0.98, 1.0, 0.92, 0, -0.72, 0); body.add(bodyM); fur(bodyM, 0x9a5f38, 0.04);
  const belly = S(1, cream, 0.72, 0.8, 0.5, 0, -0.8, 0.43); body.add(belly); fur(belly, 0xf3dcbc, 0.035, 8);
  for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) {
    const px = k * 0.19 + (r % 2 ? 0.095 : 0), py = -0.6 - r * 0.24; if (Math.abs(px) > 0.46 - r * 0.02) continue;
    const t = 1 - (px / 0.72) ** 2 - ((py + 0.8) / 0.8) ** 2; if (t <= 0) continue;
    body.add(S(1, chev, 0.075, 0.034, 0.03, px, py, 0.43 + 0.5 * Math.sqrt(t) + 0.035, 24));
  }
  // wings on shoulder pivots
  const wing = (s) => { const pv = new THREE.Group(); pv.position.set(s * 0.84, -0.3, 0.05);
    const w = S(1, dark, 0.3, 0.76, 0.5, s * 0.1, -0.5, 0); w.rotation.z = s * 0.14; pv.add(w); fur(w, 0x6b3c22, 0.05, 8);
    for (let i = 0; i < 3; i++) { const f = S(1, dark, 0.09, 0.26, 0.18, s * (0.05 + i * 0.07), -1.16 + i * 0.05, 0.08 - i * 0.1, 32); f.rotation.z = s * (0.25 + i * 0.12); pv.add(f); }
    body.add(pv); return pv; };
  const wingL = wing(-1), wingR = wing(1);
  // feet
  for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { const t = S(1, toeM, 0.075, 0.06, 0.15, s * 0.32 + i * 0.095, -1.72, 0.5 + (i === 0 ? 0.04 : 0), 24); t.rotation.y = i * 0.35; body.add(t); }

  // head: big and round, sitting right on the body
  const head = new THREE.Group(); head.position.set(0, 0.32, 0); owl.add(head);
  const skull = S(1, feather, 1.22, 1.08, 1.08, 0, 0.5, 0); head.add(skull); fur(skull, 0x9a5f38, 0.035);
  // ear tufts: small fans of soft cones
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.13 - i * 0.025, 0.5 - i * 0.08, 24), i ? dark : feather);
    t.position.set(s * (0.74 + i * 0.07), 1.42 - i * 0.08, 0.05 - i * 0.06); t.rotation.z = -s * (0.5 + i * 0.22); head.add(t);
  }
  for (const s of [-1, 1]) { const d = S(1, faceM, 0.6, 0.62, 0.3, s * 0.43, 0.5, 0.8); head.add(d); }
  const eyes = [], lids = [];
  for (const s of [-1, 1]) {
    const e = S(0.4, eyeM, 1, 1, 1, s * 0.43, 0.52, 0.88); e.rotation.y = -s * 0.1; head.add(e); eyes.push(e);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.415, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), feather);
    const lp = new THREE.Group(); lp.position.copy(e.position); lp.add(lid); lid.rotation.x = -1.05; head.add(lp); lids.push(lid);
  }
  const blush = P({ color: 0xff6f8a, transparent: true, opacity: 0.45, roughness: 0.8, depthWrite: false });
  for (const s of [-1, 1]) head.add(S(1, blush, 0.19, 0.09, 0.05, s * 0.8, 0.12, 0.96, 32));
  const browM = P({ color: 0x4a2815, roughness: 0.6, sheen: 1, sheenColor: C(0xb57446) });
  const brows = [];
  for (const s of [-1, 1]) { const b = S(1, browM, 0.26, 0.06, 0.08, s * 0.46, 1.1, 1.0, 32); b.rotation.z = s * 0.16; head.add(b); brows.push(b); }
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 32), beakM); beak.position.set(0, 0.16, 1.12); beak.rotation.x = Math.PI + 0.4; head.add(beak);
  // glasses: round, a little oversized
  const glasses = new THREE.Group(); glasses.position.set(0, 0.52, 1.36); head.add(glasses);
  for (const s of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.042, 32, 128), frame); ring.position.x = s * 0.48; glasses.add(ring);
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.45, 64), lens); l.position.set(s * 0.48, 0, 0.005); glasses.add(l);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.0, 16), frame); arm.rotation.x = Math.PI / 2; arm.position.set(s * 0.93, 0.02, -0.5); arm.rotation.y = s * 0.28; glasses.add(arm);
  }
  const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.032, 16, 48, Math.PI), frame); bridge.position.set(0, 0.05, 0); glasses.add(bridge);

  return { owl, head, body, wingL, wingR, lids, eyes, glasses, brows, browY: 1.1, lidOpen: -1.05 };
}

// floating bokeh dust for depth
export function dust(THREE, scene, n = 70) {
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const pal = [0xffd93d, 0x27e3ff, 0xff3ea5, 0xc6ff3d, 0xffffff].map(h => new THREE.Color(h));
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), seed = [];
  for (let i = 0; i < n; i++) { pos.set([(Math.random() - .5) * 7, (Math.random() - .5) * 5, (Math.random() - .5) * 6], i * 3); col.set(pal[i % 5].toArray(), i * 3); seed.push(Math.random() * 6.28); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ size: 0.16, map: new THREE.CanvasTexture(c), vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending });
  const p = new THREE.Points(geo, m); scene.add(p);
  return (t) => { const a = geo.attributes.position; for (let i = 0; i < n; i++) { a.array[i * 3 + 1] += Math.sin(t * .4 + seed[i]) * .0018 + .0012; if (a.array[i * 3 + 1] > 2.6) a.array[i * 3 + 1] = -2.6; a.array[i * 3] += Math.cos(t * .3 + seed[i]) * .0012; } a.needsUpdate = true; };
}

export function stage(THREE, RoomEnvironment, canvas, { w = 900, h = 1000, dpr = 1 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(dpr); r.setSize(w, h, false); r.setClearColor(0x000000, 0);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.7;
  const cam = new THREE.PerspectiveCamera(26, w / h, 0.1, 100); cam.position.set(0, 0.2, 10.6); cam.lookAt(0, 0.05, 0);
  const key = new THREE.DirectionalLight(0xffdcb0, 2.9); key.position.set(-3, 4.5, 5); scene.add(key);
  const bounce = new THREE.DirectionalLight(0xffb27a, 0.7); bounce.position.set(0, -4, 3); scene.add(bounce);
  const rimA = new THREE.DirectionalLight(0x27e3ff, 4.2); rimA.position.set(4.5, 2.2, -3.5); scene.add(rimA);
  const rimB = new THREE.DirectionalLight(0xff3ea5, 3.4); rimB.position.set(-4.5, 1.2, -3); scene.add(rimB);
  const fill = new THREE.HemisphereLight(0xfff1e0, 0x3a1020, 0.55); scene.add(fill);
  return { r, scene, cam };
}
