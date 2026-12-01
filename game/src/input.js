// Taman Musim — mouse and keyboard input: tools, seed shop, beds, End Day.
// Hit-testing mirrors the geometry render.js draws.

import {
  CROPS, PANEL_X, PANEL_W, PANEL_Y, GRID_COLS, GRID_ROWS,
  GRID_X, GRID_Y, PLOT_W, PLOT_H, PLOT_GAP_X, PLOT_GAP_Y,
} from './config.js';
import { plotIndexAt } from './render.js';
import {
  tillPlot, plantSeed, waterPlot, harvestPlot, buySeed, endDay, addFloat,
} from './state.js';

const SHOP_Y = PANEL_Y + 76;
const SHOP_H = 24 + CROPS.length * 30 + 8;
const HARVEST_Y = SHOP_Y + SHOP_H + 10;
const END_DAY_Y = HARVEST_Y + 118 + 10;

function toolButtonAt(x, y) {
  const tools = ['can', 'hoe', 'hand'];
  for (let i = 0; i < tools.length; i += 1) {
    const bx = PANEL_X + 12 + i * 102;
    const by = PANEL_Y + 26;
    if (x >= bx && x <= bx + 94 && y >= by && y <= by + 30) return tools[i];
  }
  return null;
}

function seedRowAt(x, y) {
  if (x < PANEL_X || x > PANEL_X + PANEL_W) return -1;
  for (let i = 0; i < CROPS.length; i += 1) {
    const ry = SHOP_Y + 24 + i * 30;
    if (y >= ry && y <= ry + 30) return i;
  }
  return -1;
}

function endDayAt(x, y) {
  return x >= PANEL_X && x <= PANEL_X + PANEL_W && y >= END_DAY_Y && y <= END_DAY_Y + 52;
}

function plotCenter(index) {
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  return {
    x: GRID_X + col * (PLOT_W + PLOT_GAP_X) + PLOT_W / 2,
    y: GRID_Y + row * (PLOT_H + PLOT_GAP_Y) + PLOT_H / 2,
  };
}

export function createInput(canvas, state, sound) {
  const mouse = { x: 0, y: 0, inside: false };

  function useToolOnPlot(index) {
    const center = plotCenter(index);
    if (state.tool === 'can') {
      if (waterPlot(state, index)) {
        sound.water();
        for (let i = 0; i < 10; i += 1) {
          state.drops.push({
            x: center.x - 30 + Math.random() * 60,
            y: center.y - 50,
            vy: 3 + Math.random() * 2,
            life: 30,
          });
        }
      }
    } else if (state.tool === 'hoe') {
      if (tillPlot(state, index)) sound.dig();
    } else if (state.tool === 'hand') {
      const value = harvestPlot(state, index);
      if (value > 0) {
        sound.harvest();
        addFloat(state, center.x, center.y - 40, `+${value} koin`, '#ffd23e');
      }
    } else if (state.tool === 'seed') {
      if (plantSeed(state, index, state.selectedSeed)) sound.plant();
    }
  }

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    if (state.over) {
      if (endDayAt(x, y)) return;
    }
    const tool = toolButtonAt(x, y);
    if (tool) {
      state.tool = tool;
      sound.click();
      return;
    }
    const seedRow = seedRowAt(x, y);
    if (seedRow >= 0) {
      const crop = CROPS[seedRow];
      if (state.tool === 'seed' && state.selectedSeed === crop.id) {
        if (buySeed(state, crop.id)) sound.buy();
      } else {
        state.tool = 'seed';
        state.selectedSeed = crop.id;
        sound.click();
      }
      return;
    }
    if (endDayAt(x, y)) {
      if (!state.over) {
        endDay(state);
        sound.day();
      }
      return;
    }
    const plot = plotIndexAt(x, y);
    if (plot >= 0) useToolOnPlot(plot);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === '1') { state.tool = 'can'; sound.click(); }
    else if (e.key === '2') { state.tool = 'hoe'; sound.click(); }
    else if (e.key === '3') { state.tool = 'hand'; sound.click(); }
    else if (e.key >= '4' && e.key <= '9') {
      const crop = CROPS[Number(e.key) - 4];
      if (crop) { state.tool = 'seed'; state.selectedSeed = crop.id; sound.click(); }
    } else if (e.key === 'q' || e.key === 'Q') {
      state.tool = 'seed'; state.selectedSeed = CROPS[6].id; sound.click();
    } else if (e.key === 'w' || e.key === 'W') {
      state.tool = 'seed'; state.selectedSeed = CROPS[7].id; sound.click();
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!state.over) { endDay(state); sound.day(); }
    } else if (e.key === 'm' || e.key === 'M') {
      state.muted = !state.muted;
    } else if ((e.key === 'r' || e.key === 'R') && state.over) {
      window.location.reload();
    }
  });

  return mouse;
}
