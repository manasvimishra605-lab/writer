(() => {
  const d = document, reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(pointer: fine)").matches;
  d.documentElement.classList.add("js");

  // reveals
  const io = new IntersectionObserver((es) => es.filter((x) => x.isIntersecting).forEach((x, i) => {
    x.target.style.transitionDelay = `${(i % 6) * 70}ms`; x.target.classList.add("in"); io.unobserve(x.target);
  }), { rootMargin: "0px 0px -6% 0px" });
  d.querySelectorAll("[data-reveal], .tile, .case").forEach((el) => io.observe(el));

  // videos: play only in view
  const vio = new IntersectionObserver((es) => es.forEach((x) => {
    const v = x.target;
    if (x.isIntersecting && !reduced) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.2 });
  d.querySelectorAll("video[data-inview]").forEach((v) => vio.observe(v));

  // smooth scroll
  let lenis;
  addEventListener("load", () => {
    if (reduced || !fine || !window.Lenis) return;
    lenis = new window.Lenis({ lerp: 0.11 });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  });

  // nav + floating CTA
  const nav = d.querySelector("[data-nav]"), pill = d.querySelector(".pill"), hero = d.querySelector(".hero, .chero");
  let last = scrollY;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("scrolled", y > 30); nav.classList.toggle("hide", y > last && y > 300); last = y;
    pill && pill.classList.toggle("show", !hero || y > hero.offsetHeight * 0.7);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // rotating language word
  const words = d.querySelectorAll(".rot .w");
  if (words.length > 1 && !reduced) {
    let w = 0;
    setInterval(() => { const prev = words[w]; prev.classList.replace("on", "out"); setTimeout(() => { prev.style.transition = "none"; prev.classList.remove("out"); void prev.offsetWidth; prev.style.transition = ""; }, 850); w = (w + 1) % words.length; words[w].classList.add("on"); }, 2200);
  }

  // filters
  const tiles = [...d.querySelectorAll(".tile")];
  d.querySelectorAll(".filters .f").forEach((b) => b.addEventListener("click", () => {
    d.querySelectorAll(".filters .f").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    tiles.forEach((t) => { t.hidden = b.dataset.f !== "All" && t.dataset.kind !== b.dataset.f; if (!t.hidden) t.classList.add("in"); });
  }));

  // lightbox (media tiles only)
  const lb = d.querySelector("[data-lb]"), dataEl = d.getElementById("feed-data");
  if (lb && dataEl) {
    const items = JSON.parse(dataEl.textContent); let list = [], idx = 0, opener;
    const $ = (s) => lb.querySelector(s);
    const render = () => {
      const it = items[list[idx]];
      $("[data-lb-media]").innerHTML = it.video ? `<video src="${it.video}" poster="${it.poster}" controls autoplay playsinline muted loop></video>` : `<img src="${it.poster}" alt="">`;
      $("[data-lb-res]").textContent = it.res; $("[data-lb-label]").textContent = it.label; $("[data-lb-count]").textContent = `${idx + 1} / ${list.length}`;
    };
    const open = (i) => { list = tiles.filter((t) => !t.hidden && t.tagName === "BUTTON").map((t) => +t.dataset.i); idx = Math.max(0, list.indexOf(i)); opener = d.activeElement; lb.hidden = false; lenis?.stop(); d.body.style.overflow = "hidden"; render(); $("[data-lb-close]").focus(); };
    const close = () => { lb.hidden = true; $("[data-lb-media]").innerHTML = ""; lenis?.start(); d.body.style.overflow = ""; opener?.focus(); };
    const go = (n) => { idx = (idx + n + list.length) % list.length; render(); };
    tiles.filter((t) => t.tagName === "BUTTON").forEach((t) => t.addEventListener("click", () => open(+t.dataset.i)));
    $("[data-lb-close]").onclick = close; $("[data-lb-prev]").onclick = () => go(-1); $("[data-lb-next]").onclick = () => go(1);
    lb.addEventListener("click", (ev) => { if (ev.target === lb) close(); });
    addEventListener("keydown", (ev) => {
      if (lb.hidden) return;
      if (ev.key === "Escape") close(); if (ev.key === "ArrowRight") go(1); if (ev.key === "ArrowLeft") go(-1);
      if (ev.key === "Tab") { const f = [...lb.querySelectorAll("button, video")]; const a = f[0], z = f[f.length - 1];
        if (ev.shiftKey && d.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && d.activeElement === z) { ev.preventDefault(); a.focus(); } }
    });
    let sx = null;
    lb.addEventListener("touchstart", (ev) => (sx = ev.touches[0].clientX), { passive: true });
    lb.addEventListener("touchend", (ev) => { if (sx == null) return; const dx = ev.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); sx = null; });
  }

  // drag strip
  d.querySelectorAll("[data-drag]").forEach((el) => {
    let down = false, x0 = 0, s0 = 0;
    el.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; x0 = e.clientX; s0 = el.scrollLeft; });
    addEventListener("pointermove", (e) => { if (down) el.scrollLeft = s0 - (e.clientX - x0); });
    addEventListener("pointerup", () => (down = false));
  });

  // cursor + magnetic
  if (fine) {
    const cur = d.querySelector(".cursor"), lab = cur.querySelector("b"); let x = -200, y = -200, cx = x, cy = y, mag = null;
    addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      const t = e.target.closest?.("[data-cursor]"); cur.classList.toggle("on", !!t); if (t) lab.textContent = t.dataset.cursor;
      if (reduced) return;
      const m = e.target.closest?.("[data-magnetic]"); if (mag && mag !== m) mag.style.transform = ""; mag = m;
      if (m) { const r = m.getBoundingClientRect(), c = (v) => Math.max(-8, Math.min(8, v)); m.style.transform = `translate(${c((x - r.left - r.width / 2) * .25)}px,${c((y - r.top - r.height / 2) * .35)}px)`; }
    }, { passive: true });
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  }
})();
