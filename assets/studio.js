(() => {
  const d = document, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(pointer: fine)").matches;
  d.documentElement.classList.add("js");

  // reveals
  const io = new IntersectionObserver((es) => es.filter((x) => x.isIntersecting).forEach((x, i) => {
    x.target.style.transitionDelay = `${(i % 5) * 70}ms`; x.target.classList.add("in"); io.unobserve(x.target);
  }), { rootMargin: "0px 0px -6% 0px" });
  d.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

  // videos play only in view
  const vio = new IntersectionObserver((es) => es.forEach((x) => {
    const v = x.target; if (x.isIntersecting && !reduced) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.2 });
  d.querySelectorAll("video[data-inview]").forEach((v) => vio.observe(v));

  // smooth scroll
  let lenis;
  addEventListener("load", () => {
    if (reduced || !fine || !window.Lenis) return;
    lenis = new window.Lenis({ lerp: 0.1 }); const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  });

  // nav hide on scroll down
  const nav = d.querySelector("[data-nav]"); let last = scrollY;
  addEventListener("scroll", () => { const y = scrollY; nav.classList.toggle("hide", y > last && y > 300 && !d.body.classList.contains("menu-open")); last = y; }, { passive: true });

  // menu
  const mb = d.querySelector("[data-menu]"), menu = d.getElementById("menu");
  const setMenu = (open) => { menu.hidden = !open; mb.setAttribute("aria-expanded", open); d.body.classList.toggle("menu-open", open); open ? lenis?.stop() : lenis?.start(); if (open) menu.querySelector("a").focus(); };
  mb.addEventListener("click", () => setMenu(menu.hidden));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !menu.hidden) { setMenu(false); mb.focus(); } });

  // manifesto words light up with scroll
  const big = d.querySelector("[data-words]");
  if (big) {
    const ws = [...big.querySelectorAll(".w")];
    const lite = () => { const r = big.getBoundingClientRect(), vh = innerHeight; const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const n = Math.round(p * ws.length); ws.forEach((w, i) => w.classList.toggle("lit", i < n)); };
    reduced ? ws.forEach((w) => w.classList.add("lit")) : (addEventListener("scroll", lite, { passive: true }), lite());
  }

  // rotating language word
  const lw = d.querySelectorAll(".rot .lw");
  if (lw.length > 1 && !reduced) { let i = 0; setInterval(() => { const p = lw[i]; p.classList.replace("on", "out"); setTimeout(() => p.classList.remove("out"), 700); i = (i + 1) % lw.length; lw[i].classList.add("on"); }, 2200); }

  // reel arrows
  d.querySelectorAll("[data-scroll]").forEach((b) => b.addEventListener("click", () => {
    const t = b.closest("section").querySelector("[data-track]"); t.scrollBy({ left: +b.dataset.scroll * t.clientWidth * 0.8, behavior: reduced ? "auto" : "smooth" });
  }));
  // drag to scroll (mouse)
  d.querySelectorAll("[data-track]").forEach((el) => { let down = false, x0 = 0, s0 = 0;
    el.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; x0 = e.clientX; s0 = el.scrollLeft; el.style.scrollSnapType = "none"; });
    addEventListener("pointermove", (e) => { if (down) el.scrollLeft = s0 - (e.clientX - x0); });
    addEventListener("pointerup", () => { if (down) { down = false; el.style.scrollSnapType = ""; } }); });

  // size each mad-lib select to its chosen option
  d.querySelectorAll(".madlib select").forEach((sel) => { const m = d.createElement("span"); m.style.cssText = "position:absolute;visibility:hidden;white-space:pre;font:inherit";
    sel.parentNode.appendChild(m); const fit = () => { m.style.font = getComputedStyle(sel).font; m.textContent = sel.value; sel.style.width = `${m.getBoundingClientRect().width * 1.06 + 40}px`; };
    sel.addEventListener("change", fit); d.fonts?.ready.then(fit); fit(); });
  // mad-lib enquiry -> email
  const ml = d.querySelector("[data-madlib]");
  ml && ml.addEventListener("submit", (ev) => { ev.preventDefault(); const f = new FormData(ml), brand = (f.get("brand") || "").trim() || "a brand";
    const body = `Hi Manasvi,\n\nWe're ${brand}. We want ${f.get("goal")} for ${f.get("market")}.\n\n`;
    location.href = `mailto:${ml.dataset.email}?subject=${encodeURIComponent(`Enquiry from ${brand}`)}&body=${encodeURIComponent(body)}`; });

  // archive filters + lightbox
  const tiles = [...d.querySelectorAll(".at")];
  d.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => {
    d.querySelectorAll(".chip").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    tiles.forEach((t) => { t.hidden = b.dataset.f !== "All" && t.dataset.kind !== b.dataset.f; });
  }));
  const lb = d.querySelector("[data-lb]"), dataEl = d.getElementById("feed-data");
  if (lb && dataEl) {
    const items = JSON.parse(dataEl.textContent); let list = [], idx = 0, opener; const $ = (s) => lb.querySelector(s);
    const render = () => { const it = items[list[idx]];
      $("[data-lb-media]").innerHTML = it.video ? `<video src="${it.video}" poster="${it.poster}" controls autoplay playsinline muted loop></video>` : `<img src="${it.poster}" alt="">`;
      $("[data-lb-res]").textContent = it.res; $("[data-lb-label]").textContent = `${it.label} · ${idx + 1}/${list.length}`; };
    const open = (i) => { list = tiles.filter((t) => !t.hidden && t.tagName === "BUTTON").map((t) => +t.dataset.i); idx = Math.max(0, list.indexOf(i)); opener = d.activeElement; lb.hidden = false; lenis?.stop(); d.body.style.overflow = "hidden"; render(); $("[data-lb-close]").focus(); };
    const close = () => { lb.hidden = true; $("[data-lb-media]").innerHTML = ""; lenis?.start(); d.body.style.overflow = ""; opener?.focus(); };
    const go = (n) => { idx = (idx + n + list.length) % list.length; render(); };
    tiles.filter((t) => t.tagName === "BUTTON").forEach((t) => t.addEventListener("click", () => open(+t.dataset.i)));
    $("[data-lb-close]").onclick = close; $("[data-lb-prev]").onclick = () => go(-1); $("[data-lb-next]").onclick = () => go(1);
    lb.addEventListener("click", (ev) => { if (ev.target === lb) close(); });
    addEventListener("keydown", (ev) => { if (lb.hidden) return; if (ev.key === "Escape") close(); if (ev.key === "ArrowRight") go(1); if (ev.key === "ArrowLeft") go(-1); });
  }
})();

