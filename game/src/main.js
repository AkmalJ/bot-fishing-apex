// LEAPFALL main: input, game loop, scene flow, screenshot staging hooks.
import { GameState } from './state.js';
import { draw, W, H } from './render.js';
import { SeaAudio } from './audio.js';
import { SPECIES, PREDATORS } from './data.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

const game = new GameState();
const audio = new SeaAudio();
const ui = { holding: false, charging: false, castPower: 0 };
let buttons = [];
let lastTs = performance.now();
let phaseTimer = 0;
let reelTickAt = 0;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = Math.floor(W * scale) + 'px';
  canvas.style.height = Math.floor(H * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function press(id) {
  audio.ensure();
  if (id === 'mute') { audio.setMuted(!audio.muted); return; }
  if (id === 'start' || id === 'restart') { game.startRun(); audio.splash(); return; }
  if (id === 'back') { game.scene = 'play'; audio.ui(); return; }
  if (id === 'land' && game.phase === 'decision') { game.landFish(); audio.land(); setTimeout(() => audio.coin(), 180); return; }
  if (id === 'livebait' && game.phase === 'decision') { if (game.liveBait()) audio.chainUp([1, 2, 4, 8][game.chain]); return; }
  if (id.startsWith('spot')) { game.spot = Number(id.slice(4)); audio.ui(); return; }
  if (id === 'bait') { game.bait = (game.bait + 1) % 8; audio.ui(); return; }
  if (id === 'cast') { tryCast(0.75); return; }
  if (id.startsWith('buy')) { if (game.buyTackle(Number(id.slice(3)))) audio.coin(); return; }
  if (id === 'nextday') { const r = game.endDay(); audio.dayEnd(); if (r === 'end') game.scene = 'end'; return; }
}

function tryCast(power) {
  if (game.scene !== 'play') return;
  if (game.cast(power)) { audio.cast(); phaseTimer = 0; }
}

canvas.addEventListener('pointerdown', (ev) => {
  audio.ensure();
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * W / rect.width;
  const y = (ev.clientY - rect.top) * H / rect.height;
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { press(b.id); return; }
  }
  if (game.scene === 'play' && game.phase === 'idle') { ui.charging = true; ui.castPower = 0; }
  ui.holding = true;
});
window.addEventListener('pointerup', () => {
  if (ui.charging) { ui.charging = false; tryCast(0.35 + ui.castPower * 0.65); }
  ui.holding = false;
});

window.addEventListener('keydown', (ev) => {
  if (ev.repeat) return;
  audio.ensure();
  const k = ev.key.toLowerCase();
  if (k === ' ' || k === 'spacebar') {
    ev.preventDefault();
    ui.holding = true;
    if (game.scene === 'play' && game.phase === 'idle') { ui.charging = true; ui.castPower = 0; }
  }
  else if (k === 'enter') { if (game.scene === 'title' || game.scene === 'end') press('start'); }
  else if (k === 'l') press('land');
  else if (k === 'b') press('livebait');
  else if (k === 'q') press('bait');
  else if (k === 'j') { game.scene = game.scene === 'journal' ? 'play' : 'journal'; audio.ui(); }
  else if (k === 'm') { game.scene = game.scene === 'market' ? 'play' : 'market'; audio.ui(); }
  else if (k === '0') press('mute');
  else if (['1', '2', '3', '4'].includes(k)) press('spot' + (Number(k) - 1));
});
window.addEventListener('keyup', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === ' ' || k === 'spacebar') {
    if (ui.charging) { ui.charging = false; tryCast(0.35 + ui.castPower * 0.65); }
    ui.holding = false;
  }
});

