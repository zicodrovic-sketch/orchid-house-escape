// Close-up panels: the watering chart, brass dial safe, electronic keypad,
// potting drawer, seed-packet rhyme, plus the intro and dawn win screens.
// Button rectangles are exported so input.js hit-tests exactly what is drawn.
import { G, W, H, formatClock, elapsedSeconds, finalGrade, locksOpen } from './state.js';
import { rr, text, drawChartPoster, drawItemIcon } from './room.js';

function dimRoom(ctx, alpha = 0.55) {
  ctx.fillStyle = `rgba(3,14,18,${alpha})`;
  ctx.fillRect(0, 46, W, 602);
}

function panelBox(ctx, x, y, w, h, title, subtitle) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 10;
  rr(ctx, x, y, w, h, 18);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#12343a'); g.addColorStop(1, '#0a242a');
  ctx.fillStyle = g; ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2.4; rr(ctx, x, y, w, h, 18); ctx.stroke();
  text(ctx, title, x + w / 2, y + 36, 27, '#f2d492', 'center', 'Georgia, serif', 'bold');
  if (subtitle) text(ctx, subtitle, x + w / 2, y + 66, 15.5, '#b8d4c8', 'center', 'Georgia, serif', 'italic');
}

function drawButton(ctx, b, opts = {}) {
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fillStyle = opts.fill || '#1a454c'; ctx.fill();
  ctx.strokeStyle = opts.stroke || '#4a9a8e'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, opts.size || 18, opts.color || '#eef6e8', 'center', 'Georgia, serif', 'bold');
}

export function closeButton(x, y) {
  return { id: 'close', x: x - 46, y: y + 14, w: 34, h: 34, label: '✕' };
}

// --- Layouts (shared by drawing and input) ----------------------------------

export function dialLayout() {
  // In the staged screenshot the chart rides along as a readable inset.
  const inset = !!G.chartInset;
  return {
    box: inset ? { x: 548, y: 104, w: 620, h: 500 } : { x: 330, y: 104, w: 620, h: 500 },
    inset,
  };
}

export function panelButtons() {
  const buttons = [];
  if (G.screen === 'intro') {
    buttons.push({ id: 'start', x: W / 2 - 150, y: 486, w: 300, h: 58, label: '🔑  Begin the escape' });
    return buttons;
  }
  if (G.screen === 'win') {
    buttons.push({ id: 'again', x: W / 2 - 140, y: 548, w: 280, h: 54, label: '↻  Play again' });
    return buttons;
  }
  if (G.panel === 'chart') {
    buttons.push(closeButton(980, 74));
    buttons.push({ id: 'close', x: W / 2 - 110, y: 556, w: 220, h: 46, label: 'Back to the room' });
  } else if (G.panel === 'dial') {
    const { box } = dialLayout();
    buttons.push(closeButton(box.x + box.w, box.y));
    for (let i = 0; i < 3; i++) {
      const cx = box.x + 150 + i * 160;
      buttons.push({ id: 'dial-up-' + i, x: cx - 34, y: box.y + 196, w: 68, h: 44, label: '▲ +' });
      buttons.push({ id: 'dial-down-' + i, x: cx - 34, y: box.y + 356, w: 68, h: 44, label: '▼ −' });
    }
    buttons.push({ id: 'dial-open', x: box.x + box.w / 2 - 130, y: box.y + 424, w: 260, h: 54, label: G.locks.dial ? '✓ Safe open' : '🔓  OPEN THE SAFE' });
  } else if (G.panel === 'keypad') {
    const box = keypadBox();
    buttons.push(closeButton(box.x + box.w, box.y));
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((k, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      buttons.push({ id: 'key-' + k, x: box.x + 58 + col * 98, y: box.y + 206 + row * 66, w: 84, h: 54, label: k });
    });
  } else if (G.panel === 'drawer') {
    buttons.push(closeButton(980, 110));
    buttons.push({ id: 'take-drawer', x: W / 2 - 170, y: 470, w: 340, h: 54, label: 'Take the torch + seed packet' });
    buttons.push({ id: 'close', x: W / 2 - 110, y: 538, w: 220, h: 44, label: 'Close drawer' });
  } else if (G.panel === 'note') {
    buttons.push(closeButton(930, 120));
    buttons.push({ id: 'close', x: W / 2 - 110, y: 520, w: 220, h: 46, label: 'Pocket the packet' });
  }
  return buttons;
}

