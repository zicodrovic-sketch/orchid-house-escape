// Rendering the glasshouse: one moonlit Victorian orchid house in a single
// frame — teal glass, amber lamps, rain, orchid benches, the watering chart
// in plain sight, and the heavy door with its three locks on the right.
// Everything is drawn with canvas paths; there are no image assets.
import { G, W, H, ITEMS, objectiveText, locksOpen, formatClock, elapsedSeconds } from './state.js';

export const LAYOUT = {
  chart: { x: 838, y: 108, w: 138, h: 196 },
  safe: { x: 852, y: 428, w: 132, h: 142 },
  door: { x: 1032, y: 96, w: 216, h: 552 },
  keypad: { x: 1000, y: 292, w: 58, h: 128 },
  padlock: { x: 1108, y: 352, w: 66, h: 84 },
  drawer: { x: 96, y: 540, w: 300, h: 74 },
  leaves: { x: 452, y: 330, w: 360, h: 180 },
  pot: { x: 676, y: 552, w: 104, h: 96 },
  cat: { x: 196, y: 594, w: 130, h: 52 },
  benchLeft: { x: 44, y: 470, w: 396, h: 150 },
  benchRight: { x: 452, y: 470, w: 368, h: 150 },
  inventoryY: 648,
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align = 'left', font = 'Georgia, serif', weight = '') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function glow(ctx, x, y, radius, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// Deterministic pseudo-random for stable plant/rain placement.
function seeded(n) { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

// --- The glasshouse shell --------------------------------------------------

function drawGlassWall(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 648);
  sky.addColorStop(0, G.screen === 'win' ? '#2a4a6b' : '#06222e');
  sky.addColorStop(0.55, G.screen === 'win' ? '#7a6a7d' : '#0a3442');
  sky.addColorStop(1, '#0d3d3a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 648);

  // Moon behind the arch, with a halo through wet glass.
  glow(ctx, 300, 150, 190, 'rgba(190,225,255,0.20)');
  ctx.fillStyle = '#e8f2f8';
  ctx.beginPath(); ctx.arc(300, 150, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160,190,210,0.5)';
  ctx.beginPath(); ctx.arc(288, 140, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(312, 162, 5, 0, Math.PI * 2); ctx.fill();

  // Distant garden silhouettes: hedges, a fountain, bare trees.
  ctx.fillStyle = 'rgba(4,26,30,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  for (let x = 0; x <= 1000; x += 50) ctx.lineTo(x, 440 - seeded(x) * 46);
  ctx.lineTo(1000, 648); ctx.lineTo(0, 648); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(4,26,30,0.9)'; ctx.lineWidth = 5;
  for (const tx of [120, 620, 760]) {
    ctx.beginPath(); ctx.moveTo(tx, 470); ctx.lineTo(tx + 6, 360);
    ctx.moveTo(tx + 4, 400); ctx.lineTo(tx - 34, 348);
    ctx.moveTo(tx + 5, 385); ctx.lineTo(tx + 44, 330);
    ctx.moveTo(tx + 6, 365); ctx.lineTo(tx - 12, 310);
    ctx.stroke();
  }

  // Arched window frame + mullions (left two-thirds of the room).
  ctx.strokeStyle = '#123f3a'; ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(56, 648); ctx.lineTo(56, 250);
  ctx.quadraticCurveTo(56, 62, 430, 62);
  ctx.quadraticCurveTo(804, 62, 804, 250);
  ctx.lineTo(804, 648);
  ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(18,63,58,0.9)';
  for (const x of [180, 304, 430, 556, 680]) {
    ctx.beginPath(); ctx.moveTo(x, 648); ctx.lineTo(x, x === 430 ? 66 : 110); ctx.stroke();
  }
  for (const y of [250, 380, 510]) {
    ctx.beginPath(); ctx.moveTo(56, y); ctx.lineTo(804, y); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(430, 250, 188, Math.PI, 0); ctx.stroke();
  // Pane sheen.
  const sheen = ctx.createLinearGradient(0, 0, 820, 648);
  sheen.addColorStop(0, 'rgba(150,220,235,0.10)');
  sheen.addColorStop(0.4, 'rgba(150,220,235,0.015)');
  sheen.addColorStop(0.75, 'rgba(255,190,110,0.05)');
  ctx.fillStyle = sheen; ctx.fillRect(56, 56, 748, 592);

  // Rain streaks crawling down the glass.
  ctx.strokeStyle = 'rgba(190,230,245,0.35)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 90; i++) {
    const x = 66 + seeded(i * 3) * 728;
    const speed = 26 + seeded(i * 7) * 60;
    const y = 70 + ((seeded(i * 11) * 560 + t * speed) % 560);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 2, y + 13 + seeded(i) * 16); ctx.stroke();
    ctx.fillStyle = 'rgba(210,240,255,0.5)';
    ctx.beginPath(); ctx.arc(x - 2, y + 15 + seeded(i) * 16, 1.7, 0, Math.PI * 2); ctx.fill();
  }

  // Right wall: warm plaster + wainscot where chart, safe and door live.
  const wall = ctx.createLinearGradient(804, 0, 1280, 0);
  wall.addColorStop(0, '#173d3c'); wall.addColorStop(1, '#0e2c30');
  ctx.fillStyle = wall; ctx.fillRect(804, 0, 476, 648);
  ctx.fillStyle = '#0a2426'; ctx.fillRect(804, 520, 476, 128);
  ctx.fillStyle = '#1d4a44'; ctx.fillRect(804, 514, 476, 8);
  for (let x = 830; x < 1280; x += 74) { ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(x, 528, 56, 106); }
}

function drawFloor(ctx, t) {
  const floor = ctx.createLinearGradient(0, 596, 0, 648);
  floor.addColorStop(0, '#14403c'); floor.addColorStop(1, '#081f22');
  ctx.fillStyle = floor; ctx.fillRect(0, 596, W, 52);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let x = -80; x < W; x += 92) { ctx.beginPath(); ctx.moveTo(x, 648); ctx.lineTo(x + 40, 596); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 622); ctx.lineTo(W, 622); ctx.stroke();
  // Puddle reflections of the lamps.
  for (const [x, w] of [[210, 150], [560, 190], [905, 120]]) {
    const g = ctx.createRadialGradient(x, 632, 2, x, 632, w / 2);
    g.addColorStop(0, 'rgba(255,196,110,0.34)');
    g.addColorStop(0.6, 'rgba(120,210,220,0.13)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, 632, w / 2, 11 + Math.sin(t * 2 + x) * 1.2, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// --- Plants ----------------------------------------------------------------

const ORCHID_COLORS = ['#f2a7c3', '#e88bb0', '#f6c6d9', '#c99be0', '#f4e3b2', '#ef9a8a'];

export function drawOrchid(ctx, x, y, scale, seed, uvNumber = null) {
  // Broad leaves.
  for (let i = 0; i < 5; i++) {
    const ang = -Math.PI / 2 + (i - 2) * 0.52 + (seeded(seed + i) - 0.5) * 0.2;
    const len = (46 + seeded(seed + i * 3) * 26) * scale;
    const tipX = x + Math.cos(ang) * len, tipY = y + Math.sin(ang) * len + 14 * scale;
    ctx.fillStyle = i % 2 ? '#1e6b4a' : '#27855c';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(ang - 0.32) * len * 0.6, y + Math.sin(ang - 0.32) * len * 0.6, tipX, tipY);
    ctx.quadraticCurveTo(x + Math.cos(ang + 0.32) * len * 0.6, y + Math.sin(ang + 0.32) * len * 0.6, x, y);
    ctx.fill();
    ctx.strokeStyle = 'rgba(190,255,215,0.25)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo((x + tipX) / 2, (y + tipY) / 2 - 4, tipX, tipY); ctx.stroke();
  }
  // Arching flower stem with blooms.
  const lean = (seeded(seed * 5) - 0.5) * 60 * scale;
  ctx.strokeStyle = '#2c7a52'; ctx.lineWidth = 3 * scale;
  ctx.beginPath(); ctx.moveTo(x, y - 6 * scale);
  ctx.quadraticCurveTo(x + lean * 0.3, y - 78 * scale, x + lean, y - 104 * scale); ctx.stroke();
  const color = ORCHID_COLORS[Math.floor(seeded(seed * 9) * ORCHID_COLORS.length)];
  for (let i = 0; i < 4; i++) {
    const fx = x + lean * (0.45 + i * 0.18), fy = y - (66 + i * 13) * scale;
    drawBlossom(ctx, fx, fy, (10 - i * 1.1) * scale, color);
  }
  if (uvNumber) {
    glow(ctx, x + 6, y - 34 * scale, 44 * scale, 'rgba(150,90,255,0.35)');
    text(ctx, uvNumber, x + 6, y - 34 * scale, 40 * scale, '#d9b8ff', 'center', 'Georgia, serif', 'bold');
  }
}

function drawBlossom(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.42, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3c9';
  ctx.beginPath(); ctx.arc(x, y, r * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b83a6e';
  ctx.beginPath(); ctx.arc(x, y + r * 0.1, r * 0.17, 0, Math.PI * 2); ctx.fill();
}

export function drawPot(ctx, x, y, w, h, color = '#b4663f') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w * 0.86, y + h); ctx.lineTo(x + w * 0.14, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fillRect(x + w * 0.12, y + 4, w * 0.14, h - 10);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x + w * 0.72, y + 4, w * 0.16, h - 10);
  rr(ctx, x - 4, y - 9, w + 8, 13, 4); ctx.fillStyle = color; ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; rr(ctx, x - 4, y + 1, w + 8, 4, 2); ctx.fill();
  ctx.fillStyle = '#2c1d12'; ctx.beginPath(); ctx.ellipse(x + w / 2, y - 8, w * 0.44, 5, 0, 0, Math.PI * 2); ctx.fill();
}

function plantLabel(ctx, x, y, label) {
  ctx.strokeStyle = '#cbb98a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 16); ctx.stroke();
  rr(ctx, x - 34, y - 34, 68, 19, 3);
  ctx.fillStyle = '#efe3c2'; ctx.fill();
  text(ctx, label, x, y - 24, 10.5, '#4a3a1e', 'center', 'Georgia, serif', 'italic');
}

function drawBench(ctx, bench, t, withDrawer) {
  const { x, y, w } = bench;
  // Slatted wooden bench top.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 ? '#5d4126' : '#6d4c2c';
    ctx.fillRect(x, y + i * 13, w, 11);
  }
  ctx.fillStyle = 'rgba(255,205,140,0.16)'; ctx.fillRect(x, y, w, 3);
  // Legs + lower shelf with spare pots and a watering can.
  ctx.fillStyle = '#46301b';
  ctx.fillRect(x + 14, y + 39, 14, 104); ctx.fillRect(x + w - 28, y + 39, 14, 104);
  ctx.fillRect(x + 8, y + 112, w - 16, 9);
  drawPot(ctx, x + w - 92, y + 84, 40, 30, '#8a5a3c');
  drawPot(ctx, x + w - 140, y + 90, 34, 24, '#7c6a4a');
  // Watering can.
  const cx = x + 58, cy = y + 112;
  ctx.fillStyle = '#3f7d78';
  rr(ctx, cx - 22, cy - 34, 44, 34, 6); ctx.fill();
  ctx.strokeStyle = '#3f7d78'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx + 18, cy - 26); ctx.lineTo(cx + 48, cy - 44); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy - 36, 15, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#57a39c'; ctx.beginPath(); ctx.arc(cx + 50, cy - 45, 7, 0, Math.PI * 2); ctx.fill();

  if (withDrawer) drawDrawerFront(ctx);
}

