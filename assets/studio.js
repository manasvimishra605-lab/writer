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
