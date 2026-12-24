// Rendering: terrain, roads, landmarks, characters, HUD, minimap, world map.
import { WORLD, BIOMES, LAKE, RIVER, ROAD, ROAD_EAST, ROAD_SOUTH, LANDMARKS, HOUSES } from './world.js';
import { questStage } from './entities.js';

export const VIEW = { w: 1280, h: 720 };

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

function drawRoad(ctx, road, cam) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [width, color] of [[44, '#c9a86a'], [34, '#dcbc7e']]) {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath();
    road.forEach((p, i) => {
      const x = p.x - cam.x, y = p.y - cam.y;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(120,90,50,.45)'; ctx.lineWidth = 3;
  ctx.setLineDash([14, 18]);
  ctx.beginPath();
  road.forEach((p, i) => {
    const x = p.x - cam.x, y = p.y - cam.y;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke(); ctx.setLineDash([]);
}

function drawTree(ctx, t, cam) {
  const x = t.x - cam.x, y = t.y - cam.y;
  if (x < -70 || y < -90 || x > VIEW.w + 70 || y > VIEW.h + 70) return;
  ellipse(ctx, x, y + t.r * 0.55, t.r * 0.8, t.r * 0.28, 'rgba(0,0,0,.18)');
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x - 4, y + t.r * 0.2, 8, t.r * 0.55);
  if (t.pine) {
    for (let i = 0; i < 3; i++) {
      const w = t.r * (1.15 - i * 0.26), top = y - t.r * (0.4 + i * 0.55);
      ctx.fillStyle = ['#2f5d3a', '#376b42', '#40794b'][i];
      ctx.beginPath();
      ctx.moveTo(x - w, top + t.r * 0.75); ctx.lineTo(x + w, top + t.r * 0.75);
      ctx.lineTo(x, top - t.r * 0.45); ctx.closePath(); ctx.fill();
    }
  } else {
    const greens = ['#4c7a3f', '#5d8a48', '#6f9a52'];
    for (const [ox, oy, s] of [[0, -0.35, 1], [-0.45, 0, 0.7], [0.45, 0, 0.7]]) {
      ellipse(ctx, x + ox * t.r, y + oy * t.r, t.r * s, t.r * s * 0.85,
        greens[Math.floor(t.hue * 3) % 3]);
    }
    ellipse(ctx, x - t.r * 0.3, y - t.r * 0.55, t.r * 0.4, t.r * 0.3, 'rgba(255,255,220,.25)');
  }
}

function drawHouse(ctx, h, cam) {
  const x = h.x - cam.x, y = h.y - cam.y;
  ellipse(ctx, x + h.w / 2, y + h.h + 8, h.w * 0.62, 14, 'rgba(0,0,0,.18)');
  ctx.fillStyle = '#f0e2c8'; ctx.fillRect(x, y + 26, h.w, h.h - 26);
  ctx.fillStyle = '#d9c8a4'; ctx.fillRect(x, y + h.h - 14, h.w, 14);
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 34); ctx.lineTo(x + h.w + 12, y + 34);
  ctx.lineTo(x + h.w / 2, y - 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 34); ctx.lineTo(x + h.w / 2, y - 26);
  ctx.lineTo(x + h.w / 2, y + 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x + h.w / 2 - 13, y + h.h - 44, 26, 44);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + 16, y + 48, 20, 20);
  ctx.fillRect(x + h.w - 36, y + 48, 20, 20);
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 16, y + 48, 20, 20);
  ctx.strokeRect(x + h.w - 36, y + 48, 20, 20);
}

