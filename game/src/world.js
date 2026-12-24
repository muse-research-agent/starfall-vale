// Starfall Vale world definition: biomes, roads, landmarks, collision.
// The world is one continuous map the player crosses on foot or by horse.

export const WORLD = { w: 3600, h: 2600 };

export const BIOMES = [
  { name: 'Emberwood Forest', x: 0,    y: 0,    w: 1500, h: 1100, ground: '#5d8a48', patch: '#527c3f' },
  { name: 'Sunmeadow',        x: 1500, y: 0,    w: 2100, h: 1000, ground: '#8fbc5e', patch: '#82ad54' },
  { name: 'Vale Village',     x: 1200, y: 1000, w: 1200, h: 700,  ground: '#a8bf6a', patch: '#9db260' },
  { name: 'Mistral Lake',     x: 0,    y: 1100, w: 1200, h: 900,  ground: '#6f9a52', patch: '#648c49' },
  { name: 'Ashen Highlands',  x: 2400, y: 1000, w: 1200, h: 1600, ground: '#9a8a68', patch: '#8d7d5d' },
  { name: 'Starfall Hollow',  x: 0,    y: 2000, w: 2400, h: 600,  ground: '#4c6e57', patch: '#43634e' },
];

export const LAKE = { x: 520, y: 1560, rx: 430, ry: 300 };
export const RIVER = [
  { x: 950, y: 1180 }, { x: 1080, y: 1420 }, { x: 1120, y: 1700 },
  { x: 1240, y: 1980 }, { x: 1420, y: 2260 }, { x: 1500, y: 2600 },
];

// The Pilgrim Road: one route linking every landmark, drawn as a dirt path.
export const ROAD = [
  { x: 1800, y: 1350 }, { x: 1500, y: 1180 }, { x: 1050, y: 900 },
  { x: 620, y: 560 }, { x: 420, y: 300 },
];
export const ROAD_EAST = [
  { x: 1800, y: 1350 }, { x: 2250, y: 1250 }, { x: 2750, y: 1050 },
  { x: 3150, y: 700 }, { x: 3300, y: 380 },
];
export const ROAD_SOUTH = [
  { x: 1800, y: 1350 }, { x: 1750, y: 1750 }, { x: 1500, y: 2050 },
  { x: 1100, y: 2280 }, { x: 700, y: 2380 },
];

export const LANDMARKS = [
  { id: 'village',   name: 'Vale Village',      x: 1800, y: 1350, icon: '⌂', color: '#e8b34b' },
  { id: 'tower',     name: 'Watchtower',        x: 420,  y: 300,  icon: '♜', color: '#cfd6e4' },
  { id: 'lighthouse',name: 'Lake Lighthouse',   x: 980,  y: 1320, icon: '✦', color: '#f2e3a1' },
  { id: 'shrine1',   name: 'Shrine of Dawn',    x: 3150, y: 700,  icon: '☀', color: '#ffd76a' },
  { id: 'shrine2',   name: 'Shrine of Tides',   x: 700,  y: 2380, icon: '☾', color: '#7fd4ff' },
  { id: 'shrine3',   name: 'Shrine of Embers',  x: 3300, y: 380,  icon: '♨', color: '#ff9a5c' },
  { id: 'portal',    name: 'Starfall Portal',   x: 3050, y: 2250, icon: '✧', color: '#c9a7ff' },
  { id: 'stable',    name: 'Village Stable',    x: 1980, y: 1480, icon: '♞', color: '#d9a066' },
  { id: 'ruins',     name: 'Sunken Ruins',      x: 520,  y: 1560, icon: 'Ω', color: '#9fd8d2' },
  { id: 'camp',      name: 'Ranger Camp',       x: 1050, y: 900,  icon: '▲', color: '#a8d88a' },
];

