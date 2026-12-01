// Taman Musim — tuning data: crops, seasons and the garden layout.
// Every number here is the game's own design: no copied tables.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// One garden year is 28 days: 4 seasons of 7 days each.
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { id: 'semi', name: 'Semi', color: '#8fce6e', soil: '#7a5230', sky: '#bfe3a8' },
  { id: 'panas', name: 'Panas', color: '#f2b134', soil: '#8a5a2e', sky: '#ffe9a8' },
  { id: 'gugur', name: 'Gugur', color: '#e07b39', soil: '#6e4a26', sky: '#f6c89a' },
  { id: 'dingin', name: 'Dingin', color: '#7fb6d9', soil: '#5d4632', sky: '#cfe4f2' },
];

// Crops: id, display name, days to ripen, seed cost, sell price,
// seasons it loves, whether it survives winter, and its look.
export const CROPS = [
  {
    id: 'wortel', name: 'Wortel Jingga', days: 2, cost: 3, sell: 7,
    seasons: ['semi', 'panas', 'gugur', 'dingin'], hardy: true,
    leaf: '#3f9e4d', fruit: '#ff7f2a', shape: 'root', height: 34,
  },
  {
    id: 'tomat', name: 'Tomat Merah', days: 3, cost: 5, sell: 12,
    seasons: ['semi', 'panas'], hardy: false,
    leaf: '#2f8f3e', fruit: '#e23b2e', shape: 'round', height: 46,
  },
  {
    id: 'matahari', name: 'Bunga Matahari', days: 2, cost: 4, sell: 9,
    seasons: ['panas'], hardy: false,
    leaf: '#3c9a45', fruit: '#ffc93c', shape: 'flower', height: 58,
  },
  {
    id: 'jagung', name: 'Jagung Manis', days: 3, cost: 6, sell: 14,
    seasons: ['panas', 'gugur'], hardy: false,
    leaf: '#57a83c', fruit: '#ffd94d', shape: 'corn', height: 62,
  },
  {
    id: 'stroberi', name: 'Stroberi', days: 3, cost: 7, sell: 16,
    seasons: ['semi'], hardy: false,
    leaf: '#2e8b3a', fruit: '#e83a5c', shape: 'berry', height: 30,
  },
  {
    id: 'labu', name: 'Labu Kuning', days: 4, cost: 8, sell: 20,
    seasons: ['panas', 'gugur'], hardy: false,
    leaf: '#3d8f3a', fruit: '#ff9f1c', shape: 'pumpkin', height: 40,
  },
  {
    id: 'kubis', name: 'Kubis', days: 3, cost: 5, sell: 11,
    seasons: ['gugur', 'dingin'], hardy: true,
    leaf: '#6fae5f', fruit: '#a8d18d', shape: 'cabbage', height: 32,
  },
  {
    id: 'cabai', name: 'Cabai', days: 4, cost: 8, sell: 18,
    seasons: ['panas'], hardy: false,
    leaf: '#2c7a33', fruit: '#d9261c', shape: 'chili', height: 44,
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Garden grid: 6 columns x 3 rows of beds.
export const GRID_COLS = 6;
export const GRID_ROWS = 3;
export const GRID_X = 28;
export const GRID_Y = 108;
export const PLOT_W = 138;
export const PLOT_H = 168;
export const PLOT_GAP_X = 10;
export const PLOT_GAP_Y = 14;

// Right-hand panel geometry.
export const PANEL_X = 932;
export const PANEL_W = 324;
export const PANEL_Y = 96;

export const START_COINS = 40;
export const START_SEEDS = { wortel: 3, tomat: 2, matahari: 2, jagung: 1, stroberi: 1, labu: 0, kubis: 1, cabai: 0 };

// Growth stages shown on the beds, by progress 0..1.
export function growthStage(progress) {
  if (progress <= 0) return 0; // seed in the soil
  if (progress < 0.3) return 1; // sprout
  if (progress < 0.6) return 2; // growing
  if (progress < 1) return 3; // almost ripe
  return 4; // ready to harvest
}

export const STAGE_NAMES = ['Benih', 'Kecambah', 'Tumbuh', 'Hampir Panen', 'Siap Panen'];

// How fast a crop grows on a watered day, by season fit.
export function seasonGrowthFactor(crop, seasonId) {
  if (seasonId === 'dingin' && !crop.hardy) return 0.35;
  if (crop.seasons.includes(seasonId)) return 1.25;
  return 0.6;
}

// Days left before a crop is ready, for the hover tooltip.
export function daysLeft(crop, growth) {
  if (growth >= 1) return 0;
  return Math.max(1, Math.ceil((1 - growth) * crop.days));
}

// A harvest pays a bonus when the crop is in its favourite season.
export function harvestValue(crop, seasonId) {
  return crop.seasons.includes(seasonId)
    ? Math.round(crop.sell * 1.5)
    : crop.sell;
}
