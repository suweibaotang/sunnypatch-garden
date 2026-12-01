// Game state for Sunnypatch Garden: one plain object, built fresh by
// createState and mutated only through the actions in game.js.
import { CROPS, CROP_ORDER, TUNING, QUESTS, SEASON_ORDER, DAYS_PER_SEASON } from './config.js';

export function createState() {
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = CROPS[id].seeds;
    harvest[id] = 0;
  }
  return {
    day: 1, // absolute day, 1-based
    seasonIndex: 0, // 0 spring, 1 summer, 2 autumn, 3 winter
    weather: 'sunny', // sunny | rainy | cloudy
    coins: TUNING.startCoins,
    earnedTotal: 0,
    seeds,
    harvest,
    plots: [], // filled by world.js buildGarden
    selectedTool: 'water', // 'water' | 'harvest' | 'weed' | 'seed:<cropId>'
    gardener: { x: 640, y: 560, facing: 1, moving: false, bob: 0 },
    particles: [],
    floats: [], // floating +coins / messages
    quests: QUESTS.map((q) => ({ ...q, done: false, progress: 0 })),
    harvestedVariety: new Set(),
    yearDone: false,
    yearShown: false,
    muted: false,
    started: false, // title overlay dismissed
    helpOpen: false,
    paused: false,
    toast: '',
    toastUntil: 0,
    rainDrops: [],
    time: 0,
  };
}

export function seasonOf(state) {
  return SEASON_ORDER[state.seasonIndex];
}

export function dayInSeason(state) {
  return ((state.day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonProgress(state) {
  return dayInSeason(state) / DAYS_PER_SEASON;
}

export function nextSeasonName(state) {
  return SEASON_ORDER[(state.seasonIndex + 1) % SEASON_ORDER.length];
}

export function totalHarvested(state) {
  return Object.values(state.harvest).reduce((a, b) => a + b, 0);
}