function drawLandmark(ctx, lm, cam, state, t) {
  const x = lm.x - cam.x, y = lm.y - cam.y;
  if (x < -160 || y < -220 || x > VIEW.w + 160 || y > VIEW.h + 160) return;
  const lit = state.litShrines.has(lm.id);
  if (lm.id === 'tower') {
    ctx.fillStyle = '#9aa3b5'; ctx.fillRect(x - 30, y - 130, 60, 150);
    ctx.fillStyle = '#7d8698'; ctx.fillRect(x - 38, y - 152, 76, 26);
    for (let i = 0; i < 4; i++) ctx.fillRect(x - 38 + i * 21, y - 168, 13, 18);
    ctx.fillStyle = '#b5543c';
    ctx.beginPath(); ctx.moveTo(x - 44, y - 168); ctx.lineTo(x + 44, y - 168);
    ctx.lineTo(x, y - 222); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - 9, y - 112, 18, 26);
    ctx.fillStyle = '#5b4632'; ctx.fillRect(x - 13, y - 42, 26, 62);
  } else if (lm.id === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#e8e4da' : '#c94f42';
      const w = 46 - i * 4;
      ctx.fillRect(x - w / 2, y - 30 - i * 34, w, 34);
    }
    ctx.fillStyle = '#33404f'; ctx.fillRect(x - 17, y - 228, 34, 30);
    const glow = 0.55 + 0.45 * Math.sin(t * 2.2);
    ellipse(ctx, x, y - 213, 30, 30, `rgba(255,233,168,${0.35 * glow})`);
    ctx.fillStyle = '#ffe9a8'; ellipse(ctx, x, y - 213, 10, 10, '#ffe9a8');
    ctx.fillStyle = '#33404f';
    ctx.beginPath(); ctx.moveTo(x - 24, y - 228); ctx.lineTo(x + 24, y - 228);
    ctx.lineTo(x, y - 262); ctx.closePath(); ctx.fill();
  } else if (lm.id.startsWith('shrine')) {
    ellipse(ctx, x, y + 26, 74, 24, 'rgba(0,0,0,.2)');
    ctx.fillStyle = '#8d94a6';
    ctx.fillRect(x - 58, y - 8, 116, 30);
    ctx.fillRect(x - 44, y - 34, 88, 28);
    for (const ox of [-40, 40]) {
      ctx.fillStyle = '#a7aebe'; ctx.fillRect(x + ox - 9, y - 118, 18, 88);
      ctx.fillStyle = '#c3cad9'; ctx.fillRect(x + ox - 14, y - 132, 28, 16);
    }
    ctx.fillStyle = '#7d8698'; ctx.fillRect(x - 62, y - 146, 124, 18);
    const flame = lit ? 1 : 0.35;
    ellipse(ctx, x, y - 78, 34 * flame + 12, 44 * flame + 14,
      lit ? 'rgba(255,190,80,.4)' : 'rgba(160,170,190,.25)');
    ctx.fillStyle = lit ? '#ffb84d' : '#9aa3b5';
    ctx.beginPath();
    ctx.moveTo(x, y - 118 - Math.sin(t * 6) * 5);
    ctx.quadraticCurveTo(x + 17, y - 82, x + 11, y - 56);
    ctx.quadraticCurveTo(x, y - 44, x - 11, y - 56);
    ctx.quadraticCurveTo(x - 17, y - 82, x, y - 118);
    ctx.fill();
    if (lit) {
      ctx.strokeStyle = 'rgba(255,215,106,.8)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, y - 140); ctx.lineTo(x, y - 340); ctx.stroke();
    }
  } else if (lm.id === 'portal') {
    const open = state.shrinesLit >= 3;
    ellipse(ctx, x, y + 30, 90, 26, 'rgba(0,0,0,.22)');
    ctx.fillStyle = '#6e6390';
    ctx.fillRect(x - 78, y - 150, 30, 180);
    ctx.fillRect(x + 48, y - 150, 30, 180);
    ctx.fillRect(x - 88, y - 178, 176, 34);
    const grad = ctx.createRadialGradient(x, y - 70, 8, x, y - 70, 95);
    grad.addColorStop(0, open ? 'rgba(230,215,255,.95)' : 'rgba(120,110,160,.55)');
    grad.addColorStop(0.6, open ? 'rgba(160,120,255,.75)' : 'rgba(80,70,120,.4)');
    grad.addColorStop(1, 'rgba(60,40,110,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(x, y - 70, 58, 88, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = open ? '#e6d7ff' : '#8d84b5'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x, y - 70, 58, 88, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = t * 0.9 + i * 0.63;
      const sx = x + Math.cos(a) * (66 + 12 * Math.sin(t * 2 + i));
      const sy = y - 70 + Math.sin(a) * 96;
      ctx.fillStyle = '#fff3c9';
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
    }
  } else if (lm.id === 'stable') {
    ctx.fillStyle = '#a97c50'; ctx.fillRect(x - 70, y - 40, 140, 70);
    ctx.fillStyle = '#8a5a34';
    ctx.beginPath(); ctx.moveTo(x - 84, y - 40); ctx.lineTo(x + 84, y - 40);
    ctx.lineTo(x, y - 96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5b4632'; ctx.fillRect(x - 26, y - 26, 52, 56);
    ctx.strokeStyle = '#d9c8a4'; ctx.lineWidth = 4;
    for (const ox of [-96, -78, 78, 96]) {
      ctx.beginPath(); ctx.moveTo(x + ox, y + 6); ctx.lineTo(x + ox, y + 40); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(x - 104, y + 20); ctx.lineTo(x - 70, y + 20);
    ctx.moveTo(x + 70, y + 20); ctx.lineTo(x + 104, y + 20); ctx.stroke();
  } else if (lm.id === 'ruins') {
    ctx.fillStyle = 'rgba(190,200,205,.85)';
    for (const [ox, hgt] of [[-70, 60], [-30, 92], [14, 74], [54, 48]]) {
      ctx.fillRect(x + ox, y - hgt, 22, hgt);
      ctx.fillRect(x + ox - 4, y - hgt - 10, 30, 12);
    }
  } else if (lm.id === 'camp') {
    ctx.fillStyle = '#c98a3d';
    ctx.beginPath(); ctx.moveTo(x - 52, y + 26); ctx.lineTo(x + 52, y + 26);
    ctx.lineTo(x, y - 52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5a34';
    ctx.beginPath(); ctx.moveTo(x - 16, y + 26); ctx.lineTo(x + 16, y + 26);
    ctx.lineTo(x, y - 14); ctx.closePath(); ctx.fill();
    ellipse(ctx, x + 78, y + 30, 20, 8, 'rgba(0,0,0,.2)');
    ctx.fillStyle = '#ff9a5c';
    ctx.beginPath(); ctx.moveTo(x + 78, y - 6 - Math.sin(t * 7) * 4);
    ctx.quadraticCurveTo(x + 92, y + 16, x + 78, y + 28);
    ctx.quadraticCurveTo(x + 64, y + 16, x + 78, y - 6); ctx.fill();
  }
  if (lm.id !== 'village') {
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(20,24,38,.72)';
    const label = `${lm.icon} ${lm.name}`;
    const w = ctx.measureText(label).width + 22;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y + 44, w, 28, 14); ctx.fill();
    ctx.fillStyle = lm.color;
    ctx.fillText(label, x, y + 64);
  }
}

function drawPerson(ctx, x, y, color, dir, walk, scale = 1) {
  ellipse(ctx, x, y + 16 * scale, 15 * scale, 6 * scale, 'rgba(0,0,0,.25)');
  const bob = Math.abs(Math.sin(walk)) * 3 * scale;
  const legSwing = Math.sin(walk) * 8 * scale;
  ctx.strokeStyle = '#3a3f52'; ctx.lineWidth = 6 * scale; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + 2 * scale - bob); ctx.lineTo(x + legSwing, y + 16 * scale);
  ctx.moveTo(x, y + 2 * scale - bob); ctx.lineTo(x - legSwing, y + 16 * scale);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x - 11 * scale, y - 22 * scale - bob, 22 * scale, 28 * scale, 8 * scale); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 6 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 10 * scale, y - 16 * scale - bob);
  ctx.lineTo(x - 16 * scale - legSwing * 0.6, y - 2 * scale - bob);
  ctx.moveTo(x + 10 * scale, y - 16 * scale - bob);
  ctx.lineTo(x + 16 * scale + legSwing * 0.6, y - 2 * scale - bob);
  ctx.stroke();
  ellipse(ctx, x, y - 34 * scale - bob, 11 * scale, 12 * scale, '#f2c79b');
  ctx.fillStyle = '#4a3220';
  ctx.beginPath(); ctx.arc(x, y - 38 * scale - bob, 11 * scale, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#26303f';
  ellipse(ctx, x + dir * 4 * scale, y - 33 * scale - bob, 1.8 * scale, 2.4 * scale, '#26303f');
}