/* ===== motion layer: curtain transitions, reveals, tilt, velocity skew, reel loops ===== */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const root = document.documentElement;

  // 1. Curtain page transition (3 colour bars)
  const cur = document.createElement('div');
  cur.className = 'curtain'; cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<i></i><i></i><i></i><b>Manasvi Mishra</b>';
  document.body.appendChild(cur);
  if (!RM) {
    if (sessionStorage.getItem('mm-cur')) { cur.classList.add('cover'); sessionStorage.removeItem('mm-cur'); }
    requestAnimationFrame(() => requestAnimationFrame(() => { cur.classList.remove('cover'); cur.classList.add('out'); }));
    document.addEventListener('click', ev => {
      const a = ev.target.closest('a[href]');
      if (!a || a.target === '_blank' || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
      ev.preventDefault();
      try { sessionStorage.setItem('mm-cur', '1'); } catch (_) {}
      cur.classList.remove('out'); cur.classList.add('in');
      setTimeout(() => { location.href = u.href; }, 620);
    });
    addEventListener('pageshow', e => { if (e.persisted) { cur.classList.remove('in', 'cover'); cur.classList.add('out'); } });
  }

  // 2. Staggered clip reveals for cards
  const cards = document.querySelectorAll('.tc, .at, .bt, .dsec, .career li, .num, .beats > *');
  cards.forEach(el => el.classList.add('rv'));
  root.classList.add('mo');
  const io = new IntersectionObserver(es => {
    let n = 0;
    es.forEach(en => { if (en.isIntersecting) { en.target.style.setProperty('--d', (n++ % 6) * 80 + 'ms'); en.target.classList.add('on'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  cards.forEach(el => io.observe(el));

  // 3. Headline word rise
  document.querySelectorAll('h1').forEach(h => {
    if (h.dataset.split || RM) return; h.dataset.split = 1;
    const walk = node => [...node.childNodes].forEach(c => {
      if (c.nodeType === 3 && c.textContent.trim()) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => {
          if (!w.trim()) { f.append(w); return; }
          const s = document.createElement('span'); s.className = 'wd'; s.innerHTML = '<span></span>'; s.firstChild.textContent = w; f.append(s);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1) walk(c);
    });
    walk(h);
    h.querySelectorAll('.wd > span').forEach((s, i) => s.style.setProperty('--i', i));
    h.classList.add('wsplit');
  });

  // 4. Reel loops: play only while visible
  const vids = document.querySelectorAll('video.mv');
  const vio = new IntersectionObserver(es => es.forEach(en => {
    const v = en.target;
    if (en.isIntersecting && !RM) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .35 });
  vids.forEach(v => vio.observe(v));

  if (RM) return;

  // 5. 3D tilt + glare on thumbnails
  if (fine) document.querySelectorAll('.tci, .at .ph').forEach(el => {
    el.classList.add('tilt');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg'); el.style.setProperty('--ry', (x * 16).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (x + .5) * 100 + '%'); el.style.setProperty('--gy', (y + .5) * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });

  // 6. Scroll-velocity skew on grids
  const grids = document.querySelectorAll('.tgrid, .wall, .bgrid, #wall');
  let last = scrollY, sk = 0;
  const tick = () => {
    const v = scrollY - last; last = scrollY;
    sk += (Math.max(-6, Math.min(6, v * .12)) - sk) * .12;
    grids.forEach(g => g.style.transform = Math.abs(sk) > .05 ? `skewY(${sk.toFixed(2)}deg)` : '');
    requestAnimationFrame(tick);
  };
  if (grids.length) requestAnimationFrame(tick);

  // 7. Cursor label on cards
  if (fine) {
    const c = document.createElement('div'); c.className = 'cur'; document.body.appendChild(c);
    let tx = 0, ty = 0, cx = 0, cy = 0;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
    const loop = () => { cx += (tx - cx) * .2; cy += (ty - cy) * .2; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener('pointerover', e => {
      const a = e.target.closest('.tc, .at');
      if (a) { c.textContent = a.querySelector('video') || /reel/.test(a.href) ? 'Watch' : 'Open'; c.classList.add('on'); }
      else c.classList.remove('on');
    });
  }
})();

/* top posts filter */
(() => {
  const chips = document.querySelectorAll('[data-tf]'); if (!chips.length) return;
  chips.forEach(ch => ch.addEventListener('click', () => {
    chips.forEach(c => { c.classList.toggle('on', c === ch); c.setAttribute('aria-pressed', c === ch); });
    const f = ch.dataset.tf;
    document.querySelectorAll('.tp').forEach(t => {
      const show = f === 'All' || t.dataset.acct === f;
      t.classList.toggle('hide', !show);
      if (show) { t.classList.remove('on'); requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('on'))); }
    });
  }));
})();

// win wall: count-up + 2 AM hook rotator
(() => {
  const d = document, rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cio = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; cio.unobserve(en.target);
    const el = en.target, txt = el.textContent, m = txt.match(/^([^\d]*)([\d.]+)(.*)$/);
    if (!m || rm) return;
    const end = parseFloat(m[2]), dec = (m[2].split(".")[1] || "").length, t0 = performance.now(), dur = 1400;
    const step = t => { const p = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - p, 3));
      el.textContent = m[1] + v.toFixed(dec) + m[3]; if (p < 1) requestAnimationFrame(step); else el.textContent = txt; };
    requestAnimationFrame(step);
  }), { threshold: .4 });
  d.querySelectorAll("[data-count]").forEach(el => cio.observe(el));
  d.querySelectorAll(".amr").forEach(r => {
    const s = [...r.querySelectorAll(".am")]; let i = 0;
    if (rm || s.length < 2) return;
    setInterval(() => { s[i].classList.remove("on"); i = (i + 1) % s.length; s[i].classList.add("on"); }, 2600);
  });
})();

// motion tiles: type each real script line in, letter by letter, then swap
(() => {
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tiles = [...document.querySelectorAll(".mt[data-lines]")];
  const write = (el, t) => { el.textContent = ""; el.classList.toggle("long", t.length > 42); t.split(" ").forEach((w, j) => { const s = document.createElement("span"); s.className = "ch"; s.textContent = w; s.style.animationDelay = `${j * 70}ms`; el.appendChild(s); el.appendChild(document.createTextNode(" ")); }); };
  const io = new IntersectionObserver(es => es.forEach(en => {
    const t = en.target;
    if (!en.isIntersecting) { clearInterval(t._iv); t._iv = 0; return; }
    if (t._iv) return;
    const lines = t.dataset.lines.split("\u001f"), el = t.querySelector(".mtl"); let i = 0;
    if (rm) return;
    write(el, lines[0]);
    if (lines.length < 2) return;
    t._iv = setInterval(() => { el.classList.add("out"); setTimeout(() => { i = (i + 1) % lines.length; el.classList.remove("out"); write(el, lines[i]); }, 350); }, 2800);
  }), { threshold: .3 });
  tiles.forEach(t => io.observe(t));
})();

// data dashboard count-up + company card spotlight
(() => {
  const d = document, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const run = (el) => {
    const t = el.textContent, m = t.match(/^([^\d]*)([\d,.]+)(.*)$/);
    if (!m || reduced) return;
    const target = parseFloat(m[2].replace(/,/g, "")), dec = (m[2].split(".")[1] || "").length, comma = m[2].includes(",");
    const t0 = performance.now(), dur = 1300;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur), v = target * (1 - Math.pow(1 - p, 3));
      let s = v.toFixed(dec); if (comma) s = Number(s).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      el.textContent = m[1] + s + m[3];
      if (p < 1) requestAnimationFrame(step); else el.textContent = t;
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { run(x.target); io.unobserve(x.target); } }), { threshold: 0.6 });
  d.querySelectorAll("[data-count]").forEach((el) => io.observe(el));
  d.querySelectorAll(".co").forEach((c) => c.addEventListener("pointermove", (ev) => {
    const r = c.getBoundingClientRect(); c.style.setProperty("--mx", `${ev.clientX - r.left}px`); c.style.setProperty("--my", `${ev.clientY - r.top}px`);
  }));
})();
document.querySelectorAll(".hchips").forEach(g=>g.addEventListener("click",ev=>{const b=ev.target.closest(".hchip");if(!b)return;g.querySelectorAll(".hchip").forEach(x=>x.classList.toggle("on",x===b));const m=b.dataset.m;g.parentElement.querySelectorAll(".hl").forEach(c=>c.hidden=m!=="all"&&c.dataset.m!==m)}));
/* ===== arcade: HP bar, achievements, tilt, genre tabs ===== */
(()=>{const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const hp=document.createElement("i");hp.className="hpbar";hp.setAttribute("aria-hidden","true");document.body.appendChild(hp);
const sp=()=>{const d=document.documentElement;hp.style.setProperty("--p",(d.scrollTop/Math.max(1,d.scrollHeight-innerHeight)).toFixed(4))};addEventListener("scroll",sp,{passive:true});sp();
const ACH={"ch-ads":["🎯","Chapter 01 · Ads"],"ch-socials":["📱","Chapter 02 · Socials"],"ch-agency":["🤝","Chapter 03 · Agencies + creators"],wall:["🌀","The work, in 3D"],pages:["📡","1.2M+ followers, live"],genres:["🎮","Genre library unlocked"],engine:["⚙️","38,549 creative pieces"],data:["📈","−94% CPI · Telugu Gulf ad"],boss:["👑","Boss level: PW reels"],gaming:["🕹️","Gaming ads unlocked"]};
const t=document.createElement("div");t.className="ach";t.setAttribute("role","status");t.innerHTML="<i></i><div><b>ACHIEVEMENT UNLOCKED</b><span></span></div>";document.body.appendChild(t);
let tm;const seen=new Set();const show=(k)=>{if(seen.has(k))return;seen.add(k);t.querySelector("i").textContent=ACH[k][0];t.querySelector("span").textContent=ACH[k][1];t.classList.add("on");clearTimeout(tm);tm=setTimeout(()=>t.classList.remove("on"),2600)};
if("IntersectionObserver" in window){const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting)show(x.target.id)}),{threshold:.25});Object.keys(ACH).forEach(k=>{const el=document.getElementById(k);el&&io.observe(el)})}
document.querySelectorAll(".gtabs").forEach(g=>{const grid=g.closest(".genres").querySelector(".ggrid");const apply=m=>{g.querySelectorAll(".gtab").forEach(b=>{const on=b.dataset.g===m;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});grid.querySelectorAll(".gc").forEach(c=>c.hidden=!(m==="all"||c.dataset.mk===m||c.dataset.mk==="both"))};apply(grid.dataset.first);g.addEventListener("click",ev=>{const b=ev.target.closest(".gtab");b&&apply(b.dataset.g)})});
if(!rm&&matchMedia("(hover:hover)").matches)document.querySelectorAll("[data-tilt]").forEach(c=>{c.addEventListener("pointermove",ev=>{const r=c.getBoundingClientRect();c.style.setProperty("--ry",((ev.clientX-r.left)/r.width-.5)*10+"deg");c.style.setProperty("--rx",(.5-(ev.clientY-r.top)/r.height)*10+"deg")});c.addEventListener("pointerleave",()=>{c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg")})});
})();
(()=>{const S=document.querySelector(".w3d");if(!S)return;S.classList.add("js");
const st=S.querySelector("[data-w3s]"),rg=S.querySelector("[data-w3r]"),cards=[...rg.querySelectorAll(".w3c")],rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
let vis=cards,step=10,rot=0,vel=0,drag=false,moved=0,lx=0,hover=false,onscreen=false,lastY=scrollY;
const layout=()=>{vis=cards.filter(c=>!c.hidden);const n=vis.length||1;step=360/n;const cw=parseFloat(getComputedStyle(st).getPropertyValue("--cw"))||200;
const R=Math.max(cw*n/(2*Math.PI)*1.02,cw*1.6);rg.style.setProperty("--R",R+"px");vis.forEach((c,i)=>c.style.setProperty("--a",i*step+"deg"))};
const front=()=>{const n=vis.length;if(!n)return;let k=Math.round(-rot/step)%n;if(k<0)k+=n;vis.forEach((c,i)=>c.classList.toggle("front",i===k))};
const draw=()=>{rg.style.setProperty("--rot",rot+"deg");front()};
S.querySelectorAll(".w3f").forEach(b=>b.addEventListener("click",()=>{S.querySelectorAll(".w3f").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",x===b)});
const g=b.dataset.w3;cards.forEach(c=>c.hidden=!(g==="all"||c.dataset.g===g));rot=0;layout();draw()}));
st.addEventListener("pointerdown",ev=>{drag=true;moved=0;lx=ev.clientX;vel=0;st.classList.add("drag")});
addEventListener("pointermove",ev=>{if(!drag)return;const dx=ev.clientX-lx;lx=ev.clientX;moved+=Math.abs(dx);vel=dx*.18;rot+=vel;draw()});
addEventListener("pointerup",()=>{if(!drag)return;drag=false;st.classList.remove("drag")});
st.addEventListener("click",ev=>{if(moved>6){ev.preventDefault();ev.stopPropagation()}},true);
st.addEventListener("pointerenter",ev=>{if(ev.pointerType==="mouse")hover=true});st.addEventListener("pointerleave",()=>hover=false);
st.addEventListener("keydown",ev=>{if(ev.key==="ArrowRight"||ev.key==="ArrowLeft"){rot+=(ev.key==="ArrowRight"?-step:step);draw();ev.preventDefault()}});
cards.forEach(c=>c.addEventListener("focus",()=>{const i=vis.indexOf(c);if(i>=0){rot=-i*step;draw()}}));
if("IntersectionObserver" in window)new IntersectionObserver(es=>es.forEach(x=>onscreen=x.isIntersecting)).observe(S);else onscreen=true;
addEventListener("scroll",()=>{const dy=scrollY-lastY;lastY=scrollY;if(onscreen&&!rm){vel-=dy*.02}},{passive:true});
addEventListener("resize",()=>{layout();draw()});
const tick=()=>{if(onscreen&&!drag){if(!rm&&!hover)rot-=.08;rot+=vel;vel*=.92;if(Math.abs(vel)<.01)vel=0;draw()}requestAnimationFrame(tick)};
layout();draw();requestAnimationFrame(tick);
})();
(()=>{document.querySelectorAll(".pc").forEach(f=>{const v=f.querySelector("video"),b=f.querySelector(".snd");const t=()=>{const m=!v.muted;document.querySelectorAll(".pc video").forEach(x=>{x.muted=true});document.querySelectorAll(".pc .snd").forEach(x=>x.textContent="🔇");v.muted=m;if(!m){v.play().catch(()=>{});b.textContent="🔊"}};b.addEventListener("click",t);v.addEventListener("click",t)});
const r=document.querySelector("[data-w3r]");if(!r)return;const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
setInterval(()=>{const cs=[...r.querySelectorAll(".w3c:not([hidden])")];const i=cs.findIndex(c=>c.classList.contains("front"));if(i<0)return;const n=cs.length;
cs.forEach((c,k)=>{const v=c.querySelector("video");if(!v)return;const d=Math.min((k-i+n)%n,(i-k+n)%n);if(d<=1&&!rm){if(v.paused){v.preload="auto";v.play().catch(()=>{})}}else if(!v.paused)v.pause()})},400)})();
(()=>{const g=document.querySelector(".tguide");if(!g)return;const L=JSON.parse(g.dataset.lines),N=JSON.parse(g.dataset.names),t=g.querySelector(".tg-t"),nm=g.querySelector(".tg-name"),tx=g.querySelector(".tg-txt"),rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
let cur="",tm,ty;const say=id=>{if(id===cur||!L[id])return;cur=id;const[a,line]=L[id];t.dataset.a=a;nm.textContent=N[a]||"Asta";g.classList.toggle("on",id!=="top");g.classList.remove("hop");void g.offsetWidth;g.classList.add("hop");
clearInterval(ty);if(rm){tx.textContent=line}else{let i=0;tx.textContent="";ty=setInterval(()=>{tx.textContent=line.slice(0,++i);if(i>=line.length)clearInterval(ty)},18)}
g.classList.remove("mute");clearTimeout(tm);tm=setTimeout(()=>g.classList.add("mute"),7000)};
g.querySelector(".tg-body").addEventListener("click",()=>{g.classList.toggle("mute");clearTimeout(tm)});
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting)say(x.target.id)}),{rootMargin:"-45% 0px -50% 0px"});Object.keys(L).map(k=>document.getElementById(k)).filter(Boolean).forEach(el=>io.observe(el));
const away=()=>{const v=[...document.querySelectorAll(".chh,.skills")].some(h=>{const r=h.getBoundingClientRect();return r.bottom>innerHeight*.25&&r.top<innerHeight*.6});g.classList.toggle("away",v)};
addEventListener("scroll",()=>{if(scrollY<200){g.classList.remove("on");cur="top"}away()},{passive:true});
const big=document.querySelector(".skbig .crit");document.querySelectorAll(".sk").forEach(b=>{const on=()=>{big.dataset.a=b.dataset.arm;document.querySelectorAll(".sk").forEach(x=>x.classList.toggle("on",x===b))};b.addEventListener("pointerenter",on);b.addEventListener("focus",on);b.addEventListener("click",on)});
const sg=document.querySelector(".skg");sg&&sg.addEventListener("pointerleave",()=>{big.dataset.a="all";document.querySelectorAll(".sk").forEach(x=>x.classList.remove("on"))});
document.querySelectorAll(".tbig,.thero,.skbig").forEach(el=>{if(!matchMedia("(hover:hover)").matches||rm)return;el.addEventListener("pointermove",ev=>{const r=el.getBoundingClientRect();el.querySelector(".crit").style.transform=`perspective(700px) rotateY(${((ev.clientX-r.left)/r.width-.5)*28}deg) rotateX(${(.5-(ev.clientY-r.top)/r.height)*18}deg)`});el.addEventListener("pointerleave",()=>el.querySelector(".crit").style.transform="")})})();
(()=>{const it=document.getElementById("intro");if(!it)return;let seen=false;try{seen=sessionStorage.getItem("introSeen")==="1"}catch(e){}
if(seen||matchMedia("(prefers-reduced-motion: reduce)").matches||new URLSearchParams(location.search).has("nointro"))return;
const de=document.documentElement;it.classList.add("play");de.classList.add("intro-on");const v=it.querySelector("video");v&&v.play().catch(()=>{});
const end=()=>{if(!it.isConnected)return;it.remove();de.classList.remove("intro-on");try{sessionStorage.setItem("introSeen","1")}catch(e){}dispatchEvent(new Event("introdone"))};
it.addEventListener("click",end);addEventListener("keydown",ev=>{if(ev.key==="Escape"||ev.key===" "||ev.key==="Enter")end()},{once:true});setTimeout(end,5900)})();
(()=>{const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll(".adtabs").forEach(g=>g.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;g.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));const f=b.dataset.f;
document.querySelectorAll("#work .pgrid>.pc").forEach(c=>{c.hidden=!(f==="all"||c.dataset.brand===f)})}));
const st=document.querySelector(".ostage");if(st){const c=st.querySelector(".crit");st.querySelectorAll(".opg").forEach(a=>{const on=()=>{c&&(c.dataset.a=a.dataset.arm)},off=()=>{c&&(c.dataset.a="all")};a.addEventListener("pointerenter",on);a.addEventListener("focus",on);a.addEventListener("pointerleave",off);a.addEventListener("blur",off)})}
const hs=[...document.querySelectorAll(".chh")];if(rm){hs.forEach(h=>h.classList.add("ink"))}else{const ck=()=>{hs.forEach(h=>{if(!h.classList.contains("ink")){const r=h.getBoundingClientRect();if(r.top<innerHeight*.88&&r.bottom>0)h.classList.add("ink")}})};addEventListener("scroll",ck,{passive:true});addEventListener("resize",ck);ck();setTimeout(ck,300)}
if(rm)return;let busy=false;
document.addEventListener("click",ev=>{const a=ev.target.closest('a[href^="#"]');if(!a||busy||ev.metaKey||ev.ctrlKey)return;const id=a.getAttribute("href");if(id.length<2||id==="#top")return;let t;try{t=document.querySelector(id)}catch(_){return}if(!t)return;
ev.preventDefault();busy=true;const lab=a.dataset.turn||(t.querySelector("h2,h3")||{}).textContent||"";const o=document.createElement("div");o.className="turn";o.setAttribute("aria-hidden","true");const oi=document.querySelector(".owl .o-w");o.innerHTML="<i>"+(oi?'<img alt="" src="'+oi.src+'">':"")+"<b></b></i>";o.querySelector("b").textContent=lab.trim().slice(0,48);document.body.append(o);
requestAnimationFrame(()=>requestAnimationFrame(()=>o.classList.add("go")));setTimeout(()=>{t.scrollIntoView({behavior:"instant",block:"start"});try{history.replaceState(null,"",id)}catch(_){}o.classList.add("out")},650);setTimeout(()=>{o.remove();busy=false},1350)},true)})();
(()=>{const st=document.querySelector(".ostage");if(!st)return;const os=[...st.querySelectorAll(".orb")];if(!os.length)return;
const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;let a0=-Math.PI/2,last=performance.now(),hov=false,vis=true;
st.addEventListener("pointerover",e=>{if(e.target.closest(".orb"))hov=true});st.addEventListener("pointerout",e=>{if(e.target.closest(".orb"))hov=false});
st.addEventListener("focusin",()=>hov=true);st.addEventListener("focusout",()=>hov=false);
if("IntersectionObserver" in window)new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(st);
const place=()=>{const W=st.clientWidth,H=st.clientHeight,RX=W*(W<500?.37:.46),RY=H*.15;os.forEach((o,i)=>{const a=a0+i/os.length*Math.PI*2,d=Math.sin(a),x=Math.cos(a)*RX,y=d*RY+H*.2,sc=.66+.28*(d+1)/2;
o.style.transform=`translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(3)})`;o.style.zIndex=d>0?Math.round(6+d*10):Math.round(4+d*3);o.style.opacity=Math.min(1,Math.max(0,(d+.55)/.45)).toFixed(2);o.style.pointerEvents=d<-.3?"none":"";o.classList.toggle("back",d<-.15)})};
const loop=now=>{const dt=Math.min(64,now-last);last=now;if(vis&&!hov&&!rm)a0+=dt*.00016;if(vis)place();requestAnimationFrame(loop)};place();requestAnimationFrame(loop);addEventListener("resize",place)})();
/* statics carousels: drag to scroll + 3D swing by distance from centre */
(()=>{const rows=document.querySelectorAll("[data-sx]");if(!rows.length)return;const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
rows.forEach(r=>{const cards=[...r.children];
const upd=()=>{if(rm)return;const c=r.getBoundingClientRect(),cx=c.left+c.width/2;cards.forEach(k=>{const b=k.getBoundingClientRect(),d=((b.left+b.width/2)-cx)/c.width;k.style.setProperty("--ry",Math.max(-28,Math.min(28,-d*40)).toFixed(1)+"deg");k.classList.toggle("on",Math.abs(d)<.12)})};
let raf=0;const q=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;upd()})};r.addEventListener("scroll",q,{passive:true});addEventListener("resize",q);upd();
let down=false,sx=0,sl=0,moved=0;r.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")return;down=true;moved=0;sx=e.clientX;sl=r.scrollLeft;r.classList.add("drag")});
addEventListener("pointermove",e=>{if(!down)return;const dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));r.scrollLeft=sl-dx});
addEventListener("pointerup",()=>{if(!down)return;down=false;r.classList.remove("drag")});
r.addEventListener("click",e=>{if(moved>6){e.preventDefault();e.stopPropagation()}},true)})})();
