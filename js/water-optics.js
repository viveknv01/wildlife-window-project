// Close-look pool details. Leaves and surface ripples are drawn only through
// binoculars or the camera (the same magnified pass as binocular-only wildlife).
(function () {
  const TAU = Math.PI * 2;
  const LEAF_COUNT = 3;
  const LEAF_COLORS = ['#7a6a3f', '#8d7b4a', '#5d5233', '#9aa35e'];
  const MAX_RIPPLES = 8;
  const MAX_AMBIENT = 4;
  let ripples = [];
  let ambientWait = 1.4;

  const hash = n => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  function reset() {
    ripples = [];
    ambientWait = 1.4;
  }

  function spawnRipple(x, y, env, opts) {
    const ambient = !!(opts && opts.ambient);
    if (ambient && ripples.filter(r => r.ambient).length >= MAX_AMBIENT) return;
    if (ripples.length >= MAX_RIPPLES) ripples.shift();
    const h = env && env.h ? env.h : 600;
    ripples.push({
      x,
      y,
      age: 0,
      life: (opts && opts.life) || 2.8,
      maxRx: (opts && opts.maxRx) || h * 0.042,
      ambient
    });
  }

  function pickWaterPoint(env, seed) {
    for (let i = 0; i < 14; i++) {
      const x = env.w * (0.54 + hash(seed + i * 3.1) * 0.4);
      const shore = env.shoreYAt(x);
      const y = shore + env.h * (0.028 + hash(seed + i * 5.7) * 0.11);
      if (y < env.h * 0.985 && env.inPaintedWater(x, y)) return { x, y };
    }
    return { x: env.w * 0.78, y: Math.min(env.h * 0.9, env.shoreYAt(env.w * 0.78) + env.h * 0.05) };
  }

  function tick(dt, t, env) {
    if (!env || !env.w || !env.h) return;
    ambientWait -= dt;
    if (ambientWait <= 0) {
      const p = pickWaterPoint(env, t * 19 + 41);
      spawnRipple(p.x, p.y, env, {
        ambient: true,
        life: 2.9 + hash(t * 2.1) * 0.6,
        maxRx: env.h * (0.028 + hash(t + 8) * 0.022)
      });
      ambientWait = 2.6 + hash(t * 3.3) * 2.4;
    }
    for (const r of ripples) r.age += dt;
    ripples = ripples.filter(r => r.age < r.life);
  }

  function noteDrink(x, y, env) {
    spawnRipple(x, y, env, {
      ambient: false,
      life: 2.6,
      maxRx: (env && env.h ? env.h : 600) * 0.05
    });
  }

  function leafAt(env, t, i) {
    const seed = 1200 + i * 19;
    const span = env.w * 0.34;
    const speed = 5.5 + hash(seed + 2) * 5;
    const x = env.w * 0.54 + ((hash(seed + 1) * span + t * speed) % span);
    const shore = env.shoreYAt(x);
    const bob = Math.sin(t * 0.42 + i * 1.6) * 1.5;
    const y = shore + env.h * (0.032 + hash(seed + 3) * 0.09) + bob;
    return {
      x,
      y,
      rot: hash(seed + 4) * TAU + Math.sin(t * 0.2 + i) * 0.35,
      len: 3.1 + hash(seed + 5) * 2.3,
      color: LEAF_COLORS[i % LEAF_COLORS.length]
    };
  }

  function draw(ctx, t, env) {
    if (!ctx || !env || !env.w) return;
    ctx.save();
    ctx.beginPath();
    env.tracePondShore(ctx, 0);
    ctx.clip();

    ctx.lineCap = 'round';
    for (const r of ripples) {
      const u = r.age / r.life;
      const rx = r.maxRx * (0.2 + 0.8 * u);
      const ry = rx * 0.26;
      const alpha = (1 - u) * (r.ambient ? 0.26 : 0.4);
      ctx.strokeStyle = 'rgba(232,240,228,' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y + Math.sin(t * 0.6 + r.x * 0.01) * 0.6, rx, ry, 0, 0, TAU);
      ctx.stroke();
    }

    for (let i = 0; i < LEAF_COUNT; i++) {
      const leaf = leafAt(env, t, i);
      if (!env.inPaintedWater(leaf.x, leaf.y)) continue;
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rot);
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = leaf.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.len, leaf.len * 0.36, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(36,32,22,0.4)';
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(-leaf.len * 0.72, 0);
      ctx.lineTo(leaf.len * 0.72, 0);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  window.WildlifeWaterOptics = { reset, tick, draw, noteDrink };
})();
