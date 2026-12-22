/* Interactive background on #fx: contour lines like a terrain map.
   The lines drift very slowly and swell up into a hill under the cursor, taking the front project's colour (--glow). */
(() => {
  const canvas = document.getElementById('fx');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  let w = 0, h = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!raf) raf = requestAnimationFrame(frame);
  };

  // Pointer target, an eased copy for fluid movement, and a presence value that fades the hill in and out
  const p = { x: 0, y: 0, tx: 0, ty: 0, on: 0, ton: 0 };
  addEventListener('pointermove', (e) => {
    p.tx = e.clientX; p.ty = e.clientY; p.ton = 1;
    if (!raf) raf = requestAnimationFrame(frame);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { p.ton = 0; });
  addEventListener('blur', () => { p.ton = 0; });

  // Project colour from --glow (set by the deck in main.js), resolved to rgb through a hidden element
  const probe = document.createElement('span'); probe.style.display = 'none'; document.body.append(probe);
  let glow = [192, 88, 122], tick = 0;
  const readGlow = () => {
    probe.style.color = getComputedStyle(root).getPropertyValue('--glow') || '#c0587a';
    const m = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g);
    if (m) glow = m.slice(0, 3).map(Number);
  };
  const base = [120, 138, 170];
  const tint = (t, a) => `rgba(${base[0] + (glow[0] - base[0]) * t | 0},${base[1] + (glow[1] - base[1]) * t | 0},${base[2] + (glow[2] - base[2]) * t | 0},${a})`;

  const draw = (t) => {
    const gap = w < 600 ? 20 : 16, step = 10, R = Math.min(280, w * .3), R2 = R * R;
    ctx.lineWidth = 1;
    for (let y0 = -40; y0 < h + 60; y0 += gap) {
      ctx.beginPath();
      let hot = 0;
      for (let x = -step; x <= w + step; x += step) {
        const terrain = Math.sin(x * .0035 + y0 * .011 + t * .00015) * 26 + Math.cos(x * .0021 - y0 * .007 - t * .0001) * 18;
        const dx = x - p.x, dy = y0 + terrain - p.y, f = Math.exp(-(dx * dx + dy * dy) / R2) * p.on;
        if (f > hot) hot = f;
        const y = y0 + terrain - f * 34;
        x === -step ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = tint(hot, .07 + .3 * hot);
      ctx.stroke();
    }
  };

  let raf = 0;
  const frame = (t) => {
    raf = 0;
    const k = reduce ? 1 : .12;
    p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k;
    p.on += (p.ton - p.on) * (reduce ? 1 : .06);
    if ((tick++ & 7) === 0) readGlow();
    ctx.clearRect(0, 0, w, h);
    draw(reduce ? 0 : t);
    // Keep animating while visible; with reduced motion only redraw on pointer moves
    if (!reduce && !document.hidden) raf = requestAnimationFrame(frame);
  };

  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) raf = requestAnimationFrame(frame); });
  readGlow();
  resize();
})();
