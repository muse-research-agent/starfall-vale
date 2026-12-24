// Entities: the hero, villagers with quests, slimes, shards and the horse.

export function makePlayer() {
  return {
    x: 1800, y: 1400, vx: 0, vy: 0, dir: 1, walk: 0,
    hp: 100, maxHp: 100, stamina: 100, xp: 0, level: 1,
    shards: 0, mounted: false, attackT: 0, hurtT: 0,
  };
}

export const NPCS = [
  { name: 'Elder Mira', x: 1760, y: 1330, color: '#8c5a8f', role: 'quest',
    lines: ['The star fell and scattered twelve shards across the Vale.',
            'Gather them, light the three shrines, then face the Portal.',
            'Take the Pilgrim Road — and borrow a horse at the stable.'] },
  { name: 'Bram the Smith', x: 1905, y: 1300, color: '#b5543c', role: 'tip',
    lines: ['Slimes fear a good swing. Press SPACE or click to strike.',
            'Hold SHIFT to sprint, but watch your stamina.'] },
  { name: 'Wren the Ranger', x: 1050, y: 940, color: '#4c7a3f', role: 'tip',
    lines: ['Emberwood hides a shard by the Watchtower.',
            'Press M for the map. Landmarks pull you forward.'] },
  { name: 'Old Tam', x: 980, y: 1400, color: '#3f7d8c', role: 'tip',
    lines: ['Mistral Lake drowned the old ruins, shard and all.',
            'The lighthouse shore is the closest you will get.'] },
  { name: 'Sister Alba', x: 3120, y: 760, color: '#e8b34b', role: 'shrine',
    lines: ['The Shrine of Dawn wakes for four shards.',
            'Light all three shrines and the Portal will open.'] },
];

export function makeSlimes() {
  const spots = [
    [700, 700], [1250, 760], [2050, 700], [2650, 1200], [3200, 1100],
    [2400, 1900], [2850, 2050], [1600, 2150], [950, 2150], [500, 2050],
    [3350, 1600], [1500, 300],
  ];
  return spots.map(([x, y], i) => ({
    x, y, homeX: x, homeY: y, hp: 30, maxHp: 30, phase: i * 1.7,
    vx: 0, vy: 0, hurtT: 0, alive: true, respawnT: 0,
    color: i % 3 === 0 ? '#7fd4ff' : i % 3 === 1 ? '#8fe388' : '#ffb3d9',
  }));
}

export function updateSlime(s, player, dt, t) {
  if (!s.alive) {
    s.respawnT -= dt;
    if (s.respawnT <= 0) { s.alive = true; s.hp = s.maxHp; s.x = s.homeX; s.y = s.homeY; }
    return;
  }
  s.hurtT = Math.max(0, s.hurtT - dt);
  const dx = player.x - s.x, dy = player.y - s.y;
  const dist = Math.hypot(dx, dy);
  const hop = Math.abs(Math.sin(t * 3.2 + s.phase));
  if (dist < 300 && dist > 34) {
    const speed = 62 * (0.35 + hop);
    s.vx = (dx / dist) * speed; s.vy = (dy / dist) * speed;
  } else if (dist >= 300) {
    const hx = s.homeX - s.x, hy = s.homeY - s.y;
    const hd = Math.hypot(hx, hy);
    if (hd > 24) { s.vx = (hx / hd) * 30; s.vy = (hy / hd) * 30; }
    else { s.vx = Math.cos(t * 0.7 + s.phase) * 14; s.vy = Math.sin(t * 0.9 + s.phase) * 14; }
  } else { s.vx = 0; s.vy = 0; }
  s.x += s.vx * dt; s.y += s.vy * dt;
  s.hop = hop;
}

export function makeHorse() {
  return { x: 1980, y: 1545, dir: -1, graze: 0 };
}

export function questStage(state) {
  if (state.won) return 'The Portal is open — you saved the Vale!';
  if (state.shrinesLit >= 3) return 'All shrines lit — enter the Starfall Portal (south-east)';
  if (state.player.shards >= 12) return `Light the shrines (${state.shrinesLit}/3) — walk to each shrine`;
  if (state.player.shards >= 4) return `Gather star shards (${state.player.shards}/12) — shrines wake at 4, 8, 12`;
  if (state.player.shards > 0) return `Gather star shards (${state.player.shards}/12) — follow the Pilgrim Road`;
  return 'Talk to Elder Mira in Vale Village (E)';
}
