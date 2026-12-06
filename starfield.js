(function () {
  "use strict";
  const canvas = document.getElementById("starfield");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  const STAR_COLORS = ["255,255,252", "255,255,252", "255,255,252", "213,165,227", "213,165,227", "243,255,151"];
  const COMET_COLORS = ["243,255,151", "135,92,255", "213,165,227"];
  const ANGLE = -32 * Math.PI / 180; 
  const DX = Math.cos(ANGLE), DY = Math.sin(ANGLE);
  let W = 0, H = 0, stars = [], comets = [], nextComet = 0, raf = 0, last = 0, running = true;
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const count = Math.round(Math.min(220, (W * H) / 7500));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() < .88 ? .4 + Math.random() * .7 : 1 + Math.random() * .7,
      c: STAR_COLORS[(Math.random() * STAR_COLORS.length) | 0],
      base: .28 + Math.random() * .5,
      tw: .6 + Math.random() * 1.2,      
      ph: Math.random() * Math.PI * 2
    }));
    if (still || !running) draw(0);
  }

  function spawnComet(now) {
    const startX = Math.random() * W * .9 - W * .2;
    const startY = H * (.45 + Math.random() * .7);
    comets.push({
      x: startX, y: startY,
      speed: 260 + Math.random() * 240,   
      len: 110 + Math.random() * 120,
      c: COMET_COLORS[(Math.random() * COMET_COLORS.length) | 0],
      born: now, life: 2200 + Math.random() * 1600
    });
    nextComet = now + 2800 + Math.random() * 4600;
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const a = still ? s.base : s.base * (.55 + .45 * Math.sin(now / 1000 * s.tw + s.ph));
      ctx.fillStyle = `rgba(${s.c},${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    if (still) return;
    for (let i = comets.length - 1; i >= 0; i--) {
      const c = comets[i], t = now - c.born;
      if (t > c.life) { comets.splice(i, 1); continue; }
      const p = t / c.life;
      const fade = p < .15 ? p / .15 : p > .75 ? (1 - p) / .25 : 1;
      const hx = c.x + DX * c.speed * t / 1000, hy = c.y + DY * c.speed * t / 1000;
      const tx = hx - DX * c.len, ty = hy - DY * c.len;
      const g = ctx.createLinearGradient(tx, ty, hx, hy);
      g.addColorStop(0, `rgba(${c.c},0)`);
      g.addColorStop(1, `rgba(${c.c},${(.75 * fade).toFixed(3)})`);
      ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.fillStyle = `rgba(255,255,252,${(.9 * fade).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(hx, hy, 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }

  function frame(now) {
    raf = 0;
    if (!running) return;
    if (now - last >= 33) {
      last = now;
      if (now >= nextComet && comets.length < 2) spawnComet(now);
      draw(now);
    }
    raf = requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize);
  if (still) return;
  nextComet = performance.now() + 900;
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running && !raf) raf = requestAnimationFrame(frame);
  });
  raf = requestAnimationFrame(frame);
})();