export function keypadBox() { return { x: 806, y: 96, w: 402, h: 512 }; }

// --- Panels ------------------------------------------------------------------

function drawChartPanel(ctx) {
  dimRoom(ctx, 0.5);
  panelBox(ctx, 300, 74, 680, 540, '💧 The Watering Chart', 'Pinned in plain sight beside the door — read it like a gardener.');
  drawChartPoster(ctx, 430, 152, 420, 368, true);
  text(ctx, 'Three orchids wear a gold star — count what falls beneath each one.', W / 2, 540, 16.5, '#d8ecdf', 'center', 'Georgia, serif', 'italic');
  for (const b of panelButtons()) drawButton(ctx, b, b.label === '✕' ? { size: 17 } : {});
}

function drawDialPanel(ctx) {
  const { box, inset } = dialLayout();
  dimRoom(ctx, inset ? 0.34 : 0.55);
  if (inset) {
    panelBox(ctx, 78, 104, 420, 500, '💧 Chart inset', 'Count the droplets under each ★.');
    drawChartPoster(ctx, 118, 196, 340, 356, true);
  }
  panelBox(ctx, box.x, box.y, box.w, box.h, '⚙️ The Brass Dial Safe',
    G.locks.dial ? 'Open. The brass key is yours.' : 'Three dials. A gardener\'s code, hidden in plain sight.');
  // Safe face.
  const cx = box.x + box.w / 2, cy = box.y + 150;
  const face = ctx.createRadialGradient(cx - 40, cy - 40, 10, cx, cy, 96);
  face.addColorStop(0, '#e0bc66'); face.addColorStop(1, '#8a6a2c');
  ctx.fillStyle = face; ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a360e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#2c2110'; ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    text(ctx, String(i), cx + Math.cos(a) * 35, cy + Math.sin(a) * 35, 15, '#e8d9ae', 'center', 'Georgia, serif', 'bold');
  }
  const needleA = (G.dialDigits[G.dialSel] / 10) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#ffdf8a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(needleA) * 28, cy + Math.sin(needleA) * 28); ctx.stroke();
  ctx.fillStyle = '#e8c97a'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
  // Three digit wheels with + / − steppers.
  for (let i = 0; i < 3; i++) {
    const wx = box.x + 150 + i * 160;
    const selected = G.dialSel === i;
    rr(ctx, wx - 52, box.y + 252, 104, 92, 14);
    ctx.fillStyle = selected ? '#f7ead0' : '#e6d7ae'; ctx.fill();
    ctx.strokeStyle = selected ? '#ffdf8a' : '#8a6a2c'; ctx.lineWidth = selected ? 4 : 2.4; ctx.stroke();
    text(ctx, String(G.dialDigits[i]), wx, box.y + 300, 64, '#2c2110', 'center', 'Georgia, serif', 'bold');
    text(ctx, ['first ★', 'second ★', 'third ★'][i], wx, box.y + 414, 14, '#b8d4c8', 'center', 'Georgia, serif', 'italic');
  }
  text(ctx, 'Click ▲▼, use ↑↓ on the lit dial, ←→ to switch dials', cx, box.y + 92, 14.5, '#9fc4b8', 'center', 'Georgia, serif', 'italic');
  for (const b of panelButtons()) {
    drawButton(ctx, b, b.id === 'dial-open'
      ? { fill: G.locks.dial ? '#1e5c3a' : '#7a2e3a', stroke: '#e8c97a', size: 20 }
      : { size: 19 });
  }
}

