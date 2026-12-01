// Rendering for Sunnypatch Garden: one canvas, everything drawn in code.
// Layout (1280x720): top bar, left seed pouch, right harvest + calendar +
// quests, four beds in the middle, tool bar along the bottom.
import { CROPS, CROP_ORDER, SEASONS, SEASON_ORDER, STAGE_NAMES } from './config.js';
import { seasonOf, dayInSeason, nextSeasonName, totalHarvested } from './state.js';
import { GARDEN, sellPrice } from './world.js';
import { drawPlant, drawWeed, drawCropIcon } from './plants.js';

const W = 1280, H = 720;
const PANEL = '#fff8e7';
const PANEL_EDGE = '#c9a86a';
const INK = '#4a3220';
const MUTED = '#8a6f4d';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = INK, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function coinIcon(ctx, x, y, r = 9) {
  ctx.fillStyle = '#ffc93c';
  ctx.strokeStyle = '#d99a00';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  text(ctx, '$', x, y + 4, r, '#a86f00', 'bold', 'center');
}

export function drawSun(ctx, x, y, r) {
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f0a500';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2));
    ctx.lineTo(x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7));
    ctx.stroke();
  }
}

export function drawCan(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#5aa9e6';
  ctx.strokeStyle = '#2f6da3';
  ctx.lineWidth = 2;
  roundRect(ctx, -14, -8, 26, 18, 5);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(24, -12);
  ctx.lineTo(26, -8);
  ctx.lineTo(13, 2);
  ctx.closePath();
  ctx.fillStyle = '#7cc0f0';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.quadraticCurveTo(-26, -6, -24, 6);
  ctx.quadraticCurveTo(-22, 10, -16, 8);
  ctx.stroke();
  ctx.fillStyle = '#8ec9f5';
  for (const [dx, dy] of [[26, -12], [29, -9], [24, -8]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBasket(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#b07a3f';
  ctx.strokeStyle = '#7d5230';
  ctx.lineWidth = 2;
  roundRect(ctx, -14, -4, 28, 16, 4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.quadraticCurveTo(0, -16, 14, -4);
  ctx.stroke();
  ctx.fillStyle = '#e0393e';
  ctx.beginPath();
  ctx.arc(-6, -8, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff8c1a';
  ctx.beginPath();
  ctx.arc(5, -9, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTrowel(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.6);
  ctx.fillStyle = '#8d99ae';
  ctx.strokeStyle = '#5a6577';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.quadraticCurveTo(10, -4, 0, 8);
  ctx.quadraticCurveTo(-10, -4, 0, -16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b07a3f';
  roundRect(ctx, -3, 8, 6, 12, 3);
  ctx.fill();
  ctx.restore();
}

function toolIcon(ctx, tool, x, y, s = 1) {
  if (tool === 'water') drawCan(ctx, x, y, s);
  else if (tool === 'harvest') drawBasket(ctx, x, y, s);
  else if (tool === 'weed') drawTrowel(ctx, x, y, s);
  else if (tool.startsWith('seed:')) drawCropIcon(ctx, tool.slice(5), x, y, 34 * s);
}

// --- the garden ---------------------------------------------------------
function drawGarden(ctx, game) {
  const s = game.state;
  // Grass.
  const grad = ctx.createLinearGradient(0, 80, 0, 720);
  grad.addColorStop(0, '#9ed06a');
  grad.addColorStop(1, '#79b34a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 64, W, H - 64);
  // Grass tufts.
  ctx.fillStyle = 'rgba(90,140,50,0.5)';
  for (let i = 0; i < 40; i++) {
    const x = 210 + ((i * 173) % 850);
    const y = 90 + ((i * 97) % 540);
    ctx.fillRect(x, y, 3, 7);
    ctx.fillRect(x + 4, y - 2, 3, 7);
  }
  // Beds.
  for (let bed = 0; bed < 4; bed++) {
    const by = GARDEN.y + bed * (GARDEN.bedH + GARDEN.gapY);
    ctx.fillStyle = '#a9743f';
    ctx.strokeStyle = '#7d5230';
    ctx.lineWidth = 3;
    roundRect(ctx, GARDEN.x, by, GARDEN.bedW, GARDEN.bedH, 12);
    ctx.fill();
    ctx.stroke();
    // Bed label, rotated along the bed's left frame strip.
    ctx.save();
    ctx.translate(GARDEN.x + 9, by + GARDEN.bedH / 2);
    ctx.rotate(-Math.PI / 2);
    text(ctx, `Bed ${bed + 1}`, 0, 4, 11, '#f3e2c0', 'bold', 'center');
    ctx.restore();
    for (const p of s.plots) {
      if (p.bed !== bed) continue;
      drawPlot(ctx, game, p);
    }
  }
}

function drawPlot(ctx, game, p) {
  const s = game.state;
  const hovered = game.hovered === p;
  ctx.fillStyle = p.watered ? '#5b3a1c' : '#7d5230';
  ctx.strokeStyle = hovered ? '#ffd23e' : '#5d3a1e';
  ctx.lineWidth = hovered ? 3 : 1.5;
  roundRect(ctx, p.x, p.y, GARDEN.plotW, GARDEN.plotH, 8);
  ctx.fill();
  ctx.stroke();
  // Soil rows.
  ctx.strokeStyle = p.watered ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (const ry of [p.y + 28, p.y + 56, p.y + 82]) {
    ctx.beginPath();
    ctx.moveTo(p.x + 8, ry);
    ctx.lineTo(p.x + GARDEN.plotW - 8, ry);
    ctx.stroke();
  }
  if (p.watered) {
    ctx.fillStyle = 'rgba(90,169,230,0.35)';
    ctx.beginPath();
    ctx.ellipse(p.x + 100, p.y + 78, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const cx = p.x + GARDEN.plotW / 2;
  const baseY = p.y + GARDEN.plotH - 12;
  if (p.crop) drawPlant(ctx, p.crop, p.stage, cx, baseY, GARDEN.plotH, s.time);
  if (p.weed) drawWeed(ctx, cx + 30, baseY, s.time);
  if (p.crop && p.stage >= 3) {
    // Mature sparkle.
    const tw = 0.6 + 0.4 * Math.sin(s.time * 3 + p.x);
    ctx.fillStyle = `rgba(255,210,62,${0.5 * tw + 0.3})`;
    for (const [dx, dy] of [[-34, -52], [34, -58], [0, -66]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#2f6d1e';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY', cx, p.y + 12);
  } else if (p.crop) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(STAGE_NAMES[p.stage].toUpperCase(), cx, p.y + 12);
  }
  if (p.weed) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WEED!', cx, p.y + 12);
  }
}

// --- gardener ------------------------------------------------------------
function drawGardener(ctx, game) {
  const s = game.state;
  const g = s.gardener;
  const bob = g.moving ? Math.sin(g.bob) * 2 : Math.sin(s.time * 2) * 1;
  const x = g.x, y = g.y + bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(g.x, g.y + 26, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body: green overalls.
  ctx.fillStyle = '#4a7c59';
  roundRect(ctx, x - 11, y - 6, 22, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#f6d7a8';
  ctx.beginPath();
  ctx.arc(x, y - 16, 11, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(x, y - 22, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 24, 9, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x - 9, y - 26, 18, 3);
  // Eyes.
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.arc(x - 4 + g.facing * 1.5, y - 17, 1.6, 0, Math.PI * 2);
  ctx.arc(x + 4 + g.facing * 1.5, y - 17, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Watering can in hand when the water tool is selected.
  if (s.selectedTool === 'water') {
    drawCan(ctx, x + g.facing * 20, y + 4, 0.9);
  } else if (s.selectedTool === 'harvest') {
    drawBasket(ctx, x + g.facing * 20, y + 6, 0.9);
  }
  // Name tag.
  text(ctx, 'Pip the gardener', x, y + 42, 11, '#fff', 'bold', 'center');
}

// --- HUD ------------------------------------------------------------------
function drawTopBar(ctx, game) {
  const s = game.state;
  ctx.fillStyle = '#5b8c3e';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#4a7c34';
  ctx.fillRect(0, 60, W, 4);
  drawSun(ctx, 40, 32, 14);
  text(ctx, 'Sunnypatch Garden', 64, 40, 24, '#fff');
  // Coins.
  coinIcon(ctx, 330, 32, 11);
  text(ctx, `${s.coins}`, 348, 40, 22, '#fff');
  text(ctx, 'coins', 348 + String(s.coins).length * 13, 40, 13, '#d8ecc2');
  // Day + season + weather.
  const season = SEASONS[seasonOf(s)];
  const dayText = `Day ${s.day}  ·  ${season.name} ${dayInSeason(s)}/${7}  ·  ${s.weather === 'rainy' ? 'Rainy' : s.weather === 'cloudy' ? 'Cloudy' : 'Sunny'}`;
  text(ctx, dayText, 520, 28, 16, '#fff');
  // Season progress bar.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, 520, 38, 220, 10, 5);
  ctx.fill();
  ctx.fillStyle = season.color;
  roundRect(ctx, 520, 38, 220 * (dayInSeason(s) / 7), 10, 5);
  ctx.fill();
  text(ctx, `Next: ${SEASONS[nextSeasonName(s)].name}`, 748, 48, 12, '#d8ecc2');
  // Buttons (hit rects recorded on game.hits).
  game.hits.endDay = { x: 1064, y: 10, w: 116, h: 44 };
  ctx.fillStyle = '#ffb703';
  ctx.strokeStyle = '#d99a00';
  ctx.lineWidth = 2;
  roundRect(ctx, 1064, 10, 116, 44, 8);
  ctx.fill();
  ctx.stroke();
  text(ctx, 'End Day', 1122, 38, 16, '#5b3a00', 'bold', 'center');
  game.hits.help = { x: 1190, y: 10, w: 34, h: 44 };
  panel(ctx, 1190, 10, 34, 44);
  text(ctx, '?', 1207, 40, 20, INK, 'bold', 'center');
  game.hits.mute = { x: 1232, y: 10, w: 34, h: 44 };
  panel(ctx, 1232, 10, 34, 44);
  text(ctx, s.muted ? 'X' : '♪', 1249, 40, 18, INK, 'bold', 'center');
}

function drawSeedPouch(ctx, game) {
  const s = game.state;
  panel(ctx, 8, 72, 196, 568);
  text(ctx, 'Seed Pouch', 106, 100, 16, INK, 'bold', 'center');
  text(ctx, 'click to plant · + to buy', 106, 118, 10, MUTED, 'normal', 'center');
  game.hits.seeds = [];
  let y = 128;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const selected = s.selectedTool === `seed:${id}`;
    const rect = { x: 16, y, w: 180, h: 82 };
    ctx.fillStyle = selected ? '#ffe9a8' : '#fdf3d8';
    ctx.strokeStyle = selected ? '#e8a100' : PANEL_EDGE;
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    ctx.stroke();
    drawCropIcon(ctx, id, rect.x + 30, rect.y + 26, 44);
    text(ctx, crop.name, rect.x + 58, rect.y + 24, 15, INK);
    text(ctx, `${crop.days} days · $${crop.price}`, rect.x + 58, rect.y + 42, 11, MUTED);
    text(ctx, `own ${s.seeds[id]}`, rect.x + 58, rect.y + 60, 12, INK);
    if (crop.seasons.length === 1) {
      text(ctx, `★ ${SEASONS[crop.seasons[0]].name}`, rect.x + 58, rect.y + 76, 10, '#b3541e');
    } else {
      text(ctx, 'all seasons', rect.x + 58, rect.y + 76, 10, MUTED);
    }
    // Buy button.
    const buy = { x: rect.x + 142, y: rect.y + 8, w: 30, h: 26 };
    ctx.fillStyle = s.coins >= crop.price ? '#7bc043' : '#c9c9c9';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 6);
    ctx.fill();
    text(ctx, '+1', buy.x + 15, buy.y + 18, 12, '#fff', 'bold', 'center');
    game.hits.seeds.push({ crop: id, rect, buy });
    y += 90;
  }
  // Tip.
  text(ctx, 'Tip: water every day', 106, y + 14, 11, MUTED, 'normal', 'center');
  text(ctx, 'or crops stall.', 106, y + 30, 11, MUTED, 'normal', 'center');
  text(ctx, 'Rain waters free!', 106, y + 48, 11, '#2f6da3', 'bold', 'center');
}

function drawRightPanel(ctx, game) {
  const s = game.state;
  panel(ctx, 1080, 72, 192, 568);
  // Harvest basket.
  text(ctx, 'Harvest Basket', 1176, 100, 15, INK, 'bold', 'center');
  let y = 112;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    drawCropIcon(ctx, id, 1104, y + 8, 26);
    text(ctx, crop.name, 1122, y + 16, 12, INK);
    text(ctx, `x${s.harvest[id]}`, 1248, y + 16, 12, INK, 'bold', 'right');
    text(ctx, `$${sellPrice(s, id)} each`, 1122, y + 30, 10, MUTED);
    y += 38;
  }
  text(ctx, `Total harvested: ${totalHarvested(s)}`, 1176, y + 12, 11, MUTED, 'normal', 'center');
  y += 30;
  // Season calendar.
  ctx.strokeStyle = PANEL_EDGE;
  ctx.beginPath();
  ctx.moveTo(1092, y); ctx.lineTo(1260, y); ctx.stroke();
  y += 22;
  text(ctx, 'Season Calendar', 1176, y, 15, INK, 'bold', 'center');
  y += 10;
  const cur = seasonOf(s);
  for (const name of SEASON_ORDER) {
    const season = SEASONS[name];
    y += 26;
    const active = name === cur;
    ctx.fillStyle = season.color;
    ctx.beginPath();
    ctx.arc(1104, y - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, season.name + (active ? ' ◀' : ''), 1118, y, 12, active ? INK : MUTED, active ? 'bold' : 'normal');
    // 7 day dots.
    for (let d = 0; d < 7; d++) {
      const dx = 1180 + d * 12;
      const filled = active ? d < dayInSeason(s) : false;
      ctx.fillStyle = filled ? season.color : '#e5d9bd';
      ctx.beginPath();
      ctx.arc(dx, y - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  y += 14;
  text(ctx, `${SEASONS[cur].name} bonus: ${SEASONS[cur].bonus ? CROPS[SEASONS[cur].bonus].name + ' sells x1.5' : 'none — plant ahead'}`, 1176, y + 18, 10, '#b3541e', 'bold', 'center');
  y += 34;
  // Quests.
  ctx.strokeStyle = PANEL_EDGE;
  ctx.beginPath();
  ctx.moveTo(1092, y); ctx.lineTo(1260, y); ctx.stroke();
  y += 22;
  text(ctx, 'Garden Quests', 1176, y, 15, INK, 'bold', 'center');
  y += 8;
  for (const q of s.quests.slice(0, 3)) {
    y += 22;
    ctx.fillStyle = q.done ? '#7bc043' : '#e5d9bd';
    ctx.beginPath();
    ctx.arc(1102, y - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    if (q.done) text(ctx, '✓', 1102, y, 10, '#fff', 'bold', 'center');
    text(ctx, q.text + (q.done ? '  ✓' : `  (+${q.reward})`), 1116, y, 11, q.done ? MUTED : INK, q.done ? 'normal' : 'bold');
  }
}

function drawToolBar(ctx, game) {
  const s = game.state;
  panel(ctx, 218, 648, 830, 56);
  const tools = [
    { id: 'water', label: 'Watering Can', key: 'Q' },
    { id: 'harvest', label: 'Harvest Basket', key: 'E' },
    { id: 'weed', label: 'Trowel', key: 'X' },
  ];
  game.hits.tools = [];
  let x = 232;
  for (const t of tools) {
    const selected = s.selectedTool === t.id;
    const rect = { x, y: 656, w: 170, h: 40 };
    ctx.fillStyle = selected ? '#ffe9a8' : '#fdf3d8';
    ctx.strokeStyle = selected ? '#e8a100' : PANEL_EDGE;
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    ctx.stroke();
    toolIcon(ctx, t.id, rect.x + 24, rect.y + 20, 0.9);
    text(ctx, t.label, rect.x + 46, rect.y + 25, 13, INK);
    text(ctx, `[${t.key}]`, rect.x + rect.w - 10, rect.y + 25, 11, MUTED, 'normal', 'right');
    game.hits.tools.push({ tool: t.id, rect });
    x += 182;
  }
  text(ctx, 'Space: end day · H: help', 920, 681, 12, MUTED, 'normal', 'center');
}

// --- overlays --------------------------------------------------------------
function dim(ctx) {
  ctx.fillStyle = 'rgba(30,40,20,0.55)';
  ctx.fillRect(0, 0, W, H);
}

function drawTitle(ctx, game) {
  dim(ctx);
  panel(ctx, 340, 150, 600, 380);
  drawSun(ctx, 640, 210, 26);
  text(ctx, 'Sunnypatch Garden', 640, 280, 36, INK, 'bold', 'center');
  text(ctx, 'A tiny garden, four seasons, one watering can.', 640, 312, 15, MUTED, 'normal', 'center');
  const lines = [
    '1–5  pick a seed packet, click an empty plot to plant it',
    'Q  watering can — water every day or crops stall',
    'E  harvest basket — pick crops when they say READY',
    'X  trowel — clear weeds before they choke a bed',
    'Space  end the day · rain waters everything free',
    'WASD / arrows  walk Pip around the garden',
  ];
  let y = 350;
  for (const line of lines) {
    text(ctx, line, 640, y, 14, INK, 'normal', 'center');
    y += 26;
  }
  text(ctx, 'Click to start planting', 640, 500, 18, '#b3541e', 'bold', 'center');
}

function drawHelp(ctx, game) {
  dim(ctx);
  panel(ctx, 390, 170, 500, 330);
  text(ctx, 'How to play', 640, 210, 26, INK, 'bold', 'center');
  const lines = [
    'Plant seeds, water them daily, harvest when mature.',
    'Each crop has its own schedule — radishes are fast,',
    'pumpkins are slow but pay best in autumn.',
    'A crop in its favourite season sells for 1.5x.',
    'Winter freezes growth: stock up before it comes.',
    'Weeds appear overnight — clear them with the trowel.',
    'Finish quests for bonus coins. Space ends the day.',
  ];
  let y = 250;
  for (const line of lines) {
    text(ctx, line, 640, y, 14, INK, 'normal', 'center');
    y += 26;
  }
  text(ctx, 'Click anywhere to close', 640, 470, 14, MUTED, 'normal', 'center');
}

function drawYearDone(ctx, game) {
  const s = game.state;
  dim(ctx);
  panel(ctx, 390, 190, 500, 300);
  text(ctx, 'A year in the garden!', 640, 240, 28, INK, 'bold', 'center');
  text(ctx, `You harvested ${totalHarvested(s)} crops and earned ${s.earnedTotal} coins.`, 640, 286, 15, INK, 'normal', 'center');
  text(ctx, `Quests finished: ${s.quests.filter((q) => q.done).length} / ${s.quests.length}`, 640, 314, 15, INK, 'normal', 'center');
  text(ctx, `Coins in the jar: ${s.coins}`, 640, 342, 15, INK, 'normal', 'center');
  text(ctx, 'Click to start a new year', 640, 440, 16, '#b3541e', 'bold', 'center');
}

function drawPaused(ctx) {
  dim(ctx);
  text(ctx, 'Paused — press P to continue', 640, 360, 26, '#fff', 'bold', 'center');
}

function drawHoverTip(ctx, game) {
  const p = game.hovered;
  if (!p) return;
  const s = game.state;
  let line = 'Empty plot — plant a seed here';
  if (p.weed) line = 'Weed! Clear it with the trowel (X)';
  else if (p.crop) {
    const crop = CROPS[p.crop];
    line = `${crop.name} · ${STAGE_NAMES[p.stage]}${p.stage < 3 ? (p.watered ? ' · watered ✓' : ' · thirsty — water it (Q)') : ' · READY to harvest (E)'}`;
  }
  const w = ctx.measureText(line).width + 24;
  const x = Math.min(Math.max(220, p.x + 10), W - w - 10);
  ctx.fillStyle = 'rgba(40,30,15,0.9)';
  roundRect(ctx, x, p.y - 30, w, 24, 6);
  ctx.fill();
  text(ctx, line, x + 12, p.y - 13, 12, '#fff', 'normal');
}

function drawToast(ctx, game) {
  const s = game.state;
  if (!s.toast || s.time > s.toastUntil) return;
  ctx.font = 'bold 15px system-ui, sans-serif';
  const w = ctx.measureText(s.toast).width + 32;
  ctx.fillStyle = 'rgba(40,30,15,0.9)';
  roundRect(ctx, (W - w) / 2, 68, w, 28, 8);
  ctx.fill();
  text(ctx, s.toast, W / 2, 87, 15, '#fff', 'bold', 'center');
}

function drawRain(ctx, game) {
  const s = game.state;
  ctx.strokeStyle = 'rgba(180,210,255,0.6)';
  ctx.lineWidth = 2;
  for (const d of s.rainDrops) {
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - 4, d.y + 14);
    ctx.stroke();
  }
}

function drawParticles(ctx, game) {
  for (const p of game.state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / 0.7);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of game.state.floats) {
    ctx.globalAlpha = Math.max(0, f.life / 1.2);
    text(ctx, f.text, f.x, f.y, 16, f.color, 'bold', 'center');
  }
  ctx.globalAlpha = 1;
}

function drawCursorTool(ctx, game, input) {
  const s = game.state;
  if (!s.started || s.paused) return;
  const { x, y } = input.mouse;
  if (x < 210 || x > 1060 || y < 70 || y > 640) return;
  ctx.globalAlpha = 0.9;
  toolIcon(ctx, s.selectedTool, x + 18, y - 14, 0.8);
  ctx.globalAlpha = 1;
}

export function render(ctx, game, input) {
  game.hits = {};
  const s = game.state;
  ctx.clearRect(0, 0, W, H);
  drawGarden(ctx, game);
  drawGardener(ctx, game);
  drawParticles(ctx, game);
  if (s.weather === 'rainy') drawRain(ctx, game);
  drawTopBar(ctx, game);
  drawSeedPouch(ctx, game);
  drawRightPanel(ctx, game);
  drawToolBar(ctx, game);
  drawHoverTip(ctx, game);
  drawToast(ctx, game);
  drawCursorTool(ctx, game, input);
  if (!s.started) drawTitle(ctx, game);
  else if (s.yearShown) drawYearDone(ctx, game);
  else if (s.helpOpen) drawHelp(ctx, game);
  else if (s.paused) drawPaused(ctx);
}