function drawDrawerFront(ctx) {
  const d = LAYOUT.drawer;
  rr(ctx, d.x, d.y, d.w, d.h, 6);
  ctx.fillStyle = G.drawerOpen ? '#2c1e10' : '#54391f'; ctx.fill();
  ctx.strokeStyle = '#2e1f10'; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, d.x + 12, d.y + 10, d.w - 24, d.h - 20, 4);
  ctx.strokeStyle = 'rgba(255,214,150,0.28)'; ctx.lineWidth = 2; ctx.stroke();
  if (G.drawerOpen) {
    // Open drawer box sliding toward the viewer, contents hinted.
    ctx.fillStyle = '#6d4c2c'; ctx.fillRect(d.x + 8, d.y + d.h - 6, d.w - 16, 16);
    ctx.fillStyle = '#3a2a16'; ctx.fillRect(d.x + 16, d.y + 12, d.w - 32, 34);
    text(ctx, 'drawer open — click to look inside', d.x + d.w / 2, d.y + 30, 15, '#e8d9ae', 'center', 'Georgia, serif', 'italic');
  } else {
    // Brass lock plate + handle.
    rr(ctx, d.x + d.w / 2 - 17, d.y + 12, 34, 40, 6);
    ctx.fillStyle = '#c9a24a'; ctx.fill();
    ctx.strokeStyle = '#7a5c1c'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#3a2a08';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 27, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(d.x + d.w / 2 - 2.5, d.y + 27, 5, 11);
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 58, 15, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    text(ctx, 'POTTING DRAWER', d.x + 74, d.y + 32, 13, '#d9c491', 'center', 'Georgia, serif', 'bold');
  }
}