function drawKeypadPanel(ctx) {
  const box = keypadBox();
  dimRoom(ctx, 0.3); // leaves stay visible on the left, glowing under UV
  panelBox(ctx, box.x, box.y, box.w, box.h, '🔢 Electronic Lock',
    G.locks.keypad ? 'Open — the lamp is green.' : 'Three digits. The leaves remember the order.');
  // Screen.
  rr(ctx, box.x + 58, box.y + 104, box.w - 116, 72, 12);
  ctx.fillStyle = '#06231f'; ctx.fill();
  ctx.strokeStyle = G.locks.keypad ? '#4be38a' : '#2c7fa8'; ctx.lineWidth = 3; ctx.stroke();
  const shown = G.locks.keypad ? 'OPEN ✓' : (G.keypadEntry.padEnd(3, '·').split('').join(' '));
  text(ctx, shown, box.x + box.w / 2, box.y + 142, 40, G.locks.keypad ? '#4be38a' : '#7fe8d8', 'center', 'monospace', 'bold');
  // Status lamp.
  ctx.fillStyle = G.locks.keypad ? '#4be38a' : '#ff5a4e';
  ctx.beginPath(); ctx.arc(box.x + box.w / 2, box.y + 92, 8, 0, Math.PI * 2); ctx.fill();
  for (const b of panelButtons()) {
    drawButton(ctx, b, b.label === '✕' ? { size: 17 } : { size: 24, fill: '#16323c' });
  }
  text(ctx, G.uvSeen ? 'Leaf I · II · III glowed: 2 · 8 · 5' : 'No code yet — something in this room glows…',
    box.x + box.w / 2, box.y + box.h - 26, 15.5, '#b8d4c8', 'center', 'Georgia, serif', 'italic');
}

function drawDrawerPanel(ctx) {
  dimRoom(ctx, 0.5);
  panelBox(ctx, 300, 110, 680, 492, '🗄️ The Potting Drawer', 'Seed packets, twine, labels… and two things that matter.');
  rr(ctx, 360, 196, 560, 240, 14);
  ctx.fillStyle = '#2c1e10'; ctx.fill();
  ctx.strokeStyle = '#6d4c2c'; ctx.lineWidth = 3; ctx.stroke();
  // Drawer contents: torch + packet (greyed once taken), twine, labels.
  const hasTorch = G.inventory.includes('uvTorch');
  const hasPacket = G.inventory.includes('seedPacket');
  drawItemIcon(ctx, 'uvTorch', 520, 300, 2.1, hasTorch ? 0.22 : 1);
  text(ctx, hasTorch ? 'UV torch (taken)' : 'UV TORCH', 520, 392, 17, hasTorch ? '#7a8a80' : '#d9b8ff', 'center', 'Georgia, serif', 'bold');
  drawItemIcon(ctx, 'seedPacket', 730, 300, 2.1, hasPacket ? 0.22 : 1);
  text(ctx, hasPacket ? 'seed packet (taken)' : 'SEED PACKET', 730, 392, 17, hasPacket ? '#7a8a80' : '#f2d492', 'center', 'Georgia, serif', 'bold');
  ctx.strokeStyle = '#cbb98a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(408, 392, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(408, 392, 15, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'twine', 408, 392, 11, '#cbb98a', 'center', 'Georgia, serif', 'italic');
  for (const b of panelButtons()) {
    const done = b.id === 'take-drawer' && hasTorch && hasPacket;
    drawButton(ctx, b, done ? { fill: '#24403a', color: '#8fb8ac', size: 17 } : { size: 18 });
    if (done) text(ctx, '✓ everything taken', b.x + b.w / 2, b.y + b.h / 2 + 1, 17, '#9fe8bb', 'center', 'Georgia, serif', 'bold');
  }
}

