// Mouse + keyboard input: hover highlights with labels over every hotspot,
// click-to-explore puzzle actions, inventory selection, panel buttons,
// digits for the keypad, arrows for the dial, H hint, M mute, Esc closes.
import {
  G, say, has, nextHint, tryOpenDialSafe, pressKeypadDigit, unlockDrawer,
  takeDrawerItems, shineUvOnLeaves, moveTerracottaPot, unlockChain,
  tryOpenDoor, resetGame,
} from './state.js';
import { LAYOUT, TOP_BUTTONS, inventorySlots } from './room.js';
import { panelButtons } from './panels.js';
import { ensureAudio, setMuted, muted, sfx } from './audio.js';

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

// Room hotspots, front-most first. Labels teach the room at a glance.
export function hotspots() {
  return [
    { id: 'keypad', rect: LAYOUT.keypad, label: G.locks.keypad ? 'Keypad lock — OPEN ✓' : 'Electronic keypad lock — click to type' },
    { id: 'padlock', rect: LAYOUT.padlock, label: G.locks.chain ? 'Chain — open ✓' : 'Chain padlock — needs a small key' },
    { id: 'chart', rect: LAYOUT.chart, label: 'Watering chart — a clue in plain sight' },
    { id: 'safe', rect: LAYOUT.safe, label: G.locks.dial ? 'Brass dial safe — OPEN ✓' : 'Brass dial safe — three dials' },
    { id: 'drawer', rect: LAYOUT.drawer, label: G.drawerOpen ? 'Potting drawer — look inside' : 'Potting drawer — brass lock' },
    { id: 'leaves', rect: LAYOUT.leaves, label: G.uvOn ? 'Orchid leaves glowing under UV: 2 · 8 · 5' : 'Orchid leaves I · II · III' },
    { id: 'pot', rect: { x: LAYOUT.pot.x + (G.potMoved ? 0 : 0), y: LAYOUT.pot.y - 30, w: LAYOUT.pot.w + (G.potMoved ? 96 : 0), h: LAYOUT.pot.h + 30 },
      label: !G.potMoved ? 'Big terracotta pot — heavy' : (has('smallKey') ? 'Terracotta pot, slid aside' : 'Something glints under the pot…') },
    { id: 'cat', rect: LAYOUT.cat, label: 'Miso the cat — asleep, unbothered' },
    { id: 'door', rect: LAYOUT.door, label: 'The heavy door — three locks' },
  ];
}

function roomAction(id) {
  ensureAudio();
  if (id === 'chart') {
    G.chartSeen = true; G.panel = 'chart'; sfx.click();
  } else if (id === 'safe') {
    G.panel = 'dial'; sfx.click();
    if (!G.chartSeen && !G.locks.dial) say('Three brass dials. Somewhere in this room, three numbers are hiding in plain sight…');
  } else if (id === 'keypad') {
    G.panel = 'keypad'; G.keypadEntry = G.locks.keypad ? G.keypadEntry : ''; sfx.click();
  } else if (id === 'drawer') {
    unlockDrawer();
  } else if (id === 'leaves') {
    shineUvOnLeaves();
  } else if (id === 'pot') {
    moveTerracottaPot();
  } else if (id === 'padlock') {
    unlockChain();
  } else if (id === 'cat') {
    G.catWoken = true; sfx.catPurr();
    say('Miso opens one eye, judges your lock-picking, and goes back to sleep. (She hid nothing. Probably.)', 4400);
  } else if (id === 'door') {
    if (tryOpenDoor()) { /* win screen takes over */ }
  }
}

function panelAction(id) {
  ensureAudio();
  if (id === 'start') { resetGame(); sfx.click(); return; }
  if (id === 'again') { resetGame(); sfx.click(); return; }
  if (id === 'close') { G.panel = null; G.chartInset = false; sfx.softClick(); return; }
  if (id.startsWith('dial-up-') || id.startsWith('dial-down-')) {
    const i = Number(id.slice(-1));
    const dir = id.startsWith('dial-up') ? 1 : -1;
    G.dialSel = i;
    G.dialDigits[i] = (G.dialDigits[i] + dir + 10) % 10;
    sfx.dialTick();
    return;
  }
  if (id === 'dial-open') {
    const result = tryOpenDialSafe();
    if (result === 'opened') setTimeout(() => { if (G.panel === 'dial') G.panel = null; }, 900);
    if (result === 'already') G.panel = null;
    return;
  }
  if (id.startsWith('key-')) {
    const key = id.slice(4);
    if (key === 'C') { G.keypadEntry = ''; sfx.softClick(); }
    else if (key === '⌫') { G.keypadEntry = G.keypadEntry.slice(0, -1); sfx.softClick(); }
    else {
      const result = pressKeypadDigit(key);
      if (result === 'opened') setTimeout(() => { if (G.panel === 'keypad') G.panel = null; }, 1000);
    }
    return;
  }
  if (id === 'take-drawer') { takeDrawerItems(); return; }
}

