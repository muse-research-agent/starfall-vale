// Starfall Vale — game loop, input, quests, combat and screenshot scenes.
import { buildDecor, collide, LANDMARKS, SHARD_SPOTS } from './world.js';
import { makePlayer, NPCS, makeSlimes, updateSlime, makeHorse } from './entities.js';
import { drawWorld, drawHud, drawWorldMap, drawTitle, drawEnd, VIEW } from './render.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  mode: 'title',
  player: makePlayer(),
  npcs: NPCS,
  slimes: makeSlimes(),
  horse: makeHorse(),
  decor: buildDecor(7),
  shards: SHARD_SPOTS.map((s) => ({ ...s, taken: false })),
  litShrines: new Set(),
  shrinesLit: 0,
  particles: [],
  dialog: null,
  toast: '', toastT: 0,
  kills: 0, won: false, dead: false,
  mapOpen: false, paused: false,
  cam: { x: 0, y: 0 },
};

const keys = new Set();
let elapsed = 0;

function toast(text) {
  state.toast = text;
  state.toastT = 3.2;
}

function burst(x, y, color, n = 16, speed = 130) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const v = speed * (0.4 + Math.random() * 0.8);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      r: 2.5 + Math.random() * 3.5, life: 0.7 + Math.random() * 0.5, color,
    });
  }
}

function nearest(list, x, y, maxDist) {
  let best = null, bestD = maxDist;
  for (const item of list) {
    const d = Math.hypot(item.x - x, item.y - y);
    if (d < bestD) { bestD = d; best = item; }
  }
  return best;
}

function gainXp(amount) {
  const p = state.player;
  p.xp += amount;
  const need = p.level * 60;
  if (p.xp >= need) {
    p.xp -= need; p.level += 1;
    p.maxHp += 12; p.hp = p.maxHp;
    toast(`⭐ Level ${p.level}! Max HP up, fully healed`);
    sfx.level();
    burst(p.x, p.y - 20, '#ffd76a', 26, 170);
  }
}

function attack() {
  const p = state.player;
  if (p.attackT > 0.08 || state.mode !== 'play') return;
  p.attackT = 0.28;
  sfx.swing();
  for (const s of state.slimes) {
    if (!s.alive) continue;
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (d < 86) {
      s.hp -= 16; s.hurtT = 0.22;
      s.x += (s.x - p.x) / (d || 1) * 26;
      s.y += (s.y - p.y) / (d || 1) * 26;
      burst(s.x, s.y - 10, s.color, 10, 110);
      sfx.hit();
      if (s.hp <= 0) {
        s.alive = false; s.respawnT = 26;
        state.kills += 1;
        burst(s.x, s.y - 8, '#ffffff', 22, 160);
        toast('Slime bested! +20 XP');
        gainXp(20);
      }
    }
  }
}

function interact() {
  const p = state.player;
  if (state.dialog) {
    state.dialog.index += 1;
    sfx.talk();
    if (state.dialog.index >= state.dialog.lines.length) state.dialog = null;
    return;
  }
  const npc = nearest(state.npcs, p.x, p.y, 92);
  if (npc && !p.mounted) {
    state.dialog = { name: npc.name, lines: npc.lines, index: 0 };
    sfx.talk();
    return;
  }
  const horseDist = Math.hypot(state.horse.x - p.x, state.horse.y - p.y);
  if (p.mounted) {
    p.mounted = false;
    state.horse.x = p.x + 44; state.horse.y = p.y + 10;
    toast('You dismount. The horse waits here.');
    sfx.mount();
  } else if (horseDist < 96) {
    p.mounted = true;
    toast('🐴 Riding! The Vale is yours to cross — E to dismount');
    sfx.mount();
  }
}