function drawHorse(ctx, horse, cam, t) {
  const x = horse.x - cam.x, y = horse.y - cam.y;
  const d = horse.dir;
  ellipse(ctx, x, y + 26, 46, 11, 'rgba(0,0,0,.25)');
  ctx.strokeStyle = '#7a4f2c'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (const ox of [-30, -16, 20, 34]) {
    ctx.beginPath(); ctx.moveTo(x + ox, y + 8); ctx.lineTo(x + ox, y + 28); ctx.stroke();
  }
  ctx.fillStyle = '#9c6a3d';
  ctx.beginPath(); ctx.ellipse(x, y - 6, 48, 24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(x + d * 44, y - 24);
  ctx.rotate(d * 0.5);
  ctx.fillStyle = '#9c6a3d';
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ellipse(ctx, x + d * 66, y - 40, 15, 10, '#a97c50');
  ctx.fillStyle = '#5b3a20';
  ctx.beginPath();
  ctx.moveTo(x + d * 30, y - 34); ctx.lineTo(x + d * 58, y - 52);
  ctx.lineTo(x + d * 50, y - 22); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5b3a20'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - d * 46, y - 16);
  ctx.quadraticCurveTo(x - d * 62, y + 4 + Math.sin(t * 2.4) * 5, x - d * 56, y + 26);
  ctx.stroke();
  ctx.fillStyle = '#b5543c';
  ctx.beginPath(); ctx.roundRect(x - 20, y - 34, 40, 16, 5); ctx.fill();
}

function drawSlime(ctx, s, cam, t) {
  if (!s.alive) return;
  const x = s.x - cam.x, y = s.y - cam.y;
  if (x < -60 || y < -60 || x > VIEW.w + 60 || y > VIEW.h + 60) return;
  const hop = s.hop || 0;
  const squash = 1 - hop * 0.18;
  ellipse(ctx, x, y + 16, 24 * (1.1 - hop * 0.3), 7, 'rgba(0,0,0,.22)');
  ctx.fillStyle = s.hurtT > 0 ? '#ffffff' : s.color;
  ctx.beginPath();
  ctx.ellipse(x, y - hop * 16, 26 / squash, 21 * squash, 0, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, x - 9, y - 12 - hop * 16, 8, 6, 'rgba(255,255,255,.55)');
  ctx.fillStyle = '#26303f';
  ellipse(ctx, x - 8, y - 4 - hop * 16, 3, 4.4, '#26303f');
  ellipse(ctx, x + 8, y - 4 - hop * 16, 3, 4.4, '#26303f');
  ctx.strokeStyle = '#26303f'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y + 3 - hop * 16, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  if (s.hp < s.maxHp) {
    ctx.fillStyle = 'rgba(20,24,38,.7)'; ctx.fillRect(x - 24, y - 44 - hop * 16, 48, 7);
    ctx.fillStyle = '#8fe388'; ctx.fillRect(x - 23, y - 43 - hop * 16, 46 * s.hp / s.maxHp, 5);
  }
}

export function drawWorld(ctx, state, cam, t) {
  for (const b of BIOMES) {
    ctx.fillStyle = b.ground;
    ctx.fillRect(b.x - cam.x, b.y - cam.y, b.w, b.h);
    ctx.fillStyle = b.patch;
    for (let i = 0; i < 26; i++) {
      const px = b.x + ((i * 373) % b.w) - cam.x;
      const py = b.y + ((i * 619) % b.h) - cam.y;
      if (px > -160 && py > -120 && px < VIEW.w + 160 && py < VIEW.h + 120) {
        ellipse(ctx, px, py, 90 + (i % 5) * 26, 46 + (i % 4) * 16, b.patch);
      }
    }
  }
  // Lake and river
  ellipse(ctx, LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx + 26, LAKE.ry + 22, '#cbb98a');
  const lakeGrad = ctx.createRadialGradient(
    LAKE.x - cam.x, LAKE.y - cam.y, 40, LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx);
  lakeGrad.addColorStop(0, '#5fb6d9'); lakeGrad.addColorStop(1, '#2e7fb8');
  ctx.fillStyle = lakeGrad;
  ctx.beginPath();
  ctx.ellipse(LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3d8fc4'; ctx.lineWidth = 84; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  RIVER.forEach((p, i) => {
    const x = p.x - cam.x, y = p.y - cam.y;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const sx = LAKE.x - 320 + (i * 97) % 640 - cam.x;
    const sy = LAKE.y - 190 + (i * 61) % 380 - cam.y + Math.sin(t * 1.6 + i) * 3;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 34, sy); ctx.stroke();
  }
  drawRoad(ctx, ROAD, cam);
  drawRoad(ctx, ROAD_EAST, cam);
  drawRoad(ctx, ROAD_SOUTH, cam);
  // Bridge over the river on the south road
  const bx = 1285 - cam.x, by = 1870 - cam.y;
  ctx.save(); ctx.translate(bx, by); ctx.rotate(0.62);
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(-86, -26, 172, 52);
  ctx.fillStyle = '#a97c50';
  for (let i = -4; i <= 4; i++) ctx.fillRect(i * 19 - 7, -26, 14, 52);
  ctx.fillStyle = '#6b4a2f'; ctx.fillRect(-86, -32, 172, 8); ctx.fillRect(-86, 24, 172, 8);
  ctx.restore();

  const decor = state.decor;
  for (const f of decor.flowers) {
    const x = f.x - cam.x, y = f.y - cam.y;
    if (x < -8 || y < -8 || x > VIEW.w + 8 || y > VIEW.h + 8) continue;
    ellipse(ctx, x, y, 3.2, 3.2, f.c);
  }
  ctx.strokeStyle = 'rgba(46,90,44,.55)'; ctx.lineWidth = 2;
  for (const g of decor.tufts) {
    const x = g.x - cam.x, y = g.y - cam.y;
    if (x < -8 || y < -8 || x > VIEW.w + 8 || y > VIEW.h + 8) continue;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 3, y - g.s);
    ctx.moveTo(x + 3, y); ctx.lineTo(x + 5, y - g.s * 0.8);
    ctx.stroke();
  }
  for (const r of decor.rocks) {
    const x = r.x - cam.x, y = r.y - cam.y;
    if (x < -40 || y < -40 || x > VIEW.w + 40 || y > VIEW.h + 40) continue;
    ellipse(ctx, x, y + r.r * 0.4, r.r, r.r * 0.42, 'rgba(0,0,0,.16)');
    ctx.fillStyle = '#9aa3b5';
    ctx.beginPath();
    ctx.moveTo(x - r.r, y + r.r * 0.4); ctx.lineTo(x - r.r * 0.4, y - r.r * 0.7);
    ctx.lineTo(x + r.r * 0.5, y - r.r * 0.85); ctx.lineTo(x + r.r, y + r.r * 0.4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.beginPath();
    ctx.moveTo(x - r.r * 0.4, y - r.r * 0.7); ctx.lineTo(x + r.r * 0.5, y - r.r * 0.85);
    ctx.lineTo(x + r.r * 0.2, y - r.r * 0.1); ctx.closePath(); ctx.fill();
  }

  // Depth-sorted layer: trees, houses, landmarks, people, slimes, shards.
  const drawables = [];
  for (const tr of decor.trees) drawables.push({ y: tr.y, fn: () => drawTree(ctx, tr, cam) });
  for (const h of HOUSES) drawables.push({ y: h.y + h.h, fn: () => drawHouse(ctx, h, cam) });
  for (const lm of LANDMARKS) drawables.push({ y: lm.y + 30, fn: () => drawLandmark(ctx, lm, cam, state, t) });
  for (const npc of state.npcs) {
    drawables.push({ y: npc.y, fn: () => {
      const x = npc.x - cam.x, y = npc.y - cam.y;
      drawPerson(ctx, x, y, npc.color, 1, t * 1.4 + npc.x, 1.02);
      ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(20,24,38,.72)';
      const w = ctx.measureText(npc.name).width + 18;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - 78, w, 24, 12); ctx.fill();
      ctx.fillStyle = '#fff3d6'; ctx.fillText(npc.name, x, y - 61);
      if (npc.role === 'quest' && state.player.shards === 0) {
        ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 30px Georgia, serif';
        ctx.fillText('!', x, y - 88 + Math.sin(t * 3.4) * 4);
      }
    } });
  }
  for (const s of state.slimes) drawables.push({ y: s.y, fn: () => drawSlime(ctx, s, cam, t) });
  for (const sh of state.shards) {
    if (sh.taken) continue;
    drawables.push({ y: sh.y, fn: () => {
      const x = sh.x - cam.x, y = sh.y - cam.y + Math.sin(t * 2.6 + sh.x) * 6;
      ellipse(ctx, x, y + 26, 26, 8, 'rgba(0,0,0,.2)');
      ellipse(ctx, x, y, 34, 34, 'rgba(255,215,106,.3)');
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5 + t * 0.8;
        const r = i % 2 ? 11 : 24;
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3c9'; ellipse(ctx, x, y, 7, 7, '#fff3c9');
    } });
  }
  if (!state.player.mounted) {
    drawables.push({ y: state.horse.y, fn: () => drawHorse(ctx, state.horse, cam, t) });
  }
  const p = state.player;
  drawables.push({ y: p.y + 4, fn: () => {
    const x = p.x - cam.x, y = p.y - cam.y;
    if (p.mounted) {
      drawHorse(ctx, { x: p.x, y: p.y + 8, dir: p.dir }, cam, t);
      drawPerson(ctx, x, y - 34, '#3f6fb5', p.dir, 0, 1);
    } else {
      drawPerson(ctx, x, y, '#3f6fb5', p.dir, p.walk, 1.08);
    }
    // Sword swing arc
    if (p.attackT > 0) {
      const a = p.dir > 0 ? -0.9 + (0.28 - p.attackT) * 5 : Math.PI + 0.9 - (0.28 - p.attackT) * 5;
      ctx.strokeStyle = 'rgba(230,240,255,.9)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 18, y - 18 + Math.sin(a) * 18);
      ctx.lineTo(x + Math.cos(a) * 58, y - 18 + Math.sin(a) * 58);
      ctx.stroke();
    }
    if (p.hurtT > 0) ellipse(ctx, x, y - 16, 30, 36, 'rgba(255,70,70,.3)');
  } });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.fn();

  for (const pt of state.particles) {
    ellipse(ctx, pt.x - cam.x, pt.y - cam.y, pt.r, pt.r, pt.color);
  }

  // Day / dusk tint
  const cycle = (Math.sin(t * 0.021) + 1) / 2;
  if (cycle < 0.42) {
    ctx.fillStyle = `rgba(24,28,64,${(0.42 - cycle) * 0.55})`;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
  const vg = ctx.createRadialGradient(640, 360, 420, 640, 360, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,12,24,.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(16,19,31,.78)';
  ctx.beginPath(); ctx.roundRect(x - 3, y - 3, w + 6, h + 6, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff'; ctx.fillText(label, x + 7, y + h - 3.5);
}

export function drawHud(ctx, state, t) {
  const p = state.player;
  ctx.fillStyle = 'rgba(16,19,31,.66)';
  ctx.beginPath(); ctx.roundRect(16, 14, 330, 118, 14); ctx.fill();
  ctx.font = 'bold 24px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('✧ Starfall Vale', 32, 48);
  ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = '#ffd76a';
  ctx.fillText(`Lv ${p.level}   ★ ${p.shards}/12 shards   ♨ ${state.shrinesLit}/3 shrines`, 32, 72);
  bar(ctx, 32, 84, 220, 15, p.hp / p.maxHp, '#e85d5d', `HP ${Math.ceil(p.hp)}`);
  bar(ctx, 32, 106, 220, 13, p.stamina / 100, '#8fe388', 'Stamina');

  // Quest tracker
  ctx.font = 'bold 17px Georgia, serif';
  const quest = questStage(state);
  const qw = ctx.measureText(quest).width + 64;
  ctx.fillStyle = 'rgba(16,19,31,.72)';
  ctx.beginPath(); ctx.roundRect(VIEW.w / 2 - qw / 2, 14, qw, 40, 20); ctx.fill();
  ctx.fillStyle = '#ffd76a'; ctx.textAlign = 'center';
  ctx.fillText(`◆ ${quest}`, VIEW.w / 2, 41);

  drawMinimap(ctx, state, t);

  ctx.font = '14px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(16,19,31,.6)';
  ctx.beginPath(); ctx.roundRect(16, VIEW.h - 44, 612, 30, 15); ctx.fill();
  ctx.fillStyle = '#e8ecf5';
  ctx.fillText('WASD move · SHIFT sprint · SPACE/click attack · E talk / ride · M map · P pause', 30, VIEW.h - 24);

  if (state.dialog) {
    const d = state.dialog;
    ctx.fillStyle = 'rgba(16,19,31,.88)';
    ctx.beginPath(); ctx.roundRect(190, VIEW.h - 196, 900, 132, 16); ctx.fill();
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(190, VIEW.h - 196, 900, 132, 16); ctx.stroke();
    ctx.font = 'bold 22px Georgia, serif'; ctx.fillStyle = '#ffd76a';
    ctx.fillText(d.name, 226, VIEW.h - 156);
    ctx.font = '20px Georgia, serif'; ctx.fillStyle = '#f5f1e6';
    ctx.fillText(d.lines[d.index], 226, VIEW.h - 118);
    ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#aab4c8';
    ctx.fillText(`E ▸ next (${d.index + 1}/${d.lines.length})`, 226, VIEW.h - 82);
  }

  if (state.toast && state.toastT > 0) {
    ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(state.toast).width + 56;
    ctx.fillStyle = 'rgba(16,19,31,.85)';
    ctx.beginPath(); ctx.roundRect(VIEW.w / 2 - w / 2, 122, w, 52, 26); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(state.toast, VIEW.w / 2, 157);
  }
}

export function drawMinimap(ctx, state, t) {
  const mw = 252, mh = 182, mx = VIEW.w - mw - 16, my = 14;
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  ctx.fillStyle = 'rgba(16,19,31,.78)';
  ctx.beginPath(); ctx.roundRect(mx - 5, my - 5, mw + 10, mh + 32, 14); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 9); ctx.clip();
  for (const b of BIOMES) {
    ctx.fillStyle = b.ground;
    ctx.fillRect(mx + b.x * sx, my + b.y * sy, b.w * sx, b.h * sy);
  }
  ellipse(ctx, mx + LAKE.x * sx, my + LAKE.y * sy, LAKE.rx * sx, LAKE.ry * sy, '#3d8fc4');
  ctx.strokeStyle = '#dcbc7e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const road of [ROAD, ROAD_EAST, ROAD_SOUTH]) {
    ctx.beginPath();
    road.forEach((p, i) => {
      const x = mx + p.x * sx, y = my + p.y * sy;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
  for (const lm of LANDMARKS) {
    ctx.fillStyle = lm.color;
    ellipse(ctx, mx + lm.x * sx, my + lm.y * sy, 4, 4, lm.color);
  }
  for (const sh of state.shards) {
    if (sh.taken) continue;
    ellipse(ctx, mx + sh.x * sx, my + sh.y * sy, 2.6, 2.6, '#ffd76a');
  }
  const p = state.player;
  const px = mx + p.x * sx, py = my + p.y * sy;
  ellipse(ctx, px, py, 8 + Math.sin(t * 4) * 1.6, 8 + Math.sin(t * 4) * 1.6, 'rgba(255,255,255,.35)');
  ellipse(ctx, px, py, 4.6, 4.6, '#ffffff');
  ctx.restore();
  ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('🗺  THE VALE — press M', mx + mw / 2, my + mh + 21);
}

export function drawWorldMap(ctx, state, t) {
  ctx.fillStyle = 'rgba(10,12,22,.86)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const mw = 1040, mh = 560, mx = (VIEW.w - mw) / 2, my = 84;
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 18); ctx.clip();
  for (const b of BIOMES) {
    ctx.fillStyle = b.ground;
    ctx.fillRect(mx + b.x * sx, my + b.y * sy, b.w * sx, b.h * sy);
    ctx.font = 'italic bold 19px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.fillText(b.name, mx + (b.x + b.w / 2) * sx, my + b.y * sy + 30);
  }
  ellipse(ctx, mx + LAKE.x * sx, my + LAKE.y * sy, LAKE.rx * sx, LAKE.ry * sy, '#3d8fc4');
  ctx.strokeStyle = '#3d8fc4'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath();
  RIVER.forEach((p, i) => {
    const x = mx + p.x * sx, y = my + p.y * sy;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.strokeStyle = '#dcbc7e'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
  for (const road of [ROAD, ROAD_EAST, ROAD_SOUTH]) {
    ctx.beginPath();
    road.forEach((p, i) => {
      const x = mx + p.x * sx, y = my + p.y * sy;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
  for (const sh of state.shards) {
    if (sh.taken) continue;
    ellipse(ctx, mx + sh.x * sx, my + sh.y * sy, 5, 5, '#ffd76a');
  }
  for (const lm of LANDMARKS) {
    const x = mx + lm.x * sx, y = my + lm.y * sy;
    ellipse(ctx, x, y, 13, 13, 'rgba(16,19,31,.8)');
    ctx.font = '17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = lm.color; ctx.fillText(lm.icon, x, y + 6);
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(lm.name, x, y + 32);
  }
  const p = state.player;
  const px = mx + p.x * sx, py = my + p.y * sy;
  ellipse(ctx, px, py, 13 + Math.sin(t * 4) * 2.5, 13 + Math.sin(t * 4) * 2.5, 'rgba(255,255,255,.4)');
  ellipse(ctx, px, py, 7, 7, '#ffffff');
  ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText('YOU', px, py - 20);
  ctx.restore();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 18); ctx.stroke();
  ctx.font = 'bold 36px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('✧ Map of Starfall Vale ✧', VIEW.w / 2, 56);
  ctx.font = '18px Georgia, serif'; ctx.fillStyle = '#c8d2e4';
  ctx.fillText('The Pilgrim Road links village, tower, shrines and portal · ★ = star shard · M or ESC to close',
    VIEW.w / 2, my + mh + 38);
}

export function drawTitle(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, 'rgba(16,19,38,.25)');
  grad.addColorStop(0.55, 'rgba(16,19,38,.05)');
  grad.addColorStop(1, 'rgba(16,19,38,.62)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.fillStyle = 'rgba(20,24,38,.85)';
  ctx.fillText('STARFALL VALE', VIEW.w / 2 + 4, 196);
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('STARFALL VALE', VIEW.w / 2, 192);
  ctx.font = 'italic 27px Georgia, serif'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Cross the Vale · gather 12 star shards · light 3 shrines · open the Portal',
    VIEW.w / 2, 244);
  const pulse = 0.72 + Math.sin(t * 3.2) * 0.28;
  ctx.fillStyle = `rgba(255,215,106,${pulse})`;
  ctx.beginPath(); ctx.roundRect(VIEW.w / 2 - 210, 560, 420, 62, 31); ctx.fill();
  ctx.font = 'bold 27px Georgia, serif'; ctx.fillStyle = '#26303f';
  ctx.fillText('▶  Press ENTER or click to play', VIEW.w / 2, 601);
  ctx.font = '19px Georgia, serif'; ctx.fillStyle = '#e8ecf5';
  ctx.fillText('WASD move · SHIFT sprint · SPACE attack · E talk / ride the horse · M map',
    VIEW.w / 2, 664);
}

export function drawEnd(ctx, state, t) {
  ctx.fillStyle = 'rgba(14,12,34,.58)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px Georgia, serif'; ctx.fillStyle = '#fff3d6';
  ctx.fillText(state.won ? '✧ THE VALE IS SAVED ✧' : 'THE VALE FADES…', VIEW.w / 2, 250);
  ctx.font = '26px Georgia, serif'; ctx.fillStyle = '#e8ecf5';
  ctx.fillText(state.won
    ? `Level ${state.player.level} · ${state.player.shards}/12 shards · 3/3 shrines lit · slimes bested ${state.kills}`
    : 'You wake at Vale Village, shards still in your pack.',
    VIEW.w / 2, 308);
  ctx.font = 'bold 24px Georgia, serif'; ctx.fillStyle = '#ffd76a';
  ctx.fillText(state.won ? 'Press R to play again' : 'Press ENTER to rise and try again',
    VIEW.w / 2, 392);
  for (let i = 0; i < 40; i++) {
    const sx = (i * 173 + Math.sin(t + i) * 18) % VIEW.w;
    const sy = (i * 97 + t * 26) % VIEW.h;
    ellipse(ctx, sx, sy, 2.4, 2.4, 'rgba(255,243,201,.85)');
  }
}
