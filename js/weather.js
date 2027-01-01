// Weather is advanced once per frame. All views, including PNG redraws, sample the same instant.
(function () {
  const types = [
    { name: 'Windy', rarity: 'Rare', weight: 4, day: '#719985', night: '#214568' },
    { name: 'Mist', rarity: 'Rare', weight: 4, day: '#dce9df', night: '#668cab' },
    { name: 'Rain', rarity: 'Very rare', weight: 1.5, day: '#29465b', night: '#0a1c36' },
    { name: 'Storm', rarity: 'Very rare', weight: 0.5, day: '#152538', night: '#050d20' }
  ];
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const fract = x => x - Math.floor(x);
  const hash = i => fract(Math.sin(i * 127.1 + 311.7) * 43758.5453);
  const tau = Math.PI * 2;
  const seeds = Array.from({ length: 420 }, (_, i) => ({
    x: hash(i), y: hash(i + 400), z: hash(i + 800), w: hash(i + 1200)
  }));

  function drawWindLeaf(g, x, y, rx, ry, rot, col) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(-rx, 0);
    g.quadraticCurveTo(0, -ry * 1.35, rx, 0);
    g.quadraticCurveTo(0, ry * 1.15, -rx, 0);
    g.fill();
    g.restore();
  }

  function draw(g, w, h, weather, night) {
    const { type, age, strength } = weather;
    if (!strength) return;
    const storm = type.name === 'Storm';
    const color = night ? type.night : type.day;
    g.save();
    g.fillStyle = color;
    g.globalAlpha = strength * (storm ? 0.44 : weather.wet ? 0.25 : type.name === 'Windy' ? 0.06 : 0.12);
    g.fillRect(0, 0, w, h);

    if (type.name === 'Mist') {
      for (let i = 0; i < 5; i++) {
        const y = h * (0.24 + i * 0.145 + Math.sin(age * 0.12 + i) * 0.04);
        const fog = g.createLinearGradient(0, y - h * 0.19, 0, y + h * 0.19);
        fog.addColorStop(0, color + '00');
        fog.addColorStop(0.5, color);
        fog.addColorStop(1, color + '00');
        g.globalAlpha = strength * (0.54 - i * 0.085);
        g.fillStyle = fog;
        g.beginPath();
        g.ellipse(w * (0.5 + Math.sin(age * 0.09 + i * 3) * 0.25), y, w, h * 0.19, i % 2 ? 0.03 : -0.03, 0, tau);
        g.fill();
      }
    } else if (weather.wet) {
      // Top overcast mist so raindrops emerge from clouds rather than empty sky
      const topMist = g.createLinearGradient(0, 0, 0, h * 0.42);
      topMist.addColorStop(0, night ? 'rgba(8,20,36,0.55)' : 'rgba(38,58,72,0.42)');
      topMist.addColorStop(1, 'rgba(20,36,48,0)');
      g.globalAlpha = strength;
      g.fillStyle = topMist;
      g.fillRect(0, 0, w, h * 0.42);

      // Three depth layers of rain: fine far curtain, mid drops, and fast near streaks
      const slant = storm ? 0.26 + Math.sin(age * 1.6) * 0.05 : 0.11 + Math.sin(age * 0.9) * 0.02;
      const baseCount = Math.min(420, Math.ceil(w * h / 680));
      const layers = storm
        ? [
          { n: Math.floor(baseCount * 0.48), spd: 1.35, len: 0.024, lw: 0.65, a: 0.16, off: 0 },
          { n: Math.floor(baseCount * 0.34), spd: 1.85, len: 0.038, lw: 0.95, a: 0.28, off: 140 },
          { n: Math.floor(baseCount * 0.18), spd: 2.35, len: 0.052, lw: 1.25, a: 0.38, off: 280 }
        ]
        : [
          { n: Math.floor(baseCount * 0.28), spd: 1.05, len: 0.020, lw: 0.6, a: 0.15, off: 0 },
          { n: Math.floor(baseCount * 0.20), spd: 1.42, len: 0.030, lw: 0.85, a: 0.26, off: 140 },
          { n: Math.floor(baseCount * 0.10), spd: 1.78, len: 0.040, lw: 1.05, a: 0.32, off: 280 }
        ];
      g.strokeStyle = night ? '#b8dcfa' : '#dceff8';
      g.lineCap = 'round';
      for (const L of layers) {
        g.globalAlpha = strength * L.a;
        g.lineWidth = L.lw;
        g.beginPath();
        for (let i = 0; i < L.n; i++) {
          const p = seeds[(L.off + i) % seeds.length];
          const fall = fract(p.y + age * L.spd * (0.85 + p.z * 0.45));
          const x = (fract(p.x + fall * slant * 0.65 + p.w * 0.07) * 1.16 - 0.08) * w;
          const y = (fall * 1.14 - 0.10) * h;
          const len = h * L.len * (0.75 + p.z * 0.55);
          g.moveTo(x, y);
          g.lineTo(x + len * slant, y + len);
        }
        g.stroke();
      }

      // Tiny ground-splash ticks across the clearing grass (left of the pool)
      g.strokeStyle = night ? 'rgba(180,218,248,0.45)' : 'rgba(224,244,252,0.52)';
      g.lineWidth = 0.85;
      g.beginPath();
      const splashCount = storm ? 34 : 18;
      for (let i = 0; i < splashCount; i++) {
        const p = seeds[i + 60];
        const cycle = fract(age * (2.6 + p.z * 1.4) + p.w * 3.7);
        if (cycle > 0.38) continue;
        const u = cycle / 0.38;
        const sx = w * (0.04 + p.x * 0.90);
        const sy = h * (0.63 + p.y * 0.22);
        if (sx > w * 0.48 && sy > h * 0.75) continue;
        const sp = (1.5 + p.z * 2.5) * u;
        const lift = (1 - u) * (2.2 + (storm ? 1.4 : 0.6));
        g.moveTo(sx - sp * 0.3, sy);
        g.lineTo(sx - sp, sy - lift);
        g.moveTo(sx + sp * 0.3, sy);
        g.lineTo(sx + sp, sy - lift);
      }
      g.stroke();

      // Low wet mist clinging to the clearing floor during rain
      const groundMist = g.createLinearGradient(0, h * 0.58, 0, h * 0.86);
      groundMist.addColorStop(0, 'rgba(160,195,210,0)');
      groundMist.addColorStop(0.55, night ? 'rgba(70,110,145,0.14)' : 'rgba(185,215,225,0.16)');
      groundMist.addColorStop(1, 'rgba(160,195,210,0)');
      g.globalAlpha = strength * (storm ? 0.95 : 0.7);
      g.fillStyle = groundMist;
      g.fillRect(0, h * 0.58, w, h * 0.28);

      // One soft pulse per distant lightning strike, never a sequence of strobes.
      if (storm && !(reduced && reduced.matches)) {
        const pulse = Math.max(0, 1 - Math.abs(age % 12 - 4) / 0.42);
        g.globalAlpha = strength * pulse * pulse * 0.38;
        g.fillStyle = '#f5f8ff';
        g.fillRect(0, 0, w, h);
      }
    } else {
      // Windy: gusts come in waves rather than constant flying leaves.
      const gustWave = 0.5 + 0.5 * Math.sin(age * 1.15) * Math.cos(age * 0.47);
      // Faint wind-borne pollen / dust wisps sweeping low across the glade during gusts
      g.strokeStyle = night ? 'rgba(130,185,195,0.16)' : 'rgba(235,245,215,0.20)';
      g.lineCap = 'round';
      g.lineWidth = 1.1;
      g.globalAlpha = strength * (0.35 + 0.65 * gustWave);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const p = seeds[i + 200];
        const phase = fract(age * (0.28 + p.z * 0.14) + p.x);
        if (phase > 0.55) continue;
        const u = phase / 0.55;
        const x = (u * 1.2 - 0.1) * w;
        const y = h * (0.32 + p.y * 0.46) + Math.sin(u * tau + i) * 6;
        const len = w * (0.06 + p.z * 0.05) * Math.sin(u * Math.PI);
        g.moveTo(x, y);
        g.quadraticCurveTo(x + len * 0.5, y - 3, x + len, y + 1);
      }
      g.stroke();

      // Ground-level dry leaves skittering across the grass, plus an occasional loose leaf on a gust
      for (let i = 0; i < 10; i++) {
        const p = seeds[i];
        const period = 4.5 + p.w * 4.5;
        const windowLen = 1.6 + p.z * 1.1;
        const local = (age + p.x * 11) % period;
        if (local > windowLen) continue;
        const u = local / windowLen;
        const env = Math.sin(u * Math.PI);
        const groundLeaf = i < 8;
        const startX = ((p.x * 0.85 + Math.floor((age + p.x * 11) / period) * 0.23) % 0.85) * w;
        const travel = w * (groundLeaf ? 0.18 + p.z * 0.16 : 0.28 + p.z * 0.22);
        const x = startX + u * travel;
        const baseY = groundLeaf
          ? h * (0.64 + p.y * 0.18)
          : h * (0.24 + p.y * 0.34);
        if (groundLeaf && x > w * 0.47 && baseY > h * 0.74) continue;
        const hop = groundLeaf
          ? -Math.abs(Math.sin(u * Math.PI * (2 + (i % 2)))) * (3 + p.z * 5)
          : Math.sin(u * tau + i) * 8 + u * h * 0.06;
        const y = baseY + hop;
        const col = night
          ? (i % 2 ? '#4d7f7c' : '#3a6266')
          : (i % 3 === 0 ? '#8d7b4a' : i % 3 === 1 ? '#97ab43' : '#7a6a3f');
        g.globalAlpha = strength * env * (groundLeaf ? 0.82 : 0.68);
        drawWindLeaf(g, x, y, 2.6 + p.z * 2.2, 1.2 + p.w * 0.8, u * (groundLeaf ? 4.2 : 6.5) + i, col);
      }
    }
    g.restore();
  }

  // The caller has already clipped to the real shoreline.
  function ripples(g, w, h, weather) {
    const storm = weather.type.name === 'Storm';
    const count = storm ? 54 : 26;
    g.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const p = seeds[i];
      const phase = fract(weather.age * (1.25 + p.z * 0.85) + p.x);
      const rx = 2 + phase * (storm ? 16 : 11);
      const ry = rx * 0.22;
      const cx = w * (0.50 + p.x * 0.48);
      const cy = h * (0.76 + p.y * 0.22);
      const alpha = weather.strength * (1 - phase) * (storm ? 0.62 : 0.48);
      g.strokeStyle = '#d4f0f7';
      g.lineWidth = storm ? 1.05 : 0.85;
      g.globalAlpha = alpha;
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, tau);
      g.stroke();
      // Tiny upward droplet crown right as the raindrop hits the water
      if (phase < 0.22) {
        const crown = (1 - phase / 0.22) * (storm ? 4.2 : 2.6);
        g.fillStyle = '#eafaff';
        g.globalAlpha = alpha * 1.15;
        g.beginPath();
        g.arc(cx, cy - crown, storm ? 1.05 : 0.8, 0, tau);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  window.WildlifeWeather = { types, draw, ripples };
})();
