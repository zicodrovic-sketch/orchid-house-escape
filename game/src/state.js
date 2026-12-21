// Game state and puzzle logic for The Orchid House.
// Chain: watering chart (droplets) -> brass dial safe -> brass key ->
// potting drawer -> UV torch + seed-packet rhyme -> glowing leaf numbers ->
// keypad lock; small key under the terracotta pot -> chain padlock.
// Open all three locks and walk out into the dawn garden.
import { sfx } from './audio.js';

export const DIAL_CODE = [4, 1, 7];       // droplets under the three starred orchids
export const KEYPAD_CODE = '285';         // UV numbers on leaves I, II, III
export const W = 1280, H = 720;

export const ITEMS = {
  brassKey: { name: 'Brass Key', blurb: 'Heavy, warm from the safe. Fits the potting drawer.' },
  uvTorch: { name: 'UV Torch', blurb: 'Select it, then shine it on the orchid leaves.' },
  seedPacket: { name: 'Seed Packet', blurb: 'A rhyme is pencilled on the back. Click to read.' },
  smallKey: { name: 'Small Key', blurb: 'Dusty, from under the pot. Fits the chain padlock.' },
};

export const G = freshState();

export function freshState() {
  return {
    screen: 'intro',            // intro | room | win
    panel: null,                // chart | dial | keypad | drawer | note | null
    inventory: [],              // item ids, in pickup order
    selected: null,             // selected inventory item id
    locks: { dial: false, keypad: false, chain: false }, // true = open
    drawerOpen: false,
    potMoved: false,
    uvOn: false,                // UV light currently revealing leaf numbers
    uvSeen: false,
    chartSeen: false,
    dialDigits: [0, 0, 0],
    dialSel: 0,
    keypadEntry: '',
    message: '',
    messageUntil: 0,
    shakeUntil: 0,
    startedAt: 0,
    finishedAt: 0,
    elapsedFrozen: null,
    hintsUsed: 0,
    hintLevel: {},              // stage -> hints already shown
    doorAnim: 0,                // 0 shut .. 1 wide open
    hoverLabel: '',
    catWoken: false,
    wrongAttempts: 0,
  };
}

export function resetGame() {
  Object.assign(G, freshState());
  G.screen = 'room';
  G.startedAt = performance.now();
  say('Locked in the orchid house. Three locks on the door — out before dawn.', 5200);
}

export function say(text, ms = 3600) {
  G.message = text;
  G.messageUntil = performance.now() + ms;
}

export function elapsedSeconds(now = performance.now()) {
  if (G.elapsedFrozen != null) return G.elapsedFrozen;
  if (!G.startedAt) return 0;
  return Math.max(0, (now - G.startedAt) / 1000);
}

