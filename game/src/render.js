// Taman Musim — canvas renderer: sky, beds, plants, calendar, panels.
// All art is drawn with canvas shapes; no image files, no network.

import {
  CANVAS_W, CANVAS_H, CROPS, CROP_BY_ID, SEASONS, DAYS_PER_SEASON,
  GRID_COLS, GRID_ROWS, GRID_X, GRID_Y, PLOT_W, PLOT_H, PLOT_GAP_X, PLOT_GAP_Y,
  PANEL_X, PANEL_W, PANEL_Y, growthStage, STAGE_NAMES, daysLeft,
} from './config.js';
import { seasonOfDay, dayInSeason, readyCount, plantedCount } from './state.js';

const TOOL_NAMES = { can: 'Penyiram', hoe: 'Cangkul', hand: 'Panen' };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plotRect(index) {
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  return {
    x: GRID_X + col * (PLOT_W + PLOT_GAP_X),
    y: GRID_Y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotIndexAt(x, y) {
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, stage, cx, baseY, t) {
  const h = crop.height * (stage === 1 ? 0.35 : stage === 2 ? 0.6 : stage === 3 ? 0.85 : 1);
  const sway = Math.sin(t / 700 + cx) * 1.5;
  if (stage === 0) {
    // Seeds resting in the soil.
    ctx.fillStyle = '#e8d8a8';
    for (const [dx, dy] of [[-12, -4], [2, -8], [12, -3]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const topY = baseY - h;
  // Stem.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = stage >= 3 ? 4 : 3;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway, baseY - h * 0.55, cx + sway * 1.6, topY + 6);
  ctx.stroke();
  // Leaves along the stem.
  const leafCount = stage === 1 ? 2 : stage === 2 ? 4 : 6;
  for (let i = 0; i < leafCount; i += 1) {
    const ly = baseY - (h * (i + 1)) / (leafCount + 1);
    drawLeaf(ctx, cx, ly, 16, -0.9, crop.leaf);
    drawLeaf(ctx, cx, ly + 4, 16, Math.PI + 0.9, crop.leaf);
  }
  if (stage < 3) return;
  // Fruit / flower at the top, by crop shape.
  const fx = cx + sway * 1.6;
  const fy = topY + 8;
  const fruitR = stage === 3 ? 6 : 9;
  ctx.fillStyle = crop.fruit;
  if (crop.shape === 'flower') {
    ctx.fillStyle = '#ffd23e';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(a) * 11, fy + Math.sin(a) * 11, 6, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath();
    ctx.arc(fx, fy, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.shape === 'root') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(fx - 7, fy - 2);
    ctx.quadraticCurveTo(fx, fy + 16, fx, fy + 18);
    ctx.quadraticCurveTo(fx + 2, fy + 14, fx + 7, fy - 2);
    ctx.closePath();
    ctx.fill();
  } else if (crop.shape === 'corn') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(fx, fy - 4, 7, 13, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(fx - 4, fy - 12);
    ctx.lineTo(fx - 4, fy + 4);
    ctx.moveTo(fx + 3, fy - 12);
    ctx.lineTo(fx + 3, fy + 4);
    ctx.stroke();
  } else if (crop.shape === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(fx, fy + 2, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d97b0f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(fx - 5, fy - 6);
    ctx.quadraticCurveTo(fx - 5, fy + 10, fx - 4, fy + 11);
    ctx.moveTo(fx + 5, fy - 6);
    ctx.quadraticCurveTo(fx + 5, fy + 10, fx + 4, fy + 11);
    ctx.stroke();
  } else if (crop.shape === 'cabbage') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(fx, fy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8fc47a';
    ctx.beginPath();
    ctx.arc(fx - 5, fy - 3, 6, 0, Math.PI * 2);
    ctx.arc(fx + 5, fy - 3, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.shape === 'chili') {
    for (const [dx, dy, rot] of [[-7, 2, 0.5], [6, 0, -0.4], [0, 6, 0.1]]) {
      ctx.save();
      ctx.translate(fx + dx, fy + dy);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    // round fruit: tomat, stroberi.
    const n = crop.shape === 'berry' ? 4 : 3;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2 + 0.5;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 8, fy + Math.sin(a) * 6, fruitR * (crop.shape === 'berry' ? 0.7 : 1), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Sparkles on a ready crop.
  if (stage === 4) {
    ctx.fillStyle = '#fff6b0';
    for (const [dx, dy, s] of [[-16, -14, 3], [14, -20, 2.5], [18, 2, 3]]) {
      const tw = 0.6 + 0.4 * Math.sin(t / 180 + dx);
      ctx.globalAlpha = tw;
      ctx.beginPath();
      ctx.arc(fx + dx, fy + dy, s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function drawPlot(ctx, state, index, t, hoverIndex) {
  const r = plotRect(index);
  const plot = state.plots[index];
  const hovered = hoverIndex === index;
  // Grass base.
  ctx.fillStyle = hovered ? '#8fce6e' : '#79b264';
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  if (hovered) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 14);
    ctx.stroke();
  }
  if (!plot.tilled) {
    // Untilled grass with tufts.
    ctx.strokeStyle = '#4d8a3f';
    ctx.lineWidth = 2;
    for (const [dx, dy] of [[20, 30], [60, 60], [105, 35], [35, 120], [95, 115]]) {
      ctx.beginPath();
      ctx.moveTo(r.x + dx, r.y + dy);
      ctx.lineTo(r.x + dx - 4, r.y + dy - 10);
      ctx.moveTo(r.x + dx, r.y + dy);
      ctx.lineTo(r.x + dx + 4, r.y + dy - 10);
      ctx.stroke();
    }
    ctx.fillStyle = '#5d7a52';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Rumput — cangkul dulu', r.x + r.w / 2, r.y + r.h - 10);
    return;
  }
  // Tilled soil.
  const wet = plot.water > 40;
  ctx.fillStyle = wet ? '#5a3a20' : '#7a5230';
  rr(ctx, r.x + 8, r.y + 14, r.w - 16, r.h - 34, 10);
  ctx.fill();
  ctx.strokeStyle = wet ? '#4a2f1a' : '#5d3d22';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    const fy = r.y + 14 + ((r.h - 34) * i) / 4;
    ctx.beginPath();
    ctx.moveTo(r.x + 14, fy);
    ctx.lineTo(r.x + r.w - 14, fy);
    ctx.stroke();
  }
  if (wet) {
    ctx.fillStyle = 'rgba(90,160,220,0.5)';
    for (const [dx, dy] of [[24, 30], [70, 60], [105, 40], [45, 110]]) {
      ctx.beginPath();
      ctx.arc(r.x + dx, r.y + dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Crop or empty-soil label.
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 42;
  if (plot.crop) {
    const crop = CROP_BY_ID[plot.crop];
    const stage = growthStage(plot.growth);
    drawPlant(ctx, crop, stage, cx, baseY, t);
    ctx.fillStyle = stage === 4 ? '#ffd23e' : '#e8f3df';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stage === 4 ? 'SIAP PANEN!' : `${crop.name.split(' ')[0]} · ${STAGE_NAMES[stage]}`, cx, r.y + r.h - 8);
    if (plot.water <= 0 && plot.growth < 1) {
      ctx.fillStyle = '#ffcf5c';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('KERING — siram!', cx, r.y + 28);
    }
  } else {
    ctx.fillStyle = '#d9c39a';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Petak kosong', cx, r.y + r.h - 8);
  }
}

function drawCalendar(ctx, state) {
  const season = seasonOfDay(state.day);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rr(ctx, 330, 14, 560, 60, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Musim ${season.name} · Hari ${dayInSeason(state.day)} dari ${DAYS_PER_SEASON}`, 344, 32);
  // 28 day cells, 4 season bands.
  const cellW = 18;
  const cellH = 18;
  for (let d = 1; d <= 28; d += 1) {
    const s = SEASONS[Math.floor((d - 1) / DAYS_PER_SEASON) % 4];
    const x = 344 + (d - 1) * (cellW + 1);
    const y = 40;
    ctx.fillStyle = s.color;
    if (d === state.day) {
      ctx.fillStyle = '#fff';
      rr(ctx, x - 1, y - 1, cellW + 2, cellH + 2, 4);
      ctx.fill();
      ctx.fillStyle = s.color;
    }
    rr(ctx, x, y, cellW, cellH, 3);
    ctx.fill();
    if (d === state.day) {
      ctx.fillStyle = '#222';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(d), x + cellW / 2, y + 13);
    }
  }
  ctx.fillStyle = '#dfe9d5';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Kalender musim — 28 hari setahun', 344, 70);
}

function drawTopBar(ctx, state) {
  const season = seasonOfDay(state.day);
  const grad = ctx.createLinearGradient(0, 0, 0, 88);
  grad.addColorStop(0, '#2c4a26');
  grad.addColorStop(1, '#3c6132');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, 88);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 Taman Musim', 24, 38);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#cfe3c2';
  ctx.fillText('Kebun musim — tanam, siram, panen', 24, 60);
  drawCalendar(ctx, state);
  // Coins.
  ctx.fillStyle = '#ffd23e';
  rr(ctx, 920, 16, 150, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#5a3a00';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`🪙 ${state.coins}`, 995, 43);
  // Season badge.
  ctx.fillStyle = season.color;
  rr(ctx, 1088, 16, 168, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`Musim ${season.name}`, 1172, 41);
}

function drawTools(ctx, state) {
  const y = PANEL_Y;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, PANEL_X, y, PANEL_W, 64, 10);
  ctx.fill();
  ctx.fillStyle = '#2c4a26';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ALAT (di tangan)', PANEL_X + 12, y + 18);
  const tools = ['can', 'hoe', 'hand'];
  tools.forEach((tool, i) => {
    const bx = PANEL_X + 12 + i * 102;
    const selected = state.tool === tool;
    ctx.fillStyle = selected ? '#2c7a33' : '#e6eeda';
    rr(ctx, bx, y + 26, 94, 30, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#ffd23e';
      ctx.lineWidth = 2;
      rr(ctx, bx, y + 26, 94, 30, 8);
      ctx.stroke();
    }
    ctx.fillStyle = selected ? '#fff' : '#2c4a26';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${i + 1} · ${TOOL_NAMES[tool]}`, bx + 47, y + 46);
  });
}

function drawSeedShop(ctx, state) {
  const y = PANEL_Y + 76;
  const rowH = 30;
  const h = 24 + CROPS.length * rowH + 8;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, PANEL_X, y, PANEL_W, h, 10);
  ctx.fill();
  ctx.fillStyle = '#2c4a26';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TOKO BENIH — klik: pilih, klik lagi: beli', PANEL_X + 12, y + 18);
  const KEYS = ['4', '5', '6', '7', '8', '9', 'Q', 'W'];
  CROPS.forEach((crop, i) => {
    const ry = y + 24 + i * rowH;
    const selected = state.tool === 'seed' && state.selectedSeed === crop.id;
    if (selected) {
      ctx.fillStyle = '#fff3c4';
      rr(ctx, PANEL_X + 6, ry - 2, PANEL_W - 12, rowH - 2, 6);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(PANEL_X + 22, ry + 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${KEYS[i]} ${crop.name}`, PANEL_X + 36, ry + 17);
    ctx.textAlign = 'right';
    ctx.fillStyle = state.seeds[crop.id] > 0 ? '#2c7a33' : '#b3261e';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`×${state.seeds[crop.id] || 0}`, PANEL_X + PANEL_W - 78, ry + 17);
    ctx.fillStyle = '#7a5a00';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${crop.cost} koin`, PANEL_X + PANEL_W - 14, ry + 17);
  });
  return y + h;
}

function drawHarvest(ctx, state, y) {
  const h = 118;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, PANEL_X, y, PANEL_W, h, 10);
  ctx.fill();
  ctx.fillStyle = '#2c4a26';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`PANEN — total ${state.totalHarvested} tanaman`, PANEL_X + 12, y + 18);
  CROPS.forEach((crop, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cx = PANEL_X + 20 + col * 78;
    const cy = y + 44 + row * 38;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`×${state.harvest[crop.id] || 0}`, cx + 12, cy + 4);
    ctx.fillStyle = '#666';
    ctx.font = '10px sans-serif';
    ctx.fillText(crop.name.split(' ')[0], cx - 8, cy + 18);
  });
  return y + h;
}

function drawEndDay(ctx, state, y) {
  const ready = readyCount(state);
  ctx.fillStyle = ready > 0 ? '#e07b39' : '#2c7a33';
  rr(ctx, PANEL_X, y, PANEL_W, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`☀ Akhiri Hari ${state.day} (Spasi)`, PANEL_X + PANEL_W / 2, y + 33);
  ctx.fillStyle = '#333';
  ctx.font = '12px sans-serif';
  ctx.fillText(
    `${plantedCount(state)} tanaman di kebun · ${ready} siap panen · target: 20 panen`,
    PANEL_X + PANEL_W / 2, y + 72,
  );
  return y + 84;
}

function drawMessages(ctx, state, y) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  rr(ctx, PANEL_X, y, PANEL_W, 96, 10);
  ctx.fill();
  ctx.fillStyle = '#eaf3e2';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  const maxW = PANEL_W - 26;
  state.messages.slice(0, 4).forEach((m, i) => {
    let text = `• ${m}`;
    while (ctx.measureText(text).width > maxW && text.length > 4) {
      text = `${text.slice(0, -4)}…`;
    }
    ctx.fillText(text, PANEL_X + 12, y + 20 + i * 20);
  });
}

function drawCursorTool(ctx, state, mouse) {
  if (!mouse.inside) return;
  const { x, y } = mouse;
  ctx.save();
  if (state.tool === 'can') {
    // Watering can in hand.
    ctx.translate(x, y);
    ctx.fillStyle = '#3f7fbf';
    rr(ctx, -14, -12, 26, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#2c5f8f';
    ctx.fillRect(-16, -6, 6, 10);
    ctx.beginPath();
    ctx.moveTo(12, -8);
    ctx.lineTo(26, 2);
    ctx.lineTo(22, 6);
    ctx.lineTo(10, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7fb6e8';
    ctx.beginPath();
    ctx.arc(-1, -14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Penyiram', 4, 26);
  } else if (state.tool === 'hoe') {
    ctx.translate(x, y);
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.lineTo(10, -10);
    ctx.stroke();
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath();
    ctx.moveTo(10, -10);
    ctx.lineTo(22, -2);
    ctx.lineTo(16, 4);
    ctx.lineTo(6, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Cangkul', 4, 26);
  } else if (state.tool === 'hand') {
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b07e';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(x - 9 + i * 6, y - 11, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Panen', x + 12, y + 20);
  } else if (state.tool === 'seed') {
    const crop = CROP_BY_ID[state.selectedSeed];
    ctx.fillStyle = '#c9a25e';
    rr(ctx, x - 12, y - 14, 24, 26, 4);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x, y - 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Benih ${crop.name}`, x + 12, y + 20);
  }
  ctx.restore();
}

export function render(ctx, state, mouse, t) {
  const season = seasonOfDay(state.day);
  // Sky-to-grass background.
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(0.12, '#a5d68a');
  grad.addColorStop(1, '#5d9a4a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Decorative fence along the bottom of the garden.
  ctx.fillStyle = '#8a6a42';
  for (let x = 20; x < 920; x += 46) {
    ctx.fillRect(x, 668, 8, 46);
  }
  ctx.fillRect(16, 682, 900, 6);
  ctx.fillRect(16, 700, 900, 6);

  drawTopBar(ctx, state);
  // Garden label.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Kebunmu — klik petak untuk memakai alat', GRID_X, GRID_Y - 12);
  ctx.fillStyle = '#eaf3e2';
  ctx.font = '12px sans-serif';
  ctx.fillText(`Hari ${state.day} · ${season.name} · ${plantedCount(state)} tanaman tumbuh`, GRID_X + 420, GRID_Y - 12);

  const hoverIndex = mouse.inside ? plotIndexAt(mouse.x, mouse.y) : -1;
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i += 1) {
    drawPlot(ctx, state, i, t, hoverIndex);
  }
  // Hover tooltip: what grows here and how long until harvest.
  if (hoverIndex >= 0) {
    const plot = state.plots[hoverIndex];
    const r = plotRect(hoverIndex);
    let tip;
    if (plot.crop) {
      const crop = CROP_BY_ID[plot.crop];
      tip = plot.growth >= 1
        ? `${crop.name} — siap panen!`
        : `${crop.name} — ${daysLeft(crop, plot.growth)} hari lagi · ${plot.water > 0 ? 'sudah disiram' : 'belum disiram'}`;
    } else if (plot.tilled) {
      tip = 'Petak kosong — pilih benih lalu klik di sini';
    } else {
      tip = 'Rumput liar — cangkul dengan alat Cangkul (2)';
    }
    ctx.font = 'bold 13px sans-serif';
    const tw = ctx.measureText(tip).width + 20;
    const tx = Math.min(Math.max(r.x, 24), CANVAS_W - tw - 24);
    // Row-0 plots sit just under the garden header, so their tooltip goes
    // below the plot instead of above it.
    const ty = r.y < 200 ? r.y + r.h + 6 : r.y - 30;
    ctx.fillStyle = 'rgba(20,30,16,0.9)';
    rr(ctx, tx, ty, tw, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.fillText(tip, tx + 10, ty + 17);
  }

  // Bottom strip under the beds: objective + tip.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  rr(ctx, GRID_X, 736, 878, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    state.over
      ? (state.won ? '🏆 Panen raya berhasil! Tamanmu jadi kebun terbaik musim ini.' : 'Tahun kebun selesai — tekan R untuk musim baru.')
      : `Tujuan: panen 20 tanaman sebelum tahun berakhir (Hari 28). Sudah ${state.totalHarvested}/20.`,
    GRID_X + 14, 753,
  );
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '12px sans-serif';
  ctx.fillText(
    'Tips: tanam sesuai musim — tanaman yang sedang musimnya tumbuh 25% lebih cepat dan panennya dibayar 1,5×.',
    GRID_X + 14, 772,
  );

  // Right panel.
  drawTools(ctx, state);
  const afterShop = drawSeedShop(ctx, state);
  const afterHarvest = drawHarvest(ctx, state, afterShop + 10);
  const afterEnd = drawEndDay(ctx, state, afterHarvest + 10);
  drawMessages(ctx, state, afterEnd + 6);

  // Water drops.
  for (const d of state.drops) {
    ctx.fillStyle = 'rgba(90,160,255,0.9)';
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Floating +coin texts.
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  drawCursorTool(ctx, state, mouse);
}
