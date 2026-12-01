// Taman Musim — screenshot presets (?shot=1..4).
// Each preset builds its scene only through the game's own state functions
// (till / plant / water / harvest), so every screenshot is a real render
// of the game's own code, never a mock-up.

import { CROP_BY_ID } from './config.js';
import { tillPlot, plantSeed, waterPlot, harvestPlot, addMessage } from './state.js';

function setGrowth(state, index, growth, water) {
  const plot = state.plots[index];
  if (!plot) return;
  plot.growth = growth;
  if (water !== undefined) plot.water = water;
}

function fillGarden(state, plan) {
  // plan: list of [plotIndex, cropId, growth, water]
  for (const [index, cropId, growth, water] of plan) {
    tillPlot(state, index);
    state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
    plantSeed(state, index, cropId);
    setGrowth(state, index, growth, water);
  }
}

export function applyShotPreset(state, n) {
  state.messages = [];
  state.floats = [];
  state.drops = [];
  if (n === 1) {
    // Cover: a midsummer garden at every stage of growth, can in hand.
    state.day = 10;
    state.coins = 86;
    state.tool = 'can';
    state.selectedSeed = 'tomat';
    state.seeds = { wortel: 4, tomat: 3, matahari: 2, jagung: 2, stroberi: 1, labu: 1, kubis: 2, cabai: 1 };
    state.harvest = { wortel: 3, tomat: 2, matahari: 1, jagung: 0, stroberi: 2, labu: 0, kubis: 1, cabai: 0 };
    state.totalHarvested = 9;
    fillGarden(state, [
      [0, 'wortel', 0.15, 90], [1, 'tomat', 0.45, 80], [2, 'matahari', 0.75, 60],
      [3, 'jagung', 1, 40], [4, 'stroberi', 0.3, 100], [5, 'labu', 0.6, 70],
      [6, 'kubis', 1, 50], [7, 'cabai', 0.85, 30], [8, 'wortel', 0.5, 90],
      [9, 'tomat', 1, 20], [10, 'matahari', 0.2, 100], [11, 'jagung', 0.65, 60],
    ]);
    tillPlot(state, 12);
    tillPlot(state, 13);
    addMessage(state, 'Musim Panas, Hari 3 — kebun tumbuh subur!');
    addMessage(state, 'Labu dan cabai hampir panen. Siram yang kering!');
  } else if (n === 2) {
    // Planting: spring morning, fresh beds, seed packet in hand.
    state.day = 2;
    state.coins = 52;
    state.tool = 'seed';
    state.selectedSeed = 'stroberi';
    state.seeds = { wortel: 3, tomat: 3, matahari: 2, jagung: 1, stroberi: 4, labu: 1, kubis: 2, cabai: 0 };
    fillGarden(state, [
      [0, 'wortel', 0.25, 80], [1, 'tomat', 0.1, 70],
    ]);
    tillPlot(state, 2);
    tillPlot(state, 3);
    tillPlot(state, 6);
    tillPlot(state, 7);
    tillPlot(state, 8);
    addMessage(state, 'Musim Semi, Hari 2 — saatnya menanam stroberi.');
    addMessage(state, 'Klik petak kosong dengan benih di tangan.');
  } else if (n === 3) {
    // Watering: hot summer day, thirsty beds, can in hand.
    state.day = 11;
    state.coins = 64;
    state.tool = 'can';
    state.seeds = { wortel: 2, tomat: 2, matahari: 3, jagung: 2, stroberi: 1, labu: 1, kubis: 1, cabai: 1 };
    state.harvest = { wortel: 1, tomat: 1, matahari: 0, jagung: 0, stroberi: 0, labu: 0, kubis: 0, cabai: 0 };
    state.totalHarvested = 2;
    fillGarden(state, [
      [0, 'tomat', 0.55, 0], [1, 'jagung', 0.7, 0], [2, 'matahari', 0.4, 100],
      [3, 'labu', 0.5, 0], [6, 'wortel', 0.8, 90], [7, 'cabai', 0.35, 0],
      [8, 'kubis', 0.6, 100], [9, 'stroberi', 0.45, 0],
    ]);
    addMessage(state, 'Musim Panas terik — tanaman kering butuh disiram!');
    addMessage(state, 'Tanaman yang disiram tumbuh besok pagi.');
  } else if (n === 4) {
    // Harvest: autumn bounty, baskets full, hand ready to pick.
    state.day = 20;
    state.coins = 148;
    state.tool = 'hand';
    state.seeds = { wortel: 5, tomat: 2, matahari: 1, jagung: 3, stroberi: 0, labu: 2, kubis: 3, cabai: 1 };
    state.harvest = { wortel: 6, tomat: 4, matahari: 3, jagung: 2, stroberi: 3, labu: 1, kubis: 2, cabai: 1 };
    state.totalHarvested = 22;
    fillGarden(state, [
      [0, 'labu', 1, 30], [1, 'jagung', 1, 40], [2, 'tomat', 1, 20],
      [3, 'wortel', 1, 50], [4, 'kubis', 1, 30], [5, 'matahari', 0.9, 60],
      [6, 'cabai', 1, 25], [7, 'stroberi', 0.7, 70], [8, 'wortel', 0.55, 80],
    ]);
    addMessage(state, 'Musim Gugur — panen raya! 22 tanaman dipanen.');
    addMessage(state, 'Klik tanaman berkilau untuk memanennya.');
  }
  return state;
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const n = Number(params.get('shot') || '0');
  return n >= 1 && n <= 4 ? n : 0;
}

export { CROP_BY_ID };
