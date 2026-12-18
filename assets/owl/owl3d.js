// Pixel the owl: a Pixar-style 3D owl with glasses, built from primitives.
export function buildOwl(THREE) {
  const P = (o) => new THREE.MeshPhysicalMaterial(o);
  const feather = P({ color: 0x8a5634, roughness: 0.6, sheen: 1, sheenColor: new THREE.Color(0xf0b47c), sheenRoughness: 0.42 });
  const dark = P({ color: 0x5a331d, roughness: 0.66, sheen: 1, sheenColor: new THREE.Color(0xc8885a), sheenRoughness: 0.5 });
  const cream = P({ color: 0xf6e2c4, roughness: 0.72, sheen: 1, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.55 });
  const faceM = P({ color: 0xf1d6ae, roughness: 0.7, sheen: 1, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.5 });
  const chev = P({ color: 0xb88458, roughness: 0.7 });
  const beakM = P({ color: 0xf3a63c, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const frame = P({ color: 0x15151a, metalness: 0.35, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
  const lens = P({ color: 0xd9f4ff, transparent: true, opacity: 0.16, roughness: 0, clearcoat: 1, envMapIntensity: 2.4, depthWrite: false });

  // eye texture: iris centred where a sphere faces +z (u = .25, v = .5)
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const x = c.getContext("2d"); x.fillStyle = "#fbfbf7"; x.fillRect(0, 0, 1024, 512);
  const cx = 256, cy = 256;
  let gr = x.createRadialGradient(cx, cy, 10, cx, cy, 112);
  gr.addColorStop(0, "#ffe08a"); gr.addColorStop(0.45, "#f5a417"); gr.addColorStop(0.82, "#b8640a"); gr.addColorStop(1, "#4a2304");
  x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, 112, 0, 7); x.fill();
  for (let i = 0; i < 70; i++) { const a = i / 70 * Math.PI * 2; x.strokeStyle = `rgba(120,60,0,${0.15 + Math.random() * 0.2})`; x.lineWidth = 2;
    x.beginPath(); x.moveTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52); x.lineTo(cx + Math.cos(a) * 104, cy + Math.sin(a) * 104); x.stroke(); }
  x.fillStyle = "#050302"; x.beginPath(); x.arc(cx, cy, 56, 0, 7); x.fill();
  x.fillStyle = "#fff"; x.beginPath(); x.arc(cx - 34, cy - 36, 20, 0, 7); x.fill();
  x.globalAlpha = 0.85; x.beginPath(); x.arc(cx + 30, cy + 30, 8, 0, 7); x.fill(); x.globalAlpha = 1;
  const eyeTex = new THREE.CanvasTexture(c); eyeTex.colorSpace = THREE.SRGBColorSpace; eyeTex.anisotropy = 8;
  const eyeM = P({ map: eyeTex, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02 });

  const S = (r, m, sx = 1, sy = 1, sz = 1, px = 0, py = 0, pz = 0, seg = 64) => {
    const o = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), m); o.scale.set(sx, sy, sz); o.position.set(px, py, pz); return o; };

  const owl = new THREE.Group();
  const body = new THREE.Group(); owl.add(body);
  body.add(S(1, feather, 1.06, 1.12, 0.96, 0, -0.55, 0));
  body.add(S(1, cream, 0.8, 0.9, 0.52, 0, -0.62, 0.48));
  for (let r = 0; r < 4; r++) for (let k = -2; k <= 2; k++) {
    const px = k * 0.2 + (r % 2 ? 0.1 : 0), py = -0.25 - r * 0.24; if (Math.abs(px) > 0.55 - r * 0.02) continue;
    const t = 1 - (px / 0.8) ** 2 - ((py + 0.62) / 0.9) ** 2; if (t <= 0) continue;
    const m = S(1, chev, 0.075, 0.035, 0.03, px, py, 0.48 + 0.52 * Math.sqrt(t) - 0.005, 24); m.rotation.z = 0; body.add(m);
  }
  // wings on shoulder pivots
  const wing = (s) => { const pv = new THREE.Group(); pv.position.set(s * 0.92, 0.05, 0.05);
    const w = S(1, dark, 0.34, 0.86, 0.56, s * 0.12, -0.62, 0); w.rotation.z = s * 0.16; pv.add(w);
    for (let i = 0; i < 3; i++) { const f = S(1, dark, 0.1, 0.3, 0.2, s * (0.06 + i * 0.07), -1.4 + i * 0.05, 0.1 - i * 0.1, 32); f.rotation.z = s * (0.25 + i * 0.12); pv.add(f); }
    body.add(pv); return pv; };
  const wingL = wing(-1), wingR = wing(1);
  // feet
  for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { const t = S(1, beakM, 0.08, 0.06, 0.16, s * 0.36 + i * 0.1, -1.66, 0.52 + (i === 0 ? 0.04 : 0), 24); t.rotation.y = i * 0.35; body.add(t); }

  // head
  const head = new THREE.Group(); head.position.set(0, 0.52, 0); owl.add(head);
  head.add(S(1, feather, 1.1, 0.98, 1.0, 0, 0.36, 0));
  for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 32), feather); t.position.set(s * 0.66, 1.22, 0.05); t.rotation.z = -s * 0.55; head.add(t); }
  for (const s of [-1, 1]) head.add(S(1, faceM, 0.52, 0.55, 0.28, s * 0.37, 0.4, 0.74));
  const eyes = [], lids = [];
  for (const s of [-1, 1]) {
    const e = S(0.31, eyeM, 1, 1, 1, s * 0.37, 0.42, 0.86); e.rotation.y = -s * 0.12; head.add(e); eyes.push(e);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.325, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), feather);
    const lp = new THREE.Group(); lp.position.copy(e.position); lp.add(lid); lid.rotation.x = -1.0; head.add(lp); lids.push(lid);
  }
  const blush = P({ color: 0xff7a8c, transparent: true, opacity: 0.38, roughness: 0.8, depthWrite: false });
  for (const s of [-1, 1]) { const b = S(1, blush, 0.17, 0.08, 0.05, s * 0.6, 0.06, 0.96, 32); head.add(b); }
  const browM = P({ color: 0x3f2212, roughness: 0.6, sheen: 1, sheenColor: new THREE.Color(0xa86a3e) });
  const brows = [];
  for (const s of [-1, 1]) { const b = S(1, browM, 0.24, 0.055, 0.08, s * 0.4, 0.93, 1.02, 32); b.rotation.z = s * 0.18; head.add(b); brows.push(b); }
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 32), beakM); beak.position.set(0, 0.12, 1.06); beak.rotation.x = Math.PI + 0.35; head.add(beak);
  // glasses
  const glasses = new THREE.Group(); glasses.position.set(0, 0.42, 1.24); head.add(glasses);
  for (const s of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.045, 32, 128), frame); ring.position.x = s * 0.39; glasses.add(ring);
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.36, 64), lens); l.position.set(s * 0.39, 0, 0.005); glasses.add(l);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 16), frame); arm.rotation.x = Math.PI / 2; arm.rotation.z = 0; arm.position.set(s * 0.78, 0.02, -0.45); arm.rotation.y = s * 0.3; glasses.add(arm);
  }
  const bridge = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.035, 16, 48, Math.PI), frame); bridge.position.set(0, 0.04, 0); glasses.add(bridge);

  owl.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { owl, head, body, wingL, wingR, lids, eyes, glasses, brows };
}

export function stage(THREE, RoomEnvironment, canvas, { w = 900, h = 1000, dpr = 1 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(dpr); r.setSize(w, h, false); r.setClearColor(0x000000, 0);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.75;
  const cam = new THREE.PerspectiveCamera(26, w / h, 0.1, 100); cam.position.set(0, 0.3, 10.4); cam.lookAt(0, 0.1, 0);
  const key = new THREE.DirectionalLight(0xffe2c0, 2.6); key.position.set(-3, 4, 5); scene.add(key);
  const rimA = new THREE.DirectionalLight(0x27e3ff, 3.2); rimA.position.set(4, 2, -4); scene.add(rimA);
  const rimB = new THREE.DirectionalLight(0xff3ea5, 2.4); rimB.position.set(-4, 1, -3.5); scene.add(rimB);
  const fill = new THREE.HemisphereLight(0xfff1e0, 0x3a1020, 0.6); scene.add(fill);
  return { r, scene, cam };
}