function checkPickupsAndShrines() {
  const p = state.player;
  for (const sh of state.shards) {
    if (!sh.taken && Math.hypot(sh.x - p.x, sh.y - p.y) < 52) {
      sh.taken = true;
      p.shards += 1;
      burst(sh.x, sh.y, '#ffd76a', 24, 170);
      sfx.shard();
      toast(`★ Star shard ${p.shards}/12 collected!`);
      gainXp(25);
    }
  }
  const shrineNeeds = { shrine1: 4, shrine2: 8, shrine3: 12 };
  for (const lm of LANDMARKS) {
    if (!lm.id.startsWith('shrine') || state.litShrines.has(lm.id)) continue;
    if (Math.hypot(lm.x - p.x, lm.y - p.y) < 110) {
      if (p.shards >= shrineNeeds[lm.id]) {
        state.litShrines.add(lm.id);
        state.shrinesLit += 1;
        burst(lm.x, lm.y - 90, '#ffb84d', 42, 230);
        sfx.shrine();
        toast(`♨ ${lm.name} lit! (${state.shrinesLit}/3)`);
        gainXp(50);
      } else if (!state['warned_' + lm.id]) {
        state['warned_' + lm.id] = true;
        toast(`${lm.name} needs ${shrineNeeds[lm.id]} shards — you carry ${p.shards}`);
      }
    }
  }
  const portal = LANDMARKS.find((l) => l.id === 'portal');
  if (Math.hypot(portal.x - p.x, portal.y - p.y) < 96) {
    if (state.shrinesLit >= 3 && !state.won) {
      state.won = true;
      state.mode = 'end';
      sfx.win();
      burst(portal.x, portal.y - 80, '#c9a7ff', 60, 280);
    } else if (!state.warnedPortal) {
      state.warnedPortal = true;
      toast('The Portal sleeps — light all 3 shrines first');
    }
  }
}

function update(dt) {
  const p = state.player;
  state.toastT = Math.max(0, state.toastT - dt);
  for (const pt of state.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy += 190 * dt; pt.life -= dt;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);
  if (state.mode !== 'play' || state.paused || state.mapOpen) return;

  let mx = 0, my = 0;
  if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
  if (keys.has('d') || keys.has('arrowright')) mx += 1;
  if (keys.has('w') || keys.has('arrowup')) my -= 1;
  if (keys.has('s') || keys.has('arrowdown')) my += 1;
  const moving = mx !== 0 || my !== 0;
  const sprinting = (keys.has('shift')) && p.stamina > 1 && moving && !p.mounted;
  if (sprinting) p.stamina = Math.max(0, p.stamina - 26 * dt);
  else p.stamina = Math.min(100, p.stamina + (moving ? 9 : 17) * dt);
  const speed = p.mounted ? 355 : sprinting ? 305 : 205;
  if (moving) {
    const len = Math.hypot(mx, my);
    const nx = p.x + (mx / len) * speed * dt;
    const ny = p.y + (my / len) * speed * dt;
    const stepX = collide(nx, p.y, 17, state.decor);
    if (stepX) p.x = stepX.x;
    const stepY = collide(p.x, ny, 17, state.decor);
    if (stepY) p.y = stepY.y;
    if (mx !== 0) p.dir = Math.sign(mx);
    p.walk += dt * (p.mounted ? 7 : sprinting ? 13 : 10);
    if (p.mounted) { state.horse.x = p.x; state.horse.y = p.y + 8; state.horse.dir = p.dir; }
  }
  p.attackT = Math.max(0, p.attackT - dt);
  p.hurtT = Math.max(0, p.hurtT - dt);

  for (const s of state.slimes) {
    updateSlime(s, p, dt, elapsed);
    if (s.alive && Math.hypot(s.x - p.x, s.y - p.y) < 40 && p.hurtT <= 0) {
      p.hp -= 9; p.hurtT = 0.85;
      sfx.hurt();
      burst(p.x, p.y - 16, '#ff8a8a', 10, 120);
      if (p.hp <= 0) {
        state.dead = true;
        state.mode = 'end';
      }
    }
  }
  checkPickupsAndShrines();
}

function camera() {
  const p = state.player;
  const tx = Math.max(0, Math.min(3600 - VIEW.w, p.x - VIEW.w / 2));
  const ty = Math.max(0, Math.min(2600 - VIEW.h, p.y - VIEW.h / 2));
  state.cam.x += (tx - state.cam.x) * 0.12;
  state.cam.y += (ty - state.cam.y) * 0.12;
  return state.cam;
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  elapsed += dt;
  update(dt);
  const cam = camera();
  drawWorld(ctx, state, cam, elapsed);
  if (state.mode === 'title') drawTitle(ctx, elapsed);
  else if (state.mode === 'end') { drawHud(ctx, state, elapsed); drawEnd(ctx, state, elapsed); }
  else {
    drawHud(ctx, state, elapsed);
    if (state.mapOpen) drawWorldMap(ctx, state, elapsed);
    if (state.paused) {
      ctx.fillStyle = 'rgba(10,12,22,.55)';
      ctx.fillRect(0, 0, VIEW.w, VIEW.h);
      ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#fff3d6';
      ctx.fillText('❚❚ Paused — P to resume', VIEW.w / 2, VIEW.h / 2);
    }
  }
}