function drawNotePanel(ctx) {
  dimRoom(ctx, 0.5);
  panelBox(ctx, 350, 120, 580, 472, '🌱 Seed Packet — the back', 'Pencilled in a gardener\'s careful hand:');
  rr(ctx, 430, 196, 420, 292, 8);
  ctx.fillStyle = '#f3e9cd'; ctx.fill();
  ctx.strokeStyle = '#8a6f3c'; ctx.lineWidth = 2.4; ctx.stroke();
  const lines = [
    '“When lamps are low and moon is thin,',
    'let violet light kiss leaf and skin.',
    'Three orchids keep what daylight hid —',
    'read I, then II, then III, kid.”',
    '',
    '— M., head gardener (ret.)',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, W / 2, 248 + i * 40, i === 5 ? 16 : 21, '#4a3a1e', 'center', 'Georgia, serif', i === 5 ? 'italic' : '');
  });
  for (const b of panelButtons()) drawButton(ctx, b, { size: 17 });
}

export function drawIntro(ctx, t) {
  dimRoom(ctx, 0.42);
  panelBox(ctx, 290, 96, 700, 500, '🌸 THE ORCHID HOUSE', '3 locks · 1 watering chart · out before dawn');
  const lines = [
    'You woke on the potting bench at midnight, rain on the glass,',
    'the heavy door chained, keypadded, and dial-locked.',
    '',
    'Everything you need is in this one room —',
    'a watering chart in plain sight, orchids that glow under UV,',
    'and a cat who is not helping.',
    '',
    'Click to explore. Select items below, then click where to use them.',
    'Esc closes panels · H for a hint · M to mute.',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, W / 2, 206 + i * 31, 19, i < 2 ? '#eef6e8' : '#c8e0d2', 'center', 'Georgia, serif', i >= 6 ? 'italic' : '');
  });
  for (const b of panelButtons()) drawButton(ctx, b, { fill: '#7a2e3a', stroke: '#e8c97a', size: 22 });
}

export function drawWin(ctx, t) {
  // The open door and dawn garden stay visible behind this card.
  panelBox(ctx, 330, 120, 620, 492, '🌅 OUT BEFORE DAWN', 'The door swings wide. Cool air, wet grass, first light.');
  const { grade, title, note } = finalGrade();
  text(ctx, grade, W / 2, 286, 110, '#ffdf8a', 'center', 'Georgia, serif', 'bold');
  text(ctx, title, W / 2, 362, 30, '#f2d492', 'center', 'Georgia, serif', 'bold');
  text(ctx, note, W / 2, 402, 17, '#d8ecdf', 'center', 'Georgia, serif', 'italic');
  text(ctx, `⏱ ${formatClock(elapsedSeconds())}   ·   💡 ${G.hintsUsed} hint${G.hintsUsed === 1 ? '' : 's'}   ·   🔒 ${locksOpen()}/3 locks   ·   ✗ ${G.wrongAttempts} wrong code${G.wrongAttempts === 1 ? '' : 's'}`,
    W / 2, 452, 19, '#bfe3ea', 'center', 'Georgia, serif', 'bold');
  text(ctx, 'The cat follows you out, pretending it was her idea.', W / 2, 492, 16, '#b8d4c8', 'center', 'Georgia, serif', 'italic');
  for (const b of panelButtons()) drawButton(ctx, b, { fill: '#1e5c3a', stroke: '#e8c97a', size: 21 });
}

export function drawPanel(ctx, t) {
  if (G.screen === 'intro') return drawIntro(ctx, t);
  if (G.screen === 'win') return drawWin(ctx, t);
  if (G.panel === 'chart') drawChartPanel(ctx);
  else if (G.panel === 'dial') drawDialPanel(ctx);
  else if (G.panel === 'keypad') drawKeypadPanel(ctx);
  else if (G.panel === 'drawer') drawDrawerPanel(ctx);
  else if (G.panel === 'note') drawNotePanel(ctx);
}