export function handleClick(x, y) {
  ensureAudio();
  // Top bar buttons work on every screen.
  if (inRect(x, y, TOP_BUTTONS.hint)) { say('💡 ' + nextHint(), 6200); sfx.click(); return; }
  if (inRect(x, y, TOP_BUTTONS.mute)) {
    setMuted(!muted);
    say(muted ? 'Sound off. Only the rain in your imagination now.' : 'Sound on — rain on glass, locks that clunk.', 2600);
    return;
  }
  // Panels / intro / win capture clicks first.
  if (G.screen !== 'room' || G.panel) {
    for (const b of panelButtons()) {
      if (inRect(x, y, b)) { panelAction(b.id); return; }
    }
    return; // clicks outside a panel do nothing (Esc or ✕ to leave)
  }
  // Inventory selection (seed packet opens its rhyme when clicked twice-ish:
  // selecting it once reads it, since reading is its whole job).
  const slots = inventorySlots();
  for (let i = 0; i < slots.length; i++) {
    if (inRect(x, y, slots[i]) && G.inventory[i]) {
      const item = G.inventory[i];
      if (item === 'seedPacket') { G.panel = 'note'; sfx.click(); return; }
      G.selected = G.selected === item ? null : item;
      if (item === 'uvTorch' && G.selected === item) say('UV torch in hand. Now click the orchid leaves.');
      else if (G.selected) say('Selected. Now click where to use it.');
      sfx.click();
      return;
    }
  }
  for (const spot of hotspots()) {
    if (inRect(x, y, spot.rect)) { roomAction(spot.id); return; }
  }
}

export function handleHover(x, y) {
  G.mouse = { x, y };
  G.hoverLabel = '';
  G.hoverRect = null;
  if (G.screen !== 'room' || G.panel) return;
  for (const spot of hotspots()) {
    if (inRect(x, y, spot.rect)) {
      G.hoverLabel = spot.label;
      G.hoverRect = spot.rect;
      return;
    }
  }
}

export function handleKey(event) {
  const key = event.key;
  ensureAudio();
  if (key === 'm' || key === 'M') { setMuted(!muted); say(muted ? 'Muted.' : 'Sound on.', 1800); return; }
  if (key === 'h' || key === 'H') { say('💡 ' + nextHint(), 6200); return; }
  if (G.screen === 'intro' && (key === 'Enter' || key === ' ')) { resetGame(); return; }
  if (G.screen === 'win' && (key === 'Enter' || key === 'r' || key === 'R')) { resetGame(); return; }
  if (key === 'Escape') { G.panel = null; G.chartInset = false; G.selected = null; return; }
  if (G.panel === 'keypad' && /^[0-9]$/.test(key)) {
    const result = pressKeypadDigit(key);
    if (result === 'opened') setTimeout(() => { if (G.panel === 'keypad') G.panel = null; }, 1000);
    return;
  }
  if (G.panel === 'keypad' && key === 'Backspace') { G.keypadEntry = G.keypadEntry.slice(0, -1); return; }
  if (G.panel === 'dial') {
    if (key === 'ArrowLeft') { G.dialSel = (G.dialSel + 2) % 3; sfx.softClick(); }
    else if (key === 'ArrowRight') { G.dialSel = (G.dialSel + 1) % 3; sfx.softClick(); }
    else if (key === 'ArrowUp') { G.dialDigits[G.dialSel] = (G.dialDigits[G.dialSel] + 1) % 10; sfx.dialTick(); }
    else if (key === 'ArrowDown') { G.dialDigits[G.dialSel] = (G.dialDigits[G.dialSel] + 9) % 10; sfx.dialTick(); }
    else if (/^[0-9]$/.test(key)) { G.dialDigits[G.dialSel] = Number(key); G.dialSel = Math.min(2, G.dialSel + 1); sfx.dialTick(); }
    else if (key === 'Enter') {
      const result = tryOpenDialSafe();
      if (result === 'opened') setTimeout(() => { if (G.panel === 'dial') G.panel = null; }, 900);
    }
    event.preventDefault();
  }
}

export function attachInput(canvas) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  };
  canvas.addEventListener('mousemove', (e) => { const p = toGame(e); handleHover(p.x, p.y); });
  canvas.addEventListener('click', (e) => { const p = toGame(e); handleClick(p.x, p.y); });
  window.addEventListener('keydown', handleKey);
}
