// Taman Musim — boot and game loop: state, input, sound, render.
// Opens ?shot=1..4 for staged screenshots; otherwise a fresh starter garden.

import { createGame, tillPlot, plantSeed } from './state.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { createSound } from './audio.js';
import { applyShotPreset, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = createGame();
const sound = createSound(state);
const mouse = createInput(canvas, state, sound);

function starterGarden() {
  // A friendly first morning: a few beds already tilled and sprouting.
  const plan = [[0, 'wortel'], [1, 'tomat'], [6, 'matahari']];
  for (const [index, cropId] of plan) {
    tillPlot(state, index);
    plantSeed(state, index, cropId);
    state.plots[index].growth = 0.2;
    state.plots[index].water = 80;
  }
  tillPlot(state, 2);
  tillPlot(state, 7);
}

const shot = shotFromUrl();
if (shot > 0) {
  applyShotPreset(state, shot);
} else {
  starterGarden();
}

let overAnnounced = false;

function update() {
  // Water drops fall and fade.
  for (const d of state.drops) {
    d.y += d.vy;
    d.life -= 1;
  }
  state.drops = state.drops.filter((d) => d.life > 0 && d.y < 800);
  // Floating texts rise and fade.
  for (const f of state.floats) {
    f.y -= 0.7;
    f.life -= 0.015;
  }
  state.floats = state.floats.filter((f) => f.life > 0);
  // A freshly watered plot keeps its shine briefly.
  for (const plot of state.plots) {
    if (plot.justWatered > 0) plot.justWatered -= 0.01;
  }
  // Celebrate once when the year ends in a win.
  if (state.over && state.won && !overAnnounced) {
    overAnnounced = true;
    sound.win();
  }
}

function frame(t) {
  update();
  render(ctx, state, mouse, t);
  requestAnimationFrame(frame);
}

// Exposed for automated play-testing only (never used by the game itself).
window.__tamanMusim = { state, mouse, canvas };

requestAnimationFrame(frame);