function drawBenchesAndPlants(ctx, t) {
  drawBench(ctx, LAYOUT.benchLeft, t, true);
  drawBench(ctx, LAYOUT.benchRight, t, false);
  // Left bench orchids.
  const leftPlants = [[110, 'Phalaenopsis'], [215, 'Vanda ‘Rain’'], [322, 'Cattleya']];
  leftPlants.forEach(([x, label], i) => {
    drawPot(ctx, x - 30, 428, 60, 44, i === 1 ? '#7c6a8a' : '#b4663f');
    drawOrchid(ctx, x, 424, 0.92, 10 + i * 7);
    plantLabel(ctx, x + 38, 462, label);
  });
  // Right bench: the three UV leaves live here, marked I II III.
  const uvNumbers = ['2', '8', '5'];
  const numerals = ['I', 'II', 'III'];
  [520, 640, 758].forEach((x, i) => {
    drawPot(ctx, x - 32, 426, 64, 46, ['#b4663f', '#4a7d74', '#96604a'][i]);
    drawOrchid(ctx, x, 422, 1.0, 40 + i * 11, G.uvOn ? uvNumbers[i] : null);
    plantLabel(ctx, x + 40, 460, 'Leaf ' + numerals[i]);
    if (G.uvOn) {
      text(ctx, numerals[i], x + 6, 372, 17, '#c9a2ff', 'center', 'Georgia, serif', 'bold');
    }
  });
  // Hanging baskets from the arch.
  for (const [x, y] of [[150, 210], [700, 196]]) {
    ctx.strokeStyle = 'rgba(20,50,45,0.9)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, 84); ctx.lineTo(x, y); ctx.stroke();
    drawPot(ctx, x - 34, y, 68, 34, '#6d5136');
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * 0.14);
      ctx.strokeStyle = '#2c7a52'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * 52, y + Math.sin(a) * 26, x + Math.cos(a) * 62, y + 44 + seeded(i + x) * 30);
      ctx.stroke();
    }
    drawBlossom(ctx, x - 20, y - 12, 9, '#f2a7c3');
    drawBlossom(ctx, x + 16, y - 18, 8, '#c99be0');
  }
  // Ferns and tools on the floor line.
  for (const x of [60, 848]) {
    drawPot(ctx, x, 596, 56, 50, '#8a5a3c');
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + (i - 3.5) * 0.34;
      ctx.strokeStyle = i % 2 ? '#256b4a' : '#2f8a5e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + 28, 596);
      ctx.quadraticCurveTo(x + 28 + Math.cos(a) * 44, 596 + Math.sin(a) * 52, x + 28 + Math.cos(a) * 66, 596 + Math.sin(a) * 66 + 22);
      ctx.stroke();
    }
  }
}

