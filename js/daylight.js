// Clock, URL time override, and window-light palettes.
// Does not store anything. Animal behaviour is unchanged.
(function () {
  const MORNING_START = 8 * 60 + 15;
  const MIDDAY_START = 11 * 60;
  const AFTERNOON_START = 16 * 60;
  const EVENING_START = 18 * 60;
  const NIGHT_START = 20 * 60 + 15;

  const timeParam = (new URLSearchParams(location.search).get('time') || '').trim();
  const timeMatch = /^(\d{1,2}):(\d{2})$/.exec(timeParam);
  let timeOverride = null;
  if (timeMatch) {
    const hh = parseInt(timeMatch[1], 10);
    const mm = parseInt(timeMatch[2], 10);
    if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) timeOverride = { hh, mm };
  }

  const palettes = {
    morning: {
      sky: ['#a7c3b3', '#cfd9b6', '#9fb78f'],
      sunX: 0.76,
      sunY: 0.17,
      glow: [
        [0, 'rgba(252,240,196,0.75)'],
        [0.35, 'rgba(248,234,184,0.28)'],
        [1, 'rgba(246,233,184,0)']
      ],
      haze: [
        [0, 'rgba(214,224,196,0)'],
        [0.55, 'rgba(214,224,196,0.36)'],
        [1, 'rgba(214,224,196,0)']
      ],
      shaftRgb: '240,230,170',
      shaftAlpha: 0.11,
      shaftWave: 0.035,
      wash: null,
      mote: 'rgba(250,244,205,0.55)'
    },
    midday: {
      sky: ['#8eb8d4', '#d5e8c8', '#a8c47a'],
      sunX: 0.62,
      sunY: 0.10,
      glow: [
        [0, 'rgba(255,252,230,0.88)'],
        [0.32, 'rgba(255,248,210,0.22)'],
        [1, 'rgba(255,248,210,0)']
      ],
      haze: [
        [0, 'rgba(220,230,210,0)'],
        [0.55, 'rgba(220,230,210,0.16)'],
        [1, 'rgba(220,230,210,0)']
      ],
      shaftRgb: '255,246,200',
      shaftAlpha: 0.16,
      shaftWave: 0.04,
      wash: null,
      mote: 'rgba(255,250,220,0.5)'
    },
    afternoon: {
      sky: ['#c4b48a', '#e2c992', '#b89a62'],
      sunX: 0.82,
      sunY: 0.20,
      glow: [
        [0, 'rgba(255,214,140,0.72)'],
        [0.38, 'rgba(240,190,110,0.26)'],
        [1, 'rgba(240,190,110,0)']
      ],
      haze: [
        [0, 'rgba(230,210,160,0)'],
        [0.55, 'rgba(230,210,160,0.28)'],
        [1, 'rgba(230,210,160,0)']
      ],
      shaftRgb: '255,210,140',
      shaftAlpha: 0.12,
      shaftWave: 0.03,
      wash: 'rgba(255,176,80,0.05)',
      mote: 'rgba(255,230,180,0.5)'
    },
    evening: {
      sky: ['#c9896a', '#e8b07a', '#8a6a58'],
      sunX: 0.88,
      sunY: 0.28,
      glow: [
        [0, 'rgba(255,170,90,0.7)'],
        [0.4, 'rgba(255,140,70,0.22)'],
        [1, 'rgba(255,140,70,0)']
      ],
      haze: [
        [0, 'rgba(200,140,100,0)'],
        [0.55, 'rgba(200,140,100,0.22)'],
        [1, 'rgba(200,140,100,0)']
      ],
      shaftRgb: '255,160,90',
      shaftAlpha: 0.07,
      shaftWave: 0.02,
      wash: 'rgba(255,140,60,0.08)',
      mote: 'rgba(255,200,140,0.4)'
    },
    night: {
      sky: ['#071018', '#12263c', '#0c1c2c'],
      sunX: 0.68,
      sunY: 0.16,
      glow: [
        [0, 'rgba(186,210,250,0.34)'],
        [0.22, 'rgba(90,120,170,0.12)'],
        [1, 'rgba(90,120,170,0)']
      ],
      haze: [
        [0, 'rgba(6,14,26,0)'],
        [0.5, 'rgba(6,14,26,0.32)'],
        [1, 'rgba(6,14,26,0.12)']
      ],
      shaftRgb: '176,204,240',
      shaftAlpha: 0.045,
      shaftWave: 0.01,
      wash: 'rgba(4,10,22,0.38)',
      vignette: 0.42,
      mote: 'rgba(190,210,235,0.07)'
    }
  };

  function getClockDate() {
    if (!timeOverride) return new Date();
    const d = new Date();
    d.setHours(timeOverride.hh, timeOverride.mm, 0, 0);
    return d;
  }

  function minutesOf(d) {
    return d.getHours() * 60 + d.getMinutes();
  }

  function clockLabel(d) {
    const minutes = minutesOf(d);
    const hh = d.getHours();
    const mm = d.getMinutes();
    let period = 'Night';
    if (minutes >= 5 * 60 && minutes < 11 * 60) period = 'Morning';
    else if (minutes >= 11 * 60 && minutes < 16 * 60) period = 'Afternoon';
    else if (minutes >= 16 * 60 && minutes < NIGHT_START) period = 'Evening';
    const pad = n => String(n).padStart(2, '0');
    return period + ' · ' + pad(hh) + ':' + pad(mm);
  }

  function resolveMood(minutes, lightingOn, nightOn) {
    if (!lightingOn) return 'morning';
    if (minutes >= MORNING_START && minutes < MIDDAY_START) return 'morning';
    if (minutes >= MIDDAY_START && minutes < AFTERNOON_START) return 'midday';
    if (minutes >= AFTERNOON_START && minutes < EVENING_START) return 'afternoon';
    if (minutes >= EVENING_START && minutes < NIGHT_START) return 'evening';
    return nightOn ? 'night' : 'morning';
  }

  function resolve(opts) {
    const lightingOn = !!(opts && opts.lightingOn);
    const nightOn = !!(opts && opts.nightOn);
    const d = getClockDate();
    const minutes = minutesOf(d);
    const mood = resolveMood(minutes, lightingOn, nightOn);
    return {
      mood,
      palette: palettes[mood] || palettes.morning,
      label: clockLabel(d),
      icon: mood === 'night' ? '☾' : '☀',
      timeOverride: !!timeOverride
    };
  }

  window.WildlifeDaylight = {
    getClockDate,
    resolve,
    palettes
  };
})();