export function formatClock(totalSeconds) {
  const s = Math.floor(totalSeconds);
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

export function locksOpen() {
  return (G.locks.dial ? 1 : 0) + (G.locks.keypad ? 1 : 0) + (G.locks.chain ? 1 : 0);
}

export function has(item) { return G.inventory.includes(item); }

export function giveItem(item) {
  if (!has(item)) G.inventory.push(item);
  sfx.pickup();
}

// The current objective line shown along the top of the room.
export function objectiveText() {
  if (G.screen === 'win') return 'Out. Dawn over the garden, orchids safe behind you.';
  if (locksOpen() === 3) return 'All three locks open — push the door and step into the dawn.';
  if (!G.locks.dial && !has('brassKey'))
    return G.chartSeen
      ? 'The chart\'s starred orchids hide the dial-safe code. Count the droplets.'
      : 'Three locks, one door. Start with the watering chart on the wall.';
  if (!G.drawerOpen) return 'The brass key should open the potting-bench drawer.';
  if (!G.locks.keypad && !G.uvSeen) return 'Select the UV torch and shine it on the orchid leaves.';
  if (!G.locks.keypad) return 'Three glowing leaf numbers, in order I · II · III — try the keypad.';
  if (!G.locks.chain && !has('smallKey')) return 'Only the chain left. Something small hides under a pot…';
  if (!G.locks.chain) return 'Use the small key on the chain padlock.';
  return 'Nearly dawn. Nearly free.';
}

// Progressive hints: each press reveals one more specific nudge for the
// stage the player is actually stuck on. Counted for the final grade.
const HINTS = [
  { when: () => !G.chartSeen, lines: [
    'The watering chart is pinned beside the door — click it to read it up close.',
    'Three orchids on the chart carry a gold star. Look at what is drawn beneath each star.',
    'Count the droplets under each starred orchid, left to right. That is a three-number code.'] },
  { when: () => !G.locks.dial && !has('brassKey'), lines: [
    'The brass dial safe sits under the chart. Click it, then set each dial with + / − or the arrow keys.',
    'Droplets, left to right: the first starred orchid is the thirstiest.',
    'The dial code is 4 – 1 – 7. Press OPEN and take what is inside.'] },
  { when: () => has('brassKey') && !G.drawerOpen, lines: [
    'Select the Brass Key in your inventory, then click the potting-bench drawer on the left.',
    'The drawer lock is the small brass plate on the left bench. Key first, then drawer.'] },
  { when: () => G.drawerOpen && !G.uvSeen && !G.locks.keypad, lines: [
    'Take everything from the drawer. Read the seed packet — its rhyme is a real clue.',
    'Select the UV Torch, then click the orchid leaves on the benches.',
    'UV light makes three leaves glow with numbers. Note their order: I, II, III.'] },
  { when: () => G.uvSeen && !G.locks.keypad, lines: [
    'Click the glowing keypad on the door frame and type the three leaf numbers in order.',
    'Leaf I, then II, then III. Digits on your keyboard work too.',
    'The keypad code is 2 – 8 – 5.'] },
  { when: () => !G.locks.chain && !has('smallKey'), lines: [
    'Gardeners hide spare keys where the watering can cannot reach. Try the big terracotta pot.',
    'Click the large terracotta pot on the floor to slide it aside.'] },
  { when: () => has('smallKey') && !G.locks.chain, lines: [
    'Select the Small Key, then click the chain padlock on the door.'] },
  { when: () => locksOpen() === 3, lines: ['Click the door. Dawn is waiting.'] },
];

export function nextHint() {
  const stage = HINTS.findIndex(h => h.when());
  if (stage < 0) return 'You have everything you need. Trust the orchids.';
  const shown = G.hintLevel[stage] || 0;
  const line = HINTS[stage].lines[Math.min(shown, HINTS[stage].lines.length - 1)];
  G.hintLevel[stage] = shown + 1;
  G.hintsUsed++;
  return line;
}

// --- Puzzle actions (called from input.js) --------------------------------

export function tryOpenDialSafe() {
  if (G.locks.dial) return 'already';
  if (G.dialDigits.join('') === DIAL_CODE.join('')) {
    G.locks.dial = true;
    sfx.clunk();
    giveItem('brassKey');
    say('Clunk. The safe sighs open — a BRASS KEY on green velvet. Taken.', 4600);
    return 'opened';
  }
  G.wrongAttempts++;
  G.shakeUntil = performance.now() + 420;
  sfx.buzz();
  say('The dials refuse. Wrong code — recount the droplets on the chart.');
  return 'wrong';
}

export function pressKeypadDigit(digit) {
  if (G.locks.keypad) return 'already';
  if (G.keypadEntry.length >= 3) G.keypadEntry = '';
  G.keypadEntry += String(digit);
  sfx.keypadBeep(Number(digit));
  if (G.keypadEntry.length < 3) return 'typing';
  if (G.keypadEntry === KEYPAD_CODE) {
    G.locks.keypad = true;
    sfx.clunk();
    say('Beep-beep-BEEP. The electronic lock clicks green. Two locks to go…', 4600);
    return 'opened';
  }
  G.wrongAttempts++;
  G.shakeUntil = performance.now() + 420;
  sfx.buzz();
  say('Red flash. Wrong code — the leaves remember the order I · II · III.');
  G.keypadEntry = '';
  return 'wrong';
}

export function unlockDrawer() {
  if (G.drawerOpen) { G.panel = 'drawer'; return 'open'; }
  if (G.selected !== 'brassKey') {
    say(has('brassKey')
      ? 'Locked. Select the Brass Key below, then click the drawer.'
      : 'A brass drawer lock, no keyhole dust disturbed in years. You need its key.');
    sfx.softClick();
    return 'locked';
  }
  G.drawerOpen = true;
  G.selected = null;
  sfx.drawerSlide(); sfx.clunk();
  G.panel = 'drawer';
  say('The brass key turns like it was oiled yesterday. The drawer slides open.');
  return 'opened';
}

export function takeDrawerItems() {
  let took = [];
  if (!has('uvTorch')) { giveItem('uvTorch'); took.push('UV TORCH'); }
  if (!has('seedPacket')) { G.inventory.push('seedPacket'); took.push('SEED PACKET'); }
  if (took.length) say('Taken: ' + took.join(' + ') + '. The packet has writing on the back.', 4600);
  return took;
}

export function shineUvOnLeaves() {
  if (!has('uvTorch')) { say('Broad orchid leaves, beaded with mist. Nothing written on them… in this light.'); return false; }
  if (G.selected !== 'uvTorch') { say('Select the UV Torch in your inventory, then click the leaves.'); return false; }
  G.uvOn = true;
  sfx.uvHum();
  if (!G.uvSeen) {
    G.uvSeen = true;
    say('Violet light — and three leaves glow back: 2 … 8 … 5, marked I, II, III.', 5600);
  } else {
    say('Under UV the leaves still glow: I = 2, II = 8, III = 5.');
  }
  return true;
}

export function moveTerracottaPot() {
  if (!G.potMoved) {
    G.potMoved = true;
    sfx.potScrape();
    say('You slide the heavy terracotta pot aside. Something small glints in the dust…');
    return 'moved';
  }
  if (!has('smallKey')) {
    giveItem('smallKey');
    say('A SMALL KEY, hidden under the pot. Every gardener has a hiding place.', 4600);
    return 'took';
  }
  say('Just a pale ring in the dust where the pot sat for years.');
  return 'empty';
}

export function unlockChain() {
  if (G.locks.chain) { say('The chain hangs open, links still warm from your hand.'); return 'already'; }
  if (!has('smallKey')) {
    sfx.chainRattle();
    say('A stout chain and padlock. The keyhole is small — a small key, somewhere in this room.');
    return 'locked';
  }
  if (G.selected !== 'smallKey') { say('Select the Small Key below, then click the padlock.'); return 'need-select'; }
  G.locks.chain = true;
  G.selected = null;
  sfx.clunk(); sfx.chainRattle();
  say(locksOpen() === 3
    ? 'The padlock springs open. That is all three locks — click the door!'
    : 'The padlock springs open and the chain slithers down. ' + (3 - locksOpen()) + ' lock(s) remain.', 4800);
  return 'opened';
}

export function tryOpenDoor() {
  if (locksOpen() < 3) {
    sfx.chainRattle();
    const left = [];
    if (!G.locks.dial) left.push('the dial safe\'s brass key');
    if (!G.locks.keypad) left.push('the electronic keypad');
    if (!G.locks.chain) left.push('the chain padlock');
    say('The door barely shudders. Still holding: ' + left.join(', ') + '.', 4600);
    return false;
  }
  G.screen = 'win';
  G.panel = null;
  G.finishedAt = performance.now();
  G.elapsedFrozen = elapsedSeconds();
  sfx.doorCreak();
  setTimeout(() => sfx.winChime(), 450);
  return true;
}

export function finalGrade() {
  const secs = elapsedSeconds();
  const score = secs + G.hintsUsed * 45 + G.wrongAttempts * 20;
  if (score <= 240) return { grade: 'S', title: 'Head Gardener', note: 'Out before the kettle boiled. The orchids applaud, silently.' };
  if (score <= 420) return { grade: 'A', title: 'Night Botanist', note: 'Swift, sure hands. Dawn barely had time to notice you.' };
  if (score <= 720) return { grade: 'B', title: 'Careful Keeper', note: 'Every lock respected, every clue read. A clean escape.' };
  if (score <= 1200) return { grade: 'C', title: 'Dawn Wanderer', note: 'The sun found you still smelling of rain and orchids.' };
  return { grade: 'D', title: 'Part of the Furniture', note: 'The cat had given up on you. But out is out.' };
}