function drawLamps(ctx, t) {
  for (const [x, y] of [[250, 128], [560, 104], [915, 84]]) {
    ctx.strokeStyle = '#10201e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - 26); ctx.stroke();
    const flicker = 0.92 + Math.sin(t * 7 + x) * 0.04 + Math.sin(t * 23 + x * 2) * 0.03;
    glow(ctx, x, y, 150 * flicker, 'rgba(255,186,92,0.30)');
    ctx.fillStyle = '#2c2114';
    ctx.beginPath(); ctx.moveTo(x - 30, y - 4); ctx.lineTo(x + 30, y - 4); ctx.lineTo(x + 13, y - 30); ctx.lineTo(x - 13, y - 30); ctx.closePath(); ctx.fill();
    const bulb = ctx.createRadialGradient(x, y + 6, 1, x, y + 6, 17);
    bulb.addColorStop(0, '#fff6d8'); bulb.addColorStop(0.55, '#ffc46b'); bulb.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = bulb;
    ctx.beginPath(); ctx.arc(x, y + 6, 17, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCat(ctx, t) {
  const { x, y } = LAYOUT.cat;
  const breathe = Math.sin(t * 1.6) * 1.6;
  // Woven rug.
  ctx.fillStyle = '#5d2f38';
  ctx.beginPath(); ctx.ellipse(x + 62, y + 44, 86, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x + 62, y + 44, 74, 11, 0, 0, Math.PI * 2); ctx.stroke();
  // Curled sleeping cat silhouette.
  ctx.fillStyle = '#26363f';
  ctx.beginPath(); ctx.ellipse(x + 58, y + 30 + breathe * 0.3, 52, 21 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 104, y + 24 + breathe * 0.3, 17, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); // ears
  ctx.moveTo(x + 92, y + 12); ctx.lineTo(x + 96, y - 2); ctx.lineTo(x + 104, y + 9);
  ctx.moveTo(x + 108, y + 9); ctx.lineTo(x + 116, y - 3); ctx.lineTo(x + 120, y + 12);
  ctx.fill();
  ctx.strokeStyle = '#26363f'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + 58, y + 30, 50, 0.25 * Math.PI, 0.78 * Math.PI); ctx.stroke(); // tail wrap
  ctx.lineCap = 'butt';
  ctx.strokeStyle = 'rgba(255,205,140,0.55)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x + 104, y + 24, 17, -0.9, 0.4); ctx.stroke(); // moonlit rim
  if (!G.catWoken) {
    const zz = (t * 0.35) % 1;
    ctx.globalAlpha = 1 - zz;
    text(ctx, 'z', x + 126 + zz * 12, y + 2 - zz * 26, 15 + zz * 8, '#bfe3ea', 'center', 'Georgia, serif', 'italic');
    ctx.globalAlpha = 1;
  }
}

// --- Chart, safe, door -----------------------------------------------------

export function drawChartPoster(ctx, x, y, w, h, detailed) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  rr(ctx, x, y, w, h, 5);
  ctx.fillStyle = '#f3e9cd'; ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#8a6f3c'; ctx.lineWidth = 2.5; rr(ctx, x, y, w, h, 5); ctx.stroke();
  ctx.fillStyle = '#7a2e3a'; ctx.fillRect(x, y, w, h * 0.13);
  text(ctx, 'WATERING CHART', x + w / 2, y + h * 0.066, detailed ? 25 : 11.5, '#f7ead0', 'center', 'Georgia, serif', 'bold');
  const rows = [
    ['Phalaenopsis', 'Mon', 3, false],
    ['Vanda ‘Rain’', 'Mon', 4, true],
    ['Cattleya', 'Wed', 2, false],
    ['Dendrobium', 'Wed', 1, true],
    ['Oncidium', 'Fri', 5, false],
    ['Miltonia', 'Fri', 7, true],
  ];
  const rowH = (h * 0.78) / rows.length;
  rows.forEach(([name, day, drops, starred], i) => {
    const ry = y + h * 0.17 + i * rowH;
    if (starred) { ctx.fillStyle = 'rgba(201,162,74,0.22)'; ctx.fillRect(x + 4, ry - rowH * 0.42, w - 8, rowH * 0.86); }
    text(ctx, (starred ? '★ ' : '') + name, x + w * 0.05, ry, detailed ? 19 : 10, starred ? '#6b4a08' : '#4a3a1e', 'left', 'Georgia, serif', starred ? 'bold' : '');
    text(ctx, day, x + w * (detailed ? 0.585 : 0.545), ry, detailed ? 17 : 9.5, '#7a6a44', 'center', 'Georgia, serif', 'italic');
    for (let d = 0; d < drops; d++) {
      const dx = x + w * (detailed ? 0.685 : 0.635) + d * (detailed ? 17 : 7.4);
      ctx.fillStyle = starred ? '#1c7fa8' : 'rgba(60,140,175,0.55)';
      ctx.beginPath();
      ctx.moveTo(dx, ry - (detailed ? 9 : 5.5));
      ctx.quadraticCurveTo(dx + (detailed ? 6 : 3.6), ry + 2, dx, ry + (detailed ? 8 : 5));
      ctx.quadraticCurveTo(dx - (detailed ? 6 : 3.6), ry + 2, dx, ry - (detailed ? 9 : 5.5));
      ctx.fill();
    }
  });
  text(ctx, detailed ? '★ = prize orchids — water exactly as shown' : '★ prize orchids', x + w / 2, y + h * 0.965, detailed ? 16 : 10, '#7a2e3a', 'center', 'Georgia, serif', 'italic');
  // Brass pins.
  for (const px of [x + 12, x + w - 12]) {
    ctx.fillStyle = '#c9a24a'; ctx.beginPath(); ctx.arc(px, y + 10, 4.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawSafe(ctx, t) {
  const s = LAYOUT.safe;
  // Pedestal stand.
  ctx.fillStyle = '#3c2a16'; ctx.fillRect(s.x + 8, s.y + s.h, s.w - 16, 10);
  ctx.fillRect(s.x + 18, s.y + s.h + 10, 12, 62); ctx.fillRect(s.x + s.w - 30, s.y + s.h + 10, 12, 62);
  // Brass body.
  const body = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h);
  body.addColorStop(0, '#8a6a2c'); body.addColorStop(0.45, '#c9a24a'); body.addColorStop(1, '#77571f');
  rr(ctx, s.x, s.y, s.w, s.h, 12); ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = '#4a360e'; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, s.x + 10, s.y + 10, s.w - 20, s.h - 20, 9);
  ctx.strokeStyle = 'rgba(58,42,8,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  if (G.locks.dial) {
    // Door swung open, green velvet interior.
    rr(ctx, s.x + 14, s.y + 14, s.w - 28, s.h - 28, 8);
    ctx.fillStyle = '#123d2c'; ctx.fill();
    text(ctx, 'OPEN', s.x + s.w / 2, s.y + 38, 17, '#9fe8bb', 'center', 'Georgia, serif', 'bold');
    text(ctx, 'velvet, empty', s.x + s.w / 2, s.y + 64, 13, '#cfe8d4', 'center', 'Georgia, serif', 'italic');
    drawItemIcon(ctx, 'brassKey', s.x + s.w / 2, s.y + 102, 0.8, 0.35);
  } else {
    // Combination dial.
    const cx = s.x + s.w / 2, cy = s.y + 58;
    ctx.fillStyle = '#2c2110'; ctx.beginPath(); ctx.arc(cx, cy, 37, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8c97a'; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      text(ctx, String(i), cx + Math.cos(a) * 27, cy + Math.sin(a) * 27, 12.5, '#e8d9ae', 'center', 'Georgia, serif', 'bold');
    }
    const needleA = (G.dialDigits[0] / 10) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#ffdf8a'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(needleA) * 21, cy + Math.sin(needleA) * 21); ctx.stroke();
    ctx.fillStyle = '#e8c97a'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, G.dialDigits.join(' · '), cx, s.y + 116, 21, '#2c2110', 'center', 'Georgia, serif', 'bold');
    text(ctx, 'DIAL SAFE', cx, s.y + 134, 11.5, 'rgba(44,33,16,0.8)', 'center', 'Georgia, serif', 'bold');
  }
  // Corner rivets.
  ctx.fillStyle = '#5d4517';
  for (const [rx, ry] of [[16, 16], [s.w - 16, 16], [16, s.h - 16], [s.w - 16, s.h - 16]]) {
    ctx.beginPath(); ctx.arc(s.x + rx, s.y + ry, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawDoor(ctx, t) {
  const d = LAYOUT.door;
  const open = G.doorAnim;
  // Dawn garden revealed behind the opening door.
  if (open > 0.01) {
    const dawn = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
    dawn.addColorStop(0, '#ffd9a0'); dawn.addColorStop(0.5, '#ffb37a'); dawn.addColorStop(1, '#7fae6b');
    ctx.fillStyle = dawn; ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(d.x + d.w * 0.62, d.y + 190, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(70,110,60,0.9)';
    ctx.beginPath(); ctx.moveTo(d.x, d.y + d.h);
    ctx.quadraticCurveTo(d.x + 60, d.y + 380, d.x + 130, d.y + 440);
    ctx.quadraticCurveTo(d.x + 190, d.y + 400, d.x + d.w, d.y + 450);
    ctx.lineTo(d.x + d.w, d.y + d.h); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 26; i++) {
      drawBlossom(ctx, d.x + 14 + seeded(i * 3) * (d.w - 28), d.y + 430 + seeded(i * 7) * 105, 6 + seeded(i) * 5, ORCHID_COLORS[i % 6]);
    }
  }
  // Stone frame + arch.
  ctx.strokeStyle = '#274b47'; ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(d.x - 6, d.y + d.h); ctx.lineTo(d.x - 6, d.y + 70);
  ctx.quadraticCurveTo(d.x - 6, d.y - 14, d.x + d.w / 2, d.y - 14);
  ctx.quadraticCurveTo(d.x + d.w + 6, d.y - 14, d.x + d.w + 6, d.y + 70);
  ctx.lineTo(d.x + d.w + 6, d.y + d.h);
  ctx.stroke();
  text(ctx, '· OUT BEFORE DAWN ·', d.x + d.w / 2, d.y - 30, 15, '#c9d8c2', 'center', 'Georgia, serif', 'bold');

  // The door leaf itself, swinging on its right hinge as doorAnim grows.
  const swing = open * 0.92;
  const leafW = d.w * (1 - swing * 0.82);
  const leafX = d.x + d.w - leafW;
  const wood = ctx.createLinearGradient(leafX, 0, leafX + leafW, 0);
  wood.addColorStop(0, '#4a2f1a'); wood.addColorStop(0.5, '#64401f'); wood.addColorStop(1, '#3d2713');
  ctx.fillStyle = wood; ctx.fillRect(leafX, d.y, leafW, d.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    const px = leafX + (leafW / 5) * i;
    ctx.beginPath(); ctx.moveTo(px, d.y); ctx.lineTo(px, d.y + d.h); ctx.stroke();
  }
  // Recessed panels + iron bands.
  if (open < 0.4) {
    for (const py of [d.y + 36, d.y + 236, d.y + 436]) {
      rr(ctx, leafX + 22, py, leafW - 44, 150, 8);
      ctx.strokeStyle = 'rgba(255,205,140,0.22)'; ctx.lineWidth = 3; ctx.stroke();
      rr(ctx, leafX + 32, py + 10, leafW - 64, 130, 6);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    }
  }
  ctx.fillStyle = '#1c2428';
  ctx.fillRect(leafX, d.y + 120, leafW, 15);
  ctx.fillRect(leafX, d.y + d.h - 135, leafW, 15);
  ctx.fillStyle = '#39464d';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(leafX + 18 + i * (leafW - 36) / 5, d.y + 127, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(leafX + 18 + i * (leafW - 36) / 5, d.y + d.h - 128, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Ring handle.
  ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(leafX + 40, d.y + 300, 19, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a6a2c'; ctx.beginPath(); ctx.arc(leafX + 40, d.y + 278, 9, 0, Math.PI * 2); ctx.fill();

  if (open < 0.25) drawChainAndPadlock(ctx, t);
  drawKeypadUnit(ctx, t);
}

function drawChainAndPadlock(ctx, t) {
  const d = LAYOUT.door;
  const sag = G.locks.chain ? 130 : 0;
  ctx.strokeStyle = '#9fb2ba'; ctx.lineWidth = 4;
  const links = 22;
  for (let i = 0; i < links; i++) {
    const p = i / (links - 1);
    const x = d.x + 8 + p * (d.w - 16);
    const y = 372 + Math.sin(p * Math.PI) * 26 + sag * Math.sin(p * Math.PI);
    ctx.save(); ctx.translate(x, y); ctx.rotate((i % 2 ? 0.5 : -0.5) + Math.cos(p * Math.PI) * 0.35);
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  if (!G.locks.chain) {
    const p = LAYOUT.padlock;
    ctx.strokeStyle = '#c7d4da'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + 16, 19, Math.PI, 0); ctx.stroke();
    const body = ctx.createLinearGradient(p.x, p.y, p.x + p.w, p.y + p.h);
    body.addColorStop(0, '#7d8f99'); body.addColorStop(0.5, '#aebfc7'); body.addColorStop(1, '#647680');
    rr(ctx, p.x, p.y + 14, p.w, p.h - 14, 10); ctx.fillStyle = body; ctx.fill();
    ctx.strokeStyle = '#37454d'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#22303a';
    ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + 46, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(p.x + p.w / 2 - 3.5, p.y + 46, 7, 17);
    text(ctx, 'CHAIN', p.x + p.w / 2, p.y + 76, 11, '#37454d', 'center', 'Georgia, serif', 'bold');
  } else {
    text(ctx, 'chain open ✓', d.x + d.w / 2, 512, 16, '#9fe8bb', 'center', 'Georgia, serif', 'bold');
  }
}

function drawKeypadUnit(ctx, t) {
  const k = LAYOUT.keypad;
  rr(ctx, k.x, k.y, k.w, k.h, 9);
  ctx.fillStyle = '#101c22'; ctx.fill();
  ctx.strokeStyle = G.locks.keypad ? '#3fae6a' : '#2c7fa8'; ctx.lineWidth = 3; ctx.stroke();
  const pulse = 0.65 + Math.sin(t * 3.2) * 0.35;
  glow(ctx, k.x + k.w / 2, k.y + 22, 42, G.locks.keypad ? 'rgba(80,255,150,0.35)' : `rgba(70,190,255,${0.22 * pulse})`);
  // Status lamp + tiny screen.
  ctx.fillStyle = G.locks.keypad ? '#4be38a' : '#ff5a4e';
  ctx.beginPath(); ctx.arc(k.x + k.w / 2, k.y + 17, 7, 0, Math.PI * 2); ctx.fill();
  rr(ctx, k.x + 8, k.y + 30, k.w - 16, 20, 4);
  ctx.fillStyle = '#0a2e2a'; ctx.fill();
  text(ctx, G.locks.keypad ? 'OPEN' : (G.keypadEntry.padEnd(3, '·')), k.x + k.w / 2, k.y + 41, 14, G.locks.keypad ? '#4be38a' : '#7fe8d8', 'center', 'monospace', 'bold');
  // Mini keys.
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    rr(ctx, k.x + 9 + c * 15, k.y + 58 + r * 17, 12, 13, 3);
    ctx.fillStyle = '#22363f'; ctx.fill();
    text(ctx, String(r * 3 + c + 1), k.x + 15 + c * 15, k.y + 65 + r * 17, 9, '#bfe3ea', 'center', 'monospace', 'bold');
  }
  text(ctx, 'KEYPAD', k.x + k.w / 2, k.y + k.h - 9, 9.5, '#7fa8b8', 'center', 'Georgia, serif', 'bold');
}

function drawTerracottaPot(ctx) {
  const p = LAYOUT.pot;
  const slide = G.potMoved ? 92 : 0;
  // Dust ring + glinting key when revealed.
  ctx.strokeStyle = 'rgba(230,215,180,0.4)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h - 4, 48, 10, 0, 0, Math.PI * 2); ctx.stroke();
  if (G.potMoved && !G.inventory.includes('smallKey')) {
    glow(ctx, p.x + 30, p.y + p.h - 16, 34, 'rgba(255,220,130,0.4)');
    drawItemIcon(ctx, 'smallKey', p.x + 30, p.y + p.h - 16, 0.85, 0.5);
  }
  drawPot(ctx, p.x + slide, p.y, p.w, p.h, '#b4663f');
  // A scraggly fern in the big pot.
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.36;
    ctx.strokeStyle = i % 2 ? '#256b4a' : '#2f8a5e'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(p.x + slide + p.w / 2, p.y - 6);
    ctx.quadraticCurveTo(p.x + slide + p.w / 2 + Math.cos(a) * 40, p.y - 6 + Math.sin(a) * 48,
      p.x + slide + p.w / 2 + Math.cos(a) * 58, p.y - 6 + Math.sin(a) * 58 + 20);
    ctx.stroke();
  }
}

// --- Item icons (inventory + world) ----------------------------------------

export function drawItemIcon(ctx, id, x, y, scale = 1, alpha = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale); ctx.globalAlpha = alpha;
  if (id === 'brassKey' || id === 'smallKey') {
    const brass = id === 'brassKey';
    ctx.strokeStyle = brass ? '#e8c97a' : '#c7d4da';
    ctx.fillStyle = brass ? '#c9a24a' : '#9fb2ba';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-13, 0, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.fillRect(-4, -3, 30, 6);
    ctx.fillRect(16, 3, 6, 9); ctx.fillRect(24, 3, 5, 7);
    if (brass) { ctx.beginPath(); ctx.arc(-13, 0, 4, 0, Math.PI * 2); ctx.fillStyle = '#7a2e3a'; ctx.fill(); }
  } else if (id === 'uvTorch') {
    glow(ctx, 16, -14, 30, 'rgba(150,90,255,0.5)');
    ctx.save(); ctx.rotate(-0.6);
    ctx.fillStyle = '#2c2440'; rr(ctx, -6, -22, 14, 40, 5); ctx.fill();
    ctx.fillStyle = '#4a3a7a'; rr(ctx, -8, -30, 18, 12, 4); ctx.fill();
    ctx.fillStyle = '#c9a2ff'; ctx.beginPath(); ctx.arc(1, -24, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8c97a'; ctx.fillRect(-2, -8, 6, 9);
    ctx.restore();
  } else if (id === 'seedPacket') {
    ctx.save(); ctx.rotate(-0.08);
    rr(ctx, -16, -22, 32, 44, 3); ctx.fillStyle = '#efe3c2'; ctx.fill();
    ctx.strokeStyle = '#8a6f3c'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#7a2e3a'; ctx.fillRect(-16, -22, 32, 11);
    drawBlossom(ctx, 0, 2, 9, '#e88bb0');
    text(ctx, 'ORCHID', 0, 16, 8.5, '#4a3a1e', 'center', 'Georgia, serif', 'bold');
    ctx.restore();
  }
  ctx.restore();
}

// --- HUD: top bar, inventory, message, hover -------------------------------

export const TOP_BUTTONS = {
  hint: { x: 1052, y: 7, w: 104, h: 32, label: '💡 Hint' },
  mute: { x: 1166, y: 7, w: 104, h: 32, label: '🔊 Sound' },
};

export function drawTopBar(ctx, muted) {
  ctx.fillStyle = 'rgba(4,20,24,0.88)'; ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = 'rgba(201,162,74,0.65)'; ctx.fillRect(0, 46, W, 2);
  text(ctx, '🌸 THE ORCHID HOUSE', 18, 24, 19, '#f2d492', 'left', 'Georgia, serif', 'bold');
  text(ctx, objectiveText(), 268, 24, 16.5, '#d8ecdf', 'left', 'Georgia, serif', 'italic');
  // Lock pips + timer.
  const labels = [['dial', 'SAFE'], ['keypad', 'KEYPAD'], ['chain', 'CHAIN']];
  labels.forEach(([key, label], i) => {
    const x = 836 + i * 0; // pips sit left of the buttons, stacked by timer below
    void x; void label; void key;
  });
  text(ctx, '🔒 ' + locksOpen() + '/3 locks', 848, 24, 15.5, locksOpen() === 3 ? '#9fe8bb' : '#f0c9a0', 'left', 'Georgia, serif', 'bold');
  text(ctx, '⏱ ' + formatClock(elapsedSeconds()), 962, 24, 15.5, '#bfe3ea', 'left', 'monospace', 'bold');
  for (const [id, b] of Object.entries(TOP_BUTTONS)) {
    rr(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fillStyle = '#14333a'; ctx.fill();
    ctx.strokeStyle = '#3f7d78'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, id === 'mute' ? (muted ? '🔇 Muted' : '🔊 Sound') : b.label + (G.hintsUsed ? ' (' + G.hintsUsed + ')' : ''),
      b.x + b.w / 2, b.y + b.h / 2 + 1, 15, '#e8f2e4', 'center', 'Georgia, serif', 'bold');
  }
}

export function inventorySlots() {
  const slots = [];
  const slotW = 150, gap = 12, total = 4 * slotW + 3 * gap;
  const startX = (W - total) / 2;
  for (let i = 0; i < 4; i++) slots.push({ x: startX + i * (slotW + gap), y: LAYOUT.inventoryY + 8, w: slotW, h: 56 });
  return slots;
}

export function drawInventory(ctx) {
  const y = LAYOUT.inventoryY;
  const bar = ctx.createLinearGradient(0, y, 0, H);
  bar.addColorStop(0, '#0c2a2e'); bar.addColorStop(1, '#061a1e');
  ctx.fillStyle = bar; ctx.fillRect(0, y, W, H - y);
  ctx.fillStyle = 'rgba(201,162,74,0.65)'; ctx.fillRect(0, y, W, 2);
  text(ctx, 'INVENTORY', 22, y + 24, 14, '#c9d8c2', 'left', 'Georgia, serif', 'bold');
  text(ctx, 'click an item to select it,\nthen click where to use it', 22, y + 50, 12, '#7fa8a0', 'left', 'Georgia, serif', 'italic');
  const slots = inventorySlots();
  slots.forEach((slot, i) => {
    const item = G.inventory[i];
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 10);
    ctx.fillStyle = item && G.selected === item ? 'rgba(201,162,74,0.30)' : 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.strokeStyle = item && G.selected === item ? '#e8c97a' : 'rgba(160,200,190,0.35)';
    ctx.lineWidth = item && G.selected === item ? 3 : 1.6;
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, slot.x + 34, slot.y + slot.h / 2, 1);
      text(ctx, ITEMS[item].name, slot.x + 62, slot.y + 21, 15.5, '#f2e8cc', 'left', 'Georgia, serif', 'bold');
      text(ctx, G.selected === item ? '▶ selected' : 'click to select', slot.x + 62, slot.y + 41, 11.5,
        G.selected === item ? '#e8c97a' : '#8fb8ac', 'left', 'Georgia, serif', 'italic');
    } else {
      text(ctx, '· empty ·', slot.x + slot.w / 2, slot.y + slot.h / 2, 13, 'rgba(160,200,190,0.4)', 'center', 'Georgia, serif', 'italic');
    }
  });
  text(ctx, 'Esc close · H hint · M mute', W - 22, y + 36, 12.5, '#7fa8a0', 'right', 'Georgia, serif', 'italic');
}

export function drawMessageAndHover(ctx, now) {
  if (G.message && now < G.messageUntil) {
    ctx.font = 'italic 18px Georgia, serif';
    const w = Math.min(1120, ctx.measureText(G.message).width + 44);
    rr(ctx, (W - w) / 2, 596, w, 40, 12);
    ctx.fillStyle = 'rgba(6,26,30,0.92)'; ctx.fill();
    ctx.strokeStyle = 'rgba(201,162,74,0.8)'; ctx.lineWidth = 1.8; ctx.stroke();
    text(ctx, G.message, W / 2, 617, 18, '#f2e8cc', 'center', 'Georgia, serif', 'italic');
  }
  if (G.hoverRect && !G.panel && G.screen === 'room') {
    const r = G.hoverRect;
    rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
    ctx.strokeStyle = 'rgba(255,223,138,0.9)'; ctx.lineWidth = 2.6; ctx.stroke();
    glow(ctx, r.x + r.w / 2, r.y + r.h / 2, Math.max(r.w, r.h) * 0.62, 'rgba(255,205,110,0.13)');
  }
  if (G.hoverLabel && G.mouse && G.screen === 'room') {
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(G.hoverLabel).width + 26;
    const x = Math.min(W - w - 8, Math.max(8, G.mouse.x - w / 2));
    const y = Math.max(54, G.mouse.y - 44);
    rr(ctx, x, y, w, 30, 9);
    ctx.fillStyle = 'rgba(6,26,30,0.94)'; ctx.fill();
    ctx.strokeStyle = 'rgba(232,201,122,0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, G.hoverLabel, x + w / 2, y + 16, 15, '#f2e8cc', 'center', 'Georgia, serif', 'bold');
  }
}

// --- Whole room --------------------------------------------------------------

export function drawRoom(ctx, t, now) {
  ctx.save();
  if (now < G.shakeUntil) {
    const s = (G.shakeUntil - now) / 420;
    ctx.translate(Math.sin(now * 0.09) * 7 * s, Math.cos(now * 0.11) * 4 * s);
  }
  drawGlassWall(ctx, t);
  drawFloor(ctx, t);
  if (G.uvOn) {
    // Violet wash while the UV torch is shining on the leaves.
    const uv = ctx.createRadialGradient(640, 380, 60, 640, 380, 520);
    uv.addColorStop(0, 'rgba(130,70,255,0.20)');
    uv.addColorStop(1, 'rgba(60,20,140,0.10)');
    ctx.fillStyle = uv; ctx.fillRect(0, 46, W, 602);
  }
  drawBenchesAndPlants(ctx, t);
  drawTerracottaPot(ctx);
  drawCat(ctx, t);
  drawChartPoster(ctx, LAYOUT.chart.x, LAYOUT.chart.y, LAYOUT.chart.w, LAYOUT.chart.h, false);
  drawSafe(ctx, t);
  drawDoor(ctx, t);
  drawLamps(ctx, t);
  // Soft vignette to seat the scene.
  const vig = ctx.createRadialGradient(W / 2, 360, 340, W / 2, 360, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, 648);
  ctx.restore();
}