function startPlay() {
  ensureAudio();
  if (state.mode === 'title') state.mode = 'play';
  else if (state.mode === 'end' && state.dead) {
    state.dead = false;
    state.player.hp = state.player.maxHp;
    state.player.x = 1800; state.player.y = 1400;
    state.player.mounted = false;
    state.mode = 'play';
    toast('You wake at Vale Village. The quest goes on!');
  }
}

function resetGame() {
  const keepMode = 'play';
  state.player = makePlayer();
  state.slimes = makeSlimes();
  state.horse = makeHorse();
  state.shards = SHARD_SPOTS.map((s) => ({ ...s, taken: false }));
  state.litShrines = new Set();
  state.shrinesLit = 0;
  state.kills = 0; state.won = false; state.dead = false;
  state.dialog = null; state.warnedPortal = false;
  state.mode = keepMode;
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys.add(k);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  ensureAudio();
  if (k === 'enter') startPlay();
  else if (k === 'r' && state.mode === 'end') resetGame();
  else if (state.mode === 'play') {
    if (k === ' ' || k === 'j') attack();
    else if (k === 'e') interact();
    else if (k === 'm') state.mapOpen = !state.mapOpen;
    else if (k === 'escape') state.mapOpen = false;
    else if (k === 'p') state.paused = !state.paused;
  }
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', () => {
  ensureAudio();
  if (state.mode !== 'play') startPlay();
  else attack();
});

// Deterministic screenshot scenes (?shot=cover|play|map|end), seed-fixed.
function setupShot(name) {
  const p = state.player;
  if (name === 'cover') {
    state.mode = 'play';
    p.x = 1800; p.y = 1430; p.shards = 3; p.level = 2;
    state.shards.slice(0, 3).forEach((s) => { s.taken = true; });
    state.dialog = null;
    toast('★ Star shard 3/12 collected!');
  } else if (name === 'play') {
    state.mode = 'play';
    p.x = 3060; p.y = 760; p.dir = 1; p.shards = 6; p.level = 3;
    p.mounted = true;
    state.horse.x = p.x; state.horse.y = p.y + 8;
    state.shards.slice(0, 6).forEach((s) => { s.taken = true; });
    state.litShrines.add('shrine1'); state.shrinesLit = 1;
    const s = state.slimes[3]; s.x = 3180; s.y = 830; s.hp = 14;
    toast('♨ Shrine of Dawn lit! (1/3)');
  } else if (name === 'map') {
    state.mode = 'play';
    p.x = 2250; p.y = 1250; p.shards = 7; p.level = 4;
    state.shards.slice(0, 7).forEach((s) => { s.taken = true; });
    state.litShrines.add('shrine1'); state.shrinesLit = 1;
    state.mapOpen = true;
  } else if (name === 'end') {
    state.mode = 'end';
    state.won = true;
    p.x = 3050; p.y = 2280; p.shards = 12; p.level = 6;
    state.shards.forEach((s) => { s.taken = true; });
    state.litShrines = new Set(['shrine1', 'shrine2', 'shrine3']);
    state.shrinesLit = 3;
    state.kills = 9;
  } else if (name === 'start') {
    state.mode = 'title';
    p.x = 1800; p.y = 1430;
  }
  state.cam.x = Math.max(0, Math.min(3600 - VIEW.w, p.x - VIEW.w / 2));
  state.cam.y = Math.max(0, Math.min(2600 - VIEW.h, p.y - VIEW.h / 2));
  elapsed = 42;
  for (const s of state.slimes) updateSlime(s, p, 0.016, elapsed);
}

if (shot) setupShot(shot);
requestAnimationFrame(frame);
