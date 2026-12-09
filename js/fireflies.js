// Night fireflies: blinking dots only. No body, no flame, no flee.
// game.js owns spawning and the night check; this file moves and draws them.
(function () {
  const TAU = Math.PI * 2;

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function makeOne(spec, env, i, n) {
    const w = env.w;
    const h = env.h;
    const spread = env.event ? Math.min(w, h) * 0.16 : Math.min(w, h) * 0.08;
    const cx = env.cx != null ? env.cx : w * (0.28 + Math.random() * 0.4);
    const cy = env.cy != null ? env.cy : h * (0.64 + Math.random() * 0.1);
    const ang = Math.random() * TAU;
    const dist = Math.random() * spread;
    const x = clamp(cx + Math.cos(ang) * dist + (i - (n - 1) / 2) * 10, w * 0.1, w * 0.88);
    const y = clamp(cy + Math.sin(ang) * dist * 0.55, h * 0.58, h * 0.78);
    return {
      name: spec.name || 'Firefly',
      kind: 'firefly',
      rarity: spec.rarity || 'Common',
      color: '#dce7a4',
      nightOnly: true,
      phase: Math.random() * TAU,
      blink: 0.7 + Math.random() * 1.5,
      x: x,
      y: y,
      homeX: x,
      homeY: y,
      tx: x,
      ty: y,
      speed: 7 + Math.random() * 6,
      scale: 1,
      dir: 1,
      alpha: 1,
      age: 0,
      moving: false,
      state: 'drift',
      isEvent: !!env.event,
      eventName: env.eventName || undefined,
      leaveAt: env.elapsed == null ? null : env.elapsed + (env.stay || (env.event ? 26 : 18))
    };
  }

  function make(count, env) {
    const spec = env.spec || { name: 'Firefly', rarity: env.event ? 'Rare' : 'Common' };
    const list = [];
    for (let i = 0; i < count; i++) list.push(makeOne(spec, env, i, count));
    return list;
  }

  function pickTarget(a, w, h) {
    a.tx = clamp(a.homeX + (Math.random() - 0.5) * w * 0.08, w * 0.08, w * 0.9);
    a.ty = clamp(a.homeY + (Math.random() - 0.5) * h * 0.05, h * 0.58, h * 0.78);
    if (a.tx > w * 0.62 && a.ty > h * 0.76) a.ty = h * 0.72;
  }

  function update(a, dt, env) {
    if (!env.night && !env.allowDay) {
      a.alpha = (a.alpha == null ? 1 : a.alpha) - dt * 0.7;
      if (a.alpha <= 0) a.gone = true;
      return;
    }
    a.alpha = 1;
    if (a.leaveAt != null && env.elapsed >= a.leaveAt) {
      a.alpha -= dt * 0.45;
      if (a.alpha <= 0) a.gone = true;
      return;
    }
    if (Math.hypot(a.tx - a.x, a.ty - a.y) < 6) pickTarget(a, env.w, env.h);
    const dx = a.tx - a.x;
    const dy = a.ty - a.y;
    const dist = Math.hypot(dx, dy) || 1;
    const step = Math.min(dist, a.speed * dt);
    a.x += dx / dist * step;
    a.y += dy / dist * step;
    a.moving = step > 0.2;
    if (a.isEvent) {
      a.homeX += Math.sin(env.elapsed * 0.15 + a.phase) * dt * 10;
      a.homeX = clamp(a.homeX, env.w * 0.16, env.w * 0.78);
    }
  }

  function draw(ctx, a, t, throughLens) {
    const wave = 0.5 + 0.5 * Math.sin(t * a.blink * 2.6 + a.phase);
    const on = wave > 0.62 ? (wave - 0.62) / 0.38 : 0;
    if (on < 0.05) return;
    const r = (throughLens ? 2.05 : 1.45);
    ctx.save();
    ctx.globalAlpha = on * (a.alpha == null ? 1 : a.alpha);
    ctx.fillStyle = '#e7f0b4';
    ctx.beginPath();
    ctx.arc(a.x, a.y, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  window.WildlifeFireflies = { make, update, draw };
})();
