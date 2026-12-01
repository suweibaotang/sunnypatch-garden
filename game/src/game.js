// Sunnypatch Garden — the rules: plant, water, grow, harvest, weed,
// buy seeds, end the day, finish quests. All state changes go through here.
import { CROPS, CROP_ORDER, SEASONS, SEASON_ORDER, DAYS_PER_SEASON, DAYS_PER_YEAR } from './config.js';
import { createState, seasonOf, dayInSeason, nextSeasonName } from './state.js';
import { buildGarden, plotAt, endDay, sellPrice, GARDEN } from './world.js';
import { SoundFX } from './audio.js';
import { mulberry32 } from './random.js';

export class Game {
  constructor() {
    this.state = createState();
    buildGarden(this.state);
    this.sfx = new SoundFX();
    this.rand = mulberry32(20261202);
    this.hovered = null;
    this.onToast = null;
  }

  get season() { return SEASONS[seasonOf(this.state)]; }

  toast(msg, seconds = 2.5) {
    this.state.toast = msg;
    this.state.toastUntil = this.state.time + seconds;
  }

  selectTool(tool) {
    this.state.selectedTool = tool;
  }

  // --- actions ---------------------------------------------------------
  plant(plot) {
    const s = this.state;
    const cropId = s.selectedTool.startsWith('seed:') ? s.selectedTool.slice(5) : null;
    if (!cropId) { this.toast('Pick a seed packet first (keys 1–5)'); this.sfx.error(); return false; }
    if (plot.crop) { this.toast('Something already grows here'); this.sfx.error(); return false; }
    if (plot.weed) { this.toast('Clear the weed first (X tool)'); this.sfx.error(); return false; }
    if (s.seeds[cropId] <= 0) { this.toast(`Out of ${CROPS[cropId].name} seeds — buy more!`); this.sfx.error(); return false; }
    s.seeds[cropId] -= 1;
    plot.crop = cropId;
    plot.stage = 0;
    plot.progress = 0;
    plot.watered = false;
    this.burst(plot.x + 64, plot.y + 30, '#8a6b3f', 8);
    this.sfx.plant();
    return true;
  }

  water(plot) {
    const s = this.state;
    if (!plot.crop) { this.toast('Nothing planted here to water'); this.sfx.error(); return false; }
    if (plot.stage >= 3) { this.toast('Already fully grown — harvest it!'); this.sfx.error(); return false; }
    if (plot.watered) { this.toast('Already watered today'); return false; }
    plot.watered = true;
    this.burst(plot.x + 64, plot.y + 20, '#5aa9e6', 14);
    this.sfx.water();
    return true;
  }

  harvest(plot) {
    const s = this.state;
    if (!plot.crop || plot.stage < 3) { this.toast('Not ready yet — wait for it to mature'); this.sfx.error(); return false; }
    const cropId = plot.crop;
    const price = sellPrice(s, cropId);
    s.harvest[cropId] += 1;
    s.harvestedVariety.add(cropId);
    s.coins += price;
    s.earnedTotal += price;
    this.floatText(plot.x + 64, plot.y + 10, `+${price} coins`, '#e8a100');
    plot.crop = null;
    plot.stage = 0;
    plot.progress = 0;
    plot.watered = false;
    this.burst(plot.x + 64, plot.y + 30, CROPS[cropId].color, 16);
    this.sfx.harvest();
    this.sfx.coin();
    this.checkQuests();
    return true;
  }

  weed(plot) {
    if (!plot.weed) { this.toast('No weed here'); return false; }
    plot.weed = false;
    this.burst(plot.x + 64, plot.y + 30, '#7a9a5a', 10);
    this.sfx.weed();
    return true;
  }

  buySeed(cropId) {
    const s = this.state;
    const crop = CROPS[cropId];
    if (s.coins < crop.price) { this.toast(`Need ${crop.price} coins for ${crop.name} seeds`); this.sfx.error(); return false; }
    s.coins -= crop.price;
    s.seeds[cropId] += 1;
    this.sfx.buy();
    return true;
  }

  applyTool(plot) {
    const tool = this.state.selectedTool;
    if (tool === 'water') return this.water(plot);
    if (tool === 'harvest') return this.harvest(plot);
    if (tool === 'weed') return this.weed(plot);
    if (tool.startsWith('seed:')) return this.plant(plot);
    return false;
  }

  endDay() {
    const s = this.state;
    if (s.yearDone) return;
    const { grown } = endDay(s, this.rand);
    for (const p of grown) this.burst(p.x + 64, p.y + 20, '#8fce62', 6);
    if (s.weather === 'rainy') {
      this.toast('Rain tonight — every bed is watered for free!');
      this.sfx.rain();
    } else if (grown.length) {
      this.toast(`${grown.length} crop${grown.length > 1 ? 's' : ''} grew overnight`);
    }
    if (s.day > DAYS_PER_YEAR) {
      s.yearDone = true;
      s.yearShown = true;
      this.sfx.quest();
    } else {
      this.sfx.day();
    }
    this.checkQuests();
  }