function update(dt) {
  game.time += dt;
  if (game.bannerT > 0) game.bannerT -= dt;
  if (ui.charging) ui.castPower = Math.min(1, ui.castPower + dt * 0.9);
  audio.intensity = game.phase === 'fight' || game.phase === 'predator' ? 0.85 : game.scene === 'play' ? 0.5 : 0.35;
  audio.update(game.time);
  if (game.scene !== 'play') return;
  phaseTimer += dt;
  if (game.phase === 'casting' && phaseTimer > 0.8) { game.phase = 'waiting'; phaseTimer = 0; audio.splash(); }
  else if (game.phase === 'waiting' && phaseTimer > 1.1) { game.hookFish(); audio.bite(); }
  else if (game.phase === 'fight') {
    const ev = game.updateFight(dt, ui.holding);
    if (ui.holding && game.time > reelTickAt) { audio.reelTick(); reelTickAt = game.time + 0.14; }
    if (ev === 'snap') audio.snap();
    if (ev === 'decision') audio.bite();
  } else if (game.phase === 'predator') {
    const ev = game.updatePredator(dt, ui.holding);
    if (ev === 'snap') audio.snap();
    if (ev === 'strike') { audio.surge(); audio.bite(); }
  }
}

function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  update(dt);
  buttons = draw(ctx, game, game.time, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshot staging: ?shot=cover|journal|market|title|end builds a real mid-game state.
function stage(shot) {
  game.startRun();
  game.day = 4;
  game.tideDir = game.market.tide;
  game.coins = 486;
  game.totalEarned = 1318;
  game.rivalCoins = 1175;
  game.castsLeft = 5;
  game.caughtCount = 14;
  game.caughtKg = 61.4;
  game.bestKg = 9.2;
  game.log = [
    { name: 'King Salmon', kg: 5.4, coins: 186, mult: 4, day: 4 },
    { name: 'Ember Koi', kg: 2.8, coins: 107, mult: 2, day: 4 },
    { name: 'Sockeye Salmon', kg: 3.9, coins: 84, mult: 1, day: 4 },
    { name: 'Mist Steelhead', kg: 6.1, coins: 123, mult: 1, day: 3 },
    { name: 'Amber Grayling', kg: 2.2, coins: 31, mult: 1, day: 3 },
    { name: 'Rainbow Trout', kg: 1.6, coins: 17, mult: 1, day: 3 },
    { name: 'Sun Chub', kg: 0.9, coins: 6, mult: 1, day: 2 },
  ];
  ['Glass Dace', 'Sun Chub', 'Fern Darter', 'Rainbow Trout', 'Amber Grayling', 'Silver Smelt', 'Sockeye Salmon', 'King Salmon', 'Coho Salmon', 'Ember Koi', 'Mist Steelhead', 'Ghost Whitefish', 'Crown Salmon', 'Ancient Taimen'].forEach((n) => game.journal.add(n));
  game.owned = new Set([0, 2, 4, 8]);
  if (shot === 'cover' || shot === 'fight') {
    // Mid-chain x4: decision moment, predator closing, forecast + ledger on frame.
    game.spot = 2; game.bait = 3; game.hookBand = 2;
    const species = SPECIES.find((s) => s.name === 'King Salmon');
    game.fish = { species, kg: 5.4, value: 186, fight: 1.2 };
    game.chain = 2; // x4
    game.chainValue = 186;
    game.tension = 74; game.lineHp = 86; game.snapRisk = 37;
    game.reelProgress = 100;
    game.phase = shot === 'cover' ? 'decision' : 'fight';
    if (shot === 'fight') game.reelProgress = 62;
    game.predator = { def: PREDATORS[3], kg: 27, timer: 9, x: 0.85 };
    game.message = 'At the bank! LAND it safe, or LIVE-BAIT it for x8?';
  } else if (shot === 'journal') game.scene = 'journal';
  else if (shot === 'market') game.scene = 'market';
  else if (shot === 'title') {
    game.scene = 'title'; game.day = 1; game.tideDir = 1; game.coins = 120;
    game.totalEarned = 0; game.rivalCoins = 0; game.castsLeft = 8;
    game.caughtCount = 0; game.caughtKg = 0; game.bestKg = 0; game.log = [];
  }
  else if (shot === 'end') { game.day = 7; game.totalEarned = 2634; game.rivalCoins = 2210; game.scene = 'end'; }
}

const params = new URLSearchParams(location.search);
if (params.get('shot')) stage(params.get('shot'));

// Playtest hooks (state proof, not visuals).
window.__game = game;
window.__audio = audio;
window.__press = press;
window.__stage = stage;
window.__simulate = (seed, policy) => GameState.simulate(seed, policy);
