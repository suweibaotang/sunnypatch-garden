// Sunnypatch Garden — crop, season and tuning data.
// Every number the game runs on lives here, so balancing is one file.
export const TILE = 96;

export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', cn: '小萝卜', color: '#e85d75', leaf: '#4da34a',
    days: 2, price: 4, sell: 9, seeds: 5,
    seasons: ['spring', 'summer', 'autumn'],
    blurb: 'Fast and forgiving — ready in 2 days.',
  },
  lettuce: {
    id: 'lettuce', name: 'Lettuce', cn: '生菜', color: '#7bc043', leaf: '#5da83c',
    days: 3, price: 6, sell: 14, seeds: 3,
    seasons: ['spring', 'autumn'],
    blurb: 'Cool-weather leaves, steady earner.',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', cn: '番茄', color: '#e0393e', leaf: '#3e7d32',
    days: 4, price: 10, sell: 26, seeds: 2,
    seasons: ['summer'],
    blurb: 'Loves the summer sun. Worth the wait.',
  },
  strawberry: {
    id: 'strawberry', name: 'Strawberry', cn: '草莓', color: '#ff4d6d', leaf: '#2f8f3a',
    days: 5, price: 14, sell: 38, seeds: 1,
    seasons: ['spring', 'summer'],
    blurb: 'Sweet, slow, and the market pays well.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', cn: '南瓜', color: '#ff8c1a', leaf: '#4c8a2f',
    days: 6, price: 16, sell: 48, seeds: 1,
    seasons: ['autumn'],
    blurb: 'The autumn showpiece. Plant early!',
  },
};

export const CROP_ORDER = ['radish', 'lettuce', 'tomato', 'strawberry', 'pumpkin'];

export const STAGES = ['seed', 'sprout', 'growing', 'mature'];
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Mature'];

export const SEASONS = {
  spring: { name: 'Spring', cn: '春天', color: '#7bc043', sky: '#bfe8a8', days: 7, bonus: 'strawberry' },
  summer: { name: 'Summer', cn: '夏天', color: '#ffb703', sky: '#ffe9a8', days: 7, bonus: 'tomato' },
  autumn: { name: 'Autumn', cn: '秋天', color: '#e07b39', sky: '#f6c89f', days: 7, bonus: 'pumpkin' },
  winter: { name: 'Winter', cn: '冬天', color: '#7fb3d5', sky: '#dfeef7', days: 7, bonus: null },
};
export const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];
export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = 28;

export const TUNING = {
  startCoins: 60,
  seasonBonus: 1.5, // sell price multiplier in a crop's favourite season
  weedChancePerDay: 0.55, // chance of 1 weed, 0.25 of a second
  rainChance: 0.2,
  beds: 4,
  plotsPerBed: 6,
  questRewards: true,
};

export const QUESTS = [
  { id: 'q-radish', text: 'Harvest 5 radishes', target: { crop: 'radish', count: 5 }, reward: 20 },
  { id: 'q-first100', text: 'Earn 100 coins in total', target: { coins: 100 }, reward: 30 },
  { id: 'q-pumpkin', text: 'Grow a pumpkin', target: { crop: 'pumpkin', count: 1 }, reward: 25 },
  { id: 'q-variety', text: 'Harvest 3 different crops', target: { variety: 3 }, reward: 30 },
  { id: 'q-summer', text: 'Harvest 4 tomatoes', target: { crop: 'tomato', count: 4 }, reward: 35 },
];
