// Soft sky life: denser night stars, a few drifting day clouds.
// game.js paints stars into the sky layer and calls draw() between sky and forest.
(function () {
  const TAU = Math.PI * 2;
  const STAR_COUNT = 36;
  const TWINKLE_COUNT = 8;
  const CLOUD_COUNT = 3;

  const hash = n => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  const CLOUD_TINT = {
    morning: { rgb: '232,240,236', alpha: 0.2 },
    midday: { rgb: '255,255,252', alpha: 0.26 },
    afternoon: { rgb: '255,228,188', alpha: 0.24 },
    evening: { rgb: '255,186,158', alpha: 0.22 }
  };

  function starPos(i, env) {
    const mx = env.moonX;
    const my = env.moonY;
    const mr = env.moonR || 12;
    let x = env.w * (0.04 + hash(i * 17.3 + 2.1) * 0.92);
    let y = env.h * (0.03 + hash(i * 23.7 + 5.4) * 0.28);
    if (Math.hypot(x - mx, y - my) < mr * 2.2) {
      x = (x + env.w * 0.18) % env.w;
      y = Math.min(y + env.h * 0.06, env.h * 0.3);
    }
    return {
      x,
      y,
      r: 0.45 + hash(i * 9.1 + 1.2) * 1.1,
      bright: 0.35 + hash(i * 5.7 + 3.3) * 0.55
    };
  }

  function paintStars(g, env) {
    if (!g || !env || !env.w || !env.h) return;
    for (let i = 0; i < STAR_COUNT; i++) {
      const s = starPos(i, env);
      g.fillStyle = 'rgba(232,238,255,' + s.bright.toFixed(3) + ')';
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, TAU);
      g.fill();
    }
  }

  function drawTwinkles(ctx, t, env) {
    for (let i = 0; i < TWINKLE_COUNT; i++) {
      const idx = Math.floor(hash(i * 41.2 + 8) * STAR_COUNT);
      const s = starPos(idx, env);
      const pulse = 0.45 + 0.55 * Math.sin(t * (0.7 + hash(i + 2) * 1.4) + i * 2.1);
      const a = s.bright * pulse * 0.85;
      ctx.fillStyle = 'rgba(245,248,255,' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * (1.1 + pulse * 0.35), 0, TAU);
      ctx.fill();
    }
  }

  function drawCloudBlob(ctx, cx, cy, scale, tint, seed) {
    const a = tint.alpha;
    ctx.fillStyle = 'rgba(' + tint.rgb + ',' + a.toFixed(3) + ')';
    ctx.beginPath();
    for (let j = 0; j < 5; j++) {
      const ox = (hash(seed + j * 3.1) - 0.5) * scale * 2.4;
      const oy = (hash(seed + j * 5.7) - 0.5) * scale * 0.7;
      const rx = scale * (0.55 + hash(seed + j * 2.2) * 0.55);
      const ry = scale * (0.28 + hash(seed + j * 4.4) * 0.22);
      ctx.moveTo(cx + ox + rx, cy + oy);
      ctx.ellipse(cx + ox, cy + oy, rx, ry, 0, 0, TAU);
    }
    ctx.fill();
  }

  function drawClouds(ctx, t, env) {
    const tint = env.rain ? { rgb: '49,66,83', alpha: 0.42 * env.rain } : CLOUD_TINT[env.mood];
    if (!tint) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, env.w, env.h * 0.38);
    ctx.clip();
    for (let i = 0; i < CLOUD_COUNT; i++) {
      const speed = 3.5 + hash(i * 11.1) * 4.5;
      const base = hash(i * 7.3 + 1) * (env.w + 180);
      const x = ((base + (t + env.cloudDrift) * speed) % (env.w + 220)) - 110;
      const y = env.h * (0.06 + hash(i * 13.9 + 2) * 0.16);
      const scale = env.h * (0.028 + hash(i * 19.1) * 0.022);
      drawCloudBlob(ctx, x, y, scale, tint, i * 50 + 20);
      if (hash(i + 90) > 0.45) {
        drawCloudBlob(ctx, x + scale * 1.6, y + scale * 0.15, scale * 0.72, tint, i * 50 + 40);
      }
    }
    ctx.restore();
  }

  function draw(ctx, t, env) {
    if (!ctx || !env || !env.w || !env.h) return;
    if (env.mood === 'night' && !env.rain) drawTwinkles(ctx, t, env);
    else drawClouds(ctx, t, env);
  }

  window.WildlifeSkyEffects = {
    paintStars,
    draw
  };
})();