  checkQuests() {
    const s = this.state;
    for (const q of s.quests) {
      if (q.done) continue;
      let done = false;
      if (q.target.crop) done = s.harvest[q.target.crop] >= q.target.count;
      else if (q.target.coins) done = s.earnedTotal >= q.target.coins;
      else if (q.target.variety) done = s.harvestedVariety.size >= q.target.variety;
      if (done) {
        q.done = true;
        s.coins += q.reward;
        s.earnedTotal += q.reward;
        this.toast(`Quest done: ${q.text}  (+${q.reward} coins)`, 3.5);
        this.sfx.quest();
      }
    }
  }

  // --- particles / floating text ---------------------------------------
  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 30 + Math.random() * 70;
      this.state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 0.7, color });
    }
  }

  floatText(x, y, text, color) {
    this.state.floats.push({ x, y, text, color, life: 1.2 });
  }

  // --- input ------------------------------------------------------------
  click(x, y) {
    const s = this.state;
    this.sfx.resume();
    if (!s.started) { s.started = true; return; }
    if (s.yearShown) {
      // Click anywhere on the year summary to start a new year.
      if (s.yearDone) {
        s.yearDone = false;
        s.yearShown = false;
        s.day = 1;
        s.seasonIndex = 0;
        s.weather = 'sunny';
        for (const p of s.plots) { p.crop = null; p.stage = 0; p.progress = 0; p.watered = false; p.weed = false; }
        this.toast('A new year in the garden — plant something!');
        return;
      }
    }
    if (s.helpOpen) { s.helpOpen = false; return; }
    // UI regions are handled by render's hit-test helpers.
    const hit = this.uiHit(x, y);
    if (hit) return;
    const plot = plotAt(s, x, y);
    if (plot) this.applyTool(plot);
  }

  key(code) {
    const s = this.state;
    this.sfx.resume();
    if (code === 'KeyM') { s.muted = this.sfx.toggleMute(); return; }
    if (!s.started) { if (code === 'Space' || code === 'Enter') s.started = true; return; }
    if (code === 'KeyH') { s.helpOpen = !s.helpOpen; return; }
    if (code === 'KeyP' || code === 'Escape') { s.paused = !s.paused; return; }
    if (s.paused || s.helpOpen) return;
    if (code === 'Space') { this.endDay(); return; }
    const tool = toolKey(code);
    if (tool) this.selectTool(tool);
  }

  // --- per-frame update --------------------------------------------------
  update(dt, input) {
    const s = this.state;
    s.time += dt;
    if (!s.started || s.paused) return;
    // Gardener movement (WASD / arrows).
    const speed = 260;
    let mx = 0, my = 0;
    for (const code of input.keys) {
      const dir = MOVE_MAP[code];
      if (dir) { mx += dir[0]; my += dir[1]; }
    }
    const g = s.gardener;
    if (mx || my) {
      const len = Math.hypot(mx, my);
      g.x = clamp(g.x + (mx / len) * speed * dt, GARDEN.x - 40, GARDEN.x + GARDEN.bedW + 40);
      g.y = clamp(g.y + (my / len) * speed * dt, GARDEN.y + 20, 700);
      g.facing = mx !== 0 ? Math.sign(mx) : g.facing;
      g.moving = true;
      g.bob += dt * 10;
    } else {
      g.moving = false;
    }
    // Particles.
    for (const p of s.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 160 * dt;
      p.life -= dt;
    }
    s.particles = s.particles.filter((p) => p.life > 0);
    for (const f of s.floats) {
      f.y -= 34 * dt;
      f.life -= dt;
    }
    s.floats = s.floats.filter((f) => f.life > 0);
    // Rain drops on rainy days.
    if (s.weather === 'rainy') {
      if (s.rainDrops.length < 60 && Math.random() < 0.5) {
        s.rainDrops.push({ x: 200 + Math.random() * 900, y: -10, v: 420 + Math.random() * 160 });
      }
    }
    for (const d of s.rainDrops) d.y += d.v * dt;
    s.rainDrops = s.rainDrops.filter((d) => d.y < 720);
    this.hovered = input.hoveredPlot(s);
  }

  // UI hit-testing: implemented in render.js and attached by main.js.
  uiHit(x, y) { return false; }
}

function toolKey(code) {
  if (code === 'KeyQ') return 'water';
  if (code === 'KeyE') return 'harvest';
  if (code === 'KeyX') return 'weed';
  const digit = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(code);
  if (digit >= 0) return `seed:${CROP_ORDER[digit]}`;
  return null;
}

const MOVE_MAP = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
