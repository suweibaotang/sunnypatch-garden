// The garden itself: beds, plots, weather and the day's growth.
// A plot is { bed, col, x, y, crop, stage, progress, watered, weed }.
// crop is a crop id or null; stage 0..3 (seed, sprout, growing, mature).
import { CROPS, TUNING, SEASON_ORDER } from './config.js';
import { seasonOf } from './state.js';

export const GARDEN = { x: 218, y: 96, bedW: 830, bedH: 118, gapY: 16, plotW: 128, plotH: 96 };

export function buildGarden(state) {
  state.plots = [];
  for (let bed = 0; bed < TUNING.beds; bed++) {
    for (let col = 0; col < TUNING.plotsPerBed; col++) {
      const px = GARDEN.x + 14 + col * (GARDEN.plotW + 6);
      const py = GARDEN.y + bed * (GARDEN.bedH + GARDEN.gapY) + 12;
      state.plots.push({ bed, col, x: px, y: py, crop: null, stage: 0, progress: 0, watered: false, weed: false });
    }
  }
}

export function plotAt(state, mx, my) {
  for (const p of state.plots) {
    if (mx >= p.x && mx <= p.x + GARDEN.plotW && my >= p.y && my <= p.y + GARDEN.plotH) return p;
  }
  return null;
}

export function rollWeather(rand) {
  const r = rand();
  if (r < 0.2) return 'rainy';
  if (r < 0.3) return 'cloudy';
  return 'sunny';
}

// How many growth points a watered crop gains overnight. Winter freezes
// everything; a crop in its favourite season grows twice as fast.
export function growthTonight(state, plot) {
  const season = seasonOf(state);
  if (season === 'winter') return 0;
  if (!plot.watered) return 0;
  const crop = CROPS[plot.crop];
  let gain = 1;
  if (crop.seasons.includes(season) && crop.seasons.length === 1) gain = 2;
  return gain;
}

export function stagesFor(cropId) {
  return CROPS[cropId].days; // days to maturity also equals stage steps
}

// Advance one night: grow watered crops, dry the soil, sprout weeds,
// roll tomorrow's weather, move the calendar.
export function endDay(state, rand) {
  const grown = [];
  for (const p of state.plots) {
    if (p.crop && !p.weed) {
      const gain = growthTonight(state, p);
      if (gain > 0) {
        p.progress += gain;
        // Stage follows progress so every crop shows sprout, then
        // growing, then mature: 0 = seed, 3 = mature (progress >= days).
        const need = stagesFor(p.crop);
        const newStage = p.progress >= need ? 3 : 1 + Math.floor((p.progress / need) * 2);
        if (newStage > p.stage) {
          p.stage = newStage;
          grown.push(p);
        }
      }
    }
    p.watered = false;
  }
  state.day += 1;
  if ((state.day - 1) % 7 === 0) {
    state.seasonIndex = (state.seasonIndex + 1) % SEASON_ORDER.length;
  }
  state.weather = rollWeather(rand);
  if (state.weather === 'rainy') {
    for (const p of state.plots) if (p.crop) p.watered = true;
  }
  // Weeds: usually one, sometimes a second, on a random planted or empty plot.
  const weeds = [];
  if (rand() < TUNING.weedChancePerDay) weeds.push(pickEmptyOrPlanted(state, rand));
  if (rand() < 0.25) weeds.push(pickEmptyOrPlanted(state, rand));
  for (const p of weeds) {
    if (p && !p.weed) p.weed = true;
  }
  return { grown, weeds: weeds.filter(Boolean) };
}

function pickEmptyOrPlanted(state, rand) {
  const free = state.plots.filter((p) => !p.weed);
  if (!free.length) return null;
  return free[Math.floor(rand() * free.length)];
}

// A mature crop's sell price right now (season bonus included).
export function sellPrice(state, cropId) {
  const crop = CROPS[cropId];
  const season = seasonOf(state);
  const bonus = crop.seasons.includes(season) && crop.seasons.length === 1 ? TUNING.seasonBonus : 1;
  return Math.round(crop.sell * bonus);
}
