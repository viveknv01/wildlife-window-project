(() => {
  const canvas = document.getElementById('scene');
  const sceneCtx = canvas.getContext('2d');
  // Drawing goes through this proxy so a capture can paint into a sharper off-screen canvas.
  let paintCtx = sceneCtx;
  const ctx = new Proxy(sceneCtx, {
    get(_target, prop) {
      const value = paintCtx[prop];
      return typeof value === 'function' ? value.bind(paintCtx) : value;
    },
    set(_target, prop, value) {
      paintCtx[prop] = value;
      return true;
    }
  });
  const $ = id => document.getElementById(id);

  // Set hide: true on any entry to keep that species out of play. No settings UI; edit this list.
  // Example: { name: 'Tiger', ..., hide: true }
  const animals = [
    { name: 'Spotted deer', kind: 'deer', sub: 'spotted', rarity: 'Common', weight: 24, scale: 0.96, color: '#b97e48', group: [2, 4] },
    { name: 'Wild boar', kind: 'boar', rarity: 'Common', weight: 20, scale: 0.92, color: '#4d4136', group: [1, 2] },
    { name: 'Indian Gaur', kind: 'gaur', rarity: 'Common', weight: 18, scale: 1.15, color: '#332822', group: [2, 4] },
    { name: 'Sambar deer', kind: 'deer', sub: 'sambar', rarity: 'Uncommon', weight: 11, scale: 1.12, color: '#6e4e37', group: [2, 3] },
    { name: 'Indian peacock', kind: 'peacock', dayOnly: true, rarity: 'Uncommon', weight: 10, scale: 0.96, color: '#1b6d72' },
    { name: 'Indian peahen', kind: 'peacock', hen: true, dayOnly: true, rarity: 'Common', weight: 14, scale: 0.88, color: '#8a6a3e', group: [1, 3] },
    { name: 'Asian Elephant', kind: 'elephant', rarity: 'Rare', weight: 4, scale: 1.32, color: '#6b7068' },
    { name: 'Gaur bull', kind: 'gaur', bull: true, rarity: 'Rare', weight: 2.5, scale: 1.32, color: '#231b17' },
    { name: 'Great Indian hornbill', kind: 'hornbill', sub: 'great', fly: true, dayOnly: true, rarity: 'Rare', weight: 3, scale: 0.9, color: '#232624' },
    { name: 'Indian grey hornbill', kind: 'hornbill', sub: 'grey', fly: true, dayOnly: true, rarity: 'Rare', weight: 3.5, scale: 0.78, color: '#7e8078' },
    { name: 'Ibis', kind: 'ibis', fly: true, dayOnly: true, rarity: 'Rare', weight: 3.5, scale: 0.8, color: '#3b3735' },
    { name: 'Tiger', kind: 'tiger', predator: true, rarity: 'Very rare', weight: 1.1, scale: 1.22, color: '#d97b29' },
    { name: 'Leopard', kind: 'leopard', predator: true, rarity: 'Very rare', weight: 1.1, scale: 1.14, color: '#cfa04e' },
    { name: 'Asian Elephant Tusk', kind: 'elephant', tusks: true, rarity: 'Very rare', weight: 1.0, scale: 1.4, color: '#636860' },
    { name: 'Sloth Bear', kind: 'bear', rarity: 'Very rare', weight: 1.0, scale: 1.02, color: '#272322' },
    { name: 'Black Leopard', kind: 'leopard', black: true, predator: true, rarity: 'Ultra Rare', weight: 0.45, scale: 1.14, color: '#1b1d24' },
    { name: 'Wild Dog', kind: 'wildDog', predator: true, rarity: 'Rare', weight: 3, scale: 0.9, color: '#b5562b', group: [2, 4] },
    { name: 'Indian hare', kind: 'rabbit', rarity: 'Common', weight: 10, scale: 0.8, color: '#9a7b58', group: [1, 2] },
    // Small wildlife: too small to make out with the naked eye, only drawn through binoculars or the camera (binocularOnly)
    { name: 'Jungle babbler', kind: 'smallBird', sub: 'babbler', binocularOnly: true, dayOnly: true, rarity: 'Common', weight: 9, scale: 0.48, speedMul: 0.9, color: '#8a7d6c', group: [2, 4] },
    { name: 'Indian grey mongoose', kind: 'mongoose', binocularOnly: true, rarity: 'Uncommon', weight: 5, scale: 0.6, speedMul: 1.5, color: '#8b8475' },
    { name: 'Indian pitta', kind: 'smallBird', sub: 'pitta', binocularOnly: true, dayOnly: true, rarity: 'Rare', weight: 1.5, scale: 0.46, speedMul: 0.9, color: '#4f8a4a' },
    { name: 'Malabar giant squirrel', kind: 'squirrel', binocularOnly: true, perch: true, rarity: 'Uncommon', weight: 4, scale: 0.7, color: '#c45a2a' },
    { name: 'Indian muntjac', kind: 'deer', sub: 'muntjac', rarity: 'Uncommon', weight: 8, scale: 0.8, color: '#7a4528', group: [1, 2] },
    { name: 'Ruddy mongoose', kind: 'mongoose', binocularOnly: true, rarity: 'Uncommon', weight: 4, scale: 0.62, speedMul: 1.4, color: '#b65a32' },
    { name: 'Large grey babbler', kind: 'smallBird', sub: 'greyBabbler', binocularOnly: true, dayOnly: true, rarity: 'Common', weight: 6, scale: 0.52, speedMul: 0.85, color: '#8a8d90', group: [2, 4] },
    { name: 'Hooded pitta', kind: 'smallBird', sub: 'hoodedPitta', binocularOnly: true, dayOnly: true, rarity: 'Rare', weight: 1.2, scale: 0.46, speedMul: 0.9, color: '#2f8a46' },
    { name: 'Orange-headed thrush', kind: 'smallBird', sub: 'orangeThrush', binocularOnly: true, perch: true, dayOnly: true, rarity: 'Uncommon', weight: 3.5, scale: 0.5, color: '#b86a32' },
    // Monkeys: habitat is chosen per visit (ground or branch). Branch instances are optics-only.
    { name: 'Bonnet macaque', kind: 'monkey', sub: 'bonnet', rarity: 'Common', weight: 14, scale: 0.78, color: '#b08a5a', group: [3, 6], groundChance: 0.70 },
    { name: 'Nilgiri langur', kind: 'monkey', sub: 'nilgiri', rarity: 'Rare', weight: 3.5, scale: 0.82, color: '#2c2a28', group: [2, 4], groundChance: 0.35 },
    { name: 'Hanuman langur', kind: 'monkey', sub: 'hanuman', rarity: 'Very rare', weight: 1.1, scale: 0.86, color: '#d8d0c4', group: [2, 5], groundChance: 0.40 },
    { name: 'Firefly', kind: 'firefly', nightOnly: true, rarity: 'Common', weight: 26, scale: 1, color: '#dce7a4', group: [4, 8] },
    { name: 'Spotted owlet', kind: 'owl', nightOnly: true, perch: true, binocularOnly: true, rarity: 'Uncommon', weight: 5, scale: 0.55, color: '#8a7a5c' },
    { name: 'Indian porcupine', kind: 'porcupine', nightOnly: true, rarity: 'Common', weight: 22, scale: 0.92, color: '#3e342c', group: [1, 3] },
    { name: 'Brown fish owl', kind: 'owl', sub: 'fishOwl', nightOnly: true, perch: true, binocularOnly: true, rarity: 'Uncommon', weight: 4, scale: 0.88, color: '#5a4332' },
    { name: 'Common kingfisher', kind: 'kingfisher', sub: 'common', dayOnly: true, perch: true, snagOnly: true, binocularOnly: true, rarity: 'Common', weight: 7, scale: 0.48, color: '#1e7fa8' },
    { name: 'Pied kingfisher', kind: 'kingfisher', sub: 'pied', dayOnly: true, perch: true, snagOnly: true, binocularOnly: true, rarity: 'Uncommon', weight: 4.5, scale: 0.56, color: '#e6ecf0' },
    { name: 'Little cormorant', kind: 'cormorant', dayOnly: true, perch: true, snagOnly: true, binocularOnly: true, silhouette: true, rarity: 'Common', weight: 6, scale: 0.72, color: '#1b2022' },
    { name: 'Mugger crocodile', kind: 'mugger', predator: true, rarity: 'Very rare', weight: 1, scale: 1, color: '#656343', group: [1, 2] }
  ];
  // hide: true drops a species from spawn and the test gallery. Larger animals use the regular table; small wildlife has its own quiet schedule.
  const playable = animals.filter(a => !a.hide);
  const mainAnimals = playable.filter(a => !a.binocularOnly);
  const smallAnimals = playable.filter(a => a.binocularOnly);

  const events = [
    {
      name: 'Indian peacock dancing',
      dayOnly: true,
      rarity: 'Rare',
      weight: 5,
      hint: 'A shimmering display in the clearing',
      title: 'A courtship dance',
      text: 'An Indian peacock has fanned its iridescent train in the forest clearing.',
      build: (w, h, sc) => {
        const dir = Math.random() < 0.5 ? -1 : 1;
        return [{
          name: 'Indian peacock dancing', kind: 'peacock', perform: 'dance', stay: rand(16, 24), rarity: 'Rare',
          x: rand(w * 0.3, w * 0.7), y: rand(h * 0.68, h * 0.77), dir,
          phase: rand(0, 7), scale: 1.06 * sc, speed: rand(18, 24),
          color: '#1b6d72', isEvent: true
        }];
      }
    },
    {
      name: 'Asian Elephant 10+ count',
      rarity: 'Rare',
      weight: 4,
      hint: 'Deep rumbles across the valley',
      title: 'An elephant herd on the move',
      text: 'A large family herd of Asian elephants is crossing quietly through the trees.',
      build: (w, h, sc) => {
        const count = Math.floor(rand(10, 13));
        const dir = Math.random() < 0.5 ? -1 : 1;
        const baseX = dir > 0 ? rand(w * 0.08, w * 0.28) : rand(w * 0.72, w * 0.92);
        const baseY = rand(h * 0.62, h * 0.70);
        const spd = rand(15, 20);
        const list = [];
        for (let i = 0; i < count; i++) {
          const isCalf = i % 4 === 2;
          list.push({
            name: 'Asian Elephant (Herd)', eventName: 'Asian Elephant 10+ count', kind: 'elephant', rarity: 'Rare',
            x: baseX - dir * (i * rand(32, 46)) + rand(-10, 10),
            y: Math.min(h * 0.64, Math.max(h * 0.6, baseY + rand(-10, 8))),
            dir, phase: rand(0, 7),
            scale: (isCalf ? rand(0.72, 0.86) : rand(1.12, 1.34)) * sc,
            alpha: 0, life: rand(22, 30), age: 0, speed: spd * rand(0.95, 1.05),
            color: i % 2 ? '#6b7068' : '#73786f', isEvent: true
          });
        }
        return list;
      }
    },
    {
      name: 'Asian Elephant with Tusker 10+ count',
      rarity: 'Ultra Rare',
      weight: 1.5,
      hint: 'A grand procession in the jungle',
      title: 'Great herd with tuskers',
      text: 'A matriarchal elephant herd accompanied by mighty tuskers passes your window.',
      build: (w, h, sc) => {
        const count = Math.floor(rand(10, 13));
        const dir = Math.random() < 0.5 ? -1 : 1;
        const baseX = dir > 0 ? rand(w * 0.08, w * 0.28) : rand(w * 0.72, w * 0.92);
        const baseY = rand(h * 0.62, h * 0.70);
        const spd = rand(15, 20);
        const list = [];
        for (let i = 0; i < count; i++) {
          const hasTusks = i === 0 || i === Math.floor(count / 2);
          const isCalf = !hasTusks && i % 4 === 3;
          list.push({
            name: hasTusks ? 'Asian Elephant Tusk (Herd)' : 'Asian Elephant (Herd)',
            eventName: 'Asian Elephant with Tusker 10+ count',
            kind: 'elephant', tusks: hasTusks, rarity: 'Ultra Rare',
            x: baseX - dir * (i * rand(34, 48)) + rand(-10, 10),
            y: Math.min(h * 0.64, Math.max(h * 0.6, baseY + rand(-10, 8))),
            dir, phase: rand(0, 7),
            scale: (hasTusks ? 1.42 : isCalf ? 0.76 : rand(1.14, 1.32)) * sc,
            alpha: 0, life: rand(22, 30), age: 0, speed: spd * rand(0.96, 1.04),
            color: hasTusks ? '#5f645c' : '#6e736b', isEvent: true
          });
        }
        return list;
      }
    },
    {
      name: 'Bear with baby',
      rarity: 'Ultra Rare',
      weight: 1.7,
      hint: 'Snuffling along the forest floor',
      title: 'Sloth bear and cub',
      text: 'A mother sloth bear wanders through the undergrowth with her young cub close behind.',
      build: (w, h, sc) => {
        const dir = Math.random() < 0.5 ? -1 : 1;
        const x = rand(w * 0.24, w * 0.74);
        const y = rand(h * 0.68, h * 0.77);
        const spd = rand(15, 20);
        const life = rand(16, 23);
        return [
          {
            name: 'Sloth Bear with baby', eventName: 'Bear with baby', kind: 'bear', withCub: true, rarity: 'Ultra Rare',
            x, y, dir, phase: rand(0, 7), scale: 1.06 * sc, alpha: 0, life, age: 0, speed: spd,
            color: '#272322', isEvent: true
          },
          {
            name: 'Sloth Bear cub', eventName: 'Bear with baby', kind: 'bear', isCub: true, rarity: 'Ultra Rare',
            x: x - dir * 34, y: y + 7, dir, phase: rand(0, 7), scale: 0.62 * sc, alpha: 0, life, age: 0, speed: spd,
            color: '#2e2928', isEvent: true
          }
        ];
      }
    },
    {
      name: 'Flying lot of Ibis',
      dayOnly: true,
      rarity: 'Ultra Rare',
      weight: 1.7,
      hint: 'Wings sweeping across the canopy',
      title: 'A flock of ibis in flight',
      text: 'A graceful flock of ibis glides together across the treetops.',
      build: (w, h, sc) => {
        const count = Math.floor(rand(10, 15));
        const dir = Math.random() < 0.5 ? -1 : 1;
        const baseX = dir > 0 ? rand(w * 0.08, w * 0.25) : rand(w * 0.75, w * 0.92);
        const baseY = rand(h * 0.22, h * 0.42);
        const spd = rand(34, 44);
        const list = [];
        for (let i = 0; i < count; i++) {
          const row = i % 2 === 0 ? 1 : -1;
          const step = Math.ceil(i / 2);
          list.push({
            name: 'Ibis (Flock)', eventName: 'Flying lot of Ibis', kind: 'ibis', fly: true, rarity: 'Ultra Rare',
            x: baseX - dir * (step * rand(24, 34)) + rand(-6, 6),
            y: baseY + row * step * rand(8, 13) + rand(-4, 4),
            dir, phase: i * 0.55, scale: rand(0.68, 0.85) * sc,
            alpha: 0, life: rand(14, 20), age: 0, speed: spd * rand(0.96, 1.04),
            color: '#3b3735', isEvent: true
          });
        }
        return list;
      }
    },
    {
      name: 'Tuskers fighting',
      rarity: 'Legendary',
      weight: 0.75,
      hint: 'Clash of ivory in the clearing!',
      title: 'Tuskers sparring',
      text: 'Two powerful bull elephants lock tusks in a rare test of strength.',
      build: (w, h, sc) => {
        // Meet near the middle so both bulls walk in from opposite sides and arrive together
        const cx = rand(w * 0.47, w * 0.53);
        const cy = rand(h * 0.68, h * 0.76);
        const stay = rand(16, 23);
        const gap = 58 * sc;
        return [
          {
            name: 'Tuskers fighting', eventName: 'Tuskers fighting', kind: 'elephant', tusks: true, perform: 'fight', stay,
            rarity: 'Legendary', x: cx - gap, y: cy, dir: 1, phase: 0,
            scale: 1.36 * sc, speed: 22, color: '#61665e', isEvent: true
          },
          {
            name: 'Tuskers fighting', eventName: 'Tuskers fighting', kind: 'elephant', tusks: true, perform: 'fight', stay,
            rarity: 'Legendary', x: cx + gap, y: cy + 3, dir: -1, phase: Math.PI,
            scale: 1.36 * sc, speed: 22, color: '#585d56', isEvent: true
          }
        ];
      }
    },
    {
      name: 'Leopard + Black Leopard',
      rarity: 'Legendary',
      weight: 0.75,
      hint: 'Golden rosettes and a shadow beside them',
      title: 'Two phantoms of the forest',
      text: 'An Indian leopard and a melanistic black leopard prowl side by side.',
      build: (w, h, sc) => {
        const dir = Math.random() < 0.5 ? -1 : 1;
        const x = rand(w * 0.25, w * 0.72);
        const y = rand(h * 0.68, h * 0.77);
        const spd = rand(14, 19);
        const life = rand(15, 22);
        return [
          {
            name: 'Leopard + Black Leopard', eventName: 'Leopard + Black Leopard', kind: 'leopard', black: false,
            rarity: 'Legendary', x, y, dir, phase: rand(0, 7),
            scale: 1.14 * sc, alpha: 0, life, age: 0, speed: spd, color: '#cfa04e', isEvent: true
          },
          {
            name: 'Leopard + Black Leopard', eventName: 'Leopard + Black Leopard', kind: 'leopard', black: true,
            rarity: 'Legendary', x: x - dir * 56, y: y - 11, dir, phase: rand(0, 7),
            scale: 1.12 * sc, alpha: 0, life, age: 0, speed: spd, color: '#1b1d24', isEvent: true
          }
        ];
      }
    },
    {
      name: 'Wild Dog Pack Hunting',
      rarity: 'Very rare',
      weight: 1,
      hint: 'A sudden rush through the undergrowth',
      title: 'Wild dogs on the hunt',
      text: 'A pack of wild dogs sweeps through the clearing, sending the deer bounding for cover.',
      build: (w, h, sc) => {
        // Deer burst in from one side at a run with the pack close behind; everything is pre-staged off-screen
        const dir = Math.random() < 0.5 ? -1 : 1;
        const startX = dir > 0 ? -110 : w + 110;
        const endX = dir > 0 ? w + 130 : -130;
        const groundY = y => Math.min(h * 0.8, Math.max(h * 0.62, y));
        const baseY = rand(h * 0.67, h * 0.75);
        const deerCount = Math.floor(rand(3, 5.99));
        const dogCount = Math.floor(rand(5, 8.99));
        const run = rand(100, 118) * Math.max(0.6, Math.min(1, sc));
        const list = [];
        for (let i = 0; i < deerCount; i++) {
          list.push({
            name: 'Spotted deer', eventName: 'Wild Dog Pack Hunting', kind: 'deer', sub: 'spotted', rarity: 'Very rare',
            x: startX - dir * i * rand(34, 48), y: groundY(baseY + rand(-20, 20)), dir, phase: rand(0, 7),
            scale: 0.96 * rand(0.84, 1.02) * sc, speed: run, runSpeed: run * rand(0.98, 1.06),
            state: 'flee', tx: endX, ty: groundY(baseY + rand(-26, 26)), fast: true,
            hasAntlers: i === 0, color: '#b97e48', isEvent: true
          });
        }
        const packLead = deerCount * 42 + 90;
        for (let j = 0; j < dogCount; j++) {
          list.push({
            name: 'Wild Dog (Pack)', eventName: 'Wild Dog Pack Hunting', kind: 'wildDog', predator: true, rarity: 'Very rare',
            x: startX - dir * (packLead + j * rand(26, 36)), y: groundY(baseY + rand(-22, 22)), dir, phase: rand(0, 7),
            scale: 0.9 * rand(0.9, 1.05) * sc, speed: run * rand(0.92, 0.99),
            state: 'cross', tx: endX, ty: groundY(baseY + rand(-24, 24)), fast: true,
            color: '#b5562b', isEvent: true
          });
        }
        return list;
      }
    },
    {
      name: 'Pair of hornbills',
      dayOnly: true,
      rarity: 'Rare',
      weight: 4,
      hint: 'Two heavy wingbeats over the canopy',
      title: 'Hornbills flying together',
      text: 'A pair of hornbills crosses the treetops side by side.',
      build: (w, h, sc) => {
        const great = Math.random() < 0.5;
        const dir = Math.random() < 0.5 ? -1 : 1;
        const baseX = dir > 0 ? rand(w * 0.12, w * 0.28) : rand(w * 0.72, w * 0.88);
        const baseY = rand(h * 0.22, h * 0.4);
        const spd = rand(32, 42);
        const list = [];
        for (let i = 0; i < 2; i++) {
          list.push({
            name: great ? 'Great Indian hornbill' : 'Indian grey hornbill',
            eventName: 'Pair of hornbills',
            kind: 'hornbill', sub: great ? 'great' : 'grey', fly: true, rarity: 'Rare',
            x: baseX - dir * i * rand(36, 52),
            y: baseY + (i === 0 ? 0 : rand(10, 22)),
            dir, phase: i * 0.7, scale: (great ? 0.9 : 0.78) * sc,
            alpha: 0, life: rand(14, 20), age: 0, speed: spd * rand(0.97, 1.03),
            color: great ? '#232624' : '#7e8078', isEvent: true
          });
        }
        return list;
      }
    },
    {
      name: 'Peafowl in the clearing',
      dayOnly: true,
      rarity: 'Common',
      weight: 10,
      hint: 'A peacock with peahens in the grass',
      title: 'Peafowl together',
      text: 'A peacock stands in the clearing with one or more peahens.',
      build: (w, h, sc) => {
        const count = Math.floor(rand(2, 4.99));
        const dir = Math.random() < 0.5 ? -1 : 1;
        const baseX = rand(w * 0.32, w * 0.68);
        const baseY = rand(h * 0.68, h * 0.77);
        const list = [];
        for (let i = 0; i < count; i++) {
          const hen = i !== 0;
          list.push({
            name: hen ? 'Indian peahen' : 'Indian peacock',
            eventName: 'Peafowl in the clearing',
            kind: 'peacock', hen, perform: 'linger', stay: rand(16, 24), rarity: 'Common',
            x: baseX + (i - (count - 1) / 2) * rand(38, 52),
            y: Math.min(h * 0.8, Math.max(h * 0.64, baseY + rand(-8, 12))),
            dir, phase: rand(0, 7),
            scale: (hen ? rand(0.82, 0.92) : 1.02) * sc,
            speed: rand(16, 22),
            color: hen ? '#8a6a3e' : '#1b6d72', isEvent: true
          });
        }
        return list;
      }
    },
    {
      name: 'Monkeys playing on the ground',
      rarity: 'Common',
      weight: 8,
      hint: 'A lively rustle in the grass',
      title: 'Monkeys at play',
      text: 'Bonnet macaques tumble and chase quietly in the clearing.',
      build: (w, h, sc) => buildPlayingMonkeys(w, h, sc)
    },
    {
      name: 'Canopy leaps',
      rarity: 'Common',
      weight: 7,
      hint: 'Leaves shiver in one crown',
      title: 'Leaps in the canopy',
      text: 'Monkeys hop between branches of the same tree, then sit again.',
      build: (w, h, sc) => buildCanopyLeaps(w, h, sc)
    },
    {
      name: 'Relaxed clearing',
      rarity: 'Common',
      weight: 6,
      hint: 'The clearing rests in the sun',
      title: 'A quiet mixed gathering',
      text: 'Deer, monkeys, and a peacock linger together. Sometimes a boar or a gaur joins them.',
      build: (w, h, sc) => buildRelaxedClearing(w, h, sc, false)
    },
    {
      name: 'Calm clearing startled',
      rarity: 'Very rare',
      weight: 1,
      hint: 'Stillness, then a warning on the breeze',
      title: 'The clearing startles',
      text: 'A calm mix of animals is already resting when a predator walks in and the prey bolt.',
      build: (w, h, sc) => buildRelaxedClearing(w, h, sc, true)
    },
    {
      name: 'Fireflies drifting',
      rarity: 'Rare',
      weight: 3,
      nightOnly: true,
      hint: 'Small lights wandering low',
      title: 'Fireflies in the clearing',
      text: 'A loose group of fireflies drifts slowly through the dark grass.',
      build: (w, h) => window.WildlifeFireflies
        ? window.WildlifeFireflies.make(Math.floor(18 + Math.random() * 8), {
          w: w, h: h, event: true, eventName: 'Fireflies drifting', stay: 28,
          cx: w * 0.42, cy: h * 0.68
        })
        : []
    }
  ];

  // Test gallery (not for regular play): 1A animals, 1E encounters, 1W weather.
  const urlParams = new URLSearchParams(location.search);
  const testParam = (urlParams.get('test') || '').toUpperCase();
  const testMode = ['1A', '1E', '1W'].includes(testParam) ? testParam : null;
  const galleryItems = testMode === '1W' ? window.WildlifeWeather.types : testMode === '1A' ? playable : events;
  let testIndex = Math.max(0, parseInt(urlParams.get('i') || '0', 10) || 0);
  let galleryHoldUntil = 0;

  let w = 900, h = 520, dpr = 1, last = 0, creatures = [], nextSpawn = 2.2, nextSmall = 5, elapsed = 0, toastTimer = 0, wind = 0;
  let perchTrees = [];
  let branchSeats = [];
  let snagSeats = [];
  let pendingAnnounce = null;
  let activeEvent = null;
  let eventCooldown = 0;
  const weather = { type: null, age: 0, strength: 0, wet: false, gust: 0, cloudDrift: 0 };
  function setWeather(type, duration) {
    for (const a of creatures) a.weatherReacted = false;
    weather.type = type;
    weather.warned = false;
    weather.duration = duration;
    weather.age = weather.strength = weather.gust = 0;
    weather.wet = !!type && (type.name === 'Rain' || type.name === 'Storm');
    $('weatherLabel').textContent = type ? type.name : 'Clear';
  }
  let pointer = { x: 0, y: 0 };

  // ---- Optics: round binoculars, or a rectangular camera viewfinder ----
  const BINOC_ZOOM = 2.2;       // fixed magnification inside the binocular lens
  const CAMERA_ZOOMS = [1.4, 1.8, 2.2, 2.6, 3.0];
  const SMALL_CAP = 5;          // most small (binocular-only) animals in the clearing at once
  let binoculars = false;
  let camera = false;
  let cameraZoomIndex = 2;      // starts at 2.2×
  let cameraBatteryLow = false; // decorative HUD: usually full/green, rarely low/red
  let aim = { x: 450, y: 260 }; // point of the scene the lens is centred on (canvas coordinates)
  let lensFind = null;          // small animal currently noticed through the lens

  const rand = (a, b) => a + Math.random() * (b - a);
  const pickWeighted = list => {
    if (!list || !list.length) return null;
    let total = list.reduce((s, item) => s + item.weight, 0);
    let r = Math.random() * total;
    for (const item of list) {
      r -= item.weight;
      if (r <= 0) return item;
    }
    return list[0];
  };

  // Independent of wildlife rolls. Clear breaks and durations use active play seconds.
  let nextWeather = rand(60, 120);
  function tickWeather(dt) {
    if (!weather.type) {
      if (testMode) return;
      nextWeather -= dt;
      if (nextWeather > 0) return;
      nextWeather = rand(60, 120);
      if (Math.random() >= 0.35) return;
      setWeather(pickWeighted(window.WildlifeWeather.types), rand(35, 65));
    }
    weather.age += dt;
    const remaining = weather.duration - weather.age;
    if (remaining <= 0) {
      setWeather(null, 0);
      return;
    }
    weather.strength = Math.min(1, weather.age / (testMode ? 1 : 5), remaining / 5);
    const name = weather.type.name;
    weather.gust = weather.strength * (name === 'Windy' || name === 'Storm' ? 1 : weather.wet ? 0.35 : 0);
    weather.cloudDrift += dt * weather.gust * 4;
    wind += dt * weather.gust * 1.6;
  }

  // ---- Behaviour settings (easy to tune) ----
  const LINGER_CHANCE = 0.65;   // ground animals that stop to graze/sit/drink; the rest simply pass through
  const SOFT_CAP = 36;          // performance guard only; high enough that a 30+ Legendary gathering remains possible
  const EDGE = 100;             // off-screen staging distance for event groups
  const GROUND_TOP = 0.62, GROUND_BOT = 0.8;
  const RARITY_RANK = { 'Common': 0, 'Uncommon': 1, 'Rare': 2, 'Very rare': 3, 'Ultra Rare': 4, 'Legendary': 5 };
  const GATHER_LABEL = [null, 'Rare', 'Very rare', 'Legendary'];
  // Activities each kind can choose while lingering (repeats make an activity more likely)
  const ACTIVITIES = {
    deer: ['graze', 'graze', 'graze', 'sit', 'rest', 'wait', 'drink', 'walk'],
    gaur: ['graze', 'graze', 'sit', 'wait', 'drink', 'walk'],
    boar: ['graze', 'graze', 'wait', 'drink', 'walk', 'sit'],
    elephant: ['graze', 'wait', 'drink', 'walk'],
    peacock: ['graze','graze', 'wait', 'walk'],
    bear: ['graze', 'wait', 'walk', 'sit'],
    tiger: ['walk', 'wait', 'sit', 'drink'],
    leopard: ['walk', 'wait', 'sit', 'drink'],
    wildDog: ['walk', 'wait', 'sit', 'drink'],
    rabbit: ['graze', 'graze', 'wait', 'walk', 'rest'],
    porcupine: ['graze', 'graze', 'wait', 'walk', 'drink'],
    mongoose: ['walk', 'walk', 'wait', 'graze', 'drink'],
    smallBird: ['graze', 'graze', 'walk', 'walk', 'wait'],
    squirrel: ['eat', 'wait'],
    owl: ['wait', 'wait', 'eat'],
    kingfisher: ['wait', 'wait', 'eat'],
    cormorant: ['wait', 'eat'],
    monkey: ['wait', 'walk', 'sit', 'graze']
  };
  // Local Y of the feet for each kind (used for the lying-down pose)
  const FEET_Y = { deer: 24, boar: 21, gaur: 28, elephant: 35, peacock: 21, bear: 21, tiger: 24, leopard: 24, wildDog: 21, rabbit: 9, mongoose: 8, smallBird: 6.5, squirrel: 8, owl: 9, kingfisher: 7.5, cormorant: 11, porcupine: 16, monkey: 16 };

  let gaitAmp = 1;              // 1 while walking, 0 while standing still (scales leg swing)
  let wasEmpty = true, emptyFor = 0, gatherTier = 0;
  // Soft anti-repeat: recently spawned Common species stay dampened for 1–2 spawn cycles
  let recentCommons = [];       // [{ name, left }]

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const groundY = y => clamp(y, h * GROUND_TOP, h * GROUND_BOT);
  const speedScale = () => clamp(w / 850, 0.6, 1.15);
  const edgeOf = a => 52 * a.scale + 10;
  const inView = a => a.x > 0 && a.x < w && a.y < h + 10;
  // Edge of a large pool in the lower right. Keep-out is slightly larger than the painted water.
  const pond = () => ({ x: w * 0.96, y: h * 1.02 });
  const pondProbe = document.createElement('canvas').getContext('2d');
  let pondPaintPath = null, pondKeepPath = null;
  const pondShoreTop = () => {
    let top = h * 0.76;
    for (const p of pondShorePoints()) {
      if (p.x > w * 0.42 && p.x < w * 1.08) top = Math.min(top, p.y);
    }
    return top;
  };
  const inWater = (x, y) => {
    // Hard lower-right keep-out so bulky animals cannot stand in the painted water
    if (x > w * 0.46 && y > pondShoreTop() - 8) return true;
    return !!(pondKeepPath && pondProbe.isPointInPath(pondKeepPath, x, y));
  };
  const inPaintedWater = (x, y) => !!(pondPaintPath && pondProbe.isPointInPath(pondPaintPath, x, y));
  const waterOpticsEnv = () => ({
    w, h, shoreYAt, inPaintedWater, tracePondShore
  });
  const drinkRipplePoint = a => {
    const x = clamp(a.x, w * 0.5, w * 0.96);
    return { x, y: shoreYAt(x) + Math.max(10, h * 0.016) };
  };
  const belowClearing = y => y > h * GROUND_BOT + 12;
  const landYRight = (y, feet = 24) => clamp(y, h * GROUND_TOP, pondShoreTop() - feet * 0.82 - 6);
  const toLand = (x, y, feet = 24) => {
    // Walk-off-bottom is allowed only left of the pool
    if (belowClearing(y) && x < w * 0.48) return { x, y };
    let px = x, py = y;
    if (px > w * 0.46) py = landYRight(py, feet);
    if (!inWater(px, py)) {
      if (px > w * 0.46) return { x: px, y: landYRight(py, feet) };
      return { x: px, y: groundY(py) };
    }
    let ux = -0.4, uy = -0.92;
    const cx = w * 0.96, cy = h * 1.04;
    const dx = px - cx, dy = py - cy;
    if (Math.hypot(dx, dy) > 4) { ux = dx; uy = dy; }
    if (uy > -0.5) uy = -0.92;
    if (ux > 0.05) ux = -0.5;
    const n = Math.hypot(ux, uy) || 1;
    ux /= n; uy /= n;
    for (let i = 0; i < 32; i++) {
      px += ux * 8;
      py += uy * 8;
      if (!inWater(px, py)) break;
    }
    if (px > w * 0.46) py = landYRight(py, feet);
    else if (!belowClearing(py)) py = groundY(py);
    return { x: px, y: py };
  };
  const toLandFor = (a, x, y) => toLand(x, y, (FEET_Y[a.kind] || 22) * (a.scale || 1));
  const pathHitsWater = (x0, y0, x1, y1) => {
    if (belowClearing(y0) || belowClearing(y1)) return false;
    for (let i = 1; i <= 12; i++) {
      const u = i / 12;
      if (inWater(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u)) return true;
    }
    return false;
  };
  // Walk around the pool on high grass left of the keep-out. Avoid parking on the mid-screen
  // mullion line: once at the lateral gate, climb above the shore before continuing.
  const aroundPond = (x, y, tx, ty) => {
    let bypassX = clamp(Math.min(x, tx, w * 0.40), w * 0.06, w * 0.42);
    let bypassY = groundY(Math.min(y, ty, h * (GROUND_TOP + 0.03)));
    if (Math.abs(x - bypassX) < 16) {
      bypassY = h * GROUND_TOP + 2;
      if (y <= h * (GROUND_TOP + 0.05)) {
        bypassX = clamp(tx > x ? Math.max(tx, w * 0.58) : Math.min(tx, w * 0.34), w * 0.08, w * 0.88);
        bypassY = h * GROUND_TOP + 2;
      }
    }
    return toLand(bypassX, bypassY);
  };
  // Drink from the upper bank, feet on grass, facing the water
  const drinkBank = (a) => {
    const pts = pondShorePoints();
    const upper = pts.filter(p => p.y < h * 0.86 && p.x > w * 0.4 && p.x < w * 0.98);
    const p = upper.length ? upper[Math.floor(rand(0, upper.length))] : pts[7];
    const cx = w * 0.96, cy = h * 1.02;
    const dx = p.x - cx, dy = p.y - cy;
    const d = Math.hypot(dx, dy) || 1;
    const out = 18 + 22 * (a.scale || 1);
    return toLandFor(a, p.x + dx / d * out, p.y + dy / d * out);
  };
  // Prey run from predators; birds (including peafowl) and tuskers hold their ground
  const isPrey = c => !c.fly && !c.predator && !c.perch && c.kind !== 'mugger' && c.kind !== 'peacock' && c.kind !== 'smallBird' && c.kind !== 'owl' && c.kind !== 'kingfisher' && c.kind !== 'cormorant' && c.kind !== 'firefly' && !(c.kind === 'elephant' && c.tusks);
  const isNightMood = () => lightingState().mood === 'night';
  const isBird = a => a.fly || ['smallBird', 'peacock', 'owl', 'kingfisher', 'cormorant'].includes(a.kind);
  const timeOk = (spec, opts) => {
    const night = isNightMood();
    const test = !!(opts && (opts.testLabel || opts.longLife));
    if (!spec) return false;
    if (!test && weather.wet && isBird(spec)) return false;
    if (!test && weather.type?.name === 'Storm' && (spec.binocularOnly || spec.kind === 'firefly')) return false;
    if (spec.nightOnly && !night && !test) return false;
    if (spec.dayOnly && night && !test) return false;
    return true;
  };

  // Optics helpers. Binoculars use a round lens at a fixed zoom; the camera uses a rectangle and a stepped zoom.
  const opticsOn = () => binoculars || camera;
  const opticsZoom = () => camera ? CAMERA_ZOOMS[cameraZoomIndex] : BINOC_ZOOM;
  const lensRadius = () => Math.min(w, h) * 0.3;
  const viewfinderSize = () => {
    const vw = Math.min(w * 0.62, h * 1.05);
    const vh = Math.min(h * 0.7, vw * 0.72);
    return { w: vw, h: vh };
  };
  const aimDist = a => Math.hypot(a.x - aim.x, a.y - aim.y);
  function inViewfinder(a) {
    const z = opticsZoom();
    const pad = 16 * (a.scale || 1);
    if (camera) {
      const s = viewfinderSize();
      return Math.abs(a.x - aim.x) < s.w / (2 * z) + pad && Math.abs(a.y - aim.y) < s.h / (2 * z) + pad;
    }
    return aimDist(a) < lensRadius() / z + pad;
  }
  // Small wildlife is only drawn through binoculars or the camera (always shown in the test gallery);
  // silhouette wildlife (cormorant drying wings) is visible in silhouette without optics and sharp in the lens.
  const isShown = a => !a.binocularOnly || a.silhouette || opticsOn() || !!testMode;
  // What the player can actually see right now: inside the viewfinder, or anywhere in the window without optics
  const isSeen = a => !(a.kind === 'mugger' && (a.depth > 1.1 || !inView(a)))
    && (opticsOn() ? inViewfinder(a) : inView(a) && (!a.binocularOnly || !!testMode));
  // Body fully inside the window (not clipped at the edge) or fully inside the lens / viewfinder
  function fullyInWindow(a) {
    if (!a) return false;
    const margin = w * 0.1;
    const half = 22 * (a.scale || 1);
    return a.x - half > margin && a.x + half < w - margin && a.y > h * 0.04 && a.y < h * 0.92;
  }
  function fullyInViewfinder(a) {
    const z = opticsZoom();
    const body = 14 * (a.scale || 1);
    if (camera) {
      const s = viewfinderSize();
      return Math.abs(a.x - aim.x) + body < s.w / (2 * z) && Math.abs(a.y - aim.y) + body < s.h / (2 * z);
    }
    return aimDist(a) + body < lensRadius() / z;
  }
  const groundZoneOf = x => x < w * 0.38 ? 'left' : x > w * 0.62 ? 'right' : 'centre';
  const zoneHomeX = zone => zone === 'left' ? rand(w * 0.16, w * 0.32) : zone === 'right' ? rand(w * 0.68, w * 0.84) : rand(w * 0.4, w * 0.6);
  function seatKey(treeIndex, seatIndex) { return treeIndex + ':' + seatIndex; }
  function occupiedBranchKeys() {
    const set = new Set();
    for (const c of creatures) {
      if (c.gone || !c.perch || c.treeIndex == null || c.seatIndex == null) continue;
      set.add(seatKey(c.treeIndex, c.seatIndex));
      if (c.hop) set.add(seatKey(c.treeIndex, c.hop.seatIndex));
    }
    return set;
  }
  function occupiedGroundZones() {
    const set = new Set();
    for (const c of creatures) {
      if (c.gone || c.fly || c.perch || c.kind !== 'monkey') continue;
      set.add(c.groundZone || groundZoneOf(c.homeX != null ? c.homeX : c.x));
    }
    return set;
  }
  function claimGroundZone() {
    const occ = occupiedGroundZones();
    const free = ['left', 'centre', 'right'].filter(z => !occ.has(z));
    if (!free.length) return null;
    return free[Math.floor(Math.random() * free.length)];
  }
  function claimBranchTroop(count) {
    const occ = occupiedBranchKeys();
    const free = branchSeats.filter(s => !occ.has(seatKey(s.treeIndex, s.seatIndex)));
    const byTree = new Map();
    for (const s of free) {
      if (!byTree.has(s.treeIndex)) byTree.set(s.treeIndex, []);
      byTree.get(s.treeIndex).push(s);
    }
    let best = null;
    for (const seats of byTree.values()) {
      if (seats.length >= count && (!best || seats.length < best.length)) best = seats;
    }
    if (best) return best.slice().sort((a, b) => a.seatIndex - b.seatIndex).slice(0, count);
    if (!free.length) return null;
    return free.slice(0, Math.min(count, free.length));
  }
  // A spare perch on the same crown, clear of every animal already sitting there.
  function addEmptyBranch(treeIndex) {
    const tree = perchTrees[treeIndex];
    if (!tree) return null;
    const existing = branchSeats.filter(s => s.treeIndex === treeIndex);
    let seatIndex = 0;
    for (const s of existing) seatIndex = Math.max(seatIndex, s.seatIndex + 1);
    const ang = -2.4 + existing.length * 1.2;
    const seat = {
      treeIndex,
      seatIndex,
      x: tree.x + Math.cos(ang) * tree.r * 0.95,
      y: tree.y + Math.sin(ang) * tree.r * 0.62,
      r: tree.r
    };
    branchSeats.push(seat);
    return seat;
  }
  function monkeyCoat(sub) {
    if (sub === 'nilgiri') return { name: 'Nilgiri langur', color: '#2c2a28', scale: 0.82 };
    if (sub === 'hanuman') return { name: 'Hanuman langur', color: '#d8d0c4', scale: 0.86 };
    return { name: 'Bonnet macaque', color: '#b08a5a', scale: 0.78 };
  }
  const hasMainAnimals = () => creatures.some(c => !c.binocularOnly && c.kind !== 'firefly');
  // Gathering labels only — does not change predator flee, events, or spawn behaviour beyond soft crowd chance.
  // Species: 5+ Rare, 8+ Very rare. Animals: 9+ Rare, 16+ Very rare, 30+ Legendary. Take the higher tier.
  // Binoculars-only wildlife never counts.
  function gatheringOf(list) {
    const pool = list.filter(c => !c.binocularOnly && c.kind !== 'firefly');
    const animalCount = pool.length;
    const speciesCount = new Set(pool.map(c => c.name)).size;
    const bySpecies = speciesCount >= 8 ? 2 : speciesCount >= 5 ? 1 : 0;
    const byAnimals = animalCount >= 30 ? 3 : animalCount >= 16 ? 2 : animalCount >= 9 ? 1 : 0;
    const tier = Math.max(bySpecies, byAnimals);
    return { animalCount, speciesCount, tier, rarity: GATHER_LABEL[tier] };
  }
  // Keep the magnified patch far enough from the edges that it never looks past the painted scene
  function setAim(x, y) {
    const z = opticsZoom();
    let mx, my;
    if (camera) {
      const s = viewfinderSize();
      // Keep the magnified source on the painted scene. The frame itself may sit nearer the canvas edge.
      mx = s.w / (2 * z);
      my = s.h / (2 * z);
    } else {
      // Allow binoculars to reach the right-hand pool snag branches while keeping the scene inside the lens
      mx = my = (lensRadius() / z) * 0.68;
    }
    aim.x = clamp(x, mx, Math.max(mx, w - mx));
    aim.y = clamp(y, my, Math.max(my, h - my));
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = r.width;
    h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (opticsOn()) setAim(aim.x, aim.y);
    else setAim(w / 2, h / 2);
    rebuildBackdrop();
    for (const a of creatures) {
      if (a.kind !== 'mugger') continue;
      a.bankY = null;
      positionMugger(a);
    }
    if (window.WildlifeWaterOptics) window.WildlifeWaterOptics.reset();
  }

  // ---- Scene painting helpers ----
  const TAU = Math.PI * 2;
  // Stable pseudo-random value in 0..1 so scenery stays put from frame to frame
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // Lighten (f > 0) or darken (f < 0) a #rrggbb colour
  const shadeCache = new Map();
  function shadeHex(hex, f) {
    const key = hex + f;
    let out = shadeCache.get(key);
    if (out) return out;
    const n = parseInt(hex.slice(1, 7), 16);
    const mix = c => Math.round(f >= 0 ? c + (255 - c) * f : c * (1 + f));
    out = 'rgb(' + mix(n >> 16 & 255) + ',' + mix(n >> 8 & 255) + ',' + mix(n & 255) + ')';
    shadeCache.set(key, out);
    return out;
  }
  // Top edge of the forest floor at a given x (matches the floor curve in paintBackdrop)
  const groundTop = x => {
    const u = clamp(x / Math.max(1, w), 0, 1);
    return h * ((1 - u) * (1 - u) * 0.63 + 2 * u * (1 - u) * 0.55 + u * u * 0.65);
  };
  function disc(g, x, y, r) {
    g.moveTo(x + r, y);
    g.arc(x, y, r, 0, TAU);
  }

  // A tree crown: shaded underside, mid-tone mass, and sunlit leaf clusters on the upper right
  function crown(g, x, y, r, col, seed) {
    g.fillStyle = shadeHex(col, -0.24);
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const ang = k / 6 * TAU + hash(seed + k);
      disc(g, x + Math.cos(ang) * r * 0.55, y + Math.sin(ang) * r * 0.36, r * (0.48 + hash(seed + k * 3) * 0.24));
    }
    disc(g, x, y, r * 0.7);
    g.fill();

    g.fillStyle = col;
    g.beginPath();
    for (let k = 0; k < 5; k++) {
      const ang = -2.7 + k * 0.58;
      disc(g, x + Math.cos(ang) * r * 0.5 + r * 0.08, y + Math.sin(ang) * r * 0.36 - r * 0.08, r * (0.3 + hash(seed + 20 + k) * 0.15));
    }
    g.fill();

    // Break the rounded outline with small sprays of leaves.
    for (let layer = 0; layer < 2; layer++) {
      g.fillStyle = layer ? shadeHex(col, 0.14) : shadeHex(col, -0.15);
      g.beginPath();
      for (let k = 0; k < 26; k++) {
        const a = layer ? -2.6 + k * 0.1 : k * TAU / 26;
        const d = r * (0.78 + hash(seed + k + 24) * 0.4);
        const lx = x + Math.cos(a) * d, ly = y + Math.sin(a) * d * 0.8;
        const s = r * (0.038 + hash(seed + k + 80) * 0.065);
        disc(g, lx, ly, s);
        disc(g, lx + s, ly - s * 0.7, s * 0.72);
      }
      g.fill();
    }
  }

  // A tree trunk with flared roots, light from the right, and bark furrows
  function trunk(g, x, baseY, topY, wd, col, seed) {
    const lean = (hash(seed) - 0.5) * wd * 1.4;
    const span = Math.max(1, baseY - topY);
    const grad = g.createLinearGradient(x - wd * 0.6, 0, x + wd * 0.6, 0);
    grad.addColorStop(0, shadeHex(col, -0.32));
    grad.addColorStop(0.55, col);
    grad.addColorStop(1, shadeHex(col, 0.2));
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(x - wd * 0.95, baseY);
    g.quadraticCurveTo(x - wd * 0.5, baseY - wd * 0.9, x - wd * 0.45, baseY - wd * 2.2);
    g.lineTo(x + lean - wd * 0.36, topY);
    g.lineTo(x + lean + wd * 0.36, topY);
    g.lineTo(x + wd * 0.45, baseY - wd * 2.2);
    g.quadraticCurveTo(x + wd * 0.5, baseY - wd * 0.9, x + wd, baseY);
    g.closePath();
    g.fill();

    g.strokeStyle = shadeHex(col, -0.45);
    g.globalAlpha = 0.5;
    g.lineWidth = Math.max(0.6, wd * 0.07);
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const y0 = topY + span * (0.12 + hash(seed + k + 9) * 0.7);
      const y1 = Math.min(baseY - 2, y0 + span * 0.14);
      const fx = (hash(seed + k + 1) - 0.5) * wd * 0.55;
      g.moveTo(x + fx + lean * (baseY - y0) / span, y0);
      g.lineTo(x + fx + lean * (baseY - y1) / span, y1);
    }
    g.stroke();
    g.globalAlpha = 1;
  }

  // Still scene layers: sky (with moon/stars) and forest (ridges, trees, floor, pool)
  function pondShorePoints() {
    const jx = (i, a) => (hash(910 + i) - 0.5) * w * a;
    const jy = (i, a) => (hash(930 + i) - 0.5) * h * a;
    return [
      { x: w * 1.24, y: h * 1.18 },
      { x: w * 0.98 + jx(1, 0.03), y: h * 1.10 },
      { x: w * 0.80 + jx(2, 0.04), y: h * 1.05 + jy(2, 0.02) },
      { x: w * 0.62 + jx(3, 0.035), y: h * 0.99 + jy(3, 0.02) },
      { x: w * 0.52 + jx(4, 0.03), y: h * 0.92 + jy(4, 0.018) },
      { x: w * 0.60 + jx(5, 0.035), y: h * 0.88 + jy(5, 0.016) },
      { x: w * 0.48 + jx(6, 0.03), y: h * 0.84 + jy(6, 0.014) },
      { x: w * 0.58 + jx(7, 0.035), y: h * 0.80 + jy(7, 0.014) },
      { x: w * 0.72 + jx(8, 0.035), y: h * 0.768 + jy(8, 0.014) },
      { x: w * 0.86 + jx(9, 0.03), y: h * 0.782 + jy(9, 0.012) },
      { x: w * 0.98 + jx(10, 0.03), y: h * 0.758 + jy(10, 0.012) },
      { x: w * 1.10 + jx(11, 0.025), y: h * 0.80 + jy(11, 0.012) },
      { x: w * 1.20, y: h * 0.90 + jy(12, 0.01) },
      { x: w * 1.26, y: h * 1.02 }
    ];
  }

  function tracePondShore(g, inset = 0) {
    let pts = pondShorePoints();
    if (inset) {
      const cx = w * 0.90, cy = h * 0.92;
      pts = pts.map(pt => {
        const dx = pt.x - cx, dy = pt.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        return { x: pt.x - dx / d * inset, y: pt.y - dy / d * inset };
      });
    }
    const n = pts.length;
    const mid = i => {
      const a = pts[i], b = pts[(i + 1) % n];
      return { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 };
    };
    const start = mid(n - 1);
    g.moveTo(start.x, start.y);
    for (let i = 0; i < n; i++) {
      const m = mid(i);
      g.quadraticCurveTo(pts[i].x, pts[i].y, m.x, m.y);
    }
    g.closePath();
  }

  // Visible shore height at x: the highest pond edge that crosses this column.
  function shoreYAt(x) {
    const pts = pondShorePoints();
    let best = null;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a.x - x) * (b.x - x) > 0) continue;
      const u = (x - a.x) / ((b.x - a.x) || 1);
      const y = a.y + (b.y - a.y) * u;
      if (y > h * 0.95) continue;
      if (best == null || y < best) best = y;
    }
    return best == null ? h * 0.8 : best;
  }

  // Bare drowned snag in the lower-right water, where the trunk meets the surface.
  function snagLayout() {
    const x = w * 0.89;
    const surfaceY = h * 0.90;
    const topY = surfaceY - h * 0.14;
    const baseY = surfaceY + h * 0.08;
    const u = h * 0.15;
    const tw = Math.max(1.15, h * 0.0032);
    const P = (nx, ny) => ({ x: x + nx * w * 0.11, y: surfaceY + ny * u });
    const seg = (a, b, width, bow, seat) => ({
      x1: a.x, y1: a.y, x2: b.x, y2: b.y,
      w: width, bow: bow == null ? 0.045 : bow, seat: !!seat
    });
    const fork = P(0.02, -0.22);
    const L = P(-0.46, -0.46);
    const R = P(0.36, -0.38);
    const branches = [
      seg(P(0, 0.36), fork, tw * 4.8, 0.02),
      seg(fork, L, tw * 2.6, 0.06),
      seg(L, P(-0.68, -0.62), tw * 1.4, 0.04, true),
      seg(fork, R, tw * 2.5, -0.05),
      seg(R, P(0.52, -0.26), tw * 1.4, 0.04, true),
      seg(fork, P(0.06, -0.68), tw * 1.7, 0.02),
      seg(P(0.06, -0.68), P(-0.1, -0.84), tw * 1.1, 0.03, true)
    ];
    const rocks = [
      { x: w * 0.64, y: shoreYAt(w * 0.64) + h * 0.02, rx: h * 0.015 },
      { x: w * 0.70, y: shoreYAt(w * 0.70) + h * 0.03, rx: h * 0.011 },
      { x: w * 0.91, y: shoreYAt(w * 0.91) + h * 0.02, rx: h * 0.013 }
    ];
    const log = {
      x1: w * 0.60,
      y1: shoreYAt(w * 0.60) + h * 0.01,
      x2: w * 0.70,
      y2: shoreYAt(w * 0.70) + h * 0.055,
      wd: Math.max(7, h * 0.015)
    };
    const foot = 9 * 0.72 * Math.min(w / 850, 1.15);
    const seats = branches.filter(b => b.seat).map((b, seatIndex) => ({
      treeIndex: 100,
      seatIndex,
      snag: true,
      x: b.x1 + (b.x2 - b.x1) * 0.62,
      y: b.y1 + (b.y2 - b.y1) * 0.62 - foot,
      r: h * 0.04
    }));
    snagSeats = seats;
    return { x, topY, baseY, surfaceY, wd: tw * 4.8, branches, rocks, log, seats };
  }

  function snagLimbCurve(b) {
    const dx = b.x2 - b.x1, dy = b.y2 - b.y1;
    const len = Math.hypot(dx, dy) || 1;
    const px = -dy / len, py = dx / len;
    const bow = len * (b.bow == null ? 0.14 : b.bow);
    return {
      x1: b.x1, y1: b.y1, x2: b.x2, y2: b.y2,
      cx: (b.x1 + b.x2) * 0.5 + px * bow,
      cy: (b.y1 + b.y2) * 0.5 + py * bow
    };
  }

  function drawSnagTwigs(g, branches, col) {
    g.strokeStyle = col;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const ordered = branches.slice().sort((a, b) => b.w - a.w);
    for (const b of ordered) {
      const c = snagLimbCurve(b);
      g.lineWidth = b.w;
      g.beginPath();
      g.moveTo(c.x1, c.y1);
      g.quadraticCurveTo(c.cx, c.cy, c.x2, c.y2);
      g.stroke();
    }
  }

  function drawSnagLog(g, log, color) {
    const dx = log.x2 - log.x1, dy = log.y2 - log.y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * log.wd * 0.5, ny = dx / len * log.wd * 0.5;
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(log.x1 + nx, log.y1 + ny);
    g.lineTo(log.x2 + nx, log.y2 + ny);
    g.lineTo(log.x2 - nx, log.y2 - ny);
    g.lineTo(log.x1 - nx, log.y1 - ny);
    g.closePath();
    g.fill();
    g.beginPath();
    g.ellipse(log.x1, log.y1, log.wd * 0.46, log.wd * 0.32, Math.atan2(dy, dx), 0, TAU);
    g.fill();
  }

  function drawSnagRock(g, rock, capOnly) {
    const ry = rock.rx * 0.46;
    g.fillStyle = capOnly ? '#5c6354' : '#3e463c';
    g.beginPath();
    if (capOnly) g.ellipse(rock.x, rock.y, rock.rx, ry, -0.12, Math.PI, TAU);
    else g.ellipse(rock.x, rock.y + ry * 0.15, rock.rx * 1.05, ry, -0.12, 0, TAU);
    g.fill();
    if (!capOnly) return;
    g.fillStyle = 'rgba(150, 158, 132, 0.45)';
    g.beginPath();
    g.ellipse(rock.x + rock.rx * 0.12, rock.y - ry * 0.35, rock.rx * 0.4, ry * 0.38, -0.2, Math.PI, TAU);
    g.fill();
  }

  // Under the water fill: stump base, rock bodies, and the whole log.
  function drawSnagSubmerged(g, lay) {
    drawSnagTwigs(g, lay.branches, '#5a3d2c');
    lay.rocks.forEach(rock => drawSnagRock(g, rock, false));
    drawSnagLog(g, lay.log, '#3a342c');
  }

  // Bare crown. Drawn again after the animals so they pass behind it.
  function drawSnagAbove(g, lay) {
    g.save();
    const enter = Math.max(10, h * 0.018);
    g.beginPath();
    g.rect(0, 0, w, lay.surfaceY + enter);
    g.clip();
    drawSnagTwigs(g, lay.branches, '#5c4030');
    drawSnagTwigs(g, lay.branches.map(b => ({ ...b, w: Math.max(0.7, b.w * 0.42) })), '#8a6244');
    g.restore();
    lay.rocks.forEach(rock => drawSnagRock(g, rock, true));
    const cut = lay.log.y1 + (lay.log.y2 - lay.log.y1) * 0.48;
    g.save();
    g.beginPath();
    g.rect(0, 0, w, cut);
    g.clip();
    drawSnagLog(g, lay.log, '#5a4c3c');
    g.restore();
  }

  function drawSnagReflection(g, lay) {
    const mirror = y => lay.surfaceY + (lay.surfaceY - y) * 0.62;
    const mirrored = lay.branches.map(b => ({
      x1: b.x1, y1: mirror(b.y1),
      x2: b.x2, y2: mirror(b.y2),
      w: Math.max(0.8, b.w * 0.85),
      bow: b.bow
    }));
    g.save();
    g.globalAlpha = 0.34;
    drawSnagTwigs(g, mirrored, '#243832');
    g.restore();
  }

  function rebuildPondPaths() {
    pondPaintPath = new Path2D();
    pondKeepPath = new Path2D();
    tracePondShore(pondPaintPath, 0);
    // Keep-out larger than the paint so bulky animals (elephants) stay on grass
    tracePondShore(pondKeepPath, -Math.max(26, h * 0.05));
  }

  function paintSkyLayer(g) {
    const look = lightingState();
    const pal = look.palette;
    const night = look.mood === 'night';
    const sky = g.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, pal.sky[0]);
    sky.addColorStop(0.55, pal.sky[1]);
    sky.addColorStop(1, pal.sky[2]);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);

    const sunX = w * pal.sunX, sunY = h * pal.sunY;
    if (night) paintNightSky(g, sunX, sunY);
    else {
      const glow = g.createRadialGradient(sunX, sunY, 4, sunX, sunY, h * 0.55);
      pal.glow.forEach(([stop, col]) => glow.addColorStop(stop, col));
      g.fillStyle = glow;
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#fffde0';
      g.beginPath();
      disc(g, sunX, sunY, h * 0.032);
      g.fill();
    }
  }

  // Ridges, trees, floor, and pool on a transparent canvas so drifting sky sits behind them.
  function paintForestLayer(g) {
    const look = lightingState();
    const pal = look.palette;
    const night = look.mood === 'night';

    // Distant Western Ghats ridges, paler with distance
    (night
      ? [[0.33, '#1a3044', 1.1, 0.045], [0.38, '#142838', 1.9, 0.035], [0.43, '#102030', 3.1, 0.028]]
      : [[0.33, '#a9bfa6', 1.1, 0.045], [0.38, '#93ae90', 1.9, 0.035], [0.43, '#7d9c7a', 3.1, 0.028]]
    ).forEach(([base, col, f, amp], k) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, h);
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        g.lineTo(u * w, h * (base + amp * Math.sin(u * 6.3 * f + k * 2.1) + 0.012 * Math.sin(u * 23 * f + k * 5)));
      }
      g.lineTo(w, h);
      g.fill();
    });

    // Far canopy
    const dusk = look.mood === 'evening';
    const farCols = night ? ['#10355a', '#0a2341', '#123553'] : dusk
      ? ['#854440', '#a75e42', '#713d3b'] : ['#397364', '#4c8368', '#2d6553'];
    for (let i = 0; i < 17; i++) {
      const x = (i / 16) * w + (hash(i) - 0.5) * w * 0.04;
      crown(g, x, h * (0.43 + hash(i + 30) * 0.06), h * (0.12 + hash(i + 60) * 0.04), farCols[i % 3], i * 13);
    }

    // Slender, forked trunks recede into the mist behind the playable branches.
    g.fillStyle = night ? '#061327' : dusk ? '#452532' : '#103c36';
    for (let i = 0; i < 39; i++) {
      const x = hash(3200 + i) * w;
      if (Math.abs(x - pal.sunX * w) < h * 0.065) continue;
      const tip = x + (hash(i + 3300) - 0.5) * h * 0.12;
      const size = h * (0.003 + hash(i + 3400) * 0.012);
      g.globalAlpha = 0.2 + hash(i + 3500) * 0.5;
      g.beginPath();
      g.moveTo(x - size, h * 0.64);
      g.lineTo(tip, 0);
      g.lineTo(tip + size, 0);
      g.lineTo(x + size, h * 0.64);
      g.moveTo((tip + x) / 2, h * 0.32);
      g.lineTo(tip + (i % 2 ? 1 : -1) * h * 0.1, h * 0.14);
      g.lineTo((tip + x) / 2, h * 0.27);
      g.fill();
    }
    g.globalAlpha = 1;

    // Haze hanging between the far canopy and the nearer trees
    const haze = g.createLinearGradient(0, h * 0.36, 0, h * 0.62);
    pal.haze.forEach(([stop, col]) => haze.addColorStop(stop, col));
    g.fillStyle = haze;
    g.fillRect(0, h * 0.36, w, h * 0.26);

    // Forest floor, sunlit at the back and shaded toward the window
    const floor = g.createLinearGradient(0, h * 0.56, 0, h);
    floor.addColorStop(0, night ? '#07263c' : '#183f2d');
    floor.addColorStop(0.25, night ? '#125059' : dusk ? '#70632b' : '#749632');
    floor.addColorStop(0.6, night ? '#102839' : '#34572b');
    floor.addColorStop(1, night ? '#061625' : '#163624');
    g.fillStyle = floor;
    g.beginPath();
    g.moveTo(0, h * 0.63);
    g.quadraticCurveTo(w * 0.5, h * 0.55, w, h * 0.65);
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.fill();

    // Midground trees at the back of the clearing — uneven gaps so the treeline is not a grid
    const trees = [];
    const treeFracs = [0.04, 0.19, 0.36, 0.55, 0.74, 0.93];
    for (let i = 0; i < 6; i++) {
      trees.push({
        x: w * treeFracs[i] + (hash(i + 90) - 0.5) * w * 0.028,
        wd: Math.max(6, h * (0.02 + hash(i + 100) * 0.016)),
        top: h * (0.18 + hash(i + 110) * 0.09)
      });
    }
    perchTrees = trees.map((tr, i) => {
      const r = h * (0.095 + hash(i + 130) * 0.03);
      return { x: tr.x, y: tr.top + h * 0.02 + r * 0.38, r, treeIndex: i };
    });
    branchSeats = [];
    perchTrees.forEach((tr, i) => {
      const n = 3;
      const spots = [[-1.05, 0.22], [0.02, -0.7], [1.15, 0.28]];
      for (let s = 0; s < n; s++) {
        const o = spots[s];
        branchSeats.push({
          treeIndex: i,
          seatIndex: s,
          x: tr.x + o[0] * tr.r,
          y: tr.y + o[1] * tr.r,
          r: tr.r
        });
      }
    });
    trunk(g, w * 0.012, h * 0.65, -10, Math.max(12, h * 0.05), '#343b2c', 51);
    trunk(g, w * 0.99, h * 0.665, -10, Math.max(12, h * 0.045), '#3a3a2b', 67);
    trees.forEach((tr, i) => trunk(g, tr.x, groundTop(tr.x) + h * 0.025, tr.top, tr.wd, night ? '#0c2031' : i % 2 ? '#352b23' : '#263429', i * 7 + 200));

    // Low bushes along the treeline
    for (let i = 0; i < 29; i++) {
      const x = (i + 0.5) / 29 * w + (hash(i + 150) - 0.5) * w * 0.04;
      crown(g, x, groundTop(x) - h * 0.018, h * (0.037 + hash(i + 170) * 0.041), night ? (i % 2 ? '#0e4050' : '#082535') : (i % 2 ? '#315d28' : '#15432d'), i * 11 + 500);
    }

    // Crowns of the midground trees
    const midCols = night ? ['#07314a', '#061d31', '#084052'] : dusk
      ? ['#343821', '#202c23', '#514323'] : ['#165436', '#0f3c30', '#28642c'];
    for (let i = 0; i < 18; i++) {
      const x = w * i / 17;
      if (Math.abs(x - pal.sunX * w) < h * 0.18) continue;
      crown(g, x, h * hash(i + 211) * 0.12, h * (0.12 + hash(i + 240) * 0.1), midCols[i % 3], i * 23);
    }
    trees.forEach((tr, i) => {
      const side = shiftOffMoon(tr.x + (hash(i + 140) - 0.5) * h * 0.18, tr.top + h * 0.075, h * 0.075, night, pal);
      crown(g, side.x, side.y, h * 0.075, midCols[(i + 1) % 3], i * 19 + 350);
      const mainR = h * (0.095 + hash(i + 130) * 0.03);
      const main = shiftOffMoon(tr.x, tr.top + h * 0.02, mainR, night, pal);
      crown(g, main.x, main.y, mainR, midCols[i % 3], i * 17 + 300);
    });

    // Nearer rise of the floor
    const near = g.createLinearGradient(0, h * 0.7, 0, h);
    near.addColorStop(0, night ? '#0c303d' : '#284d26');
    near.addColorStop(1, night ? '#041523' : '#102f25');
    g.fillStyle = near;
    g.beginPath();
    g.moveTo(0, h * 0.78);
    g.quadraticCurveTo(w * 0.5, h * 0.67, w, h * 0.77);
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.fill();

    // Dappled sunlight on the ground
    g.fillStyle = night ? 'rgba(73,203,232,0.08)' : 'rgba(235,240,94,0.14)';
    g.beginPath();
    for (let i = 0; i < 140; i++) {
      const dx = hash(i + 400) * w, dy = h * (0.64 + hash(i + 420) * 0.1);
      const drx = w * (0.004 + hash(i + 440) * 0.033);
      g.moveTo(dx + drx, dy);
      g.ellipse(dx, dy, drx, h * (0.001 + hash(i + 460) * 0.005), 0, 0, TAU);
    }
    g.fill();

    // Leaf litter
    g.globalAlpha = 0.45;
    const litter = ['#7a6a3f', '#8d7b4a', '#5d5233', '#9aa35e'];
    for (let i = 0; i < 90; i++) {
      g.fillStyle = litter[i % 4];
      g.fillRect(hash(i + 600) * w, h * (0.62 + hash(i + 700) * 0.24), 2.2, 1.1);
    }
    g.globalAlpha = 1;

    // Grass tufts across the clearing
    for (let pass = 0; pass < 2; pass++) {
      g.strokeStyle = night ? (pass ? '#287485' : '#0a222d') : pass ? '#aec84a' : '#34582c';
      g.lineWidth = 1;
      g.beginPath();
      for (let i = pass; i < 140; i += 2) {
        const tx = hash(i + 800) * w, ty = h * (0.615 + hash(i + 840) * 0.22);
        const len = h * (0.008 + hash(i + 880) * 0.012);
        for (let b = -1; b <= 1; b++) {
          g.moveTo(tx + b * 1.6, ty);
          g.lineTo(tx + b * 3.4, ty - len * (b ? 0.8 : 1));
        }
      }
      g.stroke();
    }

    // A few mossy stones
    [[0.3, 0.668, 1], [0.86, 0.705, 1.3], [0.11, 0.745, 0.9]].forEach(([u, v, s]) => {
      const rx = h * 0.022 * s, x = u * w, y = v * h;
      g.fillStyle = '#59604f';
      g.beginPath();
      g.ellipse(x, y, rx, rx * 0.55, 0, Math.PI, TAU);
      g.fill();
      g.fillStyle = '#7f8873';
      g.beginPath();
      g.ellipse(x + rx * 0.2, y - rx * 0.2, rx * 0.55, rx * 0.28, -0.2, Math.PI, TAU);
      g.fill();
      g.fillStyle = 'rgba(78,112,60,0.7)';
      g.beginPath();
      g.ellipse(x - rx * 0.35, y - rx * 0.1, rx * 0.4, rx * 0.2, 0.2, Math.PI, TAU);
      g.fill();
    });

    // Edge of a large forest pool: uneven muddy bank, then still water (ripples are live)
    {
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.strokeStyle = '#5a5238';
      g.lineWidth = Math.max(18, h * 0.034);
      g.beginPath();
      tracePondShore(g, 0);
      g.stroke();
      g.strokeStyle = '#3d4630';
      g.lineWidth = Math.max(11, h * 0.02);
      g.beginPath();
      tracePondShore(g, 0);
      g.stroke();
      g.strokeStyle = '#2a382c';
      g.lineWidth = Math.max(5, h * 0.01);
      g.beginPath();
      tracePondShore(g, 0);
      g.stroke();
      const lay = snagLayout();
      drawSnagSubmerged(g, lay);
      const water = g.createLinearGradient(0, h * 0.64, 0, h);
      if (night) {
        water.addColorStop(0, '#0c1826');
        water.addColorStop(0.45, '#143044');
        water.addColorStop(1, '#1a3c56');
      } else {
        water.addColorStop(0, '#102a2b');
        water.addColorStop(0.28, '#14372e');
        water.addColorStop(0.62, dusk ? '#615354' : '#367970');
        water.addColorStop(1, '#10364a');
      }
      g.fillStyle = water;
      g.beginPath();
      tracePondShore(g, 0);
      g.fill();
      g.save();
      g.beginPath();
      tracePondShore(g, 0);
      g.clip();
      const refl = g.createLinearGradient(0, h * 0.62, 0, h * 0.82);
      if (night) {
        refl.addColorStop(0, 'rgba(40,70,100,0.2)');
        refl.addColorStop(1, 'rgba(20,40,60,0)');
      } else {
        refl.addColorStop(0, 'rgba(170,198,184,0.38)');
        refl.addColorStop(0.55, 'rgba(110,140,125,0.16)');
        refl.addColorStop(1, 'rgba(80,110,95,0)');
      }
      g.fillStyle = refl;
      g.fillRect(w * 0.4, h * 0.6, w * 0.7, h * 0.28);
      g.fillStyle = 'rgba(55,85,72,0.16)';
      for (let k = 0; k < 6; k++) {
        g.beginPath();
        g.ellipse(
          w * (0.58 + hash(k + 910) * 0.4),
          h * (0.70 + hash(k + 920) * 0.12),
          w * (0.05 + hash(k + 930) * 0.06),
          h * 0.035,
          -0.2,
          0, TAU
        );
        g.fill();
      }
      drawSnagReflection(g, lay);
      paintLightReflection(g, pal);
      g.restore();
      drawSnagAbove(g, lay);
      // A couple of low stones on the grass beside the visible shore
      const bx = w * 0.42, by = h * 0.74;
      [[0, 0, 1], [0.7, 0.18, 0.62]].forEach(([ox, oy, s], i) => {
        const rx = h * 0.02 * s, x = bx + ox * h * 0.035, y = by + oy * h * 0.018;
        g.fillStyle = i ? '#5e6554' : '#4e5548';
        g.beginPath();
        g.ellipse(x, y, rx, rx * 0.48, -0.1, Math.PI * 0.95, TAU + 0.1);
        g.fill();
        g.fillStyle = 'rgba(140,148,120,0.4)';
        g.beginPath();
        g.ellipse(x + rx * 0.15, y - rx * 0.16, rx * 0.42, rx * 0.2, -0.2, Math.PI, TAU);
        g.fill();
      });
    }
  }

  function paintBackdrop(g) {
    paintSkyLayer(g);
    paintForestLayer(g);
  }

  function skyEffectsEnv() {
    const look = lightingState();
    const pal = look.palette;
    return {
      w,
      h,
      mood: look.mood,
      rain: weather.wet ? weather.strength : 0,
      cloudDrift: weather.cloudDrift,
      moonX: w * pal.sunX,
      moonY: h * pal.sunY,
      moonR: Math.max(12, h * 0.034)
    };
  }

  let skyCache = null;
  let forestCache = null;
  let appliedMood = null;

  function lightingState() {
    const api = window.WildlifeSettings;
    const lightingOn = api && api.getRealtimeLighting ? api.getRealtimeLighting() : true;
    const nightOn = api && api.getNightEnabled ? api.getNightEnabled() : true;
    const dl = window.WildlifeDaylight;
    if (dl && dl.resolve) return dl.resolve({ lightingOn, nightOn });
    return {
      mood: 'morning',
      palette: {
        sky: ['#a7c3b3', '#cfd9b6', '#9fb78f'],
        sunX: 0.76,
        sunY: 0.17,
        glow: [[0, 'rgba(252,240,196,0.75)'], [0.35, 'rgba(248,234,184,0.28)'], [1, 'rgba(246,233,184,0)']],
        haze: [[0, 'rgba(214,224,196,0)'], [0.55, 'rgba(214,224,196,0.36)'], [1, 'rgba(214,224,196,0)']],
        shaftRgb: '240,230,170',
        shaftAlpha: 0.11,
        shaftWave: 0.035,
        wash: null,
        mote: 'rgba(250,244,205,0.55)'
      },
      label: '8:15 AM',
      icon: '☀'
    };
  }

  function applyDaylightChrome() {
    const st = lightingState();
    const label = $('timeLabel');
    if (label) label.textContent = st.label;
    const icon = $('timeIcon');
    if (icon) icon.textContent = st.icon;
    return st;
  }

  function syncDaylightLook() {
    const st = applyDaylightChrome();
    if (st.mood !== appliedMood) rebuildBackdrop();
  }

  function rebuildBackdrop() {
    if (!skyCache) skyCache = document.createElement('canvas');
    if (!forestCache) forestCache = document.createElement('canvas');
    skyCache.width = forestCache.width = canvas.width;
    skyCache.height = forestCache.height = canvas.height;
    if (!skyCache.width || !skyCache.height) return;
    const skyG = skyCache.getContext('2d');
    skyG.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintSkyLayer(skyG);
    const forestG = forestCache.getContext('2d');
    forestG.setTransform(dpr, 0, 0, dpr, 0, 0);
    forestG.clearRect(0, 0, w, h);
    paintForestLayer(forestG);
    rebuildPondPaths();
    appliedMood = lightingState().mood;
  }

  function blitBackdropLayers(t) {
    if (skyCache && skyCache.width > 0) ctx.drawImage(skyCache, 0, 0, w, h);
    else paintSkyLayer(ctx);
    if (window.WildlifeSkyEffects) window.WildlifeSkyEffects.draw(ctx, t, skyEffectsEnv());
    if (forestCache && forestCache.width > 0) ctx.drawImage(forestCache, 0, 0, w, h);
    else paintForestLayer(ctx);
  }

  function drawWindBackdrop(t) {
    if (!weather.gust) return;
    const look = lightingState();
    const night = look.mood === 'night';
    const dusk = look.mood === 'evening';
    const g = weather.gust;

    // Background tree crowns and treeline bushes swaying in wind waves
    const crownCols = night
      ? ['#0b3c58', '#08273e', '#104960']
      : dusk ? ['#424628', '#2c382c', '#5e4e2a'] : ['#1d603e', '#154638', '#307034'];
    perchTrees.forEach((tr, i) => {
      const wave = Math.sin(t * 2.1 + i * 1.3) * 0.5 + 0.5 * Math.sin(t * 0.9 + i * 2.4);
      const swayX = g * (5 + wave * 6);
      const swayY = g * Math.cos(t * 1.8 + i) * 1.8;
      ctx.fillStyle = crownCols[i % 3];
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const ang = -2.4 + k * 0.22;
        const dist = tr.r * (0.72 + hash(i * 31 + k) * 0.34);
        const lx = tr.x + Math.cos(ang) * dist + swayX * (0.6 + 0.4 * Math.sin(k + t * 2.6));
        const ly = tr.y - tr.r * 0.32 + Math.sin(ang) * dist * 0.75 + swayY;
        const sr = tr.r * (0.075 + hash(i * 19 + k) * 0.055);
        disc(ctx, lx, ly, sr);
      }
      ctx.fill();
    });

    // Treeline bush tops rustling along the back of the glade
    ctx.fillStyle = night ? '#114a5c' : dusk ? '#434d28' : '#386a2f';
    ctx.beginPath();
    for (let i = 0; i < 29; i++) {
      const bx = (i + 0.5) / 29 * w + (hash(i + 150) - 0.5) * w * 0.04;
      const by = groundTop(bx) - h * 0.018;
      const br = h * (0.037 + hash(i + 170) * 0.041);
      const shift = g * (3.2 + 2.6 * Math.sin(t * 2.8 + bx * 0.015 + i));
      for (let k = 0; k < 3; k++) {
        const ox = (k - 1) * br * 0.48 + shift;
        const oy = -br * (0.58 + (k === 1 ? 0.16 : 0)) + Math.cos(t * 2.4 + i + k) * g * 1.2;
        disc(ctx, bx + ox, by + oy, br * 0.26);
      }
    }
    ctx.fill();

    // Mid-clearing grass tufts bending in travelling wind ripples across the ground
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = night ? (pass ? '#2f8295' : '#0f2c3a') : pass ? '#b8d252' : '#3c6332';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let i = pass; i < 110; i += 2) {
        const tx = hash(i + 800) * w;
        const ty = h * (0.615 + hash(i + 840) * 0.22);
        if (tx > w * 0.47 && ty > h * 0.74) continue;
        const len = h * (0.010 + hash(i + 880) * 0.014);
        const ripple = Math.sin(t * 3.1 - tx * 0.012 + i * 0.4);
        const bend = g * (5.5 + 3.5 * ripple);
        for (let b = -1; b <= 1; b += 2) {
          ctx.moveTo(tx + b * 1.5, ty);
          ctx.quadraticCurveTo(tx + b * 2.2 + bend * 0.45, ty - len * 0.55, tx + b * 3.0 + bend, ty - len);
        }
      }
      ctx.stroke();
    }

    // Ground-level leaf litter shifting and sliding in short bursts on the clearing floor
    const litterCols = night ? ['#2d5358', '#3c6668', '#223f46'] : ['#8d7b4a', '#9aa35e', '#7a6a3f'];
    for (let i = 0; i < 28; i++) {
      const cycle = (t * (0.45 + hash(i + 610) * 0.35) + hash(i + 620) * 7) % 4.2;
      const slide = cycle < 1.3 ? Math.sin(cycle / 1.3 * Math.PI) : 0;
      const baseX = hash(i + 630) * w * 0.88 + w * 0.04;
      const lx = (baseX + (Math.floor((t * 0.45 + hash(i + 620) * 7) / 4.2) * 19 + slide * 14 * g)) % (w * 0.92);
      const ly = h * (0.63 + hash(i + 640) * 0.19) - slide * g * 1.8;
      if (lx > w * 0.47 && ly > h * 0.74) continue;
      ctx.fillStyle = litterCols[i % 3];
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(slide * g * 1.6 + i);
      ctx.fillRect(-1.8, -0.8, 3.6, 1.6);
      ctx.restore();
    }
  }

  function drawBackground(t, throughLens) {
    // Sky and forest are cached separately so soft clouds can drift between them.
    // Through the binoculars they are redrawn live so they stay sharp when magnified.
    if (!throughLens && skyCache && forestCache && skyCache.width > 0 && forestCache.width > 0) {
      blitBackdropLayers(t);
    } else {
      paintSkyLayer(ctx);
      if (window.WildlifeSkyEffects) window.WildlifeSkyEffects.draw(ctx, t, skyEffectsEnv());
      paintForestLayer(ctx);
    }
    drawWindBackdrop(t);

    // Live water: slow caustics, drifting highlights, and broken shore foam
    ctx.save();
    ctx.beginPath();
    tracePondShore(ctx, 0);
    ctx.clip();
    for (let k = 0; k < 7; k++) {
      const phase = t * (0.18 + k * 0.025) + k * 1.4;
      const pulse = 0.5 + 0.5 * Math.sin(phase);
      ctx.fillStyle = 'rgba(196,235,245,' + (0.04 + 0.09 * pulse).toFixed(3) + ')';
      ctx.beginPath();
      ctx.ellipse(
        w * (0.72 + Math.sin(phase) * 0.08),
        h * (0.80 + k * 0.028) + Math.cos(phase * 0.65) * 7,
        w * (0.16 - k * 0.012),
        h * (0.002 + 0.004 * pulse),
        0.02 * Math.sin(phase * 0.45),
        0, TAU
      );
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,248,0.28)';
    ctx.lineWidth = 1.15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const u = (t * 0.06 + k * 0.17) % 1;
      const x0 = w * (0.48 + u * 0.5);
        const y0 = h * (0.78 + hash(k + 44) * 0.08) + Math.sin(t * 0.55 + k) * 3.5;
      const lift = Math.sin(t * 0.9 + k * 1.3) * 4;
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x0 + 22, y0 + 2 + lift * 0.4, x0 + 48, y0 + lift * 0.15);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,250,0.55)';
    for (let k = 0; k < 10; k++) {
      const spark = 0.5 + 0.5 * Math.sin(t * 1.7 + k * 2.3);
      if (spark < 0.72) continue;
      ctx.globalAlpha = (spark - 0.72) * 2.2;
      ctx.beginPath();
      ctx.arc(
        w * (0.52 + hash(k + 70) * 0.42),
        h * (0.78 + hash(k + 80) * 0.12),
        0.7 + spark * 0.7,
        0, TAU
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (weather.wet) window.WildlifeWeather.ripples(ctx, w, h, weather);
    // Slow rings where the snag and the in-water rocks meet the surface
    {
      const lay = snagLayout();
      const rings = [{ x: lay.x, y: lay.surfaceY + h * 0.02, rx: h * 0.05, ry: h * 0.012 }];
      lay.rocks.forEach(rock => rings.push({ x: rock.x, y: rock.y, rx: rock.rx * 2.4, ry: rock.rx * 0.7 }));
      ctx.lineCap = 'round';
      rings.forEach((ring, i) => {
        const breath = 0.22 + 0.1 * Math.sin(t * 0.65 + i * 1.4);
        ctx.strokeStyle = 'rgba(232,240,228,' + breath.toFixed(3) + ')';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(
          ring.x,
          ring.y + Math.sin(t * 0.5 + i) * 1.2,
          ring.rx * (1 + 0.06 * Math.sin(t * 0.7 + i)),
          ring.ry,
          0,
          0, TAU
        );
        ctx.stroke();
      });
    }
    ctx.restore();
    // Close look: drifting leaves and extra surface ripples, only through binoculars or the camera
    if (throughLens && window.WildlifeWaterOptics) {
      window.WildlifeWaterOptics.draw(ctx, t, waterOpticsEnv());
    }
    // Broken foam only on the visible grass-side rim (not a full oval outline)
    {
      const pts = pondShorePoints();
      const breath = 0.18 + 0.1 * Math.sin(t * 0.7);
      ctx.strokeStyle = 'rgba(232,240,228,' + breath.toFixed(3) + ')';
      ctx.lineWidth = 2 + Math.sin(t * 0.55) * 0.35;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 4; i <= 11 && i < pts.length - 1; i++) {
        if (i % 2 === 0) ctx.moveTo(pts[i].x, pts[i].y);
        else ctx.quadraticCurveTo(
          pts[i].x + Math.sin(t * 0.8 + i) * 2,
          pts[i].y + Math.cos(t * 0.6 + i) * 1.5,
          pts[i + 1].x,
          pts[i + 1].y
        );
      }
      ctx.stroke();
    }

    // Fan out from one opening in the canopy, fading before the bank.
    ctx.save();
    if (weather.wet || weather.type?.name === 'Mist') ctx.globalAlpha = 1 - weather.strength * 0.94;
    const pal = lightingState().palette;
    const sx = w * pal.sunX, sy = h * pal.sunY;
    const bloom = ctx.createRadialGradient(sx, sy, 0, sx, sy, h * 0.54);
    bloom.addColorStop(0, 'rgba(' + pal.shaftRgb + ',0.55)');
    bloom.addColorStop(0.34, 'rgba(' + pal.shaftRgb + ',0.22)');
    bloom.addColorStop(1, 'rgba(' + pal.shaftRgb + ',0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) {
      const x = sx - h * (0.11 + i * 0.108 + hash(i) * 0.06);
      const strength = pal.shaftAlpha + Math.sin(t * 0.25 + i * 1.7) * pal.shaftWave;
      const beam = ctx.createLinearGradient(0, sy, 0, h * 0.74);
      beam.addColorStop(0, 'rgba(' + pal.shaftRgb + ',' + strength.toFixed(3) + ')');
      beam.addColorStop(1, 'rgba(' + pal.shaftRgb + ',0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(sx - h * 0.014, sy);
      ctx.lineTo(sx + h * 0.014, sy);
      ctx.lineTo(x + h * (i % 2 ? 0.028 : 0.092), h * 0.74);
      ctx.lineTo(x, h * 0.74);
      ctx.fill();
    }

    // Drifting motes stay on the open window. Optics and zoomed captures leave them out.
    if (!throughLens && !opticsOn()) {
      ctx.fillStyle = pal.mote;
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const mx = (hash(i + 40) * w + Math.sin(t * 0.3 + i * 2.2) * 26 + w) % Math.max(1, w);
        const my = h * (0.3 + hash(i + 50) * 0.36) + Math.sin(t * 0.5 + i) * 9;
        disc(ctx, mx, my, 0.9 + hash(i + 60) * 0.7);
      }
      ctx.fill();
    }
    ctx.restore();
    if (!throughLens) drawCrownRustle(t);
    if (!throughLens) drawFishingHint(t);
  }

  // Leaves stirring around a monkey in the canopy. No silhouette — motion only.
  // Small leaves flutter unevenly in soft gusts; pale undersides flash as they flip,
  // and a hop or landing shakes that patch harder for a moment.
  function drawCrownRustle(t) {
    for (const c of creatures) {
      if (c.gone || c.kind !== 'monkey' || !c.perch || c.treeIndex == null) continue;
      const tree = perchTrees[c.treeIndex];
      if (!tree) continue;
      const cx = c.hop ? c.hop.fromX : c.x;
      const cy = c.hop ? c.hop.fromY : c.y;
      const since = c.shookAt == null ? 99 : elapsed - c.shookAt;
      const shake = Math.exp(-since * 1.6) * 1.5;
      const gust = 0.3 + 0.4 * Math.max(0, Math.sin(t * 0.43 + c.phase) * Math.sin(t * 1.17 + c.phase * 2));
      const amp = gust + shake;
      const r = tree.r;
      const groups = [[], [], []];
      for (let k = 0; k < 18; k++) {
        const seed = c.treeIndex * 37 + (c.seatIndex || 0) * 11 + k;
        const f = 2.2 + hash(seed + 9) * 3.4;
        const p = hash(seed + 13) * TAU;
        const jitter = Math.sin(t * f + p) * 0.65 + Math.sin(t * f * 2.3 + p * 1.7) * 0.25;
        const len = r * (0.07 + hash(seed + 21) * 0.05);
        const x = cx + (hash(seed) - 0.5) * r * 0.75 + jitter * amp * r * 0.035;
        const y = cy - r * 0.04 + (hash(seed + 5) - 0.65) * r * 0.55 + Math.abs(jitter) * amp * r * 0.02;
        const ang = (hash(seed + 17) - 0.5) * 2.4 + jitter * amp * 0.55;
        const flip = Math.sin(t * f * 0.9 + p) * amp;
        groups[flip > 0.55 ? 2 : k % 2].push([x, y, len * 0.42, len, ang]);
      }
      ctx.save();
      ctx.globalAlpha = 0.9;
      ['#3f6443', '#557a4f', '#a3bc8c'].forEach((col, gi) => {
        if (!groups[gi].length) return;
        ctx.fillStyle = col;
        ctx.beginPath();
        for (const [x, y, rx, ry, ang] of groups[gi]) ell(x, y, rx, ry, ang);
        ctx.fill();
      });
      ctx.restore();
    }
  }

  // Motion on the pool while a kingfisher fishes. No bird — splash only, like the canopy rustle.
  function drawFishingHint(t) {
    for (const c of creatures) {
      if (c.gone || !c.fishing || c.kind !== 'kingfisher') continue;
      const wx = c.waterX, wy = c.waterY;
      if (wx == null || wy == null) continue;
      const airborne = c.fishPhase === 'toHover' || c.fishPhase === 'hover'
        || c.fishPhase === 'dive' || c.fishPhase === 'return';
      const splashAge = c.splashAt == null ? 99 : elapsed - c.splashAt;
      if (!airborne && splashAge > 1.6) continue;
      ctx.save();
      if (airborne && (c.fishPhase === 'hover' || c.fishPhase === 'toHover')) {
        const pulse = 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(t * 3.2 + c.phase));
        ctx.strokeStyle = 'rgba(210,230,225,' + (0.18 * pulse) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(wx, wy, 10 + pulse * 4, 4.2 + pulse * 1.4, 0, 0, TAU);
        ctx.stroke();
      }
      if (splashAge < 1.6) {
        const u = splashAge / 1.6;
        const fade = 1 - u;
        ctx.strokeStyle = 'rgba(230,245,240,' + (0.42 * fade) + ')';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(wx, wy, 8 + u * 22, 3.2 + u * 9, 0, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(180,210,205,' + (0.28 * fade) + ')';
        ctx.beginPath();
        ctx.ellipse(wx, wy, 5 + u * 14, 2 + u * 6, 0, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = 'rgba(245,252,250,' + (0.5 * fade) + ')';
        ctx.beginPath();
        for (let k = 0; k < 7; k++) {
          const ang = -1.15 + k * 0.38;
          const lift = (1 - u) * (9 + hash(c.phase + k + 3) * 7);
          disc(ctx, wx + Math.cos(ang) * (4 + u * 8), wy - lift, 1.1 * fade);
        }
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // A broad leaf from its base to its tip, with a pale midrib
  function drawLeaf(bx, by, ang, len, col) {
    const tx = bx + Math.sin(ang) * len, ty = by - Math.cos(ang) * len;
    const nx = Math.cos(ang) * len * 0.22, ny = Math.sin(ang) * len * 0.22;
    const mx = (bx + tx) / 2, my = (by + ty) / 2;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(mx + nx, my + ny, tx, ty);
    ctx.quadraticCurveTo(mx - nx, my - ny, bx, by);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,190,130,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }

  function drawForegroundFoliage(t) {
    // Shade pooling at the very front
    const shade = ctx.createLinearGradient(0, h * 0.8, 0, h);
    shade.addColorStop(0, 'rgba(22,42,30,0)');
    shade.addColorStop(1, 'rgba(18,36,26,0.7)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, h * 0.8, w, h * 0.2);

    // Foreground shrubs, back rows first. Keep the lower-right pool clear of tall plants.
    for (let row = 0; row < 4; row++) {
      for (let i = row; i < 26; i += 4) {
        const x = (i / 25) * w + Math.sin(i * 12) * 14 + Math.sin(t * 0.7 + i * 1.3) * (1.2 + weather.gust * 2.8) + weather.gust * 3.5;
        if (x > w * 0.5) continue;
        const y = h * (0.83 + row * 0.035);
        const r = h * (0.045 + (i % 3) * 0.012);
        const col = ['#294d37', '#34583b', '#3b6541'][i % 3];
        ctx.fillStyle = shadeHex(col, -0.28);
        ctx.beginPath();
        disc(ctx, x, y + r * 0.15, r);
        disc(ctx, x - r * 0.6, y + r * 0.4, r * 0.78);
        disc(ctx, x + r * 0.65, y + r * 0.38, r * 0.74);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath();
        disc(ctx, x + r * 0.08, y - r * 0.1, r * 0.8);
        disc(ctx, x - r * 0.55, y + r * 0.12, r * 0.56);
        disc(ctx, x + r * 0.62, y + r * 0.1, r * 0.53);
        ctx.fill();
        ctx.fillStyle = shadeHex(col, 0.2);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          ell(x + (hash(i * 9 + k) - 0.4) * r * 1.5, y - r * 0.15 - hash(i * 9 + k + 3) * r * 0.6, r * 0.17, r * 0.08, -0.5 + hash(i + k) * 1.2);
        }
        ctx.fill();
      }
    }

    // Fern-like undergrowth between the shrubs (not over the pool)
    for (let c = 0; c < 7; c++) {
      const bx = (c + 0.5) / 7 * w + (hash(c + 20) - 0.5) * w * 0.07;
      if (bx > w * 0.5) continue;
      const by = h * (0.94 + hash(c + 25) * 0.05);
      for (let f = 0; f < 5; f++) {
        const ang = (f - 2) * 0.5 + Math.sin(t * 0.6 + c + f) * (0.04 + weather.gust * 0.08) + weather.gust * 0.14;
        drawLeaf(bx, by, ang, h * (0.07 + hash(c * 5 + f) * 0.04), f % 2 ? '#3d6b43' : '#2f5a3b');
      }
    }

    // Broad leaves framing the lower corners
    const lean = Math.sin(t * 0.5) * (0.03 + weather.gust * 0.06) + weather.gust * 0.08;
    drawLeaf(0, h * 1.01, 0.9 + lean, h * 0.2, '#213f2d');
    drawLeaf(w * 0.02, h * 1.02, 0.5 + lean, h * 0.26, '#1f3d2b');
    drawLeaf(w * 0.05, h * 1.02, 0.14 - lean, h * 0.2, '#28492f');
    drawLeaf(w, h * 1.04, -0.95 - lean, h * 0.08, '#213f2d');
    drawLeaf(w * 0.98, h * 1.05, -0.55 - lean, h * 0.07, '#1f3d2b');

    // Grass blades bending in the breeze
    for (let pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? '#8fa765' : '#5f8250';
      ctx.lineWidth = pass ? 1 : 1.4;
      ctx.beginPath();
      for (let i = pass; i < 90; i += 2) {
        const x = hash(i + 700) * w, y = h * (0.86 + hash(i + 800) * 0.13);
        if (x > w * 0.5 && y < h * 0.96) continue;
        const len = h * (0.025 + hash(i + 900) * 0.035);
        const bend = Math.sin(t * 1.1 + i) * 3 + (hash(i + 950) - 0.5) * 8 + weather.gust * (6 + 4 * Math.sin(t * 3 + x * 0.01));
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + bend * 0.3, y - len * 0.6, x + bend, y - len);
      }
      ctx.stroke();
    }

    // Leave the sky open around the light source.
    const look = lightingState();
    const moonX = w * look.palette.sunX;
    const night = look.mood === 'night';
    const over = ctx.createLinearGradient(0, 0, 0, h * 0.12);
    over.addColorStop(0, 'rgba(20,40,28,0.6)');
    over.addColorStop(1, 'rgba(20,40,28,0)');
    ctx.fillStyle = over;
    ctx.fillRect(0, 0, w, h * 0.12);
    ctx.fillStyle = night ? '#041b2a' : '#102e1c';
    ctx.beginPath();
    for (let i = 0; i < 15; i++) {
      const x = (i / 14) * w + (hash(i + 300) - 0.5) * w * 0.04;
      if (Math.abs(x - moonX) < w * 0.09) continue;
      disc(ctx, x, -h * 0.02, h * (0.045 + hash(i + 320) * 0.03));
    }
    ctx.fill();

    // Hanging vines and their leaves
    const leaves = [];
    ctx.strokeStyle = night ? '#061d2c' : '#183920';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i < 32; i++) {
      const x = (i + hash(i + 55)) * w / 32;
      if (Math.abs(x - moonX) < w * 0.075) continue;
      const s = Math.sin(t * 0.4 + i) + weather.gust * (0.55 + 0.45 * Math.sin(t * 3 + i));
      const len = h * (0.025 + hash(i + 500) * 0.075);
      ctx.moveTo(x, 0);
      ctx.quadraticCurveTo(x + s * 18, len * 0.4, x + s * 27, len);
      for (let j = 0; j < 3; j++) {
        const u = (j + 1) / 3;
        leaves.push([x + s * (36 * u - 9 * u * u) + (j % 2 ? 6 : -6), len * u, (j % 2 ? 0.55 : -0.5) + s * 0.25, h * (0.012 + hash(i * 5 + j) * 0.011)]);
      }
    }
    ctx.stroke();
    ctx.fillStyle = night ? '#082f41' : '#20471d';
    ctx.beginPath();
    for (const [lx, ly, rot, sz] of leaves) ell(lx, ly, sz * 0.8, sz * 2, rot);
    ctx.fill();
    ctx.fillStyle = night ? '#125065' : look.mood === 'evening' ? '#766124' : '#588127';
    ctx.beginPath();
    for (const [lx, ly, rot, sz] of leaves) ell(lx + 1.5, ly - 1.5, sz * 0.36, sz * 1.5, rot);
    ctx.fill();
  }

  // Push a crown off the moon so the disc sits in a real sky gap, not on the leaves.
  function shiftOffMoon(x, y, r, night, pal) {
    if (!night) return { x, y };
    const mx = w * pal.sunX;
    const my = h * pal.sunY;
    const mr = Math.max(12, h * 0.034) * 1.45;
    const dx = x - mx;
    const dy = y - my;
    const dist = Math.hypot(dx, dy) || 1;
    if (dist >= r + mr) return { x, y };
    const push = r + mr - dist + h * 0.012;
    const side = dx === 0 ? 1 : Math.sign(dx);
    return {
      x: x + side * push,
      y: y + push * 0.45
    };
  }

  // Moon, stars, and beams painted with the sky, before any trees.
  function paintNightSky(g, mx, my) {
    const r = Math.max(12, h * 0.034);
    for (let i = 0; i < 3; i++) {
      const x = mx + (i - 1) * w * 0.045;
      const beam = g.createLinearGradient(mx, my, x, h * 0.72);
      beam.addColorStop(0, 'rgba(196,216,250,0.16)');
      beam.addColorStop(1, 'rgba(196,216,250,0)');
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(mx - r * 0.12, my + r * 0.7);
      g.lineTo(mx + r * 0.22, my + r * 0.7);
      g.lineTo(x - w * 0.01, h * 0.72);
      g.lineTo(x - w * 0.055, h * 0.72);
      g.fill();
    }
    if (window.WildlifeSkyEffects) {
      window.WildlifeSkyEffects.paintStars(g, {
        w, h, moonX: mx, moonY: my, moonR: r
      });
    }
    const halo = g.createRadialGradient(mx, my, r * 0.2, mx, my, r * 4.2);
    halo.addColorStop(0, 'rgba(226,236,255,0.55)');
    halo.addColorStop(0.35, 'rgba(160,190,240,0.12)');
    halo.addColorStop(1, 'rgba(160,190,240,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(mx, my, r * 4.2, 0, TAU);
    g.fill();
    const body = g.createRadialGradient(mx - r * 0.28, my - r * 0.26, r * 0.12, mx, my, r);
    body.addColorStop(0, '#f7f9ff');
    body.addColorStop(0.62, '#d5e3f6');
    body.addColorStop(1, '#c0d0ea');
    g.fillStyle = body;
    g.beginPath();
    g.arc(mx, my, r, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(136,154,184,0.3)';
    g.beginPath();
    g.arc(mx + r * 0.22, my + r * 0.06, r * 0.16, 0, TAU);
    g.arc(mx - r * 0.16, my + r * 0.2, r * 0.08, 0, TAU);
    g.fill();
  }

  // Broken column of light, clipped to the water behind the snag.
  function paintLightReflection(g, pal) {
    const x = w * pal.sunX;
    const glow = g.createLinearGradient(x - w * 0.12, 0, x + w * 0.12, 0);
    glow.addColorStop(0, 'rgba(' + pal.shaftRgb + ',0)');
    glow.addColorStop(0.5, 'rgba(' + pal.shaftRgb + ',0.52)');
    glow.addColorStop(1, 'rgba(' + pal.shaftRgb + ',0)');
    g.fillStyle = glow;
    g.fillRect(0, h * 0.7, w, h * 0.3);
    for (let i = 0; i < 46; i++) {
      const y = h * (0.77 + i * 0.005);
      const wobble = (hash(i + 98) - 0.5) * w * 0.034;
      g.fillStyle = i % 3 ? 'rgba(' + pal.shaftRgb + ',0.74)' : 'rgba(255,255,245,0.85)';
      g.beginPath();
      g.ellipse(x + wobble, y, w * (0.004 + hash(i) * 0.024), h * (0.001 + hash(i + 4) * 0.002), 0, 0, TAU);
      g.fill();
    }
  }

  // ---- Shared animal drawing helpers ----

  // Adds an ellipse as its own subpath so several can be filled together
  function ell(x, y, rx, ry, rot) {
    const r = rot || 0;
    ctx.moveTo(x + rx * Math.cos(r), y + rx * Math.sin(r));
    ctx.ellipse(x, y, rx, ry, r, 0, TAU);
  }

  // Coat colour with warm rim light on the back, rich mid-body, and deep belly shade
  function coat(color, y0, y1, hi, lo) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, shadeHex(color, hi === undefined ? 0.28 : hi + 0.08));
    g.addColorStop(0.18, shadeHex(color, (hi === undefined ? 0.16 : hi) * 0.45));
    g.addColorStop(0.55, color);
    g.addColorStop(0.84, shadeHex(color, -(lo === undefined ? 0.3 : lo) * 0.72));
    g.addColorStop(1, shadeHex(color, -(lo === undefined ? 0.38 : lo + 0.08)));
    return g;
  }

  // Soft sunlit rim stroke along an animal's upper back and haunch
  function rimStroke(x0, y0, cx, cy, x1, y1, width, alpha) {
    const mood = lightingState().mood;
    const col = mood === 'night'
      ? 'rgba(155,215,255,' + (alpha || 0.26) + ')'
      : mood === 'evening'
        ? 'rgba(255,196,115,' + (alpha || 0.32) + ')'
        : 'rgba(255,250,195,' + (alpha || 0.28) + ')';
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = width || 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle shoulder and hip muscle contour arcs
  function muscleCrease(x, y, r, a0, a1, color) {
    ctx.strokeStyle = shadeHex(color, -0.34);
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, r, a0, a1);
    ctx.stroke();
  }

  // Small highlight that makes an eye look alive
  function glint(x, y, r) {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  function drawShadow(rx, ry, yOff) {
    ctx.save();
    ctx.translate(0, yOff);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx * 1.22);
    g.addColorStop(0, 'rgba(8,18,12,0.56)');
    g.addColorStop(0.55, 'rgba(10,22,15,0.26)');
    g.addColorStop(1, 'rgba(10,22,15,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx * 1.22, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Anatomical tapered legs: muscular upper thigh/forearm, angled knee/hock joint, slender cannon bone, and cloven hoof
  function drawLegs(positions, topY, bottomY, t, phase, color, width, extraFn) {
    const four = positions.length === 4;
    const far = shadeHex(color, -0.34), foot = shadeHex(color, -0.62);
    const order = four ? [1, 2, 0, 3] : positions.map((_, i) => i);
    const span = bottomY - topY;
    const midY = topY + span * 0.48;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const idx of order) {
      const lx = positions[idx];
      const isHind = four && idx < 2;
      const isFar = four && (idx === 1 || idx === 2);
      const swing = Math.sin(t * 6.5 + phase + idx * 1.6) * 4.6 * gaitAmp;
      const col = isFar ? far : color;
      const jx = lx + (isHind ? -1.4 : 1.0) + swing * 0.42;
      const fx = lx + swing;

      // Tapered muscular upper limb
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(lx - width * (isHind ? 0.92 : 0.78), topY);
      ctx.quadraticCurveTo(jx - width * 0.52, (topY + midY) * 0.5, jx - width * 0.42, midY);
      ctx.lineTo(jx + width * 0.44, midY);
      ctx.quadraticCurveTo(jx + width * 0.58, (topY + midY) * 0.5, lx + width * (isHind ? 0.95 : 0.8), topY);
      ctx.closePath();
      ctx.fill();

      // Knee / hock joint nob
      ctx.beginPath();
      ctx.arc(jx, midY, width * 0.46, 0, TAU);
      ctx.fill();

      // Slender lower shank
      ctx.strokeStyle = col;
      ctx.lineWidth = width * 0.78;
      ctx.beginPath();
      ctx.moveTo(jx, midY);
      ctx.lineTo(fx, bottomY - 1.1);
      ctx.stroke();

      if (extraFn) extraFn(lx, swing, topY, bottomY);

      // Sculpted hoof / foot wedged slightly forward
      ctx.fillStyle = foot;
      ctx.beginPath();
      ctx.moveTo(fx - width * 0.42, bottomY - 1.8);
      ctx.lineTo(fx + width * 0.62, bottomY - 1.5);
      ctx.lineTo(fx + width * 0.82, bottomY + 0.4);
      ctx.lineTo(fx - width * 0.46, bottomY + 0.4);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawDeer(a, t) {
    const isSambar = a.sub === 'sambar' || a.name.includes('Sambar');
    const isMuntjac = a.sub === 'muntjac';
    const spotted = !isSambar && !isMuntjac;
    const c = a.color;
    drawShadow(26, 5, 25);

    // Legs
    drawLegs([-18, -11, 11, 17], 7, 24, t, a.phase, '#523a28', 3.2);

    // Tail
    ctx.fillStyle = isSambar ? '#3d2a1d' : '#f3e3c3';
    ctx.beginPath();
    ctx.ellipse(-26, -3, 5, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Body & torso contour: lit back, shaded underside, deep chest and rounded haunch
    ctx.fillStyle = coat(c, -13, 13, 0.24, 0.34);
    ctx.beginPath();
    ell(0, 0, 26, 12.5, -0.03);
    ell(15, 1.5, 10, 11.5, 0.1);
    ell(-17, -0.5, 10.5, 12, -0.1);
    ctx.fill();
    // Sunlit rim along back and croup + darker dorsal stripe
    rimStroke(-23, -10.5, -2, -13.5, 16, -9.5, 1.4, 0.3);
    ctx.strokeStyle = shadeHex(c, -0.35);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-24, -9);
    ctx.quadraticCurveTo(0, -13.5, 17, -9);
    ctx.stroke();
    muscleCrease(-14, 1, 7.5, -0.4, 1.1, c);
    muscleCrease(13, 2, 7, 1.9, 3.3, c);

    // Pale belly and inner flank on spotted deer & muntjac
    if (spotted || isMuntjac) {
      ctx.fillStyle = isMuntjac ? '#dfc29e' : '#efe0c2';
      ctx.beginPath();
      ctx.ellipse(-1, 7.2, 20.5, 4.2, 0, 0, Math.PI);
      ctx.fill();
    }
    if (isSambar) {
      // Shaggy coarse neck ruff on Sambar
      ctx.fillStyle = shadeHex(c, -0.22);
      ctx.beginPath();
      ctx.ellipse(18, 2, 6.5, 9, 0.32, 0, TAU);
      ctx.fill();
    }

    // Neck & head
    // headDrop lowers the head to the ground while grazing or drinking
    const graze = (a.headDrop || 0) + Math.sin(t * 1.8 + a.phase) * 2.5;
    ctx.fillStyle = coat(c, -22 + graze, 5, 0.2, 0.28);
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.quadraticCurveTo(19, -13 + graze * 0.5, 24, -19.5 + graze);
    ctx.lineTo(29.5, -15 + graze);
    ctx.quadraticCurveTo(26, -4 + graze * 0.4, 21, 5);
    ctx.closePath();
    ctx.fill();

    // Far ear behind crown
    ctx.fillStyle = shadeHex(c, -0.22);
    ctx.beginPath();
    ctx.ellipse(25.2, -25.2 + graze, 2.4, 5.4, -0.2, 0, TAU);
    ctx.fill();

    // Sculpted deer head with tapered bridge and snout
    ctx.fillStyle = coat(c, -24 + graze, -13 + graze, 0.2, 0.25);
    ctx.beginPath();
    ctx.moveTo(21.5, -19.5 + graze);
    ctx.quadraticCurveTo(26, -24.5 + graze, 31.5, -21.5 + graze);
    ctx.lineTo(36.8, -18.5 + graze);
    ctx.quadraticCurveTo(36.5, -15.2 + graze, 31.5, -15 + graze);
    ctx.quadraticCurveTo(25.5, -14.2 + graze, 22, -16.5 + graze);
    ctx.closePath();
    ctx.fill();

    // Near ear with pale inner pinna
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(22.8, -25 + graze, 2.9, 6.2, -0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isSambar ? '#b89b80' : isMuntjac ? '#dfc09a' : '#f5e2c8';
    ctx.beginPath();
    ctx.ellipse(23.1, -24.6 + graze, 1.4, 4.0, -0.52, 0, Math.PI * 2);
    ctx.fill();

    // Paler muzzle, chin, and throat bib
    ctx.fillStyle = isSambar ? '#99785d' : isMuntjac ? '#cfa982' : '#f4e4c8';
    ctx.beginPath();
    ell(33.2, -17.2 + graze, 3.5, 2.1, 0.08);
    ell(24.2, -11 + graze * 0.6, 2.3, 4.8, 0.48);
    ctx.fill();

    // Almond eye with dark rim & moist nose pad
    ctx.fillStyle = '#1a1411';
    ctx.beginPath();
    ell(29.8, -19.8 + graze, 1.65, 1.35, -0.1);
    ell(36.0, -18.2 + graze, 1.45, 1.2, 0.15);
    ctx.fill();
    glint(30.2, -20.2 + graze, 0.52);

    // Antlers (some individuals in a herd have larger antlers; muntjac spikes stay short)
    if (a.hasAntlers !== false) {
      ctx.strokeStyle = '#634f3b';
      ctx.lineWidth = isMuntjac ? 1.6 : 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (isMuntjac) {
        ctx.moveTo(25, -23 + graze);
        ctx.lineTo(22, -31 + graze);
        ctx.moveTo(27, -22 + graze);
        ctx.lineTo(29, -29 + graze);
      } else {
        ctx.moveTo(25, -22.5 + graze);
        ctx.quadraticCurveTo(18.5, -33.5 + graze, 12.5, -37.5 + graze);
        ctx.moveTo(21.5, -27.5 + graze);
        ctx.lineTo(26.5, -31 + graze);
        ctx.moveTo(18.5, -31.5 + graze);
        ctx.lineTo(23.5, -36.5 + graze);
        ctx.moveTo(15.5, -34.5 + graze);
        ctx.lineTo(17.5, -40.5 + graze);
      }
      ctx.stroke();
      // Pale ivory antler tips
      if (!isMuntjac) {
        ctx.strokeStyle = '#d8ccb4';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(14.5, -35.8 + graze); ctx.lineTo(12.5, -37.5 + graze);
        ctx.moveTo(21.8, -34.8 + graze); ctx.lineTo(23.5, -36.5 + graze);
        ctx.moveTo(16.8, -38.5 + graze); ctx.lineTo(17.5, -40.5 + graze);
        ctx.stroke();
      }
    }

    // Chital white spots arranged in natural longitudinal rows + white throat patch
    if (spotted) {
      ctx.fillStyle = 'rgba(250,238,214,0.92)';
      const spots = [
        [-19, -5, 1.3], [-14, -6.8, 1.4], [-8, -7.2, 1.45], [-2, -7, 1.45], [4, -6.5, 1.4], [10, -5.2, 1.3],
        [-17, -1.2, 1.45], [-11, -2.2, 1.55], [-5, -2.2, 1.55], [1, -2, 1.5], [7, -1.4, 1.45], [12.5, -0.5, 1.3],
        [-14, 2.8, 1.35], [-8, 2.4, 1.4], [-2, 2.6, 1.4], [4, 2.8, 1.35], [9.5, 3.2, 1.25]
      ];
      ctx.beginPath();
      for (const [sx, sy, sr] of spots) ell(sx, sy, sr * 1.15, sr * 0.9, -0.08);
      ctx.fill();
    }
  }

  function drawBoar(a, t) {
    drawShadow(24, 5, 22);
    drawLegs([-16, -9, 10, 16], 8, 21, t, a.phase, '#2f2721', 3.6);

    // Bristly dorsal ridge
    ctx.fillStyle = '#241c17';
    ctx.beginPath();
    ctx.ellipse(-1, -12.5, 19, 4.8, 0.08, Math.PI, Math.PI * 2);
    ctx.fill();

    // Heavy front-weighted body, lit along the back, sloping down to compact hindquarters
    ctx.fillStyle = coat(a.color, -15, 14, 0.24, 0.36);
    ctx.beginPath();
    ctx.moveTo(-24, 1);
    ctx.bezierCurveTo(-24, -10, -8, -15, 10, -13);
    ctx.bezierCurveTo(20, -11, 25, -4, 24, 5);
    ctx.bezierCurveTo(18, 12, -10, 13, -22, 7);
    ctx.closePath();
    ctx.fill();
    rimStroke(-20, -10, -2, -14.2, 15, -10.5, 1.3, 0.22);
    muscleCrease(10, 2, 7, 1.8, 3.3, a.color);

    // Grizzled cheek & flank guard hairs
    ctx.strokeStyle = 'rgba(185,168,145,0.22)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const gx = -16 + i * 3, gy = -3 + (i % 3) * 3.2;
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 2.6, gy + 1.1);
    }
    ctx.stroke();

    // Wedge-shaped head and long rooting snout
    ctx.fillStyle = coat(a.color, -11, 9, 0.18, 0.32);
    ctx.beginPath();
    ctx.moveTo(15, -11);
    ctx.quadraticCurveTo(25, -7, 34.5, 0.5);
    ctx.lineTo(33.2, 6.5);
    ctx.quadraticCurveTo(24, 9.5, 13, 8.5);
    ctx.closePath();
    ctx.fill();

    // Pale grizzled whisker streak along the jowl
    ctx.fillStyle = 'rgba(210,194,170,0.34)';
    ctx.beginPath();
    ctx.ellipse(23, 5.2, 5.8, 1.8, 0.12, 0, TAU);
    ctx.fill();

    // Ear & tufted tail
    ctx.fillStyle = shadeHex(a.color, -0.15);
    ctx.beginPath();
    ctx.ellipse(16.8, -11.2, 3.4, 5.6, -0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(190,165,140,0.35)';
    ctx.beginPath();
    ctx.ellipse(17.1, -10.8, 1.5, 3.2, -0.42, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#2a221c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-23, -2);
    ctx.quadraticCurveTo(-30, -7, -29, -13 + Math.sin(t * 7) * 2);
    ctx.stroke();

    // Curved ivory canine tusk & upper lip curl
    ctx.fillStyle = '#efe3cb';
    ctx.beginPath();
    ctx.moveTo(27.5, 4.5);
    ctx.quadraticCurveTo(30.5, 1, 31.8, -2.5);
    ctx.quadraticCurveTo(28.5, 0.5, 25.8, 3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1b1613';
    ctx.beginPath();
    ctx.arc(23, -3.2, 1.35, 0, Math.PI * 2);
    ctx.fill();
    glint(23.4, -3.6, 0.45);

    // Flesh-toned snout disc with nostril and coarse dorsal mane bristles
    ctx.fillStyle = '#7a6354';
    ctx.beginPath();
    ctx.ellipse(33.8, 3.6, 1.9, 3.1, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241b16';
    ctx.beginPath();
    ctx.arc(34.1, 3.3, 0.7, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#1c1611';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let i = 0; i < 11; i++) {
      const bx = -18 + i * 3.4, lift = Math.abs(i - 4.5) * 0.5;
      ctx.moveTo(bx, -12.5 + lift);
      ctx.lineTo(bx - 2.2, -17.8 + lift);
    }
    ctx.stroke();
  }

  function drawGaur(a, t) {
    const isBull = !!a.bull;
    drawShadow(34, 6.5, 29);

    // Legs with characteristic white stockings from knee/hock to hoof
    drawLegs([-21, -12, 12, 20], 10, 28, t, a.phase, '#2a211c', 4.6, (lx, swing, topY, bottomY) => {
      ctx.strokeStyle = '#e7dcc4';
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      ctx.moveTo(lx + swing * 0.48, (topY + bottomY) * 0.54);
      ctx.lineTo(lx + swing, bottomY - 1.2);
      ctx.stroke();
      ctx.strokeStyle = '#2a211c';
      ctx.lineWidth = 4.6;
    });

    // Swishing tufted tail
    const tailSway = Math.sin(t * 2.4 + a.phase) * 2.5;
    ctx.strokeStyle = '#221a16';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-31, -3);
    ctx.quadraticCurveTo(-37, 6, -35 + tailSway, 16);
    ctx.stroke();
    ctx.fillStyle = '#16110e';
    ctx.beginPath();
    ctx.ellipse(-35 + tailSway, 17, 2.2, 3.8, 0.15, 0, TAU);
    ctx.fill();

    // Massive body & prominent muscular dorsal ridge
    ctx.fillStyle = coat(a.color, -23, 17, 0.24, 0.36);
    ctx.beginPath();
    ctx.ellipse(0, 0, 32, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(6, -13.5, isBull ? 18 : 14.5, isBull ? 9.5 : 7, -0.14, 0, Math.PI * 2);
    ctx.fill();
    rimStroke(-26, -12, 4, -22, 20, -12, 1.6, 0.25);

    // Glossy coat sheen over the shoulder and flank
    ctx.fillStyle = 'rgba(255,244,220,0.075)';
    ctx.beginPath();
    ctx.ellipse(5, -11.5, 14.5, 5.2, -0.12, 0, Math.PI * 2);
    ctx.ellipse(-12, -5, 11, 4.2, 0.08, 0, Math.PI * 2);
    ctx.fill();
    muscleCrease(-16, 2, 9.5, -0.4, 1.1, a.color);
    muscleCrease(14, 3, 8.5, 1.8, 3.2, a.color);

    // Heavy pleated dewlap under throat and brisket (prominent on bull)
    ctx.fillStyle = '#1b1512';
    ctx.beginPath();
    ctx.ellipse(20.5, 8 + (a.headDrop ? 4 : 0), isBull ? 9.8 : 6.5, isBull ? 6.4 : 4.2, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Head & neck drop for graze/drink (same idea as deer — not a whole-body lean)
    const graze = (a.headDrop || 0) * 0.55 + Math.sin(t * 1.6 + a.phase) * 2.2;
    ctx.fillStyle = coat(a.color, -14 + graze, 8 + graze, 0.18, 0.3);
    ctx.beginPath();
    ctx.moveTo(15, -3);
    ctx.lineTo(24, -10.5 + graze * 0.55);
    ctx.lineTo(31, -4 + graze);
    ctx.lineTo(22, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(28.5, -5 + graze, 11.2, 8.6, 0.25 + (a.headDrop ? 0.35 : 0), 0, Math.PI * 2);
    ctx.fill();

    // Characteristic ashy-gold forehead boss between the horns
    ctx.fillStyle = '#d8cbb0';
    ctx.beginPath();
    ctx.ellipse(28.8, -11.2 + graze, 5.4, 3.4, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Far horn & near horn: thick corrugated pale base curving into black tips
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#b9ad94';
    ctx.lineWidth = isBull ? 3.4 : 2.6;
    ctx.beginPath();
    ctx.moveTo(28.5, -12.5 + graze);
    ctx.quadraticCurveTo(23.5, -24 + graze, 31.5, -26.5 + graze);
    ctx.stroke();

    ctx.strokeStyle = '#e5dac0';
    ctx.lineWidth = isBull ? 4.3 : 3.2;
    ctx.beginPath();
    ctx.moveTo(26.5, -11.8 + graze);
    ctx.quadraticCurveTo(19.5, -25 + graze, 28.8, -27.2 + graze);
    ctx.stroke();

    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(26.8, -25 + graze);
    ctx.lineTo(30.8, -28 + graze);
    ctx.stroke();

    // Broad ear, pale grey muzzle pad, nostril, and dark bovine eye
    ctx.fillStyle = shadeHex(a.color, 0.16);
    ctx.beginPath();
    ctx.ellipse(20.2, -7.5 + graze * 0.7, 5.2, 2.6, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9c9282';
    ctx.beginPath();
    ctx.ellipse(36.8, -1.5 + graze, 3.0, 3.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241e1a';
    ctx.beginPath();
    ctx.arc(37.4, -1.8 + graze, 0.85, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#14100e';
    ctx.beginPath();
    ctx.arc(31, -6 + graze, 1.45, 0, Math.PI * 2);
    ctx.fill();
    glint(31.4, -6.4 + graze, 0.48);
  }

  function drawPeacock(a, t) {
    const hen = !!a.hen;
    const dancing = !hen && a.pose === 'dance';
    drawShadow(dancing ? 28 : 20, 4.5, 22);

    // Fan train when dancing, long train when a cock walks, short tail on a hen
    if (hen) {
      ctx.fillStyle = '#6b5132';
      ctx.beginPath();
      ctx.moveTo(-8, -1);
      ctx.quadraticCurveTo(-22, 2, -28, 6 + Math.sin(t * 3 + a.phase) * 1.4);
      ctx.quadraticCurveTo(-18, 7, -6, 3);
      ctx.fill();
      ctx.strokeStyle = '#3d2c19';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-22, 4); ctx.lineTo(-28, 6 + Math.sin(t * 3 + a.phase) * 1.4);
      ctx.stroke();
    } else if (dancing) {
      const sway = Math.sin(t * 3 + a.phase) * 0.06;
      ctx.save();
      ctx.rotate(sway);
      const fanGrad = ctx.createRadialGradient(-4, -4, 6, -4, -4, 39);
      fanGrad.addColorStop(0, '#164d3b');
      fanGrad.addColorStop(0.65, '#257357');
      fanGrad.addColorStop(1, '#1c5a44');
      ctx.fillStyle = fanGrad;
      ctx.beginPath();
      ctx.arc(-4, -4, 38.5, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fill();

      // Radiating feather shafts & multi-ring iridescent ocelli (eye-spots)
      ctx.strokeStyle = 'rgba(170,225,185,0.22)';
      ctx.lineWidth = 0.7;
      for (let i = 0; i < 11; i++) {
        const ang = Math.PI * 1.02 + (i / 10) * Math.PI * 0.96;
        ctx.beginPath();
        ctx.moveTo(-4, -4);
        ctx.lineTo(-4 + Math.cos(ang) * 37, -4 + Math.sin(ang) * 37);
        ctx.stroke();
        for (const rad of [23, 34]) {
          const ex = -4 + Math.cos(ang) * rad;
          const ey = -4 + Math.sin(ang) * rad;
          ctx.fillStyle = '#bd8c32';
          ctx.beginPath();
          ctx.arc(ex, ey, 3.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ecd078';
          ctx.beginPath();
          ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1b6aa0';
          ctx.beginPath();
          ctx.arc(ex, ey, 1.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0d2238';
          ctx.beginPath();
          ctx.arc(ex + 0.2, ey + 0.2, 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    } else {
      const trainWave = Math.sin(t * 3 + a.phase) * 2;
      ctx.fillStyle = '#1f644c';
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.quadraticCurveTo(-34, 1, -54, 8.5 + trainWave);
      ctx.quadraticCurveTo(-32, 8.5, -8, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(130,210,165,0.28)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.quadraticCurveTo(-33, 3, -51, 8 + trainWave);
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const ox = -22 - i * 7.2, oy = 3 + i * 1.25 + trainWave * (i * 0.22);
        ctx.fillStyle = '#e0be62';
        ctx.beginPath();
        ctx.arc(ox, oy, 2.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#175482';
        ctx.beginPath();
        ctx.arc(ox, oy, 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Legs
    drawLegs([-4, 4], 7, 21, t, a.phase, '#8f7b5e', 2.0);

    // Body & folded wing with buff-barred coverts
    ctx.fillStyle = coat(a.color, -8, 10, 0.26, 0.34);
    ctx.beginPath();
    ctx.ellipse(0, 1, 15, 9, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = hen ? '#a88452' : '#318a6d';
    ctx.beginPath();
    ctx.ellipse(-2, 1, 10.2, 5.6, -0.05, 0, Math.PI * 2);
    ctx.fill();
    if (!hen) {
      ctx.fillStyle = '#b87d3e';
      ctx.beginPath();
      ctx.ellipse(-6.5, 2.2, 4.2, 2.1, 0.08, 0, TAU);
      ctx.fill();
    }

    // Scalloped wing feathers
    ctx.strokeStyle = hen ? 'rgba(70,48,28,0.55)' : 'rgba(18,60,48,0.55)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    for (const [fx, fy] of [[-8, 0], [-4, -1], [0, 0], [4, 1], [-6, 3], [-2, 3.5], [2, 3.5]]) {
      ctx.moveTo(fx + 2, fy);
      ctx.arc(fx, fy, 2, 0, Math.PI);
    }
    ctx.stroke();

    // Iridescent cobalt neck & head on the cock; warm brown on the hen
    const neckGrad = ctx.createLinearGradient(9, -18, 19, 4);
    neckGrad.addColorStop(0, hen ? '#7d5a3b' : '#1b7294');
    neckGrad.addColorStop(0.55, hen ? '#6e4e32' : '#12506b');
    neckGrad.addColorStop(1, hen ? '#523923' : '#0d3b52');
    ctx.fillStyle = neckGrad;
    ctx.beginPath();
    ctx.moveTo(9, 1);
    ctx.quadraticCurveTo(15, -10, 14, -18);
    ctx.lineTo(19, -17);
    ctx.quadraticCurveTo(19, -6, 13, 4);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(16, -18, 4.8, 0, Math.PI * 2);
    ctx.fill();

    // Crown crest (fan of spatulate feathers)
    ctx.strokeStyle = hen ? '#6e4e32' : '#155b75';
    ctx.lineWidth = 1.1;
    const crest = hen ? [-0.5, 0.5] : [-1.2, -0.4, 0.4, 1.2];
    for (const i of crest) {
      ctx.beginPath();
      ctx.moveTo(15, -22);
      ctx.lineTo(13.2 + i * 2.1, hen ? -25.2 : -27.2);
      ctx.stroke();
      ctx.fillStyle = hen ? '#c4a06a' : '#e2be62';
      ctx.beginPath();
      ctx.arc(13.2 + i * 2.1, hen ? -25.2 : -27.2, hen ? 0.85 : 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Beak & eye
    ctx.fillStyle = '#d8b673';
    ctx.beginPath();
    ctx.moveTo(20, -19);
    ctx.lineTo(26, -17);
    ctx.lineTo(20, -16);
    ctx.fill();

    // Sheen down the neck
    ctx.strokeStyle = hen ? 'rgba(210,180,130,0.35)' : 'rgba(120,220,245,0.48)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(15.5, -14);
    ctx.quadraticCurveTo(16.5, -6, 12, 1);
    ctx.stroke();

    // White facial loral patch with a dark eye and glint
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(17, -18.5, 2.0, 1.35, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16120f';
    ctx.beginPath();
    ctx.arc(17.2, -18.5, 0.85, 0, Math.PI * 2);
    ctx.fill();
    glint(17.45, -18.75, 0.28);
  }

  function drawElephant(a, t) {
    const fighting = a.pose === 'fight';
    const push = fighting ? Math.sin(t * 5) * 4 * a.dir : 0;
    ctx.save();
    ctx.translate(push * a.dir, 0);

    drawShadow(38, 7.5, 36);

    // Sculpted pillar legs with knee/ankle joints and toenails
    const legSwing = fighting ? 1.5 : 3.5 * gaitAmp;
    const legNear = shadeHex(a.color, -0.14), legFar = shadeHex(a.color, -0.34);
    [-10, 11, -22, 20].forEach((lx, i) => {
      const sw = Math.sin(t * 4.5 + a.phase + lx * 0.13) * legSwing;
      const col = i < 2 ? legFar : legNear;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(lx - 4.4, 11);
      ctx.quadraticCurveTo(lx + sw * 0.45 - 3.8, 23, lx + sw - 4.0, 35.5);
      ctx.lineTo(lx + sw + 4.2, 35.5);
      ctx.quadraticCurveTo(lx + sw * 0.45 + 3.8, 23, lx + 4.4, 11);
      ctx.closePath();
      ctx.fill();
      // Broad cushioned foot pad
      ctx.beginPath();
      ctx.ellipse(lx + sw + 0.3, 35.5, 4.5, 1.8, 0, 0, TAU);
      ctx.fill();
      // Pale toenails
      ctx.fillStyle = 'rgba(220,210,188,0.82)';
      ctx.beginPath();
      ctx.ellipse(lx + sw + 2.5, 36.1, 1.05, 1.25, 0, 0, Math.PI * 2);
      ctx.ellipse(lx + sw + 0.2, 36.4, 1.05, 1.25, 0, 0, Math.PI * 2);
      ctx.ellipse(lx + sw - 2.0, 36.2, 0.95, 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Arched spine, high croup, and deep barrel ribcage of the Asian elephant
    ctx.fillStyle = coat(a.color, -25, 23, 0.22, 0.34);
    ctx.beginPath();
    ctx.ellipse(0, 0, 35, 23, -0.04, 0, Math.PI * 2);
    ctx.ellipse(-8, -4, 24, 19.5, 0.05, 0, TAU);
    ctx.fill();
    rimStroke(-28, -16, -5, -24, 20, -16, 1.8, 0.24);

    // Loose skin folds and shoulder/hip creases
    ctx.strokeStyle = 'rgba(32,36,32,0.26)';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    for (const [x0, y0, cx, cy, x1, y1] of [[-20, -14, -24, 0, -19, 14], [-6, -19, -9, 0, -5, 19], [9, -18, 7, -2, 10, 17], [-27, 2, -22, 6, -25, 13], [15, -10, 13, 2, 17, 13]]) {
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
    }
    ctx.stroke();

    // Tail with dark brush tuft
    ctx.strokeStyle = shadeHex(a.color, -0.25);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-34, -2);
    ctx.quadraticCurveTo(-41, 8, -38, 19);
    ctx.stroke();
    ctx.fillStyle = '#242622';
    ctx.beginPath();
    ctx.ellipse(-38, 20.5, 1.6, 3.2, 0.15, 0, TAU);
    ctx.fill();

    // Twin-domed Asian elephant head — dips for drink/graze instead of a body lean
    const drinking = !!a.headDrop;
    const headTilt = fighting ? -0.18 : drinking ? 0.42 + Math.sin(t * 1.4 + a.phase) * 0.03 : 0;
    ctx.save();
    ctx.translate(27, drinking ? -4 : -11);
    ctx.rotate(headTilt);

    ctx.fillStyle = coat(a.color, -20, 16, 0.22, 0.32);
    ctx.beginPath();
    ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
    ctx.arc(-3, -10, 9.5, 0, Math.PI * 2);
    ctx.arc(2.5, -8.5, 7.5, 0, TAU);
    ctx.fill();

    // Ear (the smaller Asian shape) with a fold and a paler, mottled lower edge
    ctx.fillStyle = shadeHex(a.color, -0.22);
    ctx.beginPath();
    ctx.ellipse(-10, 0, 9.2, 12.8, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(205,156,144,0.36)';
    ctx.beginPath();
    ctx.ellipse(-11, 8, 5.5, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,33,30,0.38)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.quadraticCurveTo(-14, -2, -9, 10);
    ctx.stroke();

    // Trunk — hangs toward the water/ground when drinking or grazing, with transverse annulations
    const trunkWave = fighting ? -12 + Math.sin(t * 7 + a.phase) * 5
      : drinking ? Math.sin(t * 2.4 + a.phase) * 2.5
      : Math.sin(t * 2.2 + a.phase) * 4;
    const txEnd = fighting ? 20 : drinking ? 18 + trunkWave * 0.3 : 13 + trunkWave;
    const tyEnd = fighting ? 18 + trunkWave * 0.4 : drinking ? 38 : 31;
    ctx.strokeStyle = a.color;
    ctx.lineWidth = 8.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(11, 2);
    if (fighting) {
      ctx.quadraticCurveTo(24, -4, txEnd, tyEnd);
    } else if (drinking) {
      ctx.quadraticCurveTo(26, 14, txEnd, tyEnd);
    } else {
      ctx.quadraticCurveTo(21, 16, txEnd, tyEnd);
    }
    ctx.stroke();
    // Subtle trunk rings
    ctx.strokeStyle = 'rgba(30,34,30,0.28)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let r = 1; r <= 5; r++) {
      const u = r / 6;
      const rx = 11 + (txEnd - 11) * u + (1 - u) * 4;
      const ry = 2 + (tyEnd - 2) * u;
      ctx.moveTo(rx - 2.6, ry);
      ctx.lineTo(rx + 2.6, ry + 0.6);
    }
    ctx.stroke();

    // Ivory tusks (far tusk + near curved tusker ivory)
    if (a.tusks) {
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#d8ccb2';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(9, 6);
      ctx.quadraticCurveTo(23, fighting ? 7 : 11, fighting ? 35 : 31, fighting ? -4 : 2);
      ctx.stroke();

      ctx.strokeStyle = '#f8f0da';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(8, 7.5);
      if (fighting) {
        ctx.quadraticCurveTo(24, 9, 34, -2);
      } else {
        ctx.quadraticCurveTo(22, 13, 30, 4);
      }
      ctx.stroke();
    }

    // Warm recessed eye with brow wrinkle
    ctx.strokeStyle = 'rgba(28,30,28,0.45)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(5, -3, 2.8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.fillStyle = '#1f1d1a';
    ctx.beginPath();
    ctx.arc(5, -3, 1.65, 0, Math.PI * 2);
    ctx.fill();
    glint(5.5, -3.5, 0.52);

    ctx.restore();
    ctx.restore();
  }

  function drawBigCatLeg(hipX, hipY, isHind, swing, mainColor, pawColor) {
    const kneeX = hipX + (isHind ? -3 + swing * 0.45 : 2 + swing * 0.5);
    const kneeY = hipY + 10;
    const ankleX = hipX + (isHind ? -5 + swing * 0.85 : swing * 0.95);
    const ankleY = hipY + 19;
    const pawX = ankleX + 2.8;

    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(hipX - (isHind ? 6.5 : 5.2), hipY);
    ctx.quadraticCurveTo(kneeX - 4.5, kneeY, ankleX - 2.6, ankleY);
    ctx.lineTo(ankleX + 2.8, ankleY);
    ctx.quadraticCurveTo(kneeX + 4.8, kneeY, hipX + (isHind ? 6.5 : 5.2), hipY);
    ctx.closePath();
    ctx.fill();

    // Heavy feline paw
    ctx.fillStyle = pawColor || mainColor;
    ctx.beginPath();
    ctx.ellipse(pawX, ankleY + 0.5, 4.4, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function traceBigCatBody(ctx, isTiger) {
    ctx.beginPath();
    // Start at base of neck / chest
    ctx.moveTo(27, -7);
    // Powerful shoulder hump
    ctx.bezierCurveTo(21, -15, 12, -16, 4, -13.5);
    // Muscular back dipping slightly then rising to croup/haunches
    ctx.bezierCurveTo(-6, -12, -17, -14.5, -26, -11);
    // Rounded hindquarters down to rear thigh
    ctx.bezierCurveTo(-32, -8, -33, 1, -27, 8);
    // Tucked inguinal flank & deep ribcage/chest
    ctx.bezierCurveTo(-18, 6.5, -10, 9.5, 4, 11);
    ctx.bezierCurveTo(15, 11.5, 24, 9.5, 28, 3);
    ctx.closePath();
  }

  function drawTiger(a, t) {
    const stride = Math.sin(t * 5.8 + a.phase) * gaitAmp;
    const strideOpp = Math.sin(t * 5.8 + a.phase + Math.PI) * gaitAmp;
    const sway = Math.sin(t * 2.6 + a.phase) * 2.2;

    drawShadow(38, 6, 26);

    // Far-side legs (darker shade for depth)
    drawBigCatLeg(-21, 5, true, strideOpp * 6, '#a95819', '#d8c5a8');
    drawBigCatLeg(16, 5, false, stride * 6, '#a95819', '#d8c5a8');

    // Long, low-slung S-curve tiger tail with black rings
    ctx.lineCap = 'round';
    ctx.strokeStyle = a.color;
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(-28, -7);
    ctx.bezierCurveTo(-40, -3, -46, 8, -56, 3 + sway);
    ctx.stroke();

    // Tail rings & black tip
    ctx.strokeStyle = '#1a1411';
    ctx.lineWidth = 3.2;
    for (const [tx, ty] of [[-35, -3.5], [-41, 0.5], [-47, 3.5], [-52, 3.5 + sway * 0.7]]) {
      ctx.beginPath();
      ctx.moveTo(tx, ty - 2.2);
      ctx.lineTo(tx - 1.5, ty + 2.4);
      ctx.stroke();
    }
    ctx.fillStyle = '#1a1411';
    ctx.beginPath();
    ctx.arc(-56, 3 + sway, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Anatomical big-cat torso (clipped for underbelly & organic stripes)
    ctx.save();
    traceBigCatBody(ctx, true);
    ctx.fillStyle = coat(a.color, -17, 12, 0.22, 0.3);
    ctx.fill();
    ctx.clip();

    // Rich rufous dorsal saddle
    ctx.fillStyle = '#c46418';
    ctx.fillRect(-35, -17, 70, 6);

    // Cream white underbelly, chest & inner flank
    ctx.fillStyle = '#f8efe0';
    ctx.beginPath();
    ctx.moveTo(-28, 6.5);
    ctx.quadraticCurveTo(-8, 2.5, 12, 4.2);
    ctx.quadraticCurveTo(24, 3.8, 30, -0.5);
    ctx.lineTo(30, 14);
    ctx.lineTo(-30, 14);
    ctx.closePath();
    ctx.fill();

    // Organic curved & forked tiger stripes across haunches, ribs, and shoulders
    ctx.strokeStyle = '#18120f';
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    const stripes = [
      [-24, -12, -27, -2, -23, 6],
      [-19, -13, -21, -3, -18, 5],
      [-14, -13, -15, -1, -12, 7],
      [-8, -13, -10, -2, -7, 8],
      [-3, -13, -4, -1, -1, 8],
      [3, -14, 1, -2, 4, 8],
      [9, -15, 7, -3, 10, 7],
      [15, -15, 13, -4, 15, 6],
      [20, -13, 19, -4, 21, 4]
    ];
    for (const [x0, y0, cx, cy, x1, y1] of stripes) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();
    }
    // Forked branches on select rib stripes
    for (const [fx, fy, tx, ty] of [[-15, -3, -11, 5], [-4, -2, 0, 5], [7, -4, 11, 4]]) {
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }
    ctx.restore();
    rimStroke(-25, -11, -3, -14.2, 22, -13.5, 1.4, 0.28);

    // Near-side muscular legs with white paws
    drawBigCatLeg(-20, 5, true, stride * 6.5, a.color, '#f5ebd8');
    drawBigCatLeg(18, 5, false, strideOpp * 6.5, a.color, '#f5ebd8');

    // Leg stripes on upper thigh & foreleg
    ctx.strokeStyle = '#18120f';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-23, 8); ctx.lineTo(-17, 10);
    ctx.moveTo(-22, 12); ctx.lineTo(-17, 13.5);
    ctx.moveTo(15, 9); ctx.lineTo(20, 10.5);
    ctx.stroke();

    // Powerful neck & sculpted feline head — lowers for drink instead of a body lean
    const headBob = Math.sin(t * 5.8 + a.phase) * (a.headDrop ? 0.4 : 0.9);
    const drinkDip = a.headDrop ? 12 + Math.sin(t * 1.5 + a.phase) * 1.2 : 0;
    ctx.save();
    ctx.translate(27, -8 + headBob + drinkDip);
    if (a.headDrop) ctx.rotate(0.55);

    // Rounded black ears with white tiger ear-spots
    ctx.fillStyle = '#18120f';
    ctx.beginPath();
    ctx.arc(-4, -9.5, 3.6, 0, Math.PI * 2);
    ctx.arc(2.5, -9, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f6ecda';
    ctx.beginPath();
    ctx.arc(-4, -9.5, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Skull, forward-jutting muzzle, and strong jaw
    ctx.fillStyle = a.color;
    ctx.beginPath();
    ctx.moveTo(-8, -5);
    ctx.bezierCurveTo(-5, -10.5, 4, -10, 8, -5.5);
    // Bridge of nose to snout tip
    ctx.lineTo(14.5, -2);
    // Upper lip & muzzle
    ctx.quadraticCurveTo(15, 2.5, 11, 3.5);
    // Chin & cheek ruff
    ctx.quadraticCurveTo(6, 5, 1, 5.5);
    ctx.quadraticCurveTo(-6, 6, -8, 2);
    ctx.closePath();
    ctx.fill();

    // White cheek ruff, muzzle pad & eyebrow patch
    ctx.fillStyle = '#f6ecda';
    ctx.beginPath();
    ctx.moveTo(-3, 0.5);
    ctx.quadraticCurveTo(4, -0.5, 12.5, 0);
    ctx.quadraticCurveTo(13, 3.5, 8, 4.5);
    ctx.quadraticCurveTo(0, 6.5, -5, 3.5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(4.5, -5.5, 2.2, 1.1, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Cheek & forehead stripes
    ctx.strokeStyle = '#18120f';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-2, -7.5); ctx.lineTo(1, -4.5);
    ctx.moveTo(-4, -1); ctx.quadraticCurveTo(-1, 1.5, 2, 3.5);
    ctx.moveTo(-1, -1.5); ctx.quadraticCurveTo(2, 1, 5, 2.8);
    ctx.stroke();

    // Fierce amber eye with dark feline liner
    ctx.fillStyle = '#18120f';
    ctx.beginPath();
    ctx.ellipse(5, -3.5, 2.1, 1.5, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5ca48';
    ctx.beginPath();
    ctx.arc(5.1, -3.5, 1.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#18120f';
    ctx.beginPath();
    ctx.arc(5.3, -3.5, 0.55, 0, Math.PI * 2);
    ctx.fill();
    glint(5.6, -3.9, 0.32);

    // Whiskers
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(11.5, 1.6); ctx.lineTo(17.5, 1.2);
    ctx.moveTo(11.5, 2.2); ctx.lineTo(17.2, 3.6);
    ctx.moveTo(11, 2.8); ctx.lineTo(16, 5.6);
    ctx.stroke();

    // Pinkish-dark tiger nose leather
    ctx.fillStyle = '#2b1d19';
    ctx.beginPath();
    ctx.moveTo(14.5, -2);
    ctx.lineTo(12, -0.5);
    ctx.lineTo(13.5, 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawLeopard(a, t) {
    const isBlack = !!a.black;
    const stride = Math.sin(t * 6.2 + a.phase) * gaitAmp;
    const strideOpp = Math.sin(t * 6.2 + a.phase + Math.PI) * gaitAmp;
    const sway = Math.sin(t * 2.4 + a.phase) * 2.5;

    drawShadow(35, 5.5, 25);

    const farLegColor = isBlack ? '#101217' : '#9e7432';
    const pawColor = isBlack ? '#232630' : '#dfc18b';

    // Far-side legs
    drawBigCatLeg(-20, 5, true, strideOpp * 6, farLegColor, pawColor);
    drawBigCatLeg(16, 5, false, stride * 6, farLegColor, pawColor);

    // Long, heavy, low-slung leopard balance tail (sweeps down then curls up at tip)
    ctx.lineCap = 'round';
    ctx.strokeStyle = a.color;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(-27, -6);
    ctx.bezierCurveTo(-39, -1, -46, 9, -56, 1 + sway);
    ctx.stroke();

    // Pale underside near tail tip on golden leopard, dark tip on both
    ctx.fillStyle = isBlack ? '#0d0e12' : '#261b12';
    ctx.beginPath();
    ctx.arc(-56, 1 + sway, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Sleek, low-slung panthera body contour
    ctx.save();
    traceBigCatBody(ctx, false);
    ctx.fillStyle = coat(a.color, -17, 12, 0.22, 0.3);
    ctx.fill();
    ctx.clip();

    if (isBlack) {
      // Sleek slate-blue muscle sheen along back and shoulder of Black Leopard
      ctx.fillStyle = '#333a4a';
      ctx.beginPath();
      ctx.ellipse(-2, -10, 26, 4.8, -0.04, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Warm tawny dorsal tone & pale cream belly on Indian Leopard
      ctx.fillStyle = '#b98538';
      ctx.fillRect(-34, -16, 68, 5);
      ctx.fillStyle = '#f5e8cc';
      ctx.beginPath();
      ctx.ellipse(-2, 9.2, 25, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Natural staggered leopard rosettes (broken dark rings around warm centers)
    const rosettes = [
      [-22, -6], [-16, -9], [-15, -2], [-9, -7], [-8, 0],
      [-2, -9], [-1, -2], [5, -8], [6, -1], [12, -9],
      [13, -2], [19, -7], [18, 0], [-19, 2], [-4, 4], [9, 4]
    ];
    for (const [rx, ry] of rosettes) {
      ctx.fillStyle = isBlack ? '#14161c' : '#8f5d22';
      ctx.beginPath();
      ctx.arc(rx, ry, 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isBlack ? '#090a0e' : '#24180e';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.arc(rx, ry, 2.2, 0.2, Math.PI * 1.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(rx, ry, 2.2, Math.PI * 1.65, Math.PI * 2.05);
      ctx.stroke();
    }
    ctx.restore();
    rimStroke(-25, -11, -3, -14, 21, -13, 1.35, isBlack ? 0.22 : 0.28);

    // Near-side muscular legs
    drawBigCatLeg(-19, 5, true, stride * 6.2, a.color, pawColor);
    drawBigCatLeg(17, 5, false, strideOpp * 6.2, a.color, pawColor);

    // Solid spots on upper legs
    ctx.fillStyle = isBlack ? '#0b0c10' : '#24180e';
    for (const [sx, sy] of [[-21, 9], [-18, 12], [-20, 15], [16, 9], [18, 12], [17, 15]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sculpted panthera head with forward muzzle & jaw
    const headBob = Math.sin(t * 6.2 + a.phase) * 0.8;
    ctx.save();
    ctx.translate(27, -7.5 + headBob);

    // Rounded ears
    ctx.fillStyle = isBlack ? '#0e1014' : '#261a10';
    ctx.beginPath();
    ctx.arc(-4, -8.8, 3.2, 0, Math.PI * 2);
    ctx.arc(2, -8.5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Feline skull, elongated snout & jaw
    ctx.fillStyle = a.color;
    ctx.beginPath();
    ctx.moveTo(-8, -4.5);
    ctx.bezierCurveTo(-5, -9.8, 4, -9.2, 8, -5);
    ctx.lineTo(14, -1.5);
    ctx.quadraticCurveTo(14.5, 2.5, 10.5, 3.2);
    ctx.quadraticCurveTo(5, 4.2, -1, 3.8);
    ctx.quadraticCurveTo(-6, 3.8, -8, 1);
    ctx.closePath();
    ctx.fill();

    if (!isBlack) {
      ctx.fillStyle = '#f2e4c6';
      ctx.beginPath();
      ctx.ellipse(9, 1.8, 4.2, 1.8, -0.05, 0, Math.PI * 2);
      ctx.fill();
    }

    // Piercing golden-green panther eye
    ctx.fillStyle = '#0e0d0c';
    ctx.beginPath();
    ctx.ellipse(5, -3.2, 2.1, 1.45, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isBlack ? '#dce85a' : '#e5c44e';
    ctx.beginPath();
    ctx.arc(5.1, -3.2, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e0d0c';
    ctx.beginPath();
    ctx.arc(5.3, -3.2, 0.55, 0, Math.PI * 2);
    ctx.fill();
    glint(5.6, -3.6, 0.32);

    // Whiskers
    ctx.strokeStyle = isBlack ? 'rgba(200,205,215,0.45)' : 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(11, 1.4); ctx.lineTo(17, 1);
    ctx.moveTo(11, 2); ctx.lineTo(16.6, 3.4);
    ctx.moveTo(10.5, 2.5); ctx.lineTo(15.4, 5.2);
    ctx.stroke();

    // Nose tip
    ctx.fillStyle = '#1c1513';
    ctx.beginPath();
    ctx.arc(13.2, -1, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBear(a, t) {
    drawShadow(26, 5.5, 22);
    // Sloth bear legs with long curved ivory digging claws
    drawLegs([-15, -7, 8, 15], 7, 21, t, a.phase, '#1a1716', 5, (lx, swing, _topY, bottomY) => {
      ctx.strokeStyle = '#dfd0b4';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(lx + swing + 2.4, bottomY - 0.8);
      ctx.lineTo(lx + swing + 4.8, bottomY + 0.4);
      ctx.moveTo(lx + swing + 1.8, bottomY - 0.2);
      ctx.lineTo(lx + swing + 4.1, bottomY + 0.8);
      ctx.stroke();
    });

    // Shaggy coat & high rounded shoulder ruff
    ctx.fillStyle = coat(a.color, -19, 14, 0.24, 0.36);
    ctx.beginPath();
    ctx.ellipse(0, -1, 25, 15, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-3, -9.5, 16.5, 9.5, 0, 0, Math.PI * 2);
    ctx.ellipse(10, -7, 11, 8.5, 0.1, 0, TAU);
    ctx.fill();
    rimStroke(-20, -12, -2, -19, 15, -13, 1.5, 0.22);

    // Long, untidy fur catching the light along the back and hanging under the belly
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.15;
    ctx.strokeStyle = shadeHex(a.color, 0.28);
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = Math.PI * (1.06 + i * 0.056);
      const fx = -2 + Math.cos(ang) * 21.5, fy = -6 + Math.sin(ang) * 12.2;
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx - 2.8, fy - 2.5);
    }
    ctx.stroke();
    ctx.strokeStyle = shadeHex(a.color, -0.42);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const fx = -18 + i * 4.2, drop = Math.abs(i - 4.5) * 0.65;
      ctx.moveTo(fx, 11.5 - drop);
      ctx.lineTo(fx - 1.6, 15.8 - drop);
    }
    ctx.stroke();

    // Cream V-shaped chest blaze (signature sloth bear mark)
    ctx.strokeStyle = '#f0e0be';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(13.5, -0.5);
    ctx.lineTo(18, 6.2);
    ctx.lineTo(21.5, 0.8);
    ctx.stroke();

    // Head & fluffy tufted ears
    ctx.fillStyle = coat(a.color, -14, 6, 0.2, 0.3);
    ctx.beginPath();
    ctx.arc(21, -4, 9.6, 0, Math.PI * 2);
    ctx.arc(16.8, -12.2, 4.4, 0, Math.PI * 2);
    ctx.arc(23.2, -12, 4.0, 0, Math.PI * 2);
    ctx.fill();

    // Long pale mobile sloth bear snout
    ctx.fillStyle = '#d4c1a2';
    ctx.beginPath();
    ctx.ellipse(29.2, -2, 6.8, 4.6, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b59e7d';
    ctx.beginPath();
    ctx.ellipse(29.5, 0.2, 5.2, 2.2, 0.15, 0, Math.PI);
    ctx.fill();

    ctx.fillStyle = '#171413';
    ctx.beginPath();
    ell(34.4, -2.5, 1.85, 1.75, 0);
    ell(24, -6, 1.35, 1.35, 0);
    ctx.fill();
    glint(24.4, -6.4, 0.42);
  }

  function drawHornbill(a, t) {
    const isGreat = a.sub === 'great' || a.name.includes('Great');
    const flap = Math.sin(t * 10 + a.phase) * 11;

    // Long banded tail
    ctx.fillStyle = isGreat ? '#f4f0e4' : '#656760';
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-35, 4);
    ctx.lineTo(-33, 10.5);
    ctx.lineTo(-10, 4);
    ctx.closePath();
    ctx.fill();

    if (isGreat) {
      ctx.fillStyle = '#181a18';
      ctx.fillRect(-27.5, 3, 5.5, 6.5);
    } else {
      ctx.strokeStyle = '#ece8dc';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-33.5, 4.2);
      ctx.lineTo(-32, 10.2);
      ctx.stroke();
    }

    // Far wing, seen behind the body
    ctx.fillStyle = isGreat ? '#121412' : '#52544d';
    ctx.beginPath();
    ctx.moveTo(-3, -2);
    ctx.quadraticCurveTo(7, -15 - flap * 0.85, 16, -6 - flap * 0.5);
    ctx.quadraticCurveTo(6, 0, -3, -2);
    ctx.fill();

    // Body & neck
    ctx.fillStyle = coat(a.color, -9, 9, 0.24, 0.32);
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 8.5, -0.08, 0, Math.PI * 2);
    ctx.fill();

    if (isGreat) {
      // Buff-yellow neck and ruff of Great Indian hornbill
      ctx.fillStyle = '#f5ecd2';
      ctx.beginPath();
      ctx.arc(11, -5, 6.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Broad wings with white wing-bar & primary tips on Great Indian hornbill
    ctx.fillStyle = isGreat ? '#1d201e' : '#6d6f67';
    ctx.beginPath();
    ctx.moveTo(-6, -1);
    ctx.quadraticCurveTo(2, -18 - flap, 12.5, -4 - flap * 0.6);
    ctx.quadraticCurveTo(3, 2.5, -6, -1);
    ctx.fill();

    if (isGreat) {
      ctx.strokeStyle = '#f6f1e4';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(-2.5, -6 - flap * 0.4);
      ctx.lineTo(9.5, -4 - flap * 0.5);
      ctx.stroke();
    }

    // Large curved bill & casque with dark commissural line
    ctx.fillStyle = isGreat ? '#ecc248' : '#cec3a0';
    ctx.beginPath();
    ctx.moveTo(15, -8);
    ctx.quadraticCurveTo(27, -7, 31.5, -0.8);
    ctx.quadraticCurveTo(23, -2, 15, -3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,24,18,0.45)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(15.5, -5.2);
    ctx.quadraticCurveTo(24, -4.5, 31, -1);
    ctx.stroke();

    // Casque on top of bill
    ctx.fillStyle = isGreat ? '#dfa328' : '#55564f';
    ctx.beginPath();
    ctx.ellipse(20, -9.6, isGreat ? 6.2 : 4, isGreat ? 2.9 : 1.8, 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1a1917';
    ctx.beginPath();
    ctx.arc(13, -6, 1.35, 0, Math.PI * 2);
    ctx.fill();
    glint(13.4, -6.4, 0.42);
  }

  function drawIbis(a, t) {
    const flap = Math.sin(t * 11 + a.phase) * 9;

    // Trailing legs in flight
    ctx.strokeStyle = '#634f46';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-11, 2.5);
    ctx.lineTo(-22.5, 5.8);
    ctx.moveTo(-11, 3.8);
    ctx.lineTo(-21, 7.2);
    ctx.stroke();

    // Far wing, seen behind the body
    ctx.fillStyle = '#1e1b1a';
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.quadraticCurveTo(5, -13 - flap * 0.85, 13, -4 - flap * 0.45);
    ctx.closePath();
    ctx.fill();

    // Glossy dark body & outstretched neck
    ctx.fillStyle = coat(a.color, -7, 7, 0.28, 0.34);
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 6.5, -0.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = a.color;
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10, -1);
    ctx.lineTo(20, -4);
    ctx.stroke();
    ctx.fillStyle = '#24201f';
    ctx.beginPath();
    ctx.arc(20.5, -4.2, 2.5, 0, TAU);
    ctx.fill();
    // Reddish nape spot of Indian black ibis
    ctx.fillStyle = '#b83c32';
    ctx.beginPath();
    ctx.arc(19.5, -5.8, 1.2, 0, TAU);
    ctx.fill();

    // Wing with white shoulder patch
    ctx.fillStyle = '#2d2927';
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.quadraticCurveTo(1, -15 - flap, 10, -3 - flap * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(242,238,228,0.75)';
    ctx.beginPath();
    ctx.ellipse(2.5, -4.5 - flap * 0.4, 2.4, 1.1, -0.25, 0, TAU);
    ctx.fill();

    // Characteristic long down-curved ibis bill
    ctx.strokeStyle = '#a8876d';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(21.5, -4);
    ctx.quadraticCurveTo(30, -3, 33.2, 4);
    ctx.stroke();
    glint(21.2, -4.6, 0.32);
  }

  function drawWildDog(a, t) {
    // Indian wild dog (dhole): lean rufous body, white chest & socks, rounded ears, black brush tail
    drawShadow(22, 4, 22);
    drawLegs([-14, -8, 9, 14], 5, 21, t, a.phase, '#964521', 2.8, (lx, swing, _topY, bottomY) => {
      ctx.strokeStyle = '#ead6b6';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(lx + swing * 0.85, bottomY - 3.2);
      ctx.lineTo(lx + swing, bottomY - 1.0);
      ctx.stroke();
    });

    // Bushy black tail carried low with rufous base
    const sway = Math.sin(t * 3 + a.phase) * 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#221712';
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.moveTo(-20, -2);
    ctx.quadraticCurveTo(-29, 2, -32.5, 10 + sway);
    ctx.stroke();
    ctx.strokeStyle = a.color;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(-23, -1);
    ctx.stroke();

    // Lean body with deep chest and tucked waist
    ctx.fillStyle = coat(a.color, -11, 8, 0.24, 0.32);
    ctx.beginPath();
    ctx.moveTo(18, -8);
    ctx.bezierCurveTo(10, -11.5, -6, -10.5, -19, -7);
    ctx.bezierCurveTo(-24, -4, -22, 3, -17, 5);
    ctx.bezierCurveTo(-8, 3, 2, 7.2, 12, 7.2);
    ctx.bezierCurveTo(18, 6, 21, 0, 18, -8);
    ctx.fill();
    rimStroke(-18, -7.2, -2, -10.5, 15, -8.5, 1.2, 0.26);
    muscleCrease(-13, 0, 5.5, -0.4, 1.0, a.color);

    // Cream chest and throat blaze
    ctx.fillStyle = '#efe0c2';
    ctx.beginPath();
    ctx.ellipse(9, 4.8, 9.5, 2.8, -0.12, 0, Math.PI * 2);
    ctx.fill();

    // Neck and fox-like rufous head
    ctx.fillStyle = coat(a.color, -16, 1, 0.2, 0.28);
    ctx.beginPath();
    ctx.moveTo(12, -8);
    ctx.lineTo(19, -16);
    ctx.lineTo(26, -11);
    ctx.lineTo(19, 1);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(23, -13, 6.6, 5.1, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Short dark muzzle and pale throat
    ctx.fillStyle = '#362016';
    ctx.beginPath();
    ctx.moveTo(27, -15.5);
    ctx.lineTo(34.2, -12);
    ctx.lineTo(33.2, -8.8);
    ctx.lineTo(26, -9.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f0dfc0';
    ctx.beginPath();
    ctx.ellipse(24.2, -8.5, 3.8, 1.9, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Large rounded dhole ears with fluffy cream interior
    ctx.fillStyle = shadeHex(a.color, -0.18);
    ctx.beginPath();
    ctx.ellipse(21.2, -19.2, 2.7, 4.3, -0.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = a.color;
    ctx.beginPath();
    ctx.ellipse(19, -19, 3.2, 4.9, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2dfc0';
    ctx.beginPath();
    ctx.ellipse(19.3, -18.6, 1.65, 3.0, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Amber-dark eye and nose
    ctx.fillStyle = '#17110e';
    ctx.beginPath();
    ell(25.5, -14, 1.2, 1.1, 0);
    ell(34, -11.2, 1.25, 1.2, 0);
    ctx.fill();
    glint(25.8, -14.3, 0.38);
  }

  // ---- Small wildlife, only drawn through the binoculars ----

  function drawRabbit(a, t) {
    // Indian hare: long black-tipped ears, pale belly, white scut, long hind feet
    const c = a.color;
    const hop = a.moving ? Math.abs(Math.sin(t * 7 + a.phase)) : 0;
    const reach = a.moving ? Math.sin(t * 7 + a.phase) * 2.5 : 0;
    drawShadow(11, 2.4, 9);
    ctx.translate(0, -hop * 3.5);

    // Hind leg with its long foot, and the slim foreleg
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = shadeHex(c, -0.25);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-6, 4);
    ctx.lineTo(-8 - reach, 8.2);
    ctx.lineTo(-3 - reach, 8.8);
    ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(6, 4);
    ctx.lineTo(7 + reach, 8.8);
    ctx.stroke();

    // White scut
    ctx.fillStyle = '#f4ead8';
    ctx.beginPath();
    ctx.ellipse(-11.5, -1, 2.4, 2.2, 0, 0, TAU);
    ctx.fill();

    // Rounded haunch and body
    ctx.fillStyle = coat(c, -8, 7);
    ctx.beginPath();
    ell(-4, 0.5, 7.5, 6.5, 0);
    ell(3, 0, 8, 5, -0.15);
    ctx.fill();
    ctx.fillStyle = '#e9dcc3';
    ctx.beginPath();
    ctx.ellipse(1, 4.2, 7, 1.8, 0, 0, Math.PI);
    ctx.fill();

    // Head, lowered a little while nibbling
    ctx.save();
    ctx.translate(10, -5 + (a.headDrop ? 4 : 0));
    const twitch = Math.sin(t * 2.3 + a.phase) * 0.08;
    const ear = (bx, ang, len, col, near) => {
      ctx.save();
      ctx.translate(bx, -2.5);
      ctx.rotate(ang);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(0, -len / 2, 1.7, len / 2, 0, 0, TAU);
      ctx.fill();
      if (near) {
        ctx.fillStyle = '#d9a99a';
        ctx.beginPath();
        ctx.ellipse(0.1, -len / 2 + 0.6, 0.8, len / 2 - 1.6, 0, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#2a211b';
      ctx.beginPath();
      ctx.ellipse(0, -len + 1.3, 1.25, 1.5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    };
    ear(-2.2, -0.42 + twitch, 11, shadeHex(c, -0.2), false);
    ear(-0.4, -0.16 + twitch, 12, c, true);

    ctx.fillStyle = coat(c, -5, 4);
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.6, 3.8, 0.15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#d9c7a6';
    ctx.beginPath();
    ctx.ellipse(2.2, 1.4, 2.2, 1.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1a1410';
    ctx.beginPath();
    ctx.arc(1.2, -0.9, 1, 0, TAU);
    ctx.fill();
    glint(1.5, -1.2, 0.35);
    ctx.fillStyle = '#5a3f35';
    ctx.beginPath();
    ctx.arc(4.5, 0.3, 0.6, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 0.35;
    ctx.beginPath();
    ctx.moveTo(4, 1); ctx.lineTo(7.5, 0.4);
    ctx.moveTo(4, 1.3); ctx.lineTo(7.3, 2.2);
    ctx.stroke();
    ctx.restore();
  }

  function drawMongoose(a, t) {
    // Indian grey mongoose: long low grizzled body, pointed snout, thick tapering tail
    const c = a.color;
    const sway = Math.sin(t * 3 + a.phase) * 1.5;
    drawShadow(16, 2.4, 8);

    // Tail carried low with a paler tip
    ctx.fillStyle = shadeHex(c, -0.12);
    ctx.beginPath();
    ctx.moveTo(-11, -2.5);
    ctx.quadraticCurveTo(-22, -3, -31, 3 + sway);
    ctx.quadraticCurveTo(-21, 2.5, -11, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shadeHex(c, 0.35);
    ctx.beginPath();
    ctx.ellipse(-29.5, 2.8 + sway * 0.95, 1.8, 0.8, -0.3, 0, TAU);
    ctx.fill();

    // Short quick legs
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.1;
    [-6, 7, -9, 10].forEach((lx, i) => {
      const sw = Math.sin(t * 9 + a.phase + i * 1.6) * 2.6 * gaitAmp;
      ctx.strokeStyle = shadeHex(c, i < 2 ? -0.5 : -0.35);
      ctx.beginPath();
      ctx.moveTo(lx, 3);
      ctx.lineTo(lx + sw, 8);
      ctx.stroke();
    });

    // Long body with a fuller rump
    ctx.fillStyle = coat(c, -6, 5.5);
    ctx.beginPath();
    ell(0, 0, 13, 5, -0.04);
    ell(-7, 0.3, 6, 5.4, 0);
    ctx.fill();

    // Grizzled, salt-and-pepper fur
    ctx.strokeStyle = 'rgba(240,235,220,0.3)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const gx = -11 + i * 2, gy = -2.5 + (i % 3) * 1.6;
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 1.4, gy + 0.5);
    }
    ctx.stroke();

    // Neck and pointed head
    ctx.save();
    ctx.translate(13, -2 + (a.headDrop ? 5 : 0));
    ctx.fillStyle = coat(c, -5, 4);
    ctx.beginPath();
    ctx.moveTo(-4, -3);
    ctx.quadraticCurveTo(1, -4.6, 4, -2.6);
    ctx.lineTo(9.5, 0.6);
    ctx.quadraticCurveTo(8, 2.4, 3, 2.6);
    ctx.quadraticCurveTo(-2, 3.4, -4, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shadeHex(c, -0.3);
    ctx.beginPath();
    ctx.ellipse(-0.5, -3.2, 1.5, 1.1, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2a1710';
    ctx.beginPath();
    ctx.arc(3.2, -1.2, 0.8, 0, TAU);
    ctx.fill();
    glint(3.45, -1.45, 0.28);
    ctx.fillStyle = '#3b2a25';
    ctx.beginPath();
    ctx.arc(9.3, 0.6, 0.7, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawPerchBranch() {
    ctx.strokeStyle = '#4a3b2c';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, 9);
    ctx.quadraticCurveTo(0, 13, 20, 8);
    ctx.stroke();
    ctx.strokeStyle = '#6a5640';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-14, 8.2);
    ctx.quadraticCurveTo(2, 11, 16, 7.6);
    ctx.stroke();
  }

  function drawSmallBird(a, t) {
    // Jungle babbler, large grey babbler, Indian pitta, hooded pitta, or orange-headed thrush
    // Under optics these must read as different silhouettes (stance, crest, bill), not recolors
    const pitta = a.sub === 'pitta';
    const hooded = a.sub === 'hoodedPitta';
    const greyBabbler = a.sub === 'greyBabbler';
    const thrush = a.sub === 'orangeThrush';
    const babbler = !pitta && !hooded && !thrush; // jungle or large grey babbler
    const shortTail = pitta || hooded;
    const hop = a.moving ? Math.abs(Math.sin(t * 9 + a.phase)) * 2.6 : 0;
    const peck = a.headDrop ? (Math.sin(t * 6 + a.phase) > 0 ? 3 : 0.8) : 0;
    const flick = Math.sin(t * 4 + a.phase) * 0.8;
    const body = a.color;
    // Stance: babblers upright, pittas squat/hunched, thrush intermediate and alert
    const stanceY = pitta || hooded ? 1.2 : thrush ? 0.2 : -0.8;
    const bodyRot = pitta || hooded ? 0.28 : thrush ? -0.05 : -0.18;
    if (a.perch && !a.onSnag) drawPerchBranch();
    else if (!a.perch) drawShadow(babbler ? 7 : 6, 1.4, babbler ? 7.2 : 6.5);
    ctx.translate(0, -hop + stanceY);
    ctx.rotate(bodyRot);

    // Legs: longer on upright babblers, short on squat pittas
    const legLen = pitta || hooded ? 4.6 : thrush ? 5.8 : 7.2;
    ctx.strokeStyle = shortTail ? '#c9a08e' : thrush ? '#a88858' : '#b9a36a';
    ctx.lineWidth = babbler ? 1.0 : 0.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.8, 3); ctx.lineTo(-1.4, 3 + legLen); ctx.lineTo(0.6, 3 + legLen);
    ctx.moveTo(1.2, 3); ctx.lineTo(1.6, 3 + legLen); ctx.lineTo(3.2, 3 + legLen);
    ctx.stroke();

    // Tail: long loose on babblers, short stub on pittas, medium fan on thrush
    ctx.fillStyle = pitta ? '#2c5f8a' : hooded ? '#1f5a32' : greyBabbler ? '#6e7378' : thrush ? '#5c4a32' : '#6b6054';
    ctx.beginPath();
    ctx.moveTo(-4, -0.8);
    if (thrush) {
      ctx.lineTo(-9.2, 1.2 + flick * 0.6);
      ctx.lineTo(-4, 2.4);
    } else {
      ctx.lineTo(shortTail ? -7.5 : -12.2, (shortTail ? 1.4 : 2.2) + flick);
      ctx.lineTo(-4, 2.2);
    }
    ctx.closePath();
    ctx.fill();

    // Body, underparts, and folded wing
    const bodyRx = babbler ? 5.2 : thrush ? 5.4 : 5.8;
    const bodyRy = babbler ? 4.6 : thrush ? 3.9 : 3.6;
    ctx.fillStyle = coat(body, -4.5, 4.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, bodyRx, bodyRy, babbler ? -0.35 : -0.15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = pitta ? '#e0b673' : hooded ? '#d7c48a' : greyBabbler ? '#d5d8dc' : thrush ? '#e8c07a' : '#b7a78d';
    ctx.beginPath();
    ctx.ellipse(0.8, babbler ? 1.8 : 1.5, 4.3, babbler ? 2.6 : 2.3, -0.15, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = pitta ? '#3f7a45' : hooded ? '#24723c' : greyBabbler ? '#9aa0a6' : thrush ? '#6e7a45' : '#73685a';
    ctx.beginPath();
    ctx.ellipse(-1.2, -0.4, 3.8, 2.3, 0.15, 0, TAU);
    ctx.fill();
    if (pitta) {
      ctx.fillStyle = '#3aa0c8';
      ctx.beginPath();
      ctx.ellipse(0.4, -1.2, 1.4, 0.9, 0.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#c8473a';
      ctx.beginPath();
      ctx.ellipse(-2.6, 2.7, 1.6, 0.9, 0.2, 0, TAU);
      ctx.fill();
    }

    // Head: crest on babblers, rounder on pittas, sleek on thrush; bill shape differs
    ctx.save();
    ctx.translate(4.6, (babbler ? -4.2 : thrush ? -3.4 : -2.6) + peck);
    ctx.rotate(peck * 0.12 + (babbler ? -0.12 : thrush ? -0.05 : 0.08));
    ctx.fillStyle = pitta ? '#b58a4d' : hooded ? '#1a1c1e' : greyBabbler ? '#7e848a' : thrush ? '#d4783a' : '#93877a';
    ctx.beginPath();
    if (babbler) ctx.ellipse(0, 0, 2.7, 3.2, -0.15, 0, TAU);
    else if (thrush) ctx.ellipse(0, 0, 2.8, 2.7, -0.1, 0, TAU);
    else ctx.arc(0, 0, 2.9, 0, TAU);
    ctx.fill();
    // Soft crest tuft on babblers (readable under optics)
    if (babbler) {
      ctx.fillStyle = greyBabbler ? '#6a7076' : '#7a6f62';
      ctx.beginPath();
      ctx.moveTo(-1.2, -2.6);
      ctx.quadraticCurveTo(-0.2, -5.4, 1.6, -3.8);
      ctx.quadraticCurveTo(0.4, -3.2, -1.0, -2.2);
      ctx.fill();
    }
    // Bill: stout pale on babblers, dark triangular on pittas, longer pointed on thrush
    if (thrush) {
      ctx.fillStyle = '#2a2218';
      ctx.beginPath();
      ctx.moveTo(2.2, -0.6);
      ctx.lineTo(7.4, 0.15);
      ctx.lineTo(2.2, 0.85);
      ctx.closePath();
      ctx.fill();
    } else if (shortTail) {
      ctx.fillStyle = '#2a2420';
      ctx.beginPath();
      ctx.moveTo(2.4, -0.9);
      ctx.lineTo(5.6, 0.15);
      ctx.lineTo(2.4, 1.05);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#d9c36a';
      ctx.beginPath();
      ctx.moveTo(2.2, -0.95);
      ctx.lineTo(5.4, -0.15);
      ctx.lineTo(5.4, 0.55);
      ctx.lineTo(2.2, 1.05);
      ctx.closePath();
      ctx.fill();
    }
    if (pitta) {
      ctx.fillStyle = '#f3ead4';
      ctx.beginPath();
      ctx.ellipse(0.9, 1.5, 1.9, 1, 0.1, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#f0e2bd';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-2.4, -1.4); ctx.lineTo(2.2, -1.6);
      ctx.stroke();
      ctx.strokeStyle = '#161412';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-2.6, -0.2); ctx.lineTo(2.5, -0.4);
      ctx.stroke();
      glint(1.2, -0.6, 0.28);
    } else {
      ctx.fillStyle = hooded ? '#f4e7c4' : '#f1ecd9';
      ctx.beginPath();
      ctx.arc(1, -0.6, 0.85, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#1a1613';
      ctx.beginPath();
      ctx.arc(1.1, -0.6, 0.42, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // Malabar giant squirrel: perched in the canopy, tail and a nibble, no locomotion
  function drawSquirrel(a, t) {
    const c = a.color;
    const eat = a.activity === 'eat';
    const nibble = eat ? Math.abs(Math.sin(t * 6.2 + a.phase)) : 0;
    const sway = Math.sin(t * 1.5 + a.phase);

    drawPerchBranch();

    ctx.save();
    ctx.translate(-4, 0);
    ctx.rotate(-0.35 + sway * 0.1);
    ctx.fillStyle = shadeHex(c, -0.22);
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-16, -2, -10, -24);
    ctx.quadraticCurveTo(2, -32, 12, -18);
    ctx.quadraticCurveTo(8, -6, 2, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shadeHex(c, 0.18);
    ctx.beginPath();
    ctx.ellipse(-6, -16, 4.2, 7, -0.4, 0, TAU);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = coat(c, -6, 5);
    ctx.beginPath();
    ctx.ellipse(-1, 1, 8.5, 6.2, -0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f3e2c4';
    ctx.beginPath();
    ctx.ellipse(1.5, 3.2, 5.5, 2.4, -0.1, 0, Math.PI);
    ctx.fill();

    ctx.fillStyle = shadeHex(c, -0.28);
    ctx.beginPath();
    ctx.moveTo(4, 3);
    ctx.lineTo(6, 8.2);
    ctx.moveTo(1, 3.4);
    ctx.lineTo(2, 8.4);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = shadeHex(c, -0.28);
    ctx.stroke();

    ctx.save();
    ctx.translate(7, -5.2 + nibble * 1.4);
    ctx.rotate(eat ? 0.35 + nibble * 0.15 : 0.08 + sway * 0.03);
    ctx.fillStyle = shadeHex(c, -0.08);
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.2, 3.5, 0.1, 0, TAU);
    ctx.fill();
    const ear = (bx, ang) => {
      ctx.save();
      ctx.translate(bx, -2.2);
      ctx.rotate(ang);
      ctx.fillStyle = shadeHex(c, -0.15);
      ctx.beginPath();
      ctx.ellipse(0, -2.2, 1.15, 2.4, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#e7c9a4';
      ctx.beginPath();
      ctx.moveTo(0, -4.2);
      ctx.lineTo(0.7, -2.6);
      ctx.lineTo(-0.5, -2.6);
      ctx.fill();
      ctx.restore();
    };
    ear(-1.6, -0.35);
    ear(0.6, 0.15);
    ctx.fillStyle = '#1c1612';
    ctx.beginPath();
    ctx.arc(1.3, -0.4, 0.7, 0, TAU);
    ctx.fill();
    glint(1.55, -0.7, 0.25);
    ctx.fillStyle = '#3a2a22';
    ctx.beginPath();
    ctx.ellipse(3.6, 0.8 + nibble * 0.4, 1.1, 0.7, 0.2, 0, TAU);
    ctx.fill();
    if (eat) {
      ctx.strokeStyle = '#2a211b';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(2.6, 1.5);
      ctx.lineTo(5.2, 2.4 + nibble);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Indian crested porcupine: rounded body, backward-and-upward fan of banded quills, neck crest, low graze.
  function drawPorcupine(a, t) {
    const c = a.color;
    const flee = a.state === 'flee';
    const graze = (a.headDrop || 0) * 0.25 + Math.sin(t * 2.1 + a.phase) * (a.headDrop ? 1.2 : 0.2);
    const rattle = flee ? 1 : a.moving ? 0.45 : 0.14;
    const flare = flee ? 0.22 : a.moving ? 0.06 : 0;
    const lenMul = flee ? 1.18 : 1;

    drawShadow(21, 4.4, 16);
    drawLegs([-10, -4, 6, 11], 5, 16, t, a.phase, '#261f1a', 2.8);

    // Draws a single banded quill from (x0, y0) pointing backward-and-upward at `upAng` radians above horizontal (-x)
    const quill = (x0, y0, len, upAng, thick) => {
      const wob = Math.sin(t * (flee ? 16 : 6.5) + a.phase + x0 * 0.65 + y0 * 0.4) * 0.055 * rattle;
      ctx.save();
      ctx.translate(x0, y0);
      ctx.rotate(upAng + wob);
      ctx.lineCap = 'round';
      // Pale base & shaft
      ctx.strokeStyle = '#ebe4d4';
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-len * 0.9, 0);
      ctx.stroke();
      // Dark brown-black bands
      ctx.strokeStyle = '#1c1612';
      ctx.lineWidth = thick * 1.06;
      ctx.beginPath();
      ctx.moveTo(-len * 0.14, 0);
      ctx.lineTo(-len * 0.36, 0);
      ctx.moveTo(-len * 0.56, 0);
      ctx.lineTo(-len * 0.80, 0);
      ctx.stroke();
      // Sharp white tip
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = thick * 0.82;
      ctx.beginPath();
      ctx.moveTo(-len * 0.80, 0);
      ctx.lineTo(-len, 0);
      ctx.stroke();
      ctx.restore();
    };

    // Far-side background quills (darker silhouette behind the quill dome)
    ctx.strokeStyle = '#241c17';
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      const qx = 3 - u * 15;
      const qy = -5 + u * 4.5;
      const ang = 0.25 + (1 - u) * 0.72 + flare;
      const l = (14 + Math.sin(u * Math.PI) * 7) * lenMul;
      ctx.moveTo(qx, qy);
      ctx.lineTo(qx - Math.cos(ang) * l, qy - Math.sin(ang) * l);
    }
    ctx.stroke();

    // Short rattling tail-quills at the rear
    for (let i = 0; i < 5; i++) {
      const u = i / 4;
      quill(-12 - u * 2, 3.5 - u * 2.5, (8 + u * 3) * lenMul, -0.06 + u * 0.22, 1.25);
    }

    // Stocky dark-brown forebody and shoulder
    ctx.fillStyle = coat(c, -9, 9, 0.12, 0.34);
    ctx.beginPath();
    ctx.ellipse(0, 1.5, 14.5, 8.8, 0.05, 0, TAU);
    ctx.fill();

    // Coarse dark guard hair over the shoulder
    ctx.fillStyle = shadeHex(c, -0.18);
    ctx.beginPath();
    ctx.ellipse(4.5, 0.5, 8.5, 7.2, -0.08, 0, TAU);
    ctx.fill();

    // Pale grizzled neck/shoulder crest sweeping back from the crown
    ctx.strokeStyle = '#d8ceb8';
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      const cx = 9 - u * 7;
      const cy = -4.2 - Math.sin(u * Math.PI) * 1.4;
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - 5.5 - u * 2, cy - 3.2 - u * 1.2);
    }
    ctx.stroke();

    // Layered rows of long banded quills arching up and back over the rump
    // Top dorsal row (steepest, longest)
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const qx = 3 - u * 14;
      const qy = -5.2 + u * 3.8;
      const len = (14 + Math.sin(u * Math.PI) * 8 + (1 - u) * 2) * lenMul;
      const upAng = 0.22 + (1 - u) * 0.68 + flare;
      quill(qx, qy, len, upAng, 1.45);
    }

    // Mid-flank row
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      const qx = 1 - u * 13;
      const qy = -1.5 + u * 3.8;
      const len = (13 + Math.sin(u * Math.PI) * 7) * lenMul;
      const upAng = 0.10 + (1 - u) * 0.46 + flare * 0.75;
      quill(qx, qy, len, upAng, 1.4);
    }

    // Lower skirt row along the hip
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      const qx = -1 - u * 11;
      const qy = 2.2 + u * 2.4;
      const len = (10 + (1 - u) * 5) * lenMul;
      const upAng = 0.02 + (1 - u) * 0.24 + flare * 0.4;
      quill(qx, qy, len, upAng, 1.3);
    }

    // Rounded rodent head and blunt muzzle (lowers gently when grazing)
    ctx.save();
    ctx.translate(11.5, 0.2 + graze * 0.28);
    ctx.rotate(0.08 + graze * 0.025);

    ctx.fillStyle = shadeHex(c, -0.1);
    ctx.beginPath();
    ctx.ellipse(0, 0.8, 5.8, 4.5, 0.15, 0, TAU);
    ctx.fill();

    // Blunt roman nose / muzzle
    ctx.fillStyle = shadeHex(c, -0.22);
    ctx.beginPath();
    ctx.ellipse(4.4, 1.9, 2.8, 2.2, 0.22, 0, TAU);
    ctx.fill();

    // Dark nose pad
    ctx.fillStyle = '#181310';
    ctx.beginPath();
    ctx.ellipse(6.5, 2.1, 1.1, 0.9, 0.2, 0, TAU);
    ctx.fill();

    // Small rounded ear set back on head
    ctx.fillStyle = shadeHex(c, -0.26);
    ctx.beginPath();
    ctx.ellipse(-2.4, -2.1, 1.6, 2.1, -0.25, 0, TAU);
    ctx.fill();

    // Dark bead eye with moonlit glint
    ctx.fillStyle = '#14100d';
    ctx.beginPath();
    ctx.arc(2.1, -0.3, 1.0, 0, TAU);
    ctx.fill();
    glint(2.35, -0.6, 0.32);

    // Long dark vibrissae / whiskers
    ctx.strokeStyle = 'rgba(220,210,195,0.45)';
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(5.2, 2.3);
    ctx.lineTo(8.5, 1.8);
    ctx.moveTo(5.0, 2.9);
    ctx.lineTo(8.2, 3.3);
    ctx.stroke();
    ctx.restore();
  }

  // Spotted owlet, or a larger brown fish owl (streaked breast, floppy tufts, bare toes).
  function drawOwl(a, t) {
    const fish = a.sub === 'fishOwl';
    const c = a.color;
    const bob = Math.sin(t * (fish ? 0.9 : 1.2) + a.phase);
    const blink = ((t * 0.32 + a.phase) % (fish ? 9 : 8)) > (fish ? 8.55 : 7.55) ? 0.14 : 1;
    if (!a.onSnag) drawPerchBranch();

    if (fish) {
      ctx.strokeStyle = '#c9a24a';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-2, 8);
      ctx.lineTo(-2.4, 12.2);
      ctx.moveTo(3.2, 8.2);
      ctx.lineTo(3.6, 12.4);
      ctx.stroke();
      ctx.strokeStyle = '#2a2018';
      ctx.lineWidth = 1.1;
      [[-3.2, 12.2, -1.2], [-1.6, 12.4, 0.4], [2.4, 12.4, -0.3], [4.2, 12.2, 1.1]].forEach(([x, y, dx]) => {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dx, y + 1.6);
        ctx.stroke();
      });
    }

    ctx.fillStyle = coat(c, -10, 10, 0.12, 0.3);
    ctx.beginPath();
    ctx.ellipse(fish ? -1 : -1, fish ? 2.6 : 2.2, fish ? 8.4 : 6.2, fish ? 9.2 : 7.4, -0.08, 0, TAU);
    ctx.fill();
    ctx.fillStyle = fish ? '#efe4cc' : shadeHex(c, 0.18);
    ctx.beginPath();
    ctx.ellipse(fish ? 1.2 : -0.4, fish ? 4.8 : 4.4, fish ? 4.6 : 3.6, fish ? 4.4 : 3.2, 0.04, 0, TAU);
    ctx.fill();
    if (fish) {
      ctx.strokeStyle = 'rgba(70,48,28,0.45)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const y = 2.2 + i * 1.35;
        ctx.moveTo(-1.2, y);
        ctx.quadraticCurveTo(2.2, y + 0.35, 5.2, y - 0.15);
      }
      ctx.stroke();
    }

    if (!fish) {
      ctx.strokeStyle = shadeHex(c, -0.22);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(2.2, 7.4);
      ctx.lineTo(3.4, 10.2);
      ctx.moveTo(-0.6, 7.6);
      ctx.lineTo(-0.2, 10.4);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(fish ? 2.4 : 1.2, (fish ? -7.2 : -6.4) + bob * 0.35);
    ctx.rotate(bob * (fish ? 0.04 : 0.02));
    ctx.fillStyle = shadeHex(c, fish ? -0.12 : -0.06);
    ctx.beginPath();
    ctx.ellipse(0, 0.4, fish ? 7.4 : 6.6, fish ? 6.8 : 6.2, 0.04, 0, TAU);
    ctx.fill();
    if (fish) {
      ctx.fillStyle = '#f3ead4';
      ctx.beginPath();
      ctx.ellipse(0.6, 1.6, 4.2, 3.6, 0.05, 0, TAU);
      ctx.fill();
    }
    const tuft = (x, ang, droop) => {
      ctx.save();
      ctx.translate(x, fish ? -3.6 : -4.4);
      ctx.rotate(ang + bob * 0.05);
      ctx.fillStyle = shadeHex(c, -0.2);
      ctx.beginPath();
      if (droop) {
        ctx.moveTo(0, 1);
        ctx.quadraticCurveTo(2.4, -1.2, 4.6, 1.8);
        ctx.quadraticCurveTo(1.6, 0.4, 0, 1.6);
      } else {
        ctx.moveTo(0, 1.2);
        ctx.lineTo(1.1, -3.6);
        ctx.lineTo(-1.0, -2.2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    if (fish) {
      tuft(-4.2, -0.9, true);
      tuft(3.6, 0.55, true);
    } else {
      tuft(-3.4, -0.45, false);
      tuft(3.2, 0.4, false);
    }
    const eye = (ex, gold) => {
      ctx.fillStyle = gold ? '#e7b24a' : '#d8c48a';
      ctx.beginPath();
      ctx.ellipse(ex, 0.2, fish ? 2.45 : 2.15, (fish ? 2.35 : 2.05) * blink, 0, 0, TAU);
      ctx.fill();
      if (blink > 0.4) {
        ctx.fillStyle = '#1a1612';
        ctx.beginPath();
        ctx.arc(ex + 0.15, 0.25, fish ? 1.2 : 1.05, 0, TAU);
        ctx.fill();
        glint(ex + 0.5, -0.35, 0.32);
      }
    };
    eye(fish ? -2.35 : -2.05, fish);
    eye(fish ? 2.45 : 2.15, fish);
    ctx.fillStyle = fish ? '#d7a15a' : '#c47a2a';
    ctx.beginPath();
    ctx.moveTo(0.1, fish ? 1.8 : 1.4);
    ctx.lineTo(fish ? 2.2 : 1.7, fish ? 3.8 : 3.1);
    ctx.lineTo(fish ? -1.9 : -1.5, fish ? 3.6 : 3.0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Common kingfisher (sapphire & orange) or Pied kingfisher (black-and-white, crested).
  // Perches on the pool snag and periodically fishes (Pied hovers in air then plunges; Common dives from the branch).
  function drawKingfisher(a, t) {
    const pied = a.sub === 'pied';
    const toHover = a.fishPhase === 'toHover';
    const hovering = a.fishPhase === 'hover';
    const diving = a.fishPhase === 'dive';
    const returning = a.fishPhase === 'return';
    const airborne = toHover || hovering || diving || returning;
    const flapping = toHover || hovering || returning;
    const hasFish = !!a.hasFish;
    const lookBob = !airborne ? Math.sin(t * 2.4 + a.phase) * 0.6 : 0;

    ctx.save();
    if (diving) ctx.rotate(1.12);
    else if (returning || toHover) ctx.rotate(-0.26);
    else if (hovering) ctx.rotate(-0.32 + Math.sin(t * 6 + a.phase) * 0.05);

    // Tiny feet gripping the snag when perched (tucked away in flight)
    if (!airborne) {
      ctx.strokeStyle = pied ? '#222426' : '#d94b2b';
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-1.2, 5.2);
      ctx.lineTo(-1.6, 8.2);
      ctx.moveTo(1.4, 5.2);
      ctx.lineTo(1.8, 8.2);
      ctx.stroke();
    }

    // Short tail (pied has a fanned black-and-white band when hovering)
    ctx.save();
    ctx.translate(-5.5, 2.8);
    ctx.rotate(hovering ? 0.55 + Math.sin(t * 14 + a.phase) * 0.08 : -0.2);
    ctx.fillStyle = pied ? '#181a1c' : '#125a7a';
    ctx.beginPath();
    ctx.moveTo(0, -1.2);
    ctx.lineTo(-6.5, hovering ? 2.4 : 0.8);
    ctx.lineTo(-5.8, hovering ? -2.2 : -1.6);
    ctx.closePath();
    ctx.fill();
    if (pied) {
      ctx.fillStyle = '#f2f5f7';
      ctx.beginPath();
      ctx.moveTo(-2.5, -0.9);
      ctx.lineTo(-6.2, hovering ? 1.8 : 0.5);
      ctx.lineTo(-5.8, -0.3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Compact body
    if (pied) {
      ctx.fillStyle = '#f4f7f9';
      ctx.beginPath();
      ctx.ellipse(-0.4, 1.4, 6.2, 4.4, -0.18, 0, TAU);
      ctx.fill();
      // Black back mantle & double breast band
      ctx.fillStyle = '#1b1d20';
      ctx.beginPath();
      ctx.ellipse(-1.4, -0.8, 5.8, 2.6, -0.22, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#1b1d20';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(1.2, 1.2, 3.2, -0.5, 0.9);
      ctx.stroke();
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(0.8, 2.6, 2.9, -0.4, 0.85);
      ctx.stroke();
    } else {
      // Bright rufous-orange underparts
      ctx.fillStyle = '#df6d2b';
      ctx.beginPath();
      ctx.ellipse(0, 1.8, 5.6, 4.0, -0.15, 0, TAU);
      ctx.fill();
      // Iridescent turquoise-blue back and rump
      ctx.fillStyle = '#1888b8';
      ctx.beginPath();
      ctx.ellipse(-1.4, -0.4, 5.5, 2.7, -0.22, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#4ad2f0';
      ctx.beginPath();
      ctx.ellipse(-2.8, -0.6, 3.2, 1.2, -0.2, 0, TAU);
      ctx.fill();
    }

    // Wings: rapid wingbeats when hovering or flying, folded on the snag, tucked in a dive
    if (flapping) {
      const flap = Math.sin(t * (hovering ? 34 : 26) + a.phase);
      ctx.save();
      ctx.translate(-0.5, -0.8);
      ctx.rotate(flap * 0.85 - 0.3);
      ctx.fillStyle = pied ? '#1b1d20' : '#146d94';
      ctx.beginPath();
      ctx.ellipse(-1, -5.5, 3.2, 7.2, 0.18, 0, TAU);
      ctx.fill();
      ctx.fillStyle = pied ? '#f4f7f9' : '#3ec2e4';
      ctx.beginPath();
      ctx.ellipse(-0.8, -4.2, 1.6, 3.8, 0.18, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = pied ? '#1b1d20' : '#13678c';
      ctx.beginPath();
      ctx.ellipse(-1.2, 0.8, 4.8, 2.3, -0.18, 0, TAU);
      ctx.fill();
      if (pied) {
        ctx.fillStyle = '#f2f5f7';
        ctx.beginPath();
        ctx.ellipse(-1.0, 0.9, 2.8, 0.8, -0.18, 0, TAU);
        ctx.fill();
      }
    }

    // Large kingfisher head + long dagger bill
    ctx.save();
    ctx.translate(3.2, -2.6 + lookBob * 0.4);
    ctx.rotate(hovering ? 0.68 : (a.activity === 'eat' ? 0.22 : 0.06) + lookBob * 0.04);

    if (pied) {
      // Shaggy black-and-white crest
      ctx.fillStyle = '#1b1d20';
      ctx.beginPath();
      ctx.moveTo(-4.6, -2.6);
      ctx.lineTo(-1.2, -4.2);
      ctx.lineTo(1.8, -2.2);
      ctx.lineTo(-2.8, -0.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1b1d20';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.2, 3.3, 0.05, 0, TAU);
      ctx.fill();
      // White throat, supercilium, and cheek patch
      ctx.fillStyle = '#f4f7f9';
      ctx.beginPath();
      ctx.ellipse(0.8, 1.5, 2.8, 1.6, 0.08, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-0.4, -1.2, 2.4, 0.75, -0.1, 0, TAU);
      ctx.fill();
    } else {
      // Turquoise crown and cheek, white neck patch, orange lore
      ctx.fillStyle = '#167ba6';
      ctx.beginPath();
      ctx.ellipse(0, -0.2, 3.9, 3.1, 0.05, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#f6f4ee';
      ctx.beginPath();
      ctx.ellipse(-1.8, 0.9, 1.4, 1.0, -0.2, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(1.2, 1.4, 2.1, 1.2, 0.1, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#df6d2b';
      ctx.beginPath();
      ctx.ellipse(0.6, 0.4, 1.4, 0.95, 0.1, 0, TAU);
      ctx.fill();
    }

    // Heavy straight dagger bill
    ctx.fillStyle = '#1b1918';
    ctx.beginPath();
    ctx.moveTo(2.8, -1.1);
    ctx.lineTo(pied ? 10.6 : 9.4, 0.15);
    ctx.lineTo(2.8, 1.15);
    ctx.closePath();
    ctx.fill();

    //Tiny silver fish held crosswise in the bill after a catch
    if (hasFish) {
      ctx.save();
      ctx.translate(7.4, 0.4);
      ctx.rotate(0.45);
      ctx.fillStyle = '#cfdbe2';
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.1, 3.2, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // Eye & glint
    ctx.fillStyle = '#141210';
    ctx.beginPath();
    ctx.arc(1.2, -0.45, 0.72, 0, TAU);
    ctx.fill();
    glint(1.4, -0.65, 0.24);
    ctx.restore();
    ctx.restore();
  }

  // Little cormorant on the pool snag spreading its wings to dry.
  // Naked eye sees a dark spread-wing silhouette; binoculars/camera reveal plumage, hooked bill, and emerald eye.
  function drawCormorant(a, t) {
    const detailed = drawingLens || !!testMode;
    const flap = Math.sin(t * 1.6 + a.phase) * 0.07 + (a.activity === 'eat' ? Math.sin(t * 5.2 + a.phase) * 0.12 : 0);
    const breath = Math.sin(t * 1.1 + a.phase) * 0.4;

    const drawSpreadWing = (side, fillCol, ribCol) => {
      ctx.save();
      ctx.scale(side, 1);
      ctx.rotate(-0.18 + flap * side);
      ctx.fillStyle = fillCol;
      ctx.beginPath();
      ctx.moveTo(1, -4);
      ctx.quadraticCurveTo(11, -12, 18, -5);
      ctx.lineTo(16, 4.5);
      ctx.quadraticCurveTo(11, 2.5, 7, 5);
      ctx.quadraticCurveTo(3, 3.5, 1, 2);
      ctx.closePath();
      ctx.fill();
      if (ribCol) {
        ctx.strokeStyle = ribCol;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const u = i / 4;
          ctx.moveTo(3 + u * 10, -4 - u * 2);
          ctx.lineTo(5 + u * 11, 3.5 - u * 0.5);
        }
        ctx.stroke();
      }
      ctx.restore();
    };

    if (!detailed) {
      // Subtle dark silhouette visible from the window without optics
      const sil = 'rgba(24,30,30,0.82)';
      drawSpreadWing(-1, sil, null);
      drawSpreadWing(1, sil, null);
      ctx.fillStyle = sil;
      ctx.beginPath();
      ctx.ellipse(0, 1.5, 4.8, 9.2, 0.04, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-1.8, 9.5);
      ctx.lineTo(1.8, 9.5);
      ctx.lineTo(2.8, 16);
      ctx.lineTo(-2.8, 16);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0.8, -9.5 + breath * 0.3, 2.2, 4.8, 0.08, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(2.2, -13.4 + breath * 0.3, 2.8, 2.0, 0.05, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4.2, -14.0 + breath * 0.3);
      ctx.lineTo(9.2, -13.3 + breath * 0.3);
      ctx.lineTo(8.5, -11.9 + breath * 0.3);
      ctx.lineTo(4.0, -12.6 + breath * 0.3);
      ctx.closePath();
      ctx.fill();
      return;
    }

    // Full detail through binoculars or camera
    // Webbed black feet gripping the snag
    ctx.strokeStyle = '#141819';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2.0, 8.2);
    ctx.lineTo(-2.5, 11.2);
    ctx.moveTo(2.0, 8.2);
    ctx.lineTo(2.5, 11.2);
    ctx.stroke();

    // Stiff wedge tail braced downward
    ctx.fillStyle = '#14181a';
    ctx.beginPath();
    ctx.moveTo(-2.2, 8.5);
    ctx.lineTo(2.2, 8.5);
    ctx.lineTo(3.6, 16.5);
    ctx.lineTo(-3.6, 16.5);
    ctx.closePath();
    ctx.fill();

    // Outstretched drying wings with bronze-brown covert sheen and primary feather ribs
    drawSpreadWing(-1, '#1e2426', 'rgba(95,110,112,0.55)');
    drawSpreadWing(1, '#232a2c', 'rgba(110,126,128,0.6)');

    // Upright glossy dark body
    ctx.fillStyle = coat('#1d2326', -9, 10, 0.22, 0.25);
    ctx.beginPath();
    ctx.ellipse(0, 1.2, 5.2, 9.4, 0.03, 0, TAU);
    ctx.fill();

    // Scalloped bronze-grey sheen on chest & shoulders
    ctx.strokeStyle = 'rgba(130,145,142,0.38)';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      ctx.arc(0.4, -2 + i * 2.2, 3.2 - i * 0.2, 0.15, Math.PI - 0.15);
    }
    ctx.stroke();

    // Slender S-curved neck and head
    ctx.save();
    ctx.translate(0.8, -8.5 + breath * 0.3);
    ctx.fillStyle = '#1b2124';
    ctx.beginPath();
    ctx.moveTo(-2.1, 2.5);
    ctx.quadraticCurveTo(-1.8, -3.5, 0.6, -5.5);
    ctx.lineTo(2.8, -4.2);
    ctx.quadraticCurveTo(1.8, -1.2, 2.1, 2.5);
    ctx.closePath();
    ctx.fill();

    // Small white chin spot characteristic of Little cormorant
    ctx.fillStyle = '#ebe8df';
    ctx.beginPath();
    ctx.ellipse(2.6, -4.1, 1.35, 0.85, 0.15, 0, TAU);
    ctx.fill();

    // Crown & head
    ctx.fillStyle = '#1b2124';
    ctx.beginPath();
    ctx.ellipse(1.4, -5.4, 2.9, 2.1, 0.05, 0, TAU);
    ctx.fill();

    // Slender grey-horn bill with sharp hooked tip
    ctx.fillStyle = '#8b887e';
    ctx.beginPath();
    ctx.moveTo(3.6, -6.1);
    ctx.lineTo(9.4, -5.4);
    ctx.lineTo(9.0, -4.0);
    ctx.lineTo(8.3, -4.6);
    ctx.lineTo(3.5, -4.6);
    ctx.closePath();
    ctx.fill();

    // Emerald-green eye with glint
    ctx.fillStyle = '#2fa878';
    ctx.beginPath();
    ctx.arc(2.4, -5.6, 0.82, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#101414';
    ctx.beginPath();
    ctx.arc(2.45, -5.6, 0.4, 0, TAU);
    ctx.fill();
    glint(2.6, -5.8, 0.22);
    ctx.restore();
  }

  const MONKEY_COATS = {
    bonnet: { fur: '#a9834f', dark: '#7a5c37', light: '#d8bb8f', face: '#d9a68e', hand: '#6c5035', ruff: '#6a4d2d' },
    nilgiri: { fur: '#262321', dark: '#151312', light: '#3b3632', face: '#141211', hand: '#141211', ruff: '#9c7443' },
    hanuman: { fur: '#cdc4b5', dark: '#a0968a', light: '#ece6da', face: '#1c1a18', hand: '#2b2826', ruff: '#e2dbcf' }
  };

  // Bonnet macaque, Nilgiri langur, or Hanuman langur — ground or perched
  function drawMonkey(a, t) {
    const sub = MONKEY_COATS[a.sub] ? a.sub : 'bonnet';
    const P = MONKEY_COATS[sub];
    const langur = sub !== 'bonnet';
    const perched = !!(a.perch || a.state === 'perch');
    const leaping = !!a.hop;
    let arc = 0;
    if (leaping && a.hop.fromX != null) {
      const total = Math.hypot(a.hop.x - a.hop.fromX, a.hop.y - a.hop.fromY) || 1;
      const left = Math.hypot(a.hop.x - a.x, a.hop.y - a.y);
      const u = clamp(1 - left / total, 0, 1);
      arc = Math.sin(u * Math.PI) * 16;
    }
    const sitting = !leaping && (perched || a.activity === 'sit');
    const playing = a.activity === 'play' && !leaping;
    const hop = playing ? Math.abs(Math.sin(t * 7.5 + a.phase)) * 5 : 0;
    const step = a.moving ? Math.sin(t * 8 + a.phase) : 0;
    const sway = Math.sin(t * 1.3 + a.phase);

    if (perched && !leaping) drawPerchBranch();
    else if (!perched) drawShadow(11, 2.6, 13);
    ctx.translate(0, -hop - arc);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (leaping) monkeyLeap(a, t, P, langur, sway);
    else if (sitting) monkeySit(a, t, P, langur, sway, perched);
    else monkeyWalk(a, t, P, langur, sway, step, playing);
  }

  // Hunched upright on a branch or the ground; a langur's long tail hangs straight down
  function monkeySit(a, t, P, langur, sway, perched) {
    const breathe = Math.sin(t * 1.8 + a.phase) * 0.25;
    ctx.save();
    if (!perched) ctx.translate(0, 4);
    ctx.strokeStyle = P.dark;
    ctx.lineWidth = langur ? 2.2 : 2;
    ctx.beginPath();
    ctx.moveTo(-3.5, 7);
    if (perched) {
      const len = langur ? 30 : 15;
      ctx.bezierCurveTo(-6, 7 + len * 0.35, -4 + sway * 1.5, 7 + len * 0.7, -2 + sway * 3, 7 + len);
    } else {
      ctx.quadraticCurveTo(-12, 9, langur ? -20 : -14, langur ? 4 + sway : 8 + sway);
    }
    ctx.stroke();

    ctx.fillStyle = P.dark;
    ctx.beginPath();
    ell(0.5, 5.6, 4, 2.8, -0.45);
    ctx.fill();

    ctx.fillStyle = coat(P.fur, -10, 8, 0.12, 0.25);
    ctx.beginPath();
    ctx.ellipse(-0.4, -1, 5.2, 8 + breathe, 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = P.light;
    ctx.beginPath();
    ctx.ellipse(2, 0.5, 2.6, 5, 0.22, 0, TAU);
    ctx.fill();

    ctx.fillStyle = P.fur;
    ctx.beginPath();
    ell(2.6, 5, 4.6, 3, -0.55);
    ctx.fill();
    ctx.fillStyle = P.hand;
    ctx.beginPath();
    ell(6.2, 8.6, 1.9, 1.1, 0.1);
    ctx.fill();

    ctx.strokeStyle = P.fur;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(2.4, -4.5);
    ctx.quadraticCurveTo(5.4, -0.5, 5.6, 3.4);
    ctx.stroke();
    ctx.fillStyle = P.hand;
    ctx.beginPath();
    ell(5.8, 3.8, 1.3, 1, 0);
    ctx.fill();

    monkeyHead(a, t, P, 2.6, -10 + breathe * 0.3, Math.sin(t * 0.55 + a.phase) * 0.14);
    ctx.restore();
  }

  // On all fours; langurs carry a high tail loop, macaques a lower curve
  function monkeyWalk(a, t, P, langur, sway, step, playing) {
    const leg = (x, top, sign, col) => {
      const fx = x + step * sign * 3.2;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(fx, 11.5);
      ctx.stroke();
      ctx.fillStyle = P.hand;
      ctx.beginPath();
      ell(fx + 1, 12, 1.6, 0.9, 0);
      ctx.fill();
    };
    ctx.strokeStyle = P.dark;
    ctx.lineWidth = langur ? 2.2 : 2.1;
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    if (langur) ctx.bezierCurveTo(-18, -6, -20, -20, -10 + sway * 2, -22);
    else ctx.bezierCurveTo(-13, -5, -16, 0, -15 + sway, 5);
    ctx.stroke();

    leg(-6, 1, -1, P.dark);
    leg(5, 0, 1, P.dark);
    ctx.fillStyle = coat(P.fur, -6, 5, 0.12, 0.28);
    ctx.beginPath();
    ctx.ellipse(-0.5, -0.5, 9.2, 5, langur ? 0.02 : -0.08, 0, TAU);
    ctx.fill();
    ctx.fillStyle = P.light;
    ctx.beginPath();
    ctx.ellipse(0.5, 2.5, 6, 2, 0, 0, Math.PI);
    ctx.fill();
    leg(-5, 1.5, 1, P.fur);
    leg(6, 0.5, -1, P.fur);

    const graze = !!a.headDrop;
    monkeyHead(a, t, P, 9.8, graze ? 3 : -4.5, graze ? 0.55 : playing ? -0.15 : 0);
  }

  // Stretched out mid-air: arms reach for the next branch, legs push off behind
  function monkeyLeap(a, t, P, langur, sway) {
    ctx.save();
    ctx.rotate(-0.18);
    ctx.strokeStyle = P.dark;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.bezierCurveTo(-16, 2, -22, -2, langur ? -30 : -19, langur ? -6 + sway : -2);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-5, 2); ctx.lineTo(-12, 6);
    ctx.moveTo(4, 0); ctx.lineTo(12, -3);
    ctx.stroke();
    ctx.fillStyle = coat(P.fur, -5, 5, 0.12, 0.28);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9.6, 4.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = P.light;
    ctx.beginPath();
    ctx.ellipse(0.5, 2, 6, 1.8, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = P.fur;
    ctx.beginPath();
    ctx.moveTo(-4, 2.5); ctx.lineTo(-11, 8);
    ctx.moveTo(5, 0.5); ctx.lineTo(13, -1.5);
    ctx.stroke();
    ctx.fillStyle = P.hand;
    ctx.beginPath();
    ell(-11.5, 8.4, 1.5, 0.9, 0.4);
    ell(13.6, -1.6, 1.4, 1, 0);
    ctx.fill();
    monkeyHead(a, t, P, 10.5, -3.5, -0.1);
    ctx.restore();
  }

  function monkeyHead(a, t, P, x, y, rot) {
    const sub = MONKEY_COATS[a.sub] ? a.sub : 'bonnet';
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    if (sub === 'nilgiri') {
      // Golden-brown ruff framing the black face
      ctx.fillStyle = P.ruff;
      ctx.beginPath();
      ctx.arc(-0.6, -0.4, 4.8, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = sub === 'hanuman' ? P.ruff : P.fur;
    ctx.beginPath();
    ctx.arc(-0.5, 0, 3.9, 0, TAU);
    ctx.fill();
    if (sub === 'bonnet') {
      // Centre-parted cap of hair, the "bonnet", and a bare ear
      ctx.fillStyle = P.ruff;
      ctx.beginPath();
      ctx.ellipse(-0.6, -3.1, 3.4, 1.6, -0.15, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = P.light;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(-0.4, -4.4);
      ctx.lineTo(-0.9, -2.2);
      ctx.stroke();
      ctx.fillStyle = P.face;
      ctx.beginPath();
      ell(-2.6, -0.2, 1.1, 1.4, 0);
      ctx.fill();
    } else if (sub === 'hanuman') {
      // Pale brow tuft over the black face
      ctx.fillStyle = P.light;
      ctx.beginPath();
      ctx.ellipse(0.8, -2.8, 2.6, 1.2, 0.25, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = P.face;
    ctx.beginPath();
    ell(1.5, 0.6, 2.4, 2.7, 0.12);
    ell(3.2, 1.9, 1.3, 1, 0.2);
    ctx.fill();
    const blink = (t + a.phase * 3) % 5 < 0.12;
    if (blink) {
      ctx.strokeStyle = sub === 'bonnet' ? '#7a4c3c' : '#3a3330';
      ctx.lineWidth = 0.4;
      ctx.beginPath();
      ctx.moveTo(0.7, -0.1); ctx.lineTo(1.7, -0.1);
      ctx.moveTo(2.1, 0); ctx.lineTo(3.1, 0);
      ctx.stroke();
    } else {
      // Amber eyes stand out on the dark-faced langurs
      ctx.fillStyle = sub === 'bonnet' ? '#2a1a12' : '#b8893a';
      ctx.beginPath();
      ell(1.2, -0.1, 0.55, 0.45, 0);
      ell(2.6, 0, 0.5, 0.42, 0);
      ctx.fill();
      if (sub !== 'bonnet') {
        ctx.fillStyle = '#0c0a09';
        ctx.beginPath();
        ell(1.3, -0.1, 0.25, 0.25, 0);
        ell(2.7, 0, 0.24, 0.24, 0);
        ctx.fill();
      }
      glint(1.35, -0.3, 0.15);
    }
    ctx.strokeStyle = sub === 'bonnet' ? '#8a5a4a' : '#3a3330';
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.moveTo(2.6, 2.6);
    ctx.lineTo(3.8, 2.4);
    ctx.stroke();
    ctx.restore();
  }

  function squirrelAlpha(a) {
    if (a.kind !== 'squirrel' || !opticsOn()) return 1;
    const z = opticsZoom();
    let d;
    if (camera) {
      const s = viewfinderSize();
      d = Math.max(Math.abs(a.x - aim.x) / (s.w / (2 * z)), Math.abs(a.y - aim.y) / (s.h / (2 * z)));
    } else {
      d = aimDist(a) / (lensRadius() / z);
    }
    if (d <= 0.35) return 1;
    if (d >= 1) return 0;
    const u = (d - 0.35) / 0.65;
    const s = u * u * (3 - 2 * u);
    return 1 - s;
  }

  const MUGGER_CRAWL_SECONDS = 14;
  // The low log is separate from the kingfishers' upright snag. Only its near end is dry.
  function positionMugger(a) {
    a.scale = Math.min(w / 850, h / 330, 1.18);
    if (a.young) {
      const { log } = snagLayout();
      a.scale *= 0.39;
      a.x = log.x1 + (log.x2 - log.x1) * 0.29;
      a.y = log.y1 + (log.y2 - log.y1) * 0.29 - log.wd * 0.42 - 7 * a.scale;
      a.angle = Math.atan2(log.y2 - log.y1, log.x2 - log.x1);
    } else {
      // Follow the bank nose first. Slow the last steps, then dive forward on departure.
      const u = Math.min(1, a.age / (a.swimming ? 9 : MUGGER_CRAWL_SECONDS));
      const approach = u + u * u * (1 - u);
      const leave = clamp(1 - (a.leaveAt - elapsed) / 5, 0, 1);
      const dive = leave * leave * (3 - 2 * leave);
      const start = w + 60 * a.scale;
      a.x = start + (w * a.bankX - start) * approach - w * 0.055 * dive;
      a.depth = a.swimming ? 1 + 0.4 * dive : 1.4 * dive;
      a.crawl = a.swimming ? 0 : Math.min(1, (1 - u) * 4);
      a.angle = a.swimming ? 0 : -0.32 * Math.sin(leave * Math.PI);
      if (a.swimming) {
        a.y = h * 0.89 + a.scale * Math.sin(a.age * 1.2);
      } else {
        if (u < 1 || a.bankY == null) a.bankY = shoreYAt(u < 1 ? a.x : w * a.bankX) - 6 * a.scale;
        a.y = a.bankY + dive * (h * 0.87 - a.bankY);
      }
    }
  }

  function drawMugger(a) {
    const cycle = a.age + a.phase;
    const breath = Math.sin(cycle * 1.6);
    const stride = (a.crawl || 0) * Math.sin(a.age * 2.7 + a.phase);
    const tail = 2 * Math.sin(cycle * 0.65) + stride * 5;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle || 0);
    ctx.scale(a.dir * a.scale, a.scale);
    if (a.depth > 0) {
      const line = 11 - 16 * a.depth + breath * 0.35;
      ctx.strokeStyle = 'rgba(197,226,211,0.46)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(8, line, 54 + breath * 2, 2.6 + breath, 0, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(-75, -20, 140, line + 20);
      ctx.clip();
    } else drawShadow(41, 5, 7);

    // Tapered tail, broad shoulders and a blunt, wide mugger snout.
    ctx.fillStyle = coat(a.young ? '#c3a95b' : a.color, -9, 8, 0.19, 0.48);
    ctx.beginPath();
    ctx.moveTo(-68, 5 + tail);
    ctx.bezierCurveTo(-48, 4 + tail, -42, -5, -25, -7);
    ctx.bezierCurveTo(-6, -9 + breath, 11, -9 + breath, 24, -5);
    ctx.lineTo(30, -8);
    ctx.quadraticCurveTo(34, -11, 37, -7);
    ctx.lineTo(49, -5.8);
    ctx.quadraticCurveTo(55, -9, 55, -3);
    ctx.quadraticCurveTo(54, 2, 29, 2);
    ctx.bezierCurveTo(13, 9, -14, 9, -29, 4);
    ctx.quadraticCurveTo(-44, 8 + tail, -68, 5 + tail);
    ctx.fill();
    ctx.fillStyle = '#c4ae7c';
    ctx.beginPath();
    ctx.moveTo(26, -1);
    ctx.quadraticCurveTo(43, -2.6, 55, -3);
    ctx.quadraticCurveTo(51, 2, 26, 2);
    ctx.fill();
    ctx.strokeStyle = '#302c1d';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(26, -1);
    ctx.quadraticCurveTo(43, -2.6, 55, -3);
    ctx.stroke();

    // Paired ridges of bony scutes, shrinking towards the tail.
    for (let i = 0; i < 19; i++) {
      const x = 21 - i * 4.3;
      const taper = Math.max(0, (-x - 24) / 36);
      const y = -8 + 0.004 * (x + 4) ** 2 + taper * tail + breath * 0.35;
      ctx.fillStyle = a.young && i % 2 ? '#322e20' : '#363d27';
      ctx.beginPath();
      ctx.moveTo(x - 3.8, y + 1);
      ctx.lineTo(x - 2.6, y - 2.1 + taper);
      ctx.lineTo(x + 1, y + (a.young && i % 2 ? 8 : 1.7));
      ctx.fill();
      ctx.fillStyle = '#989468';
      ctx.fillRect(x - 2, y, 2.9, 0.8);
      if (x > -34) {
        ctx.fillStyle = '#484933';
        ctx.fillRect(x - 2, y + 3, 3.3, 2);
        ctx.fillRect(x - 3, y + 6, 2.4, 1.4);
      }
    }
    for (const hip of [-21, 17]) {
      const step = hip < 0 ? stride : -stride;
      const x = hip + step * 3;
      ctx.save();
      ctx.translate(0, -Math.max(0, step) * 1.6);
      ctx.fillStyle = coat(a.color, -2, 10);
      ctx.beginPath();
      ctx.moveTo(hip + 4, 0);
      ctx.quadraticCurveTo(hip - 10, -4, x - 8, 5);
      ctx.lineTo(x - 3, 10);
      ctx.lineTo(x + 4, 9);
      ctx.lineTo(x - 2, 5);
      ctx.fill();
      ctx.strokeStyle = '#343220';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        ctx.moveTo(x + 1, 8 + i);
        ctx.lineTo(x + 5 - i, 8 + i * 1.2);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#252719';
    ctx.beginPath();
    ell(52, -6.5, 1.5, 0.8);
    ell(33.5, -7.4, 2.6, 1.8);
    ctx.fill();
    if (cycle % 7 > 0.16) {
      ctx.fillStyle = '#d4ac48';
      ctx.beginPath();
      ell(33.5, -7.4, 1.8, 1.15);
      ctx.fill();
      ctx.fillStyle = '#17160f';
      ctx.fillRect(33.2, -8.5, 0.7, 2.2);
      glint(34, -7.9, 0.35);
    }
    ctx.restore();
  }

  function drawAnimal(a, t) {
    if (a.kind === 'mugger') return drawMugger(a);
    if (a.kind === 'firefly') {
      if (window.WildlifeFireflies) window.WildlifeFireflies.draw(ctx, a, t, drawingLens);
      return;
    }
    const still = !a.moving && !a.fly;
    const acting = a.state === 'act' && still && !a.pose;
    const lying = acting && a.kind !== 'monkey' && (a.activity === 'sit' || a.activity === 'rest');
    const headLow = acting && (a.activity === 'graze' || (a.activity === 'drink' && a.atSpot));
    a.headDrop = headLow ? 36 : (acting && a.activity === 'rest') ? 9 : 0;
    gaitAmp = still ? 0 : 1;
    // Running animals (fleeing prey, hunting pack) cycle their legs faster
    const tt = (a.state === 'flee' || a.fast) && a.moving ? t * 2.1 : t;

    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.scale(a.dir * a.scale, a.scale);
    if (weather.gust && !a.fly && !a.perch && !a.isEvent) ctx.rotate(-a.dir * weather.gust * 0.045);
    const bob = a.fishPhase === 'hover' ? Math.sin(t * 9 + a.phase) * 1.4
      : (a.fishPhase === 'toHover' || a.fishPhase === 'dive' || a.fishPhase === 'return') ? 0
      : a.fly ? Math.sin(t * 5 + a.phase) * 3.5
      : still ? Math.sin(t * 1.4 + a.phase) * 0.4
      : Math.sin(tt * 3.2 + a.phase) * 1.6;
    ctx.translate(0, bob);
    if (a.kind === 'squirrel') {
      const fade = squirrelAlpha(a);
      if (fade <= 0.02) { ctx.restore(); return; }
      ctx.globalAlpha = fade;
    } else {
      ctx.globalAlpha = 1;
    }

    if (lying) {
      // Lying down: settle the body onto the ground and tuck the legs out of sight
      const feet = FEET_Y[a.kind] || 22;
      ctx.fillStyle = 'rgba(18, 32, 22, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, feet, 30, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.rect(-95, -95, 190, 95 + feet + 1);
      ctx.clip();
      ctx.translate(0, feet * 0.45);
    } else if (headLow && a.kind !== 'deer' && a.kind !== 'elephant' && a.kind !== 'monkey' && a.kind !== 'gaur' && a.kind !== 'tiger' && a.kind !== 'porcupine') {
      // Lean forward so the head reaches the ground (deer/gaur/elephant/tiger lower head/neck instead)
      ctx.rotate((a.kind === 'peacock' ? 0.24 : 0.13) + Math.sin(t * 1.5 + a.phase) * 0.02);
    }

    t = tt;
    if (a.kind === 'deer') drawDeer(a, t);
    else if (a.kind === 'boar') drawBoar(a, t);
    else if (a.kind === 'gaur') drawGaur(a, t);
    else if (a.kind === 'peacock') drawPeacock(a, t);
    else if (a.kind === 'elephant') drawElephant(a, t);
    else if (a.kind === 'tiger') drawTiger(a, t);
    else if (a.kind === 'leopard') drawLeopard(a, t);
    else if (a.kind === 'bear') drawBear(a, t);
    else if (a.kind === 'hornbill') drawHornbill(a, t);
    else if (a.kind === 'ibis') drawIbis(a, t);
    else if (a.kind === 'wildDog') drawWildDog(a, t);
    else if (a.kind === 'rabbit') drawRabbit(a, t);
    else if (a.kind === 'mongoose') drawMongoose(a, t);
    else if (a.kind === 'smallBird') drawSmallBird(a, t);
    else if (a.kind === 'squirrel') drawSquirrel(a, t);
    else if (a.kind === 'owl') drawOwl(a, t);
    else if (a.kind === 'kingfisher') drawKingfisher(a, t);
    else if (a.kind === 'cormorant') drawCormorant(a, t);
    else if (a.kind === 'porcupine') drawPorcupine(a, t);
    else if (a.kind === 'monkey') drawMonkey(a, t);

    ctx.restore();
  }

  // ---- Creature lifecycle: enter -> act (linger) or cross (pass through) -> exit; flee when a predator appears ----

  function moveToward(a, tx, ty, spd, dt) {
    if (weather.type?.name === 'Mist' && !a.isEvent && a.state !== 'flee') spd *= 1 - 0.32 * weather.strength;
    // Ground animals on the clearing never walk on the pool. Walk-off-bottom uses the left
    // foliage strip so animals can pass GROUND_BOT into cover (toLand would otherwise clamp them).
    let goalX = tx, goalY = ty;
    let aimX = tx, aimY = ty;
    const grounded = !a.fly && !a.perch;
    const inLeafStrip = a.x < w * 0.48;
    const offStrip = grounded && belowClearing(a.y) && inLeafStrip;
    const wantOffBottom = grounded && belowClearing(ty);
    let onFloor = grounded && !offStrip;

    if (wantOffBottom && !offStrip) {
      const gateX = clamp(tx, w * 0.08, w * 0.40);
      if (a.x > w * 0.42) {
        // Still right of the leaf corridor: stay on land and walk to the gate first
        const gate = toLandFor(a, gateX, groundY(Math.min(a.y, h * 0.70)));
        goalX = aimX = gate.x;
        goalY = aimY = gate.y;
        if (pathHitsWater(a.x, a.y, goalX, goalY)) {
          const via = aroundPond(a.x, a.y, goalX, goalY);
          if (Math.hypot(via.x - a.x, via.y - a.y) > 4) {
            aimX = via.x;
            aimY = via.y;
          }
        }
      } else {
        // In the strip: free walk down into the shrubs (do not clamp with groundY)
        onFloor = false;
        goalX = aimX = gateX;
        goalY = aimY = ty;
      }
    } else if (offStrip) {
      onFloor = false;
      goalX = aimX = clamp(tx, w * 0.06, w * 0.46);
      goalY = aimY = ty;
    } else if (onFloor) {
      const dest = toLandFor(a, tx, ty);
      goalX = dest.x;
      goalY = dest.y;
      aimX = goalX;
      aimY = goalY;
      if (pathHitsWater(a.x, a.y, goalX, goalY)) {
        const via = aroundPond(a.x, a.y, goalX, goalY);
        if (Math.hypot(via.x - a.x, via.y - a.y) > 4) {
          aimX = via.x;
          aimY = via.y;
        } else {
          // Already at the lateral bypass — climb above the shore instead of freezing mid-window
          const high = toLandFor(a, clamp(goalX, w * 0.08, w * 0.9), h * GROUND_TOP + 4);
          if (Math.hypot(high.x - a.x, high.y - a.y) > 4) {
            aimX = high.x;
            aimY = high.y;
          }
        }
      }
    }
    const dx = aimX - a.x, dy = aimY - a.y, d = Math.hypot(dx, dy);
    const step = spd * dt;
    if (Math.abs(aimX - a.x) > 2) a.dir = aimX > a.x ? 1 : -1;
    const distGoal = Math.hypot(goalX - a.x, goalY - a.y);
    if (distGoal <= step || distGoal < 0.5) {
      a.x = goalX;
      a.y = goalY;
      return true;
    }
    if (d <= step || d < 0.5) {
      a.x = aimX;
      a.y = aimY;
      if (onFloor) {
        const land = toLandFor(a, a.x, a.y);
        a.x = land.x;
        a.y = land.y;
      }
      a.moving = true;
      return false;
    }
    a.x += dx / d * step;
    a.y += dy / d * step;
    if (onFloor) {
      const land = toLandFor(a, a.x, a.y);
      a.x = land.x;
      a.y = land.y;
    }
    a.moving = true;
    return false;
  }

  function startActivity(a) {
    if (a.kind === 'monkey' && a.playful && Math.random() < 0.55) {
      a.activity = 'play';
      a.atSpot = false;
      a.actTimer = rand(1.1, 2.2);
      a.tx = clamp((a.homeX || a.x) + rand(-42, 42), w * 0.08, w * 0.92);
      a.ty = groundY((a.homeY || a.y) + rand(-10, 10));
      return;
    }
    const list = (a.calm
      ? (ACTIVITIES[a.kind] || ['wait']).filter(act => act === 'wait' || act === 'sit' || act === 'graze' || act === 'rest')
      : (ACTIVITIES[a.kind] || ['wait', 'walk']));
    let choices = list.length ? list : ['wait'];
    if (!a.isEvent && weather.type) {
      if (weather.type.name === 'Windy') choices = ['walk', 'walk', 'wait'];
      else if (weather.wet || weather.type.name === 'Mist') {
        choices = ['wait', ...list.filter(act => act === 'sit' || act === 'rest')];
      }
    }
    const act = choices[Math.floor(Math.random() * choices.length)];
    a.activity = act;
    a.atSpot = false;
    a.actTimer = act === 'walk' ? rand(5, 9) : (act === 'sit' || act === 'rest') ? rand(12, 24) : rand(6, 14);
    if (act === 'walk') {
      if (a.kind === 'monkey' && a.groundZone) {
        const band = a.groundZone === 'left' ? [w * 0.1, w * 0.36]
          : a.groundZone === 'right' ? [w * 0.64, w * 0.9]
          : [w * 0.38, w * 0.62];
        a.tx = clamp(a.homeX + rand(-48, 48), band[0], band[1]);
      } else {
        a.tx = clamp(a.homeX + rand(-70, 70), w * 0.06, w * 0.94);
      }
      a.ty = groundY(a.homeY + rand(-14, 14));
    } else if (act === 'drink') {
      const bank = drinkBank(a);
      a.tx = bank.x;
      a.ty = bank.y;
    }
  }

  function beginAct(a) {
    a.state = 'act';
    if (a.perform && a.perform !== 'play') {
      a.pose = a.perform;
      a.activity = 'perform';
    } else {
      startActivity(a);
    }
  }

  function beginExit(a) {
    a.state = 'exit';
    a.pose = null;
    a.activity = 'walk';
    if (a.exitSide === 2) {
      // Walk down through the left foliage strip (shrubs live there; the pool blocks the right)
      a.tx = clamp(a.x + rand(-40, 40), w * 0.08, w * 0.40);
      a.ty = h + 70;
    } else {
      a.tx = a.exitSide < 0 ? -edgeOf(a) - rand(0, 30) : w + edgeOf(a) + rand(0, 30);
      a.ty = groundY(a.y + rand(-16, 16));
    }
  }

  // Prey bolt away from the predator's position; birds and tuskers stay where they are
  function triggerFlee(px) {
    let any = false;
    for (const c of creatures) {
      if (!isPrey(c) || c.state === 'flee') continue;
      const side = c.x >= px ? 1 : -1;
      c.state = 'flee';
      c.pose = null;
      c.activity = 'flee';
      c.wait = rand(0.05, 0.6);
      c.tx = side > 0 ? w + edgeOf(c) + rand(0, 60) : -edgeOf(c) - rand(0, 60);
      c.ty = groundY(c.y + rand(-22, 22));
      c.runSpeed = rand(95, 135) * speedScale();
      if (!c.binocularOnly) any = true;
    }
    if (any && !testMode) {
      $('sightingHint').textContent = 'Alarm in the clearing';
      $('messageTitle').textContent = 'The forest stirs';
      $('messageText').textContent = 'Something has been scented on the breeze. The herd slips away into the trees.';
    }
  }

  // React once per spell, including late arrivals. Never redirect a hunt or a scripted encounter.
  function reactToWeather(a) {
    const storm = weather.type.name === 'Storm';
    if (storm && a.kind === 'firefly') { a.gone = true; return; }
    if (a.isEvent || a.state === 'flee' || a.state === 'exit' || a.kind === 'firefly') return;
    if (weather.wet && isBird(a)) {
      if (a.perch || a.fly) {
        a.fishing = a.onSnag = a.perch = false;
        a.fishPhase = null;
        a.fly = true;
        a.state = 'exit';
        a.tx = a.x < w / 2 ? -100 : w + 100;
        a.ty = h * 0.1;
        a.speed = 105 * speedScale();
      } else beginExit(a);
      return;
    }
    if (a.perch || !inView(a)) return;
    if (storm && isPrey(a) && (testMode || Math.random() < 0.7)) {
      a.exitSide = a.x < w / 2 ? -1 : 1;
      beginExit(a);
      a.state = a.activity = 'flee';
      a.wait = rand(0.1, 0.7);
      a.runSpeed = rand(85, 115) * speedScale();
      if (!testMode && !a.binocularOnly && !weather.warned) {
        showToast('Thunder sends wildlife into cover');
        weather.warned = true;
      }
    } else if (a.state === 'act') {
      const seekCover = !a.predator && a.kind !== 'monkey' && !testMode && Math.random() < 0.32;
      if (weather.wet && (a.activity === 'drink' || seekCover)) beginExit(a);
      else startActivity(a);
    }
  }

  function updateCreature(a, dt) {
    a.age += dt;
    a.moving = false;
    if (a.kind === 'mugger') {
      if (elapsed >= a.leaveAt) { a.gone = true; return; }
      if (!a.young) {
        positionMugger(a);
        if (!a.alarmed && inView(a)) {
          a.alarmed = true;
          triggerFlee(a.x);
        }
      }
      return;
    }
    if (weather.type && !a.weatherReacted && weather.age >= (weather.type.name === 'Storm' ? 4 : 1)
        && (a.perch || a.fly || a.kind === 'firefly' || inView(a))) {
      a.weatherReacted = true;
      reactToWeather(a);
      if (a.gone) return;
    }
    if (a.kind === 'firefly') {
      if (window.WildlifeFireflies) {
        window.WildlifeFireflies.update(a, dt, { w: w, h: h, elapsed: elapsed, night: isNightMood(), allowDay: !!testMode });
      }
      return;
    }

    if (a.state !== 'perch' && !a.fly && !a.perch) {
      const feet = (FEET_Y[a.kind] || 22) * (a.scale || 1);
      const wet = inWater(a.x, a.y) || inWater(a.x, a.y + feet * 0.8)
        || (a.x > w * 0.46 && a.y + feet * 0.8 > pondShoreTop());
      if (wet && !(belowClearing(a.y) && a.x < w * 0.48)) {
        const land = toLandFor(a, a.x, a.y);
        a.x = land.x;
        a.y = land.y;
      }
    }

    if (a.state === 'perch') {
      if (a.fishing) {
        updateFishingKingfisher(a, dt);
        return;
      }
      if (a.hop) {
        if (moveToward(a, a.hop.x, a.hop.y, a.hop.speed || 72, dt)) {
          a.seatIndex = a.hop.seatIndex;
          a.x = a.hop.x;
          a.y = a.hop.y;
          a.hop = null;
          a.shookAt = elapsed;
          a.activity = 'sit';
          a.actTimer = rand(8, 14);
          a.moving = false;
        }
        return;
      }
      if (elapsed >= a.leaveAt) { a.gone = true; return; }
      a.actTimer -= dt;
      if (a.actTimer <= 0) {
        if (a.leaper && a.kind === 'monkey' && !weather.wet) {
          const busy = creatures.some(c => c !== a && !c.gone && c.hop && c.treeIndex === a.treeIndex);
          if (busy) {
            a.activity = 'sit';
            a.actTimer = rand(3, 5);
          } else {
            const occ = occupiedBranchKeys();
            const free = branchSeats.filter(s =>
              s.treeIndex === a.treeIndex &&
              s.seatIndex !== a.seatIndex &&
              !occ.has(seatKey(s.treeIndex, s.seatIndex))
            );
            const onTree = branchSeats.filter(s => s.treeIndex === a.treeIndex).length;
            const seat = free.length
              ? free[Math.floor(Math.random() * free.length)]
              : (onTree < 6 ? addEmptyBranch(a.treeIndex) : null);
            if (seat) {
              a.hop = { x: seat.x, y: seat.y, seatIndex: seat.seatIndex, speed: rand(58, 88), fromX: a.x, fromY: a.y };
              a.shookAt = elapsed;
              a.activity = 'play';
            }
            a.actTimer = rand(8, 14);
          }
        } else if (a.kind === 'monkey') {
          a.activity = a.activity === 'sit' ? 'wait' : 'sit';
          a.actTimer = a.activity === 'sit' ? rand(4, 8) : rand(2, 5);
        } else {
          a.activity = a.activity === 'eat' ? 'wait' : 'eat';
          a.actTimer = a.activity === 'eat' ? rand(4, 8) : rand(2, 5);
        }
      }
      return;
    }

    // A predator stepping into view startles any prey on screen
    if (a.predator && !a.alarmed && a.x > w * 0.03 && a.x < w * 0.97) {
      a.alarmed = true;
      triggerFlee(a.x);
    }

    if (a.state === 'enter') {
      if (a.wait > 0) { a.wait -= dt; return; }
      if (moveToward(a, a.tx, a.ty, a.speed, dt)) beginAct(a);
    } else if (a.state === 'act') {
      if (elapsed >= a.leaveAt) { beginExit(a); return; }
      if (a.perform && a.perform !== 'play') return;
      if (a.activity === 'play') {
        if (moveToward(a, a.tx, a.ty, a.speed * 0.85, dt)) startActivity(a);
        return;
      }
      if (a.activity === 'drink' && !a.atSpot) {
        if (moveToward(a, a.tx, a.ty, a.speed * 0.8, dt)) {
          a.atSpot = true;
          a.dir = a.x < pond().x ? 1 : -1; // face the off-screen pool centre
          a.actTimer = rand(6, 11);
          a.drinkRippleAt = elapsed;
          if (window.WildlifeWaterOptics) {
            const p = drinkRipplePoint(a);
            window.WildlifeWaterOptics.noteDrink(p.x, p.y, waterOpticsEnv());
          }
        }
        return;
      }
      if (a.activity === 'drink' && a.atSpot && window.WildlifeWaterOptics
          && elapsed - (a.drinkRippleAt || 0) >= 3.4) {
        a.drinkRippleAt = elapsed;
        const p = drinkRipplePoint(a);
        window.WildlifeWaterOptics.noteDrink(p.x, p.y, waterOpticsEnv());
      }
      if (a.activity === 'walk' && moveToward(a, a.tx, a.ty, a.speed * 0.7, dt)) a.activity = 'wait';
      a.actTimer -= dt;
      if (a.actTimer <= 0) startActivity(a);
    } else {
      // cross, exit, flee: keep going until fully off-screen, then leave the scene (no fade)
      if (a.wait > 0) { a.wait -= dt; return; }
      const spd = a.state === 'flee' ? a.runSpeed : a.speed;
      if (moveToward(a, a.tx, a.ty, spd, dt)) a.gone = true;
    }
  }

  // Event builders describe a formation on screen; stage it off-screen so it walks in naturally
  function stageEventGroup(group, gallery) {
    const movers = group.filter(c => !c.state && !c.perform && !c.settle);
    if (movers.length) {
      const dir = movers[0].dir;
      const lead = dir > 0 ? Math.max(...movers.map(c => c.x)) : Math.min(...movers.map(c => c.x));
      const shift = (dir > 0 ? -EDGE : w + EDGE) - lead;
      for (const c of movers) {
        c.x += shift;
        c.state = 'cross';
        c.tx = dir > 0 ? w + EDGE : -EDGE;
        if (!c.fly && !c.perch && c.kind !== 'firefly') {
          const land = toLandFor(c, c.x, c.y);
          c.x = land.x;
          c.y = land.y;
        }
        c.ty = c.y;
      }
    }
    let settleOrder = 0;
    for (const c of group) {
      if ((c.perform || c.settle) && !c.state) {
        // Performers and settling animals walk in from behind their facing side, then linger.
        // A calm mix waits off-screen so each animal arrives on its own, not as one crowd.
        const side = c.dir > 0 ? -1 : 1;
        c.tx = c.homeX = c.x;
        c.ty = c.homeY = c.y;
        c.x = side < 0 ? -EDGE : w + EDGE;
        c.state = 'enter';
        c.wait = c.settle ? settleOrder * rand(3.4, 4.6) : 0;
        if (c.settle) settleOrder++;
        c.leaveAt = elapsed + c.wait + Math.abs(c.tx - c.x) / (c.speed || 18) + (gallery ? 45 : (c.stay || 18));
        c.exitSide = c.perform === 'fight' ? side : (Math.random() < 0.5 ? -1 : 1);
      }
      c.alpha = 1;
      c.age = 0;
      c.moving = false;
    }
    const pred = movers.find(c => c.predator);
    if (pred && settleOrder) pred.wait = settleOrder * 4.2 + rand(5, 8);
  }

  // Opening the window: the encounter is already in the clearing, not walking in from off-screen
  function presentInFrame(group) {
    const chasing = group.filter(c => c.state === 'flee' || c.fast);
    if (chasing.length) {
      const dir = chasing[0].dir || 1;
      const lead = dir > 0 ? Math.max(...chasing.map(c => c.x)) : Math.min(...chasing.map(c => c.x));
      const target = dir > 0 ? w * 0.42 : w * 0.58;
      const shift = target - lead;
      for (const c of chasing) c.x += shift;
    }
    for (const c of group) {
      c.alpha = 1;
      c.age = 0;
      c.moving = false;
      if (!c.fly && !c.perch && c.kind !== 'firefly') {
        const land = toLandFor(c, c.x, c.y);
        c.x = land.x;
        c.y = land.y;
      }
      if ((c.perform || c.settle) && !c.state) {
        c.homeX = c.x;
        c.homeY = c.y;
        c.leaveAt = elapsed + (c.stay || rand(16, 24));
        c.exitSide = c.perform === 'fight' ? (c.dir > 0 ? -1 : 1) : (Math.random() < 0.5 ? -1 : 1);
        if (!c.perform || c.perform === 'play') beginAct(c);
        else {
          c.state = 'act';
          c.pose = c.perform;
          c.activity = 'perform';
        }
      } else if (!c.state) {
        c.state = 'cross';
        c.tx = (c.dir || 1) > 0 ? w + EDGE : -EDGE;
        c.ty = c.y;
      }
    }
  }

  function showBanner(title, text, hint) {
    if (hint) $('sightingHint').textContent = hint;
    $('messageTitle').textContent = title;
    if (text) $('messageText').textContent = text;
  }

  function noteFishingHint() {
    if (opticsOn() || testMode) return;
    $('sightingHint').textContent = 'A splash at the pool';
    $('messageText').textContent = 'Something just broke the water near the snag.';
  }

  function announceReady(a) {
    if (!a || a.gone) return false;
    if (a.kind === 'mugger') return a.x + 68 * a.scale < w && a.depth <= 1;
    if (a.state === 'act') return true;
    if (a.state === 'perch') return a.x > w * 0.04 && a.x < w * 0.96;
    return fullyInWindow(a);
  }

  // Off-screen arrivals keep a generic hint until the lead animal is fully in view
  function queueOrShow(lead, title, text, hint, immediate) {
    if (immediate || announceReady(lead)) {
      pendingAnnounce = null;
      showBanner(title, text, hint);
    } else {
      pendingAnnounce = { lead, title, text };
      if (hint) $('sightingHint').textContent = hint;
    }
  }

  function flushAnnounce() {
    if (!pendingAnnounce) return;
    const lead = pendingAnnounce.lead;
    if (!lead || lead.gone) { pendingAnnounce = null; return; }
    if (!announceReady(lead)) return;
    showBanner(pendingAnnounce.title, pendingAnnounce.text);
    pendingAnnounce = null;
  }

  function placeBranchMonkeys(spec, seats, sc, stay) {
    const made = [];
    seats.forEach((tree, i) => {
      const a = {
        ...spec,
        binocularOnly: true,
        perch: true,
        onBranch: true,
        treeIndex: tree.treeIndex,
        seatIndex: tree.seatIndex,
        phase: rand(0, 7),
        scale: spec.scale * (i === 0 ? 1 : rand(0.9, 1.05)) * sc,
        alpha: 1,
        age: 0,
        moving: false,
        dir: Math.random() < 0.5 ? -1 : 1,
        state: 'perch',
        activity: 'sit',
        actTimer: rand(3, 7),
        x: tree.x,
        y: tree.y,
        leaveAt: elapsed + stay
      };
      creatures.push(a);
      made.push(a);
    });
    return made;
  }

  function buildPlayingMonkeys(w, h, sc) {
    const count = Math.floor(rand(3, 6.99));
    const dir = Math.random() < 0.5 ? -1 : 1;
    const baseX = rand(w * 0.36, w * 0.64);
    const baseY = rand(h * 0.68, h * 0.76);
    const langur = Math.random() < 0.35;
    const list = [];
    for (let i = 0; i < count; i++) {
      let sub = 'bonnet';
      if (langur && i === count - 1) sub = Math.random() < 0.5 ? 'nilgiri' : 'hanuman';
      const coat = monkeyCoat(sub);
      list.push({
        name: coat.name,
        eventName: 'Monkeys playing on the ground',
        kind: 'monkey', sub, playful: true, perform: 'play',
        stay: rand(16, 24), rarity: 'Common',
        x: baseX + (i - (count - 1) / 2) * rand(26, 38),
        y: Math.min(h * 0.8, Math.max(h * 0.64, baseY + (i === 0 ? 0 : rand(-8, 10)))),
        dir, phase: rand(0, 7),
        scale: coat.scale * rand(0.92, 1.04) * sc,
        speed: rand(18, 26),
        color: coat.color,
        groundZone: 'centre',
        isEvent: true
      });
    }
    return list;
  }

  function buildCanopyLeaps(w, h, sc) {
    const byTree = new Map();
    for (const s of branchSeats) {
      if (!byTree.has(s.treeIndex)) byTree.set(s.treeIndex, []);
      byTree.get(s.treeIndex).push(s);
    }
    const options = [...byTree.values()].filter(s => s.length >= 2);
    if (!options.length) return [];
    const seats = options[Math.floor(Math.random() * options.length)].slice().sort((a, b) => a.seatIndex - b.seatIndex);
    const count = Math.min(seats.length, 3);
    const sub = Math.random() < 0.55 ? 'bonnet' : Math.random() < 0.5 ? 'nilgiri' : 'hanuman';
    const coat = monkeyCoat(sub);
    const list = [];
    for (let i = 0; i < count; i++) {
      const seat = seats[i];
      list.push({
        name: coat.name,
        eventName: 'Canopy leaps',
        kind: 'monkey', sub, leaper: true,
        binocularOnly: true, perch: true, onBranch: true,
        treeIndex: seat.treeIndex, seatIndex: seat.seatIndex,
        rarity: 'Common',
        x: seat.x, y: seat.y,
        dir: Math.random() < 0.5 ? -1 : 1,
        phase: rand(0, 7),
        scale: coat.scale * sc,
        state: 'perch', activity: 'sit', actTimer: rand(6, 11),
        color: coat.color, isEvent: true
      });
    }
    return list;
  }

  function updateFishingKingfisher(a, dt) {
    if (elapsed >= a.leaveAt) { a.gone = true; return; }
    if (a.eatFishTimer > 0) {
      a.eatFishTimer -= dt;
      if (a.eatFishTimer <= 0) a.hasFish = false;
    }
    a.fishTimer -= dt;
    if (a.fishPhase === 'perch') {
      a.onSnag = true;
      a.x = a.perchX;
      a.y = a.perchY;
      if (a.fishTimer <= 0) {
        a.hasFish = false;
        // Randomly decide to fish or keep watching from the branch (like grazing/drinking)
        if (!testMode && Math.random() < 0.38) {
          a.activity = a.activity === 'eat' ? 'wait' : 'eat';
          a.fishTimer = rand(3.5, 6.5);
          return;
        }
        if (a.fishStyle === 'hover') {
          a.hoverX = clamp(a.perchX - rand(w * 0.11, w * 0.18), w * 0.62, w * 0.80);
          a.hoverY = clamp(a.perchY - rand(h * 0.06, h * 0.11), h * 0.66, h * 0.77);
          a.waterX = a.hoverX;
          a.waterY = clamp(shoreYAt(a.waterX) + h * 0.06, h * 0.84, h * 0.93);
          a.fishPhase = 'toHover';
          a.onSnag = false;
        } else {
          a.waterX = clamp(a.perchX - rand(w * 0.04, w * 0.10), w * 0.66, w * 0.88);
          a.waterY = clamp(shoreYAt(a.waterX) + h * 0.055, h * 0.83, h * 0.92);
          a.fishPhase = 'dive';
          a.onSnag = false;
          a.dir = a.waterX >= a.x ? 1 : -1;
        }
        noteFishingHint();
      }
    } else if (a.fishPhase === 'toHover') {
      a.onSnag = false;
      a.dir = a.hoverX >= a.x ? 1 : -1;
      const dx = a.hoverX - a.x, dy = a.hoverY - a.y, d = Math.hypot(dx, dy);
      const step = 115 * dt;
      if (d <= step) {
        a.x = a.hoverX;
        a.y = a.hoverY;
        a.dir = -1;
        a.fishPhase = 'hover';
        a.fishTimer = rand(2.2, 3.6);
      } else {
        a.x += (dx / d) * step;
        a.y += (dy / d) * step;
      }
    } else if (a.fishPhase === 'hover') {
      a.onSnag = false;
      a.x = a.hoverX + Math.sin(elapsed * 2.5 + a.phase) * 2.0;
      a.y = a.hoverY + Math.cos(elapsed * 3.2 + a.phase) * 1.4;
      if (a.fishTimer <= 0) {
        a.fishPhase = 'dive';
        a.dir = a.waterX >= a.x ? 1 : -1;
      }
    } else if (a.fishPhase === 'dive') {
      a.onSnag = false;
      const dx = a.waterX - a.x, dy = a.waterY - a.y, d = Math.hypot(dx, dy);
      const step = 215 * dt;
      if (d <= step) {
        a.x = a.waterX;
        a.y = a.waterY;
        a.hasFish = true;
        a.eatFishTimer = 0;
        a.splashAt = elapsed;
        if (window.WildlifeWaterOptics) {
          window.WildlifeWaterOptics.noteDrink(a.waterX, a.waterY, waterOpticsEnv());
        }
        a.fishPhase = 'return';
        noteFishingHint();
      } else {
        a.x += (dx / d) * step;
        a.y += (dy / d) * step;
      }
    } else if (a.fishPhase === 'return') {
      a.onSnag = false;
      a.dir = a.perchX >= a.x ? 1 : -1;
      const dx = a.perchX - a.x, dy = a.perchY - a.y, d = Math.hypot(dx, dy);
      const step = 130 * dt;
      if (d <= step) {
        a.x = a.perchX;
        a.y = a.perchY;
        a.onSnag = true;
        a.dir = -1;
        a.fishPhase = 'perch';
        a.eatFishTimer = 2.4;
        a.fishTimer = rand(4.5, 8.0);
      } else {
        a.x += (dx / d) * step;
        a.y += (dy / d) * step;
      }
    }
  }

  function idleArrival(partial, x, y) {
    return {
      ...partial,
      settle: true,
      calm: true,
      stay: rand(16, 26),
      x, y,
      dir: Math.random() < 0.5 ? -1 : 1,
      phase: rand(0, 7),
      speed: rand(16, 22),
      isEvent: true
    };
  }

  function buildRelaxedClearing(w, h, sc, startled) {
    const zones = ['left', 'centre', 'right'];
    const takeZone = () => (zones.length ? zones.splice(Math.floor(Math.random() * zones.length), 1)[0] : 'centre');
    const yOf = () => rand(h * 0.67, h * 0.76);
    const list = [];
    const eventName = startled ? 'Calm clearing startled' : 'Relaxed clearing';
    const rarity = startled ? 'Very rare' : 'Common';
    const already = (kind, perch) => creatures.some(c => !c.gone && !c.fly && c.kind === kind && !!c.perch === !!perch);

    if (!already('deer')) {
      const deerZone = takeZone();
      const deerX = zoneHomeX(deerZone);
      const deerN = Math.floor(rand(2, 3.99));
      for (let i = 0; i < deerN; i++) {
        list.push(idleArrival({
          name: 'Spotted deer', eventName, kind: 'deer', sub: 'spotted', rarity,
          scale: 0.96 * rand(0.9, 1.02) * sc, color: '#b97e48',
          hasAntlers: i === 0
        }, deerX + (i - (deerN - 1) / 2) * 34, yOf()));
      }
    }

    if (!already('monkey') && !already('monkey', true)) {
      const wantBranch = Math.random() < 0.55 && branchSeats.length > 0;
      if (wantBranch) {
        const occ = occupiedBranchKeys();
        const free = branchSeats.filter(s => !occ.has(seatKey(s.treeIndex, s.seatIndex)));
        const seat = free[Math.floor(Math.random() * free.length)];
        if (seat) {
          const sub = Math.random() < 0.5 ? 'bonnet' : Math.random() < 0.5 ? 'nilgiri' : 'hanuman';
          const coat = monkeyCoat(sub);
          const seats = free.filter(s => s.treeIndex === seat.treeIndex).slice(0, 2);
          seats.forEach(s => {
            list.push({
              name: coat.name, eventName, kind: 'monkey', sub, rarity,
              binocularOnly: true, perch: true, onBranch: true,
              treeIndex: s.treeIndex, seatIndex: s.seatIndex,
              x: s.x, y: s.y, dir: 1, phase: rand(0, 7),
              scale: coat.scale * sc, color: coat.color,
              state: 'perch', activity: 'wait', actTimer: rand(3, 6),
              isEvent: true
            });
          });
        }
      } else {
        const z = takeZone();
        const coat = monkeyCoat('bonnet');
        const n = Math.floor(rand(2, 3.99));
        const bx = zoneHomeX(z);
        for (let i = 0; i < n; i++) {
          list.push(idleArrival({
            name: coat.name, eventName, kind: 'monkey', sub: 'bonnet', rarity,
            scale: coat.scale * sc, color: coat.color, groundZone: z
          }, bx + (i - (n - 1) / 2) * 26, yOf()));
        }
      }
    }

    if (!already('peacock') && !isNightMood()) {
      list.push(idleArrival({
        name: 'Indian peacock', eventName, kind: 'peacock', rarity,
        scale: 0.98 * sc, color: '#1b6d72'
      }, zoneHomeX(takeZone()), yOf()));
    }

    if (Math.random() < 0.45 && !already('boar')) {
      list.push(idleArrival({
        name: 'Wild boar', eventName, kind: 'boar', rarity,
        scale: 0.9 * sc, color: '#4d4136'
      }, zoneHomeX(takeZone()), yOf()));
    }
    if (Math.random() < 0.35 && !already('gaur')) {
      list.push(idleArrival({
        name: 'Indian Gaur', eventName, kind: 'gaur', rarity,
        scale: 1.1 * sc, color: '#332822'
      }, zoneHomeX(takeZone()), yOf()));
    }

    if (startled) {
      const tiger = Math.random() < 0.5;
      const dir = Math.random() < 0.5 ? -1 : 1;
      list.push({
        name: tiger ? 'Tiger' : 'Leopard',
        eventName, kind: tiger ? 'tiger' : 'leopard', predator: true, rarity,
        x: dir > 0 ? w * 0.25 : w * 0.75,
        y: rand(h * 0.68, h * 0.75),
        dir, phase: rand(0, 7),
        scale: (tiger ? 1.18 : 1.1) * sc,
        speed: rand(16, 20),
        color: tiger ? '#d97b29' : '#cfa04e',
        isEvent: true
      });
    }
    return list;
  }

  function spawnEvent(forcedEv, opts = {}) {
    const pool = forcedEv ? [forcedEv] : events.filter(e => timeOk(e, opts)
      && !(weather.wet && e.dayOnly) && !(weather.type?.name === 'Storm' && e.nightOnly));
    const ev = forcedEv || (pool.length ? pickWeighted(pool) : null);
    if (!ev || !timeOk(ev, opts)) return;
    const sc = Math.min(w / 850, 1.15);
    const group = ev.build(w, h, sc);
    for (const c of group) {
      if ((c.state === 'perch' || c.perch || c.kind === 'firefly') && c.leaveAt == null) c.leaveAt = elapsed + (opts.longLife ? 45 : rand(18, 34));
    }
    if (opts.inFrame) presentInFrame(group);
    else stageEventGroup(group, !!opts.longLife);
    activeEvent = { name: ev.name, rarity: ev.rarity };
    creatures.push(...group);
    const lead = group.find(c => !c.perch && !c.binocularOnly) || group[0];
    const title = (opts.testLabel ? opts.testLabel + ' · ' : '') + ev.title + ' · ' + ev.rarity;
    const text = opts.testHint || ev.text;
    const hint = opts.testLabel || ev.hint;
    const immediate = !!(opts.inFrame || opts.longLife || opts.testLabel);
    if (group.length) queueOrShow(lead, title, text, hint, immediate);
  }

  function spawnAnimal(forcedSpec, opts = {}) {
    const spec = forcedSpec || pickWeighted(playable.filter(a => timeOk(a, opts)));
    if (!spec || !timeOk(spec, opts)) return;
    if (spec.kind === 'mugger') {
      if (creatures.some(c => c.kind === 'mugger')) return;
      const soloYoung = opts.longLife ? urlParams.get('young') === '1' : Math.random() < 0.12;
      const pair = !soloYoung && (opts.longLife || Math.random() < 0.36);
      const young = pair && (opts.longLife ? urlParams.get('water') !== '1' : Math.random() < 0.4);
      const swimming = !opts.longLife && Math.random() < 0.35;
      const leaveAt = elapsed + (opts.longLife ? 45 : rand(32, 56));
      const group = [];
      for (let i = 0; i < (pair ? 2 : 1); i++) {
        const juvenile = soloYoung || (i === 1 && young);
        const a = {
          ...spec, young: juvenile, predator: !juvenile, swimming: !juvenile && (i ? !swimming : swimming),
          bankX: i ? 0.69 : 0.765, dir: juvenile ? 1 : -1, phase: rand(0, TAU),
          state: 'bask', leaveAt, age: opts.inFrame ? 9 : 0, depth: 0
        };
        if (opts.inFrame && !a.young && !a.swimming) a.age = MUGGER_CRAWL_SECONDS;
        positionMugger(a);
        group.push(a);
      }
      creatures.push(...group);
      queueOrShow(group[0], (opts.testLabel ? opts.testLabel + ' · ' : '') + spec.name + (soloYoung ? ' (juvenile)' : '') + ' · ' + spec.rarity,
        opts.testHint || (soloYoung || young ? 'A youngster rests on the fallen log.' : 'Look for raised eyes and a ridged back at the waterline.'),
        'Movement at the waterline', !!opts.inFrame);
      return;
    }
    if (spec.kind === 'firefly') {
      if (spec.nightOnly && !isNightMood() && !opts.longLife && !opts.testLabel) return;
      const api = window.WildlifeFireflies;
      if (!api) return;
      const count = spec.group ? Math.floor(rand(spec.group[0], spec.group[1] + 0.99)) : 5;
      const group = api.make(count, {
        w: w, h: h, elapsed: elapsed, spec: spec,
        stay: opts.longLife ? 40 : rand(16, 28),
        inFrame: !!(opts.inFrame || opts.longLife)
      });
      creatures.push(...group);
      if (opts.quiet) return;
      const lead = group[0];
      if (!lead) return;
      queueOrShow(
        lead,
        (opts.testLabel ? opts.testLabel + ' · ' : '') + spec.name + ' · ' + spec.rarity,
        opts.testHint || 'Tiny lights blink and drift low in the clearing.',
        opts.testLabel || 'A few lights in the grass',
        !!(opts.longLife || opts.testLabel || opts.inFrame)
      );
      return;
    }
    const sc = Math.min(w / 850, 1.15);
    const ss = speedScale();
    const fly = !!spec.fly;
    const gallery = !!opts.longLife;
    const count = spec.group ? Math.floor(rand(spec.group[0], spec.group[1] + 0.99)) : 1;

    let monkeyZone = null;
    if (spec.kind === 'monkey') {
      const forceGround = opts.onBranch === false || (gallery && opts.onBranch !== true);
      let wantBranch = opts.onBranch === true ? true : forceGround ? false : Math.random() > (spec.groundChance == null ? 0.5 : spec.groundChance);
      let seats = wantBranch ? claimBranchTroop(count) : null;
      if (wantBranch && !seats) wantBranch = false;
      if (!wantBranch) {
        monkeyZone = claimGroundZone();
        if (!monkeyZone) {
          seats = claimBranchTroop(count);
          wantBranch = !!seats;
        }
      }
      if (wantBranch && seats) {
        placeBranchMonkeys(spec, seats, sc, gallery ? 40 : rand(18, 36));
        if (opts.quiet) return;
        if (gallery || opts.inFrame || opts.testLabel) {
          showBanner(
            (opts.testLabel ? opts.testLabel + ' · ' : '') + spec.name + ' · ' + spec.rarity,
            opts.testHint || ('Look up into the branches for the ' + spec.name.toLowerCase() + '.'),
            opts.testLabel || 'A rustle in the canopy'
          );
        } else {
          $('sightingHint').textContent = 'A rustle in the canopy';
          $('messageText').textContent = 'Something is moving in the leaves overhead.';
        }
        return;
      }
      if (!monkeyZone) return;
    }

    if (spec.perch) {
      const stay = gallery ? 40 : rand(18, 36);
      const occ = occupiedBranchKeys();
      const byTree = new Map();
      const pool = spec.snagOnly ? snagSeats : (spec.kind === 'smallBird' || spec.kind === 'owl') ? branchSeats.concat(snagSeats) : branchSeats;
      for (const s of pool) {
        if (occ.has(seatKey(s.treeIndex, s.seatIndex))) continue;
        if (spec.snagOnly) byTree.set(seatKey(s.treeIndex, s.seatIndex), s);
        else if (!byTree.has(s.treeIndex)) byTree.set(s.treeIndex, s);
      }
      let seats = [...byTree.values()];
      for (let i = seats.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = seats[i]; seats[i] = seats[j]; seats[j] = tmp;
      }
      if (!seats.length) {
        if (spec.snagOnly) {
          if (!gallery && !opts.testLabel) return;
          seats = snagSeats.slice(0, 1);
        } else {
          seats = perchTrees.map(tree => ({ ...tree, treeIndex: tree.treeIndex, seatIndex: 0 }));
        }
      }
      if (!seats.length) return;
      const n = Math.min(count, seats.length);
      for (let i = 0; i < n; i++) {
        const tree = seats[i % seats.length];
        const isKf = spec.kind === 'kingfisher';
        const isPied = isKf && spec.sub === 'pied';
        creatures.push({
          ...spec,
          treeIndex: tree.treeIndex,
          seatIndex: tree.seatIndex,
          onSnag: !!tree.snag,
          fishing: isKf,
          fishStyle: isKf ? (isPied ? 'hover' : 'perchDive') : undefined,
          fishPhase: isKf ? 'perch' : undefined,
          fishTimer: isKf ? rand(2.2, 4.8) : undefined,
          perchX: tree.x,
          perchY: tree.y,
          phase: rand(0, 7),
          scale: spec.scale * (i === 0 ? 1 : rand(0.9, 1.05)) * sc,
          alpha: 1,
          age: 0,
          moving: false,
          dir: isKf ? -1 : (Math.random() < 0.5 ? -1 : 1),
          state: 'perch',
          activity: 'eat',
          actTimer: rand(3, 7),
          x: tree.x,
          y: tree.y,
          leaveAt: elapsed + stay
        });
      }
      if (opts.quiet) return;
      const title = (opts.testLabel ? opts.testLabel + ' · ' : '') + spec.name + ' · ' + spec.rarity;
      const text = opts.testHint || ('Look up into the branches for the ' + spec.name.toLowerCase() + '.');
      const hint = opts.testLabel || 'A rustle in the canopy';
      const lead = creatures[creatures.length - 1];
      queueOrShow(lead, title, text, hint, !!(gallery || opts.inFrame || opts.testLabel || (lead && announceReady(lead))));
      return;
    }

    // Behaviour mode: most ground animals linger; some simply pass through. Birds fly across.
    const inFrame = !!opts.inFrame;
    const linger = !fly && (gallery || spec.binocularOnly || inFrame || spec.kind === 'monkey' || Math.random() < LINGER_CHANCE);
    const side = Math.random() < 0.5 ? -1 : 1;                             // -1 enters from the left, 1 from the right
    const fromBelow = linger && !gallery && !inFrame && Math.random() < 0.15; // sometimes walk up out of the foreground
    const exitRoll = Math.random();
    const exitSide = exitRoll < 0.4 ? -1 : exitRoll < 0.8 ? 1 : 2;          // 2 = leave downward into the vegetation

    // Clearing spot; herbivores like to settle near animals that are already there (never in the pool)
    let homeX = monkeyZone ? zoneHomeX(monkeyZone) : rand(w * 0.22, w * 0.78);
    let homeY = rand(h * 0.62, h * 0.70);
    if (!monkeyZone && linger && !spec.predator) {
      const settled = creatures.filter(c => !c.fly && !c.predator && !c.binocularOnly && c.state === 'act');
      if (settled.length && Math.random() < 0.6) {
        const o = settled[Math.floor(Math.random() * settled.length)];
        homeX = clamp(o.x + (Math.random() < 0.5 ? -1 : 1) * rand(70, 140), w * 0.12, w * 0.88);
        homeY = groundY(o.y + rand(-18, 18));
      }
    }
    {
      const land = toLand(homeX, homeY, 36);
      homeX = land.x;
      homeY = land.y;
    }

    const speed = (fly ? rand(30, 42) : spec.predator ? rand(14, 19) : rand(16, 23)) * ss * (spec.speedMul || 1);
    const stay = gallery ? 40 : rand(22, 50);
    const skyY = rand(h * 0.22, h * 0.46);
    const skyDrift = rand(-h * 0.06, h * 0.06);
    const depthDrift = rand(-h * 0.06, h * 0.06);
    const eta = fromBelow ? (h + 60 - homeY) / speed : (side < 0 ? homeX + 60 : w + 60 - homeX) / speed;

    for (let i = 0; i < count; i++) {
      const a = {
        ...spec,
        phase: rand(0, 7),
        scale: spec.scale * (i === 0 ? 1 : rand(0.84, 1.04)) * sc,
        alpha: 1,
        age: 0,
        moving: false,
        speed: speed * rand(0.97, 1.03),
        dir: -side,
        hasAntlers: i === 0 || Math.random() < 0.45,
        groundZone: monkeyZone || undefined
      };
      const lag = i * rand(30, 46);                                       // followers trail the leader in
      const startX = side < 0 ? -edgeOf(a) - lag : w + edgeOf(a) + lag;
      const farX = side < 0 ? w + edgeOf(a) : -edgeOf(a);

      if (fly) {
        a.y = skyY + (i === 0 ? 0 : rand(-14, 14));
        a.state = 'cross';
        a.tx = farX;
        a.ty = a.y + skyDrift;
        a.x = inFrame
          ? clamp(rand(w * 0.16, w * 0.84) + (i - (count - 1) / 2) * 28, w * 0.08, w * 0.92)
          : startX;
      } else if (linger) {
        a.homeX = clamp(homeX + (i - (count - 1) / 2) * rand(30, 44), w * 0.06, w * 0.94);
        if (monkeyZone) {
          const band = monkeyZone === 'left' ? [w * 0.1, w * 0.36]
            : monkeyZone === 'right' ? [w * 0.64, w * 0.9]
            : [w * 0.38, w * 0.62];
          a.homeX = clamp(a.homeX, band[0], band[1]);
        }
        {
          const home = toLandFor(a, a.homeX, groundY(homeY + (i === 0 ? 0 : rand(-10, 10))));
          a.homeX = home.x;
          a.homeY = home.y;
        }
        a.tx = a.homeX;
        a.ty = a.homeY;
        a.exitSide = exitSide;
        a.leaveAt = elapsed + (inFrame ? stay : eta + stay) + i * rand(0.3, 1.4);
        if (inFrame) {
          // Already in the clearing when the curtains rise
          a.x = a.homeX;
          a.y = a.homeY;
          beginAct(a);
        } else if (fromBelow) {
          // Enter up through the left foliage strip so pathing can cross GROUND_BOT
          a.x = clamp(a.homeX + rand(-30, 30), w * 0.08, w * 0.40);
          a.y = h + 60 + lag * 0.6;
          a.state = 'enter';
        } else {
          a.x = startX;
          a.y = groundY(a.homeY + rand(-10, 10));
          a.state = 'enter';
        }
      } else {
        // Pass straight through the clearing, drifting a little nearer or deeper as it goes (around the pool)
        const start = toLandFor(
          a,
          inFrame ? clamp(rand(w * 0.18, w * 0.82), w * 0.1, w * 0.9) : startX,
          groundY(homeY + (i === 0 ? 0 : rand(-10, 10)))
        );
        a.x = inFrame ? start.x : startX;
        a.y = start.y;
        a.state = 'cross';
        a.tx = farX;
        a.ty = toLandFor(a, farX, groundY(a.y + depthDrift)).y;
      }
      creatures.push(a);
    }

    // Small wildlife slips in unannounced; it is there to be discovered through the binoculars
    if (opts.quiet) return;

    const groupNote = count > 1 ? ' (small group of ' + count + ')' : spec.bull ? ' (solitary bull)' : '';
    const hint = fly ? 'Wings across the canopy'
      : spec.predator ? 'Something moves along the treeline'
      : !linger ? 'Movement through the forest'
      : count > 1 ? 'A small herd settles in the glade' : 'A visitor lingers in the glade';
    const title = (opts.testLabel ? opts.testLabel + ' · ' : '') + spec.name + ' · ' + spec.rarity;
    const text = opts.testHint || ('Take your time. Can you spot the ' + spec.name.toLowerCase() + groupNote + '?');
    const lead = creatures[creatures.length - count] || creatures[creatures.length - 1];
    const immediate = !!(opts.inFrame || gallery || opts.testLabel);
    queueOrShow(lead, title, text, opts.testLabel || hint, immediate);
  }

  // Quiet gaps: usually short; sometimes a rare long hush (up to ~40s), very rarely up to ~70s
  function quietDelay() {
    const r = Math.random();
    return r < 0.78 ? rand(4, 12) : r < 0.95 ? rand(13, 20) : rand(4, 26);
  }

  // First look through the window: often quiet, sometimes wildlife is already there, rarely a special event
  function openingReveal() {
    const roll = Math.random();
    if (roll < 0.40) {
      const night = isNightMood();
      $('sightingHint').textContent = 'Listen to the forest';
      $('messageTitle').textContent = night ? 'The night is quiet' : 'The forest is waking up';
      $('messageText').textContent = night
        ? 'You drew the curtains on a quiet night. Stay a while.'
        : 'You drew the curtains on a quiet clearing. Stay a while.';
    } else if (roll < 0.88) {
      const openPool = mainAnimals.filter(a => timeOk(a));
      if (openPool.length) spawnAnimal(pickWeighted(openPool), { inFrame: true });
    } else {
      spawnEvent(undefined, { inFrame: true });
      eventCooldown = rand(28, 45);
    }
    if (Math.random() < 0.05 && !creatures.some(c => c.predator)) {
      const smallPool = smallAnimals.filter(a => timeOk(a));
      if (smallPool.length) spawnAnimal(pickWeighted(smallPool), { quiet: true, inFrame: true });
    }
    nextSpawn = rand(8, 14);
    nextSmall = rand(12, 24);
    wasEmpty = !hasMainAnimals();
  }

  function spawn() {
    const ground = creatures.filter(c => !c.fly && !c.binocularOnly && c.kind !== 'firefly');
    const predatorHere = creatures.some(c => c.predator);

    // Special events start when the forest is clear and the event cooldown has passed
    if (!hasMainAnimals() && eventCooldown <= 0 && Math.random() < 0.22) {
      spawnEvent();
      eventCooldown = rand(28, 45);
      return;
    }
    // A wild dog pack may also burst in on animals that are already in the clearing
    if (eventCooldown <= 0 && !predatorHere && ground.filter(isPrey).length >= 2 && Math.random() < 0.003) {
      spawnEvent(events.find(e => e.name === 'Wild Dog Pack Hunting'));
      eventCooldown = rand(28, 45);
      return;
    }

    // Tick anti-repeat dampeners once per spawn attempt that actually rolls a species
    recentCommons = recentCommons.map(r => ({ name: r.name, left: r.left - 1 })).filter(r => r.left > 0);
    const dampened = new Set(recentCommons.map(r => r.name));
    const weighted = mainAnimals.filter(item => timeOk(item)).map(item => {
      if (item.rarity === 'Common' && dampened.has(item.name)) {
        return { ...item, weight: item.weight * 0.12 };
      }
      return item;
    });
    const spec = weighted.length ? pickWeighted(weighted) : null;
    if (!spec) return;
    // No newcomers wander in on top of a hunting predator
    if (predatorHere && isPrey(spec)) return;
    // The busier the clearing, the less likely another group joins (aligns with animal-count gathering tiers).
    // Predators and birds are less put off by a crowd, but stay within their rarity tier.
    // Does not override predator flee or event rules.
    const n = ground.length;
    const accept = n === 0 ? 1 : spec.fly ? 0.5 : spec.predator ? 0.4
      : n < 9 ? 0.14 : n < 16 ? 0.06 : n < 30 ? 0.03 : 0.015;
    if (Math.random() < accept) {
      spawnAnimal(spec);
      if (spec.rarity === 'Common') {
        // left 2–3 so the next 1–2 spawn rolls still see this name as dampened (tick runs at the start of each roll)
        recentCommons = recentCommons.filter(r => r.name !== spec.name);
        recentCommons.push({ name: spec.name, left: Math.random() < 0.5 ? 2 : 3 });
      }
    }
  }

  function showGalleryItem() {
    creatures = [];
    activeEvent = null;
    testIndex %= galleryItems.length;
    const label = 'Test ' + testIndex + '/' + (galleryItems.length - 1);
    const hint = 'Tap the scene for next · Capture also advances';
    if (testMode === '1W') {
      const type = galleryItems[testIndex];
      setWeather(type, Infinity);
      spawnAnimal(playable.find(a => a.kind === 'deer'), { longLife: true, inFrame: true, quiet: true });
      showBanner(type.name + ' · ' + type.rarity, hint, label);
    } else if (testMode === '1A') {
      spawnAnimal(playable[testIndex], { longLife: true, testLabel: label, testHint: hint });
      showToast(label + ' · ' + playable[testIndex].name + ' · ' + playable[testIndex].rarity);
    } else {
      spawnEvent(events[testIndex], { longLife: true, testLabel: label, testHint: hint });
      showToast(label + ' · ' + events[testIndex].name + ' · ' + events[testIndex].rarity);
    }
    galleryHoldUntil = elapsed + 0.35;
  }

  function advanceGallery() {
    if (!testMode || elapsed < galleryHoldUntil) return;
    testIndex = (testIndex + 1) % galleryItems.length;
    // Keep deep-linkable index in the address bar without reloading
    const next = new URL(location.href);
    next.searchParams.set('test', testMode);
    next.searchParams.set('i', String(testIndex));
    history.replaceState(null, '', next);
    showGalleryItem();
  }

  // Paints the forest once. throughLens = the magnified view inside the binoculars, where small wildlife shows up.
  let drawingLens = false;
  function drawScene(t, throughLens) {
    drawingLens = !!throughLens;
    drawBackground(t, throughLens);
    const show = a => !a.binocularOnly || a.silhouette || throughLens || testMode;
    for (const a of creatures) {
      // The snag is drawn in front of ground animals, then the bird is put back on the limb.
      // Fireflies are drawn after the night wash so the blink stays a small bright dot.
      if (a.kind === 'firefly' || a.onSnag || a.young || !show(a)) continue;
      drawAnimal(a, t);
    }
    if (w > 0 && h > 0) drawSnagAbove(ctx, snagLayout());
    for (const a of creatures) {
      if ((a.onSnag || a.young) && show(a)) drawAnimal(a, t);
    }
    drawForegroundFoliage(t + wind);
    const look = lightingState();
    const pal = look.palette;
    if (look.mood === 'night') {
      const wash = ctx.createLinearGradient(0, 0, 0, h);
      wash.addColorStop(0, 'rgba(4,10,22,0.04)');
      wash.addColorStop(0.28, 'rgba(4,10,22,0.16)');
      wash.addColorStop(1, 'rgba(4,10,22,0.42)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, w, h);
    } else if (pal.wash) {
      ctx.fillStyle = pal.wash;
      ctx.fillRect(0, 0, w, h);
    }
    if (pal.vignette && look.mood !== 'night') {
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.42, h * 0.12, w * 0.5, h * 0.45, h * 0.85);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,' + pal.vignette + ')');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
    if (window.WildlifeFireflies) {
      for (const a of creatures) {
        if (a.kind === 'firefly') window.WildlifeFireflies.draw(ctx, a, t, drawingLens);
      }
    }
    if (weather.type) window.WildlifeWeather.draw(ctx, w, h, weather, look.mood === 'night');
    drawingLens = false;
  }

  // Dark barrel, soft edge falloff, and a glint of glass around the binocular view
  function drawLens(R) {
    const edge = ctx.createRadialGradient(aim.x, aim.y, R * 0.7, aim.x, aim.y, R);
    edge.addColorStop(0, 'rgba(5,10,8,0)');
    edge.addColorStop(1, 'rgba(5,10,8,0.6)');
    ctx.fillStyle = edge;
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, R, 0, TAU);
    ctx.fill();

    const rim = Math.max(5, R * 0.06);
    ctx.strokeStyle = '#0a0f0c';
    ctx.lineWidth = rim;
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, R, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190,200,185,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, R - rim / 2, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = R * 0.05;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, R * 0.84, -2.5, -1.6);
    ctx.stroke();
  }

  function roundRectPath(x, y, rw, rh, r) {
    const rad = Math.min(r, rw / 2, rh / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
    ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
    ctx.arcTo(x, y + rh, x, y, rad);
    ctx.arcTo(x, y, x + rw, y, rad);
    ctx.closePath();
  }

  function drawCornerBrackets(corners, arm, width) {
    ctx.lineWidth = width;
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * arm, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * arm);
      ctx.stroke();
    }
  }

  function drawViewfinder(x, y, rw, rh) {
    ctx.save();
    const s = Math.min(rw, rh);
    const pad = Math.max(8, s * 0.04);
    const line = Math.max(2, s * 0.008);
    const outerL = Math.min(36, s * 0.14);
    const innerX = Math.max(36, rw * 0.22);
    const innerY = Math.max(32, rh * 0.22);
    const innerL = Math.min(22, s * 0.09);
    const compact = rw < 300;
    const fontPx = Math.max(compact ? 10 : 11, Math.round(s * (compact ? 0.04 : 0.034)));
    const mono = '700 ' + fontPx + 'px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

    ctx.strokeStyle = '#111';
    drawCornerBrackets(
      [[x, y, 1, 1], [x + rw, y, -1, 1], [x, y + rh, 1, -1], [x + rw, y + rh, -1, -1]],
      outerL, line * 1.25
    );
    drawCornerBrackets(
      [
        [x + innerX, y + innerY, 1, 1],
        [x + rw - innerX, y + innerY, -1, 1],
        [x + innerX, y + rh - innerY, 1, -1],
        [x + rw - innerX, y + rh - innerY, -1, -1]
      ],
      innerL, line
    );

    const cx = x + rw / 2;
    const cy = y + rh / 2;
    const rr = Math.max(11, s * 0.048);
    ctx.lineWidth = Math.max(1.2, line * 0.7);
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - rr * 0.58, cy);
    ctx.lineTo(cx + rr * 0.58, cy);
    ctx.moveTo(cx, cy - rr * 0.58);
    ctx.lineTo(cx, cy + rr * 0.58);
    ctx.stroke();

    const bx = x + pad;
    const by = y + pad;
    const bw = fontPx * 1.75;
    const bh = fontPx * 0.88;
    const batt = cameraBatteryLow ? '#c62828' : '#2e7d32';
    const bars = cameraBatteryLow ? 1 : 3;
    ctx.strokeStyle = batt;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw, bh);
    ctx.fillStyle = batt;
    ctx.fillRect(bx + bw + 0.5, by + bh * 0.28, 2.4, bh * 0.44);
    const cell = (bw - 5) / 3;
    for (let i = 0; i < bars; i++) {
      ctx.fillRect(bx + 2.5 + i * cell, by + 2.5, cell * 0.85, bh - 4);
    }

    ctx.font = mono;
    ctx.fillStyle = '#111';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(CAMERA_ZOOMS[cameraZoomIndex].toFixed(1) + '×', x + rw - pad, y + pad);

    ctx.textBaseline = 'bottom';
    if (!compact) {
      ctx.textAlign = 'left';
      ctx.fillText('AF', x + pad, y + rh - pad);
    }

    ctx.textAlign = 'center';
    ctx.font = '600 ' + Math.max(compact ? 8 : 9, Math.round(fontPx * 0.82)) + 'px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.fillText(compact ? '3 · 2 · 1      1 · 2 · 3' : '3  ·  2  ·  1          1  ·  2  ·  3', cx, y + rh - pad);
    const my = y + rh - pad - fontPx * 1.05;
    ctx.beginPath();
    ctx.moveTo(cx, my + fontPx * 0.42);
    ctx.lineTo(cx - 4.5, my);
    ctx.lineTo(cx + 4.5, my);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function paintMagnified(t, zoom) {
    ctx.save();
    ctx.translate(aim.x, aim.y);
    ctx.scale(zoom, zoom);
    ctx.translate(-aim.x, -aim.y);
    drawScene(t, true);
    ctx.restore();
  }

  function draw(t, dt) {
    ctx.clearRect(0, 0, w, h);

    for (const a of creatures) updateCreature(a, dt);
    flushAnnounce();
    // Sort ground animals by Y depth so nearer ones draw in front
    creatures.sort((a, b) => a.y - b.y);

    drawScene(t, false);
    if (camera) {
      const s = viewfinderSize();
      const vx = aim.x - s.w / 2;
      const vy = aim.y - s.h / 2;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.rect(vx, vy, s.w, s.h);
      ctx.clip();
      paintMagnified(t, opticsZoom());
      ctx.restore();
      drawViewfinder(vx, vy, s.w, s.h);
    } else if (binoculars) {
      // Through the binoculars: the window dims to a faint outline for finding your bearings,
      // and a round, magnified patch of forest around the aim point comes into focus
      const R = lensRadius();
      ctx.fillStyle = 'rgba(5,10,8,0.84)';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.arc(aim.x, aim.y, R, 0, TAU);
      ctx.clip();
      paintMagnified(t, BINOC_ZOOM);
      ctx.restore();
      drawLens(R);
    }

    // Animals leave by walking off-screen; nothing fades out (the age check is only a safety net)
    creatures = creatures.filter(a => !a.gone && a.age < 600);
    if (activeEvent && !creatures.some(c => c.isEvent)) activeEvent = null;

    // Noticing a small animal through the lens is its own quiet reward
    let found = null;
    if (opticsOn() && !testMode) {
      for (const c of creatures) {
        if (c.binocularOnly && fullyInViewfinder(c) && squirrelAlpha(c) > 0.2 && (!found || aimDist(c) < aimDist(found))) found = c;
      }
      if (found && (!lensFind || lensFind.name !== found.name)) {
        $('sightingHint').textContent = camera ? 'Spotted through the camera' : 'Spotted through the binoculars';
        $('messageTitle').textContent = found.name + ' · ' + found.rarity;
        $('messageText').textContent = found.kind === 'monkey'
          ? 'A monkey among the leaves, only clear when you look closely.'
          : found.kind === 'cormorant'
            ? 'With binoculars up, the dark wing-drying silhouette on the snag resolves into a little cormorant.'
            : found.kind === 'kingfisher'
              ? 'Perched on the pool snag watching for minnows, only clear through the lens.'
              : found.perch
                ? 'A quiet shape in the branches, only clear when you look closely.'
                : 'A small visitor you would never have noticed with the naked eye.';
      }
    }
    lensFind = found;

    // Busy clearings: species and animal-count tiers (see gatheringOf); binoculars-only excluded
    const gather = gatheringOf(creatures.filter(c => inView(c)));
    const tier = gather.tier;
    if (tier > gatherTier && !activeEvent && !testMode) {
      const titles = {
        1: 'A lively gathering · Rare',
        2: 'A great gathering · Very rare',
        3: 'An extraordinary gathering · Legendary'
      };
      $('sightingHint').textContent = tier === 3 ? 'Life everywhere in the clearing'
        : tier === 2 ? 'The clearing is full of life' : 'A busy clearing';
      $('messageTitle').textContent = titles[tier];
      $('messageText').textContent = gather.animalCount + ' animals across ' + gather.speciesCount
        + ' species are sharing the view. Moments like this do not come often.';
    }
    gatherTier = tier;

    if (testMode) {
      // Keep the gallery item on show by bringing the same index back in after it leaves
      if (creatures.length === 0) showGalleryItem();
    } else if (!hasMainAnimals() && !lensFind) {
      if (elapsed > 8) {
        const hush = emptyFor >= 50 ? 'A very rare, deep stillness has settled over the forest.'
          : emptyFor >= 20 ? 'A rare hush. Even the forest is holding its breath.'
          : 'The forest has its own pace. Stay a while.';
        $('sightingHint').textContent = 'Listen to the forest';
        $('messageTitle').textContent = 'A quiet moment';
        $('messageText').textContent = hush;
      }
    }
  }

  function loop(ts) {
    const now = ts / 1000, dt = Math.min(0.05, now - last || 0);
    last = now;
    elapsed += dt;
    tickWeather(dt);
    if (window.WildlifeWaterOptics) window.WildlifeWaterOptics.tick(dt, elapsed, waterOpticsEnv());
    if (eventCooldown > 0) eventCooldown -= dt;

    if (!testMode) {
      // When the last animal leaves, choose how long the forest stays empty
      const empty = !hasMainAnimals();
      if (empty && !wasEmpty) { nextSpawn = quietDelay(); emptyFor = 0; }
      if (empty) emptyFor += dt;
      wasEmpty = empty;

      nextSpawn -= dt;
      if (nextSpawn <= 0) {
        const hasEventNow = creatures.some(c => c.isEvent);
        if (!hasEventNow && creatures.length < SOFT_CAP) spawn();
        nextSpawn = rand(10, 18);
      }

      // Small wildlife wanders in on its own schedule, but stays hidden while a predator is about
      nextSmall -= dt;
      if (nextSmall <= 0) {
        const smallCount = creatures.filter(c => c.binocularOnly).length;
        if (smallAnimals.length && smallCount < SMALL_CAP && !creatures.some(c => c.predator)) {
          const smallPool = smallAnimals.filter(a => timeOk(a));
          if (smallPool.length) spawnAnimal(pickWeighted(smallPool), { quiet: true });
        }
        nextSmall = rand(12, 24);
      }
    }
    draw(now, dt);
    requestAnimationFrame(loop);
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function captureFileName(label) {
    const slug = String(label || 'snapshot').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'snapshot';
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    const stamp = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
      + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
    return 'wildlife-window-' + slug + '-' + stamp + '.png';
  }

  function capture() {
    // Only what the player can actually see counts: the whole window, or just the lens through the binoculars
    const visible = creatures.filter(isSeen);
    const a = visible.sort(opticsOn()
      ? (x, y) => aimDist(x) - aimDist(y)
      : (x, y) => Math.abs(x.x - w / 2) - Math.abs(y.x - w / 2))[0];
    const gather = gatheringOf(visible);
    const gathering = gather.rarity;
    const eventShot = activeEvent && visible.some(x => x.isEvent);
    const gatheringShot = !eventShot && a && gathering && RARITY_RANK[gathering] > (RARITY_RANK[a.rarity] || 0);
    const fileLabel = eventShot ? activeEvent.name : gatheringShot ? 'gathering' : a ? a.name : 'snapshot';

    const flash = $('flash');
    flash.classList.remove('active');
    void flash.offsetWidth;
    flash.classList.add('active');

    const link = document.createElement('a');
    link.download = captureFileName(fileLabel);
    link.href = camera ? captureViewfinderDataURL() : sceneCtx.canvas.toDataURL('image/png');
    if (fullView) fullViewCaptureHold = performance.now() + 2200;
    link.click();
    if (fullView) requestFullViewFullscreen();

    if (eventShot) {
      showToast('Captured Event: ' + activeEvent.name + ' · ' + activeEvent.rarity);
      $('messageTitle').textContent = 'Remarkable capture!';
      $('messageText').textContent = activeEvent.name + ' (' + activeEvent.rarity + '). Your photo has been downloaded.';
    } else if (gatheringShot) {
      showToast('Captured: Gathering of ' + gather.animalCount + ' animals · ' + gather.speciesCount + ' species · ' + gathering);
      $('messageTitle').textContent = gather.tier === 3 ? 'Remarkable capture!' : 'Lovely capture';
      $('messageText').textContent = 'A ' + gathering.toLowerCase() + ' gathering of ' + gather.animalCount
        + ' animals across ' + gather.speciesCount + ' species. Your photo has been downloaded.';
    } else if (a) {
      const sameKindCount = visible.filter(x => x.name === a.name).length;
      const label = sameKindCount > 1 ? a.name + ' (' + sameKindCount + ')' : a.name;
      showToast('Captured: ' + label + ' · ' + a.rarity);
      $('messageTitle').textContent = 'Lovely capture';
      $('messageText').textContent = 'A ' + a.rarity.toLowerCase() + ' sighting of ' + a.name.toLowerCase() + '. Your photo has been downloaded.';
    } else {
      const stillness = hasMainAnimals() ? '' : emptyFor >= 50 ? ' · Very rare stillness' : emptyFor >= 20 ? ' · Rare stillness' : '';
      showToast('Snapshot captured · No animal in view' + stillness);
    }

    // In test gallery, Capture also advances to the next item (mobile-friendly)
    if (testMode) setTimeout(advanceGallery, 450);
  }

  function captureViewfinderDataURL() {
    if (settingsApi.getCameraHqCapture && settingsApi.getCameraHqCapture()) {
      try {
        const sharp = captureFramedDataURL(null);
        if (sharp) return sharp;
      } catch (err) {
        // Low-memory devices can refuse a larger canvas; keep the normal crop.
      }
    }
    return captureFramedDataURL(dpr);
  }

  // Redraws the framed patch without the on-screen HUD. Pass null for the sharper capture.
  function captureFramedDataURL(pxOverride) {
    const s = viewfinderSize();
    const inset = 20;
    let vx = aim.x - s.w / 2 + inset;
    let vy = aim.y - s.h / 2 + inset;
    let viewW = Math.max(1, s.w - inset * 2);
    let viewH = Math.max(1, s.h - inset * 2);
    const left = Math.max(0, vx);
    const top = Math.max(0, vy);
    const right = Math.min(w, vx + viewW);
    const bottom = Math.min(h, vy + viewH);
    vx = left;
    vy = top;
    viewW = Math.max(1, right - left);
    viewH = Math.max(1, bottom - top);
    const longest = Math.max(viewW, viewH);
    const px = pxOverride != null ? pxOverride : Math.min(1600 / longest, Math.max(dpr * 2, 2));
    const outW = Math.max(1, Math.round(viewW * px));
    const outH = Math.max(1, Math.round(viewH * px));
    const out = document.createElement('canvas');
    out.width = outW;
    out.height = outH;
    const octx = out.getContext('2d');
    if (!octx) return null;
    const prev = paintCtx;
    paintCtx = octx;
    try {
      octx.setTransform(px, 0, 0, px, -vx * px, -vy * px);
      paintMagnified(last || 0, opticsZoom());
    } finally {
      paintCtx = prev;
    }
    return out.toDataURL('image/png');
  }

  function syncOpticsUi() {
    const wrap = canvas.parentElement;
    const binocBtn = $('binoculars');
    const camBtn = $('camera');
    binocBtn.classList.toggle('active', binoculars);
    binocBtn.setAttribute('aria-pressed', binoculars ? 'true' : 'false');
    $('binocLabel').textContent = binoculars ? 'Lower binoculars' : 'Binoculars';
    camBtn.classList.toggle('active', camera);
    camBtn.setAttribute('aria-pressed', camera ? 'true' : 'false');
    $('cameraLabel').textContent = camera ? 'Lower camera' : 'Camera';
    $('zoomControls').hidden = !camera;
    wrap.classList.toggle('binoc', binoculars);
    wrap.classList.toggle('camera', camera);
    const z = CAMERA_ZOOMS[cameraZoomIndex];
    const zoomAtMin = cameraZoomIndex <= 0;
    const zoomAtMax = cameraZoomIndex >= CAMERA_ZOOMS.length - 1;
    $('zoomLabel').textContent = z.toFixed(1) + '×';
    $('zoomOut').disabled = zoomAtMin;
    $('zoomIn').disabled = zoomAtMax;
    $('fullviewBinoculars').classList.toggle('active', binoculars);
    $('fullviewBinoculars').setAttribute('aria-pressed', binoculars ? 'true' : 'false');
    $('fullviewBinoculars').setAttribute('aria-label', binoculars ? 'Lower binoculars' : 'Binoculars');
    $('fullviewCamera').classList.toggle('active', camera);
    $('fullviewCamera').setAttribute('aria-pressed', camera ? 'true' : 'false');
    $('fullviewCamera').setAttribute('aria-label', camera ? 'Lower camera' : 'Camera');
    $('fullviewZoom').hidden = !camera;
    $('fullviewZoomLabel').textContent = z.toFixed(1) + '×';
    $('fullviewZoomOut').disabled = zoomAtMin;
    $('fullviewZoomIn').disabled = zoomAtMax;
  }

  function setBinoculars(on) {
    binoculars = on;
    if (on) camera = false;
    lensFind = null;
    setAim(w / 2, h / 2);
    syncOpticsUi();
    showToast(on ? 'Binoculars up · move or drag to look around' : 'Binoculars lowered');
  }

  function setCamera(on) {
    camera = on;
    if (on) {
      binoculars = false;
      cameraBatteryLow = Math.random() < 0.12;
    }
    lensFind = null;
    setAim(w / 2, h / 2);
    syncOpticsUi();
    showToast(on ? 'Camera up · move or drag to frame the shot' : 'Camera lowered');
  }

  function stepCameraZoom(dir) {
    const next = clamp(cameraZoomIndex + dir, 0, CAMERA_ZOOMS.length - 1);
    if (next === cameraZoomIndex) return;
    cameraZoomIndex = next;
    setAim(aim.x, aim.y);
    syncOpticsUi();
  }

  // The lens follows the mouse, or a dragging finger. A finger sits low so it does not cover the view.
  function aimFromPointer(e) {
    if (curtainsClosed) return;
    const r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    if (!opticsOn()) return;
    const lift = e.pointerType === 'touch' ? (camera ? viewfinderSize().h * 0.28 : lensRadius() * 0.6) : 0;
    setAim(pointer.x, pointer.y - lift);
  }

  $('binoculars').addEventListener('click', () => { if (!curtainsClosed) setBinoculars(!binoculars); });
  $('camera').addEventListener('click', () => { if (!curtainsClosed) setCamera(!camera); });
  $('zoomIn').addEventListener('click', () => { if (!curtainsClosed && camera) stepCameraZoom(1); });
  $('zoomOut').addEventListener('click', () => { if (!curtainsClosed && camera) stepCameraZoom(-1); });
  $('capture').addEventListener('click', () => { if (!curtainsClosed) capture(); });
  canvas.addEventListener('dblclick', () => { if (!curtainsClosed && camera) capture(); });
  canvas.addEventListener('pointermove', aimFromPointer);
  canvas.addEventListener('pointerdown', e => {
    if (curtainsClosed) return;
    // Keep following the finger even if it slides off the scene
    if (opticsOn() && canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not supported for this pointer */ }
    }
    aimFromPointer(e);
  });
  if (testMode) {
    // Tapping the scene advances the gallery, unless the tap is aiming the binoculars
    canvas.addEventListener('pointerup', () => { if (!opticsOn()) advanceGallery(); });
  }
  window.addEventListener('resize', resize);
  resize();

  const settingsApi = window.WildlifeSettings || {
    getAlwaysCurtainRaised: () => false,
    setAlwaysCurtainRaised: () => {},
    getCameraHqCapture: () => false,
    setCameraHqCapture: () => {},
    getRealtimeLighting: () => true,
    setRealtimeLighting: () => {},
    getNightEnabled: () => true,
    setNightEnabled: () => {},
    getControlTime: () => false,
    setControlTime: () => {}
  };
  const sceneWrap = canvas.parentElement;
  const alwaysRaised = settingsApi.getAlwaysCurtainRaised();
  let curtainsClosed = !testMode && !alwaysRaised;

  function setControlsLocked(locked) {
    $('binoculars').disabled = locked;
    $('camera').disabled = locked;
    $('zoomIn').disabled = locked || cameraZoomIndex >= CAMERA_ZOOMS.length - 1;
    $('zoomOut').disabled = locked || cameraZoomIndex <= 0;
    $('capture').disabled = locked;
    $('fullviewBinoculars').disabled = locked;
    $('fullviewCamera').disabled = locked;
    $('fullviewZoomIn').disabled = locked || cameraZoomIndex >= CAMERA_ZOOMS.length - 1;
    $('fullviewZoomOut').disabled = locked || cameraZoomIndex <= 0;
    $('fullviewCapture').disabled = locked;
  }

  // Mobile film view: the window fills the screen. Controls stay hidden until the picture is touched.
  let fullView = false;
  let fullViewUsesFullscreen = false;
  let fullViewChromeTimer = 0;
  let fullViewCaptureHold = 0;
  const FULLVIEW_CHROME_MS = 3200;

  function isLandscape() {
    return window.innerWidth > window.innerHeight;
  }

  function setFullViewChrome(on) {
    ['fullviewBar', 'fullviewRefresh'].forEach(id => {
      const el = $(id);
      el.classList.toggle('shown', on);
      el.inert = !on;
      el.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
  }

  function hideFullViewChrome() {
    setFullViewChrome(false);
    clearTimeout(fullViewChromeTimer);
  }

  function showFullViewChrome() {
    if (!fullView) return;
    setFullViewChrome(true);
    clearTimeout(fullViewChromeTimer);
  }

  function scheduleHideFullViewChrome() {
    if (!fullView) return;
    clearTimeout(fullViewChromeTimer);
    fullViewChromeTimer = setTimeout(hideFullViewChrome, FULLVIEW_CHROME_MS);
  }

  function resizeAfterFullView() {
    requestAnimationFrame(resize);
    setTimeout(resize, 280);
  }

  function leaveFullView() {
    if (!fullView) return;
    fullView = false;
    const wasFullscreen = fullViewUsesFullscreen;
    fullViewUsesFullscreen = false;
    document.documentElement.classList.remove('fullview');
    hideFullViewChrome();
    const active = document.fullscreenElement || document.webkitFullscreenElement;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (wasFullscreen && active && exit) Promise.resolve(exit.call(document)).catch(() => {});
    try {
      if (screen.orientation && screen.orientation.unlock) {
        const unlocked = screen.orientation.unlock();
        if (unlocked && typeof unlocked.catch === 'function') unlocked.catch(() => {});
      }
    } catch (err) { /* already unlocked, or the browser will not allow it */ }
    resizeAfterFullView();
  }

  function requestFullViewFullscreen() {
    const root = document.documentElement;
    const request = root.requestFullscreen || root.webkitRequestFullscreen;
    if (!request) return Promise.resolve();
    if (document.fullscreenElement || document.webkitFullscreenElement) return Promise.resolve();
    try {
      return Promise.resolve(request.call(root)).catch(() => {});
    } catch (err) {
      return Promise.resolve();
    }
  }

  function enterFullView() {
    if (fullView) return;
    fullView = true;
    document.documentElement.classList.add('fullview');
    hideFullViewChrome();
    requestFullViewFullscreen()
      .then(() => {
        if (screen.orientation && typeof screen.orientation.lock === 'function') {
          return screen.orientation.lock('landscape').catch(() => {});
        }
      })
      .then(() => {
        fullViewUsesFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement);
        showToast(isLandscape()
          ? 'Touch the picture for controls'
          : 'Turn sideways · touch for controls');
        resizeAfterFullView();
      });
  }

  function onFullscreenChange() {
    const active = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (fullView && !active && performance.now() < fullViewCaptureHold) {
      requestFullViewFullscreen().then(() => {
        fullViewUsesFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement);
        resizeAfterFullView();
      });
      return;
    }
    if (fullView && fullViewUsesFullscreen && !active) leaveFullView();
    else {
      if (fullView && active) fullViewUsesFullscreen = true;
      requestAnimationFrame(resize);
    }
  }

  function refreshFullView() {
    if (!fullView) return;
    hideFullViewChrome();
    if (testMode) {
      showGalleryItem();
      resizeAfterFullView();
      return;
    }
    refreshWindowForTime();
    resizeAfterFullView();
  }

  $('fullviewOpen').addEventListener('click', enterFullView);
  $('fullviewClose').addEventListener('click', leaveFullView);
  $('fullviewRefresh').addEventListener('click', refreshFullView);
  $('fullviewBinoculars').addEventListener('click', () => { if (!curtainsClosed) setBinoculars(!binoculars); });
  $('fullviewCamera').addEventListener('click', () => { if (!curtainsClosed) setCamera(!camera); });
  $('fullviewZoomIn').addEventListener('click', () => { if (!curtainsClosed && camera) stepCameraZoom(1); });
  $('fullviewZoomOut').addEventListener('click', () => { if (!curtainsClosed && camera) stepCameraZoom(-1); });
  $('fullviewCapture').addEventListener('click', () => { if (!curtainsClosed) capture(); });
  sceneWrap.addEventListener('pointerdown', () => { if (fullView) showFullViewChrome(); });
  window.addEventListener('pointerup', () => { if (fullView) scheduleHideFullViewChrome(); });
  window.addEventListener('pointercancel', () => { if (fullView) scheduleHideFullViewChrome(); });
  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('webkitfullscreenchange', onFullscreenChange);
  window.addEventListener('orientationchange', resizeAfterFullView);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { if (fullView) resize(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && fullView) leaveFullView(); });
  document.addEventListener('touchmove', e => {
    if (!fullView) return;
    if (e.target.closest && (e.target.closest('#fullviewBar') || e.target.closest('#fullviewRefresh'))) return;
    e.preventDefault();
  }, { passive: false });

  let curtainGen = 0;

  function openCurtains(skip) {
    const gen = ++curtainGen;
    const curtain = $('curtain');
    const finish = () => {
      if (gen !== curtainGen) return;
      curtainsClosed = false;
      curtain.setAttribute('aria-hidden', 'true');
      setControlsLocked(false);
    };
    if (skip) {
      sceneWrap.classList.add('curtains-skip');
      sceneWrap.classList.add('curtains-open');
      finish();
      return;
    }
    const done = ev => {
      if (ev && ev.propertyName && ev.propertyName !== 'transform') return;
      curtain.removeEventListener('transitionend', done);
      if (gen !== curtainGen) return;
      finish();
    };
    curtain.addEventListener('transitionend', done);
    sceneWrap.classList.add('curtains-open');
    // If the transition never fires, still unlock the window
    setTimeout(() => { if (gen === curtainGen && curtainsClosed) done(); }, 1600);
  }

  const settingsBtn = $('settingsBtn');
  const settingsPanel = $('settingsPanel');
  const alwaysBox = $('alwaysCurtainRaised');
  const hqBox = $('cameraHqCapture');
  const lightingBox = $('realtimeLighting');
  const nightBox = $('nightEnabled');
  const controlTimeBox = $('controlTime');
  const clockBtn = $('clockBtn');
  const timePicker = $('timePicker');
  const timePickerInput = $('timePickerInput');
  alwaysBox.checked = alwaysRaised;
  hqBox.checked = settingsApi.getCameraHqCapture();
  lightingBox.checked = settingsApi.getRealtimeLighting();
  nightBox.checked = settingsApi.getNightEnabled();
  controlTimeBox.checked = settingsApi.getControlTime();
  settingsBtn.addEventListener('click', () => {
    const open = settingsPanel.hidden;
    settingsPanel.hidden = !open;
    settingsBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  hqBox.addEventListener('change', () => settingsApi.setCameraHqCapture(hqBox.checked));
  lightingBox.addEventListener('change', () => {
    settingsApi.setRealtimeLighting(lightingBox.checked);
    syncDaylightLook();
  });
  nightBox.addEventListener('change', () => {
    settingsApi.setNightEnabled(nightBox.checked);
    syncDaylightLook();
  });
  alwaysBox.addEventListener('change', () => {
    settingsApi.setAlwaysCurtainRaised(alwaysBox.checked);
    if (alwaysBox.checked) {
      sceneWrap.classList.add('curtains-skip');
      if (curtainsClosed) openCurtains(true);
    }
  });

  function closeTimePicker() {
    timePicker.hidden = true;
    clockBtn.setAttribute('aria-expanded', 'false');
  }

  function clockMinutes() {
    const dl = window.WildlifeDaylight;
    const d = dl && dl.getClockDate ? dl.getClockDate() : new Date();
    return d.getHours() * 60 + d.getMinutes();
  }

  function replayCurtains() {
    const curtain = $('curtain');
    curtainsClosed = true;
    setControlsLocked(true);
    curtain.setAttribute('aria-hidden', 'false');
    sceneWrap.classList.add('curtains-skip');
    sceneWrap.classList.remove('curtains-open');
    void sceneWrap.offsetWidth;
    sceneWrap.classList.remove('curtains-skip');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (curtainsClosed) openCurtains(false);
    }));
  }

  // A new clock time is a new look through the window: clear the clearing and open again.
  function refreshWindowForTime() {
    if (testMode) {
      syncDaylightLook();
      return;
    }
    binoculars = false;
    camera = false;
    lensFind = null;
    setAim(w / 2, h / 2);
    syncOpticsUi();
    const toast = $('toast');
    if (toast) toast.classList.remove('show');
    clearTimeout(toastTimer);
    creatures = [];
    activeEvent = null;
    recentCommons = [];
    gatherTier = 0;
    emptyFor = 0;
    eventCooldown = 0;
    syncDaylightLook();
    openingReveal();
    replayCurtains();
  }

  function withClockChange(mutate) {
    const before = clockMinutes();
    mutate();
    if (clockMinutes() !== before) refreshWindowForTime();
    else syncDaylightLook();
  }

  function syncClockControl() {
    const on = settingsApi.getControlTime();
    withClockChange(() => {
      const dl = window.WildlifeDaylight;
      if (dl && dl.setControlTimeEnabled) dl.setControlTimeEnabled(on);
    });
    clockBtn.disabled = !on;
    clockBtn.title = on ? 'Set the time' : '';
    if (!on) closeTimePicker();
  }

  function openTimePicker() {
    const dl = window.WildlifeDaylight;
    const d = dl && dl.getClockDate ? dl.getClockDate() : new Date();
    const pad = n => String(n).padStart(2, '0');
    timePickerInput.value = pad(d.getHours()) + ':' + pad(d.getMinutes());
    timePicker.hidden = false;
    clockBtn.setAttribute('aria-expanded', 'true');
    timePickerInput.focus();
  }

  function applyPickedTime() {
    const match = /^(\d{1,2}):(\d{2})/.exec(timePickerInput.value || '');
    if (!match) return;
    const dl = window.WildlifeDaylight;
    if (!dl || !dl.setPlayerTime) return;
    let applied = false;
    withClockChange(() => { applied = !!dl.setPlayerTime(match[1], match[2]); });
    if (!applied) return;
    closeTimePicker();
  }

  clockBtn.addEventListener('click', () => {
    if (clockBtn.disabled) return;
    if (timePicker.hidden) openTimePicker();
    else closeTimePicker();
  });
  $('timePickerSet').addEventListener('click', applyPickedTime);
  $('timePickerNow').addEventListener('click', () => {
    const dl = window.WildlifeDaylight;
    withClockChange(() => { if (dl && dl.clearPlayerTime) dl.clearPlayerTime(); });
    closeTimePicker();
  });
  timePickerInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyPickedTime();
    } else if (e.key === 'Escape') closeTimePicker();
  });
  controlTimeBox.addEventListener('change', () => {
    settingsApi.setControlTime(controlTimeBox.checked);
    syncClockControl();
  });
  syncClockControl();

  document.addEventListener('click', e => {
    if (!timePicker.hidden && !e.target.closest('#clockBtn') && !e.target.closest('#timePicker')) closeTimePicker();
    if (settingsPanel.hidden) return;
    if (e.target.closest('#settingsBtn') || e.target.closest('#settingsPanel')) return;
    settingsPanel.hidden = true;
    settingsBtn.setAttribute('aria-expanded', 'false');
  });

  if (testMode) {
    sceneWrap.classList.add('curtains-skip', 'curtains-open');
    $('curtain').setAttribute('aria-hidden', 'true');
    showGalleryItem();
  } else {
    openingReveal();
    setControlsLocked(curtainsClosed);
    if (alwaysRaised) openCurtains(true);
    else requestAnimationFrame(() => requestAnimationFrame(() => openCurtains(false)));
  }
  requestAnimationFrame(loop);

  applyDaylightChrome();
  setInterval(syncDaylightLook, 30000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncDaylightLook();
  });
})();
