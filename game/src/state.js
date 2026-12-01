// Taman Musim — game state and rules: plots, tools, days and seasons.
// Pure state logic; rendering lives in render.js, input in input.js.

import {
  CROPS, CROP_BY_ID, DAYS_PER_SEASON, SEASONS, GRID_COLS, GRID_ROWS,
  START_COINS, START_SEEDS, seasonGrowthFactor, harvestValue,
} from './config.js';

export function seasonOfDay(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonDayIndex(day) {
  return (day - 1) % (DAYS_PER_SEASON * SEASONS.length);
}

export function createGame() {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i += 1) {
    plots.push({ tilled: false, crop: null, growth: 0, water: 0, justWatered: 0 });
  }
  return {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    totalHarvested: 0,
    totalPlanted: 0,
    totalWatered: 0,
    tool: 'can',
    selectedSeed: 'tomat',
    plots,
    messages: ['Selamat datang di Taman Musim! Cangkul petak, tanam benih, siram tiap hari.'],
    floats: [],
    drops: [],
    muted: false,
    over: false,
    won: false,
  };
}

export function addMessage(state, text) {
  state.messages.unshift(text);
  if (state.messages.length > 4) state.messages.pop();
}

export function addFloat(state, x, y, text, color) {
  state.floats.push({ x, y, text, color: color || '#fff', life: 1 });
}

export function plotAt(state, index) {
  return state.plots[index] || null;
}

export function tillPlot(state, index) {
  const plot = plotAt(state, index);
  if (!plot || plot.tilled) return false;
  plot.tilled = true;
  plot.water = 0;
  addMessage(state, 'Petak dicangkul — siap ditanami.');
  return true;
}

export function plantSeed(state, index, cropId) {
  const plot = plotAt(state, index);
  const crop = CROP_BY_ID[cropId];
  if (!plot || !crop) return false;
  if (!plot.tilled) { addMessage(state, 'Cangkul dulu petaknya sebelum menanam.'); return false; }
  if (plot.crop) { addMessage(state, 'Petak ini sudah ada tanamannya.'); return false; }
  if ((state.seeds[cropId] || 0) <= 0) {
    addMessage(state, `Benih ${crop.name} habis — beli dulu di toko benih.`);
    return false;
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.water = Math.max(plot.water, 30);
  state.totalPlanted += 1;
  addMessage(state, `${crop.name} ditanam. Siram agar tumbuh!`);
  return true;
}

export function waterPlot(state, index) {
  const plot = plotAt(state, index);
  if (!plot || !plot.tilled) { addMessage(state, 'Siram petak yang sudah dicangkul.'); return false; }
  if (plot.water >= 100) { addMessage(state, 'Petak ini sudah basah kuyup.'); return false; }
  plot.water = 100;
  plot.justWatered = 1;
  state.totalWatered += 1;
  return true;
}

export function harvestPlot(state, index) {
  const plot = plotAt(state, index);
  if (!plot || !plot.crop) return 0;
  const crop = CROP_BY_ID[plot.crop];
  if (plot.growth < 1) {
    addMessage(state, `${crop.name} belum matang — tunggu sampai siap panen.`);
    return 0;
  }
  const season = seasonOfDay(state.day);
  const value = harvestValue(crop, season.id);
  state.coins += value;
  state.harvest[plot.crop] += 1;
  state.totalHarvested += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.water = 40;
  addMessage(state, `Panen ${crop.name}! +${value} koin${crop.seasons.includes(season.id) ? ' (bonus musim!)' : ''}.`);
  return value;
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return false;
  if (state.coins < crop.cost) {
    addMessage(state, `Koin kurang untuk benih ${crop.name} (${crop.cost} koin).`);
    return false;
  }
  state.coins -= crop.cost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  addMessage(state, `Beli 1 benih ${crop.name} (${crop.cost} koin).`);
  return true;
}

export function endDay(state) {
  const seasonBefore = seasonOfDay(state.day);
  let grown = 0;
  let ready = 0;
  for (const plot of state.plots) {
    if (!plot.crop) {
      plot.water = Math.max(0, plot.water - 25);
      continue;
    }
    const crop = CROP_BY_ID[plot.crop];
    if (plot.water > 0 && plot.growth < 1) {
      plot.growth = Math.min(1, plot.growth + seasonGrowthFactor(crop, seasonBefore.id) / crop.days);
      grown += 1;
    }
    if (plot.growth >= 1) ready += 1;
    plot.water = Math.max(0, plot.water - 45);
  }
  state.day += 1;
  const seasonAfter = seasonOfDay(state.day);
  if (seasonAfter.id !== seasonBefore.id) {
    addMessage(state, `Musim berganti: ${seasonAfter.name}! Tanaman ${seasonAfter.name === 'Dingin' ? 'yang tidak tahan dingin tumbuh lambat' : 'tumbuh subur'}.`);
  } else {
    addMessage(state, `Hari ${state.day} — ${grown} tanaman tumbuh, ${ready} siap panen.`);
  }
  if (state.day > 28) {
    state.over = true;
    state.won = state.totalHarvested >= 20;
    addMessage(state, state.won
      ? `Panen raya selesai! ${state.totalHarvested} tanaman dipanen. Tamanmu luar biasa!`
      : `Satu tahun berlalu. ${state.totalHarvested} tanaman dipanen — coba lagi musim depan!`);
  }
  return { grown, ready };
}

export function readyCount(state) {
  return state.plots.filter((p) => p.crop && p.growth >= 1).length;
}

export function plantedCount(state) {
  return state.plots.filter((p) => p.crop).length;
}

// Start a fresh year with the same starter garden (used after game over).
export function resetYear(state) {
  const fresh = createGame();
  Object.assign(state, fresh);
}
