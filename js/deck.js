/**
 * Fullscreen mobile scrubbed-parallax vertical swipe deck + CountUp + Confetti.
 */

export function launchConfetti(count = 46) {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = window.innerWidth;
  const H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const colors = ["#D65742", "#C88A3B", "#4E7B6B", "#E8997A", "#394B63"];
  const bits = Array.from({ length: count }, () => ({
    x: W * (0.2 + Math.random() * 0.6),
    y: H * (0.25 + Math.random() * 0.2),
    vx: (Math.random() - 0.5) * 9,
    vy: -4 - Math.random() * 7,
    w: 6 + Math.random() * 6,
    h: 4 + Math.random() * 4,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.22,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 1,
  }));

  let frame = 0;
  function tick() {
    ctx.clearRect(0, 0, W, H);
    let alive = false;
    for (const b of bits) {
      b.x += b.vx; b.y += b.vy; b.vy += 0.28; b.rot += b.vr; b.life -= 0.015;
      if (b.life > 0 && b.y < H + 30) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillStyle = b.color;
        ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
      }
    }
    if (alive && ++frame < 110) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, W, H);
  }
  requestAnimationFrame(tick);
}

export function animateCountUps(slideEl) {
  slideEl.querySelectorAll("[data-countup]").forEach((el) => {
    const target = Number(el.dataset.countup || 0);
    const suffix = el.dataset.suffix || "";
    const dur = 820;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString("zh-CN") + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

function applyParallax(slide, offsetPx) {
  slide.querySelectorAll("[data-parallax]").forEach((el) => {
    const depth = el.dataset.parallax;
    const mult = depth === "bg" ? 0.32 : depth === "fg" ? 1.35 : 1.0;
    el.style.transform = `translate3d(0, ${(offsetPx * (mult - 1)).toFixed(1)}px, 0)`;
  });
}

function resetParallax(slide) {
  slide.querySelectorAll("[data-parallax]").forEach((el) => {
    el.style.transform = "";
  });
}


export function createDeck({ stage, barsEl, chapterEl, hintEl, slides, onActivate }) {
  let index = 0;
  let dragging = false;
  let startY = 0;
  let startX = 0;
  let startT = 0;
  let lastDy = 0;
  let wheelLock = false;
  const total = slides.length;

  barsEl.innerHTML = slides
    .map((_, i) => `<button class="progress-seg" data-go="${i}" aria-label="第 ${i + 1} 页"></button>`)
    .join("");
  const segs = Array.from(barsEl.querySelectorAll(".progress-seg"));
  segs.forEach((b) => b.addEventListener("click", () => goTo(Number(b.dataset.go))));

  function updateClasses() {
    slides.forEach((s, i) => {
      s.classList.remove("is-active", "is-prev", "is-next", "is-dragging");
      s.style.transform = "";
      s.style.opacity = "";
      resetParallax(s);
      if (i === index) s.classList.add("is-active");
      else if (i < index) s.classList.add("is-prev");
      else s.classList.add("is-next");
    });
    segs.forEach((b, i) => {
      b.classList.toggle("is-done", i < index);
      b.classList.toggle("is-now", i === index);
    });
    chapterEl.textContent = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    const active = slides[index];
    document.body.classList.toggle("on-night", active.classList.contains("slide-night"));
    hintEl.classList.toggle("hidden", index === total - 1 || active.dataset.hideHint === "1");
    animateCountUps(active);
    if (onActivate) onActivate(index, active);
  }

  function goTo(next) {
    const clamped = Math.max(0, Math.min(total - 1, next));
    if (clamped === index) { updateClasses(); return; }
    index = clamped;
    updateClasses();
  }

  const isInteractive = (target) => !!target.closest("button, a, input, [data-interactive]");

  stage.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1 || isInteractive(e.target)) return;
    dragging = true;
    startY = e.touches[0].clientY;
    startX = e.touches[0].clientX;
    startT = performance.now();
    lastDy = 0;
  }, { passive: true });

  stage.addEventListener("touchmove", (e) => {
    if (!dragging || e.touches.length !== 1) return;
    const dy = e.touches[0].clientY - startY;
    const dx = e.touches[0].clientX - startX;
    if (Math.abs(dx) > Math.abs(dy) * 1.4 && Math.abs(dy) < 18) return;
    e.preventDefault();
    lastDy = dy;
    const H = stage.clientHeight || window.innerHeight;
    const cur = slides[index];
    const edge = (dy > 0 && index === 0) || (dy < 0 && index === total - 1);
    const damped = edge ? dy * 0.25 : dy;
    const ratio = Math.min(1, Math.abs(damped) / H);

    cur.classList.add("is-dragging");
    cur.style.transform = `translate3d(0, ${damped.toFixed(1)}px, 0) scale(${(1 - ratio * 0.04).toFixed(3)})`;
    cur.style.opacity = String((1 - ratio * 0.35).toFixed(3));
    applyParallax(cur, damped);

    const adjIdx = damped < 0 ? index + 1 : index - 1;
    if (adjIdx >= 0 && adjIdx < total) {
      const adj = slides[adjIdx];
      adj.classList.add("is-dragging");
      const base = damped < 0 ? H : -H;
      adj.style.transform = `translate3d(0, ${(base + damped).toFixed(1)}px, 0)`;
      adj.style.opacity = String(Math.min(1, 0.25 + ratio * 0.85).toFixed(3));
      applyParallax(adj, damped * 0.6);
    }
  }, { passive: false });

  stage.addEventListener("touchend", () => {
    if (!dragging) return;
    dragging = false;
    const H = stage.clientHeight || window.innerHeight;
    const dt = Math.max(16, performance.now() - startT);
    const vel = Math.abs(lastDy) / dt;
    const shouldMove = Math.abs(lastDy) > H * 0.14 || (vel > 0.35 && Math.abs(lastDy) > 28);
    if (shouldMove && lastDy < 0 && index < total - 1) goTo(index + 1);
    else if (shouldMove && lastDy > 0 && index > 0) goTo(index - 1);
    else updateClasses();
  }, { passive: true });

  stage.addEventListener("wheel", (e) => {
    if (wheelLock || Math.abs(e.deltaY) < 24) return;
    wheelLock = true;
    goTo(index + (e.deltaY > 0 ? 1 : -1));
    setTimeout(() => { wheelLock = false; }, 520);
  }, { passive: true });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); goTo(index + 1); }
    else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); goTo(index - 1); }
  });

  updateClasses();
  return { goTo, next: () => goTo(index + 1), getIndex: () => index };
}