export const HOUSES = [
  { x: 1650, y: 1220, w: 130, h: 95, roof: '#b5543c' },
  { x: 1830, y: 1180, w: 110, h: 85, roof: '#8c5a8f' },
  { x: 1985, y: 1260, w: 120, h: 90, roof: '#3f7d8c' },
  { x: 1620, y: 1420, w: 105, h: 80, roof: '#c98a3d' },
  { x: 1860, y: 1450, w: 125, h: 92, roof: '#a63d57' },
  { x: 2050, y: 1420, w: 95,  h: 75, roof: '#5d8a48' },
];

export const SHARD_SPOTS = [
  { x: 420, y: 380 }, { x: 900, y: 620 }, { x: 1500, y: 420 },
  { x: 2300, y: 560 }, { x: 2950, y: 900 }, { x: 3300, y: 470 },
  { x: 2600, y: 1500 }, { x: 3050, y: 2100 }, { x: 2100, y: 2050 },
  { x: 1350, y: 2300 }, { x: 760, y: 2300 }, { x: 1080, y: 1240 },
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDecor(seed = 7) {
  const rand = mulberry32(seed);
  const trees = [], rocks = [], flowers = [], tufts = [];
  for (let i = 0; i < 520; i++) {
    const x = rand() * WORLD.w, y = rand() * WORLD.h;
    if (inWater(x, y) || nearRoad(x, y, 46) || inVillage(x, y)) continue;
    const pine = x < 1500 && y < 1100 || y > 2000;
    trees.push({ x, y, r: 20 + rand() * 22, pine, hue: rand() });
  }
  for (let i = 0; i < 130; i++) {
    const x = rand() * WORLD.w, y = rand() * WORLD.h;
    if (inWater(x, y) || nearRoad(x, y, 34)) continue;
    rocks.push({ x, y, r: 8 + rand() * 16 });
  }
  for (let i = 0; i < 700; i++) {
    const x = rand() * WORLD.w, y = rand() * WORLD.h;
    if (inWater(x, y)) continue;
    flowers.push({ x, y, c: ['#ffd76a', '#ff9ecb', '#ffffff', '#c9a7ff'][i % 4] });
  }
  for (let i = 0; i < 900; i++) {
    const x = rand() * WORLD.w, y = rand() * WORLD.h;
    if (inWater(x, y)) continue;
    tufts.push({ x, y, s: 5 + rand() * 7 });
  }
  return { trees, rocks, flowers, tufts };
}

export function inWater(x, y) {
  const dx = (x - LAKE.x) / LAKE.rx, dy = (y - LAKE.y) / LAKE.ry;
  if (dx * dx + dy * dy < 1) return true;
  for (let i = 0; i < RIVER.length - 1; i++) {
    if (distToSegment(x, y, RIVER[i], RIVER[i + 1]) < 42) return true;
  }
  return false;
}

export function inVillage(x, y) {
  return x > 1550 && x < 2200 && y > 1100 && y < 1600;
}

export function nearRoad(x, y, pad) {
  for (const road of [ROAD, ROAD_EAST, ROAD_SOUTH]) {
    for (let i = 0; i < road.length - 1; i++) {
      if (distToSegment(x, y, road[i], road[i + 1]) < pad) return true;
    }
  }
  return false;
}

export function distToSegment(px, py, a, b) {
  const vx = b.x - a.x, vy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / (vx * vx + vy * vy)));
  const dx = px - (a.x + t * vx), dy = py - (a.y + t * vy);
  return Math.hypot(dx, dy);
}

export function collide(x, y, r, decor) {
  x = Math.max(r, Math.min(WORLD.w - r, x));
  y = Math.max(r, Math.min(WORLD.h - r, y));
  if (inWater(x, y)) return null;
  for (const h of HOUSES) {
    if (x > h.x - r && x < h.x + h.w + r && y > h.y - r && y < h.y + h.h + r) return null;
  }
  for (const t of decor.trees) {
    const dx = x - t.x, dy = y - t.y;
    if (dx * dx + dy * dy < (r + 7) * (r + 7)) return null;
  }
  return { x, y };
}
