// BAITLADDER render: screenshot-first zoned HUD over a 5-band cross-section sea.
import { BANDS, SPECIES, PREDATORS, BAITS, TACKLE, SPOTS, MARKET_DAYS, CONTRACT_GOAL, CHAIN_MULTS } from './data.js';
import { rr, panel, text, textShadow, drawFish, drawFisher, drawBoat } from './art.js';

export const W = 1280, H = 720;
const SURFACE = 188;
const BAND_H = (H - SURFACE) / 5;
export const bandCenterY = (b) => SURFACE + BAND_H * (b + 0.5);

let seaCache = null;
let seaCacheTide = 0;
function skyAndSea(ctx, g, t) {
  if (!seaCache || seaCacheTide !== g.tideDir) {
    seaCache = document.createElement('canvas');
    seaCache.width = W; seaCache.height = H;
    paintSeaStatic(seaCache.getContext('2d'), g, 0);
    seaCacheTide = g.tideDir;
  }
  ctx.drawImage(seaCache, 0, 0);
  // animated surface crest over the cached sea
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE + Math.sin(x * 0.045 + t * 3) * 3.2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3.4; ctx.stroke();
  ambientFish(ctx, g, t);
  bubbles(ctx, t);
}

function paintSeaStatic(ctx, g, t) {
  const sky = ctx.createLinearGradient(0, 44, 0, SURFACE);
  sky.addColorStop(0, '#8fe3f5'); sky.addColorStop(0.7, '#c8f4fb'); sky.addColorStop(1, '#eafcff');
  ctx.fillStyle = sky; ctx.fillRect(0, 44, W, SURFACE - 44);
  // sun with rays
  ctx.save();
  ctx.translate(1136, 92);
  ctx.fillStyle = 'rgba(255,214,90,0.35)';
  for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(7, -52); ctx.lineTo(-7, -52); ctx.closePath(); ctx.fill(); }
  const sun = ctx.createRadialGradient(-8, -8, 4, 0, 0, 34);
  sun.addColorStop(0, '#fff3b0'); sun.addColorStop(1, '#ffb84d');
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fillStyle = sun; ctx.fill();
  ctx.restore();
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [cx, cy, s] of [[180, 78, 1], [520, 64, 0.8], [820, 86, 1.15], [1040, 62, 0.7]]) {
    const drift = Math.sin(t * 0.12 + cx) * 8;
    for (const [ox, oy, r] of [[0, 0, 26], [30, 4, 20], [-30, 5, 19], [8, -12, 18]]) {
      ctx.beginPath(); ctx.arc(cx + drift + ox * s, cy + oy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  // distant islands
  for (const [ix, iw, ih, col] of [[40, 210, 34, '#57b98a'], [660, 260, 26, '#6fc49a'], [980, 180, 20, '#57b98a']]) {
    ctx.beginPath();
    ctx.moveTo(ix, SURFACE);
    ctx.quadraticCurveTo(ix + iw * 0.3, SURFACE - ih, ix + iw * 0.55, SURFACE - ih * 0.8);
    ctx.quadraticCurveTo(ix + iw * 0.8, SURFACE - ih * 0.5, ix + iw, SURFACE);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.ellipse(ix + iw * 0.42, SURFACE - ih * 0.72, iw * 0.2, 5, -0.2, 0, Math.PI * 2); ctx.fill();
  }
  // water bands
  for (let b = 0; b < 5; b++) {
    const y = SURFACE + b * BAND_H;
    const grad = ctx.createLinearGradient(0, y, 0, y + BAND_H);
    grad.addColorStop(0, BANDS[b].top); grad.addColorStop(1, BANDS[b].bottom);
    ctx.fillStyle = grad; ctx.fillRect(0, y, W, BAND_H + 1);
    // light rays in upper bands
    if (b < 3) {
      ctx.fillStyle = 'rgba(255,255,255,' + (0.10 - b * 0.03) + ')';
      for (let i = 0; i < 5; i++) {
        const rx = 140 + i * 230 + Math.sin(t * 0.4 + i) * 12;
        ctx.beginPath();
        ctx.moveTo(rx, y); ctx.lineTo(rx + 46, y); ctx.lineTo(rx + 96, y + BAND_H); ctx.lineTo(rx + 30, y + BAND_H);
        ctx.closePath(); ctx.fill();
      }
    }
    // band separator foam line
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.6;
    ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 14 * g.tideDir;
    ctx.beginPath(); ctx.moveTo(84, y + 1); ctx.lineTo(1012, y + 1); ctx.stroke();
    ctx.setLineDash([]);
  }
  // surface wave crest
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE + Math.sin(x * 0.045 + t * 3) * 3.2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE + 7 + Math.sin(x * 0.06 - t * 2.2) * 2.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  reefAndKelp(ctx, t);
}

function reefAndKelp(ctx, t) {
  // kelp strands rising from band 1-2 floor lines
  for (let i = 0; i < 9; i++) {
    const kx = 130 + i * 104 + (i % 3) * 22;
    const baseY = SURFACE + BAND_H * 2.55;
    const sway = Math.sin(t * 1.4 + i * 1.7) * 9;
    ctx.strokeStyle = i % 2 ? 'rgba(30,150,90,0.75)' : 'rgba(46,180,110,0.75)';
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(kx, baseY);
    ctx.quadraticCurveTo(kx + sway, baseY - 70, kx + sway * 1.6, baseY - 132);
    ctx.stroke();
    ctx.fillStyle = 'rgba(70,205,130,0.8)';
    for (let j = 0; j < 4; j++) {
      const ly = baseY - 26 - j * 30;
      const lx = kx + sway * (j / 3) + (j % 2 ? 11 : -11);
      ctx.beginPath(); ctx.ellipse(lx, ly, 13, 6, j % 2 ? 0.6 : -0.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // coral clusters on the coral wall + abyss floor
  const corals = [[150, 3, '#ff7d9c'], [330, 3, '#ffb84d'], [560, 3, '#c97fe8'], [790, 3, '#ff8c6a'], [220, 5, '#e85d8d'], [480, 5, '#f26d8d'], [740, 5, '#9c6fe8'], [950, 5, '#ff7d6a']];
  for (const [cx, band, col] of corals) {
    const baseY = SURFACE + BAND_H * band - 2;
    ctx.strokeStyle = col; ctx.lineCap = 'round';
    for (let branch = -2; branch <= 2; branch++) {
      ctx.lineWidth = 7 - Math.abs(branch);
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.quadraticCurveTo(cx + branch * 13, baseY - 24, cx + branch * 20, baseY - 40 - (2 - Math.abs(branch)) * 9);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(cx + branch * 20, baseY - 40 - (2 - Math.abs(branch)) * 9, 5.5, 0, Math.PI * 2); ctx.fill();
    }
    // rock base
    ctx.fillStyle = 'rgba(24,60,86,0.55)';
    ctx.beginPath(); ctx.ellipse(cx, baseY + 2, 44, 11, 0, 0, Math.PI * 2); ctx.fill();
  }
  // abyss floor rocks
  ctx.fillStyle = 'rgba(8,32,56,0.7)';
  for (let i = 0; i < 7; i++) {
    const rx = 120 + i * 150;
    ctx.beginPath();
    ctx.moveTo(rx - 70, H);
    ctx.quadraticCurveTo(rx - 20, H - 26 - (i % 3) * 8, rx + 30, H - 14);
    ctx.quadraticCurveTo(rx + 66, H - 8, rx + 76, H);
    ctx.closePath(); ctx.fill();
  }
}

function ambientFish(ctx, g, t) {
  SPECIES.forEach((s, i) => {
    if (g.fish && g.fish.species.name === s.name) return;
    const lane = (i * 37) % 3;
    const speed = 9 + (i % 5) * 3;
    const span = 980;
    let x = 110 + ((i * 173 + t * speed * (i % 2 ? 1 : -1)) % span + span) % span;
    const y = bandCenterY(s.band) + (lane - 1) * 30 + Math.sin(t * 1.8 + i * 2.3) * 6;
    const len = 44 + (i % 4) * 11 + s.band * 5;
    drawFish(ctx, x, y, len, s, i % 2 ? 1 : -1, t + i, { alpha: 0.9 });
  });
}

function bubbles(ctx, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 26; i++) {
    const bx = 110 + ((i * 211) % 880);
    const by = H - ((t * (14 + (i % 4) * 6) + i * 97) % (H - SURFACE - 20));
    const r = 1.6 + (i % 3);
    ctx.beginPath(); ctx.arc(bx + Math.sin(t * 2 + i) * 4, by, r, 0, Math.PI * 2); ctx.fill();
  }
}

function topBar(ctx, g, buttons) {
  const grad = ctx.createLinearGradient(0, 0, 0, 44);
  grad.addColorStop(0, '#0d4a6e'); grad.addColorStop(1, '#083650');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, 44);
  ctx.fillStyle = '#ffd76a'; ctx.fillRect(0, 42, W, 2);
  textShadow(ctx, 'BAITLADDER: APEX CHAIN', 14, 22, 19, '#ffffff');
  text(ctx, g.market.label, 300, 22, 14, '#aee6f5');
  text(ctx, 'COINS ' + g.coins + 'c', 512, 22, 16, '#ffd76a');
  text(ctx, 'CASTS ' + g.castsLeft, 640, 22, 16, '#ffffff');
  // contract race bar
  text(ctx, 'CONTRACT ' + g.totalEarned + '/' + CONTRACT_GOAL + 'c', 748, 15, 12.5, '#d8f4ff');
  rr(ctx, 748, 25, 230, 11, 5); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
  rr(ctx, 748, 25, Math.min(230, 230 * g.totalEarned / CONTRACT_GOAL), 11, 5); ctx.fillStyle = '#3ddc84'; ctx.fill();
  const rivalX = 748 + Math.min(230, 230 * g.rivalCoins / CONTRACT_GOAL);
  ctx.fillStyle = '#ff6a6a';
  ctx.beginPath(); ctx.moveTo(rivalX, 23); ctx.lineTo(rivalX + 6, 31); ctx.lineTo(rivalX, 39); ctx.lineTo(rivalX - 6, 31); ctx.closePath(); ctx.fill();
  text(ctx, 'RIVAL ' + g.rivalCoins + 'c', 986, 22, 13, '#ffb0b0');
  // tide arrow
  text(ctx, g.tideDir > 0 ? 'TIDE >>>' : '<<< TIDE', 1086, 22, 14, '#aee6f5');
  buttons.push({ id: 'mute', x: 1196, y: 7, w: 70, h: 30, label: 'SOUND' });
  rr(ctx, 1196, 7, 70, 30, 8); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  text(ctx, 'SOUND', 1231, 22, 12.5, '#ffffff', 'center');
}

function depthRail(ctx, g) {
  panel(ctx, 6, SURFACE + 8, 76, H - SURFACE - 16, 'rgba(6,48,74,0.62)');
  for (let b = 0; b < 5; b++) {
    const y = bandCenterY(b);
    const active = (g.phase === 'fight' || g.phase === 'predator' || g.phase === 'decision') && g.hookBand === b;
    if (active) { rr(ctx, 10, y - 34, 68, 68, 9); ctx.fillStyle = 'rgba(255,215,106,0.30)'; ctx.fill(); }
    text(ctx, BANDS[b].depth, 44, y - 18, 13, active ? '#ffd76a' : '#ffffff', 'center');
    const words = BANDS[b].name.split(' ');
    words.forEach((w, i) => text(ctx, w, 44, y + 2 + i * 15, 11, BANDS[b].label, 'center', 700));
    // tide migration arrow
    ctx.fillStyle = 'rgba(174,230,245,0.9)';
    const ax = 44 + g.tideDir * 16;
    ctx.beginPath();
    ctx.moveTo(ax + g.tideDir * 9, y + 38);
    ctx.lineTo(ax - g.tideDir * 7, y + 32);
    ctx.lineTo(ax - g.tideDir * 7, y + 44);
    ctx.closePath(); ctx.fill();
  }
}

function ledgerPanel(ctx, g) {
  panel(ctx, 1012, 56, 256, 580, 'rgba(255,251,238,0.94)', 'rgba(13,74,110,0.5)');
  text(ctx, "TODAY'S LEDGER", 1140, 80, 17, '#0d4a6e', 'center');
  text(ctx, 'caught ' + g.caughtCount + '  ·  ' + g.caughtKg.toFixed(1) + 'kg  ·  best ' + g.bestKg.toFixed(1) + 'kg', 1140, 104, 13, '#38556e', 'center', 700);
  text(ctx, 'day value ' + g.log.filter((e) => e.day === g.day).reduce((a, e) => a + e.coins, 0) + 'c', 1140, 126, 15, '#c46a1e', 'center');
  ctx.strokeStyle = 'rgba(13,74,110,0.25)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(1028, 142); ctx.lineTo(1252, 142); ctx.stroke();
  if (g.log.length === 0) text(ctx, 'no catch yet — cast!', 1140, 168, 14, '#7a8a96', 'center', 700);
  g.log.slice(0, 7).forEach((e, i) => {
    const y = 164 + i * 30;
    if (i % 2 === 0) { rr(ctx, 1024, y - 13, 232, 26, 7); ctx.fillStyle = 'rgba(31,168,196,0.12)'; ctx.fill(); }
    text(ctx, e.name, 1034, y, 13.5, '#17324a');
    text(ctx, e.kg.toFixed(1) + 'kg', 1178, y, 12.5, '#5c7284', 'right', 700);
    text(ctx, (e.mult > 1 ? 'x' + e.mult + ' ' : '') + e.coins + 'c', 1250, y, 13.5, '#c46a1e', 'right');
  });
  const shopY = 164 + 7 * 30 + 12;
  text(ctx, 'MARKET TODAY (per band)', 1140, shopY, 13.5, '#0d4a6e', 'center');
  g.market.mult.forEach((m, b) => {
    const y = shopY + 24 + b * 24;
    text(ctx, BANDS[b].name, 1034, y, 11.5, '#38556e', 'left', 700);
    const w = Math.min(86, m * 48);
    rr(ctx, 1146, y - 7, w, 13, 4);
    ctx.fillStyle = m >= 1.3 ? '#3ddc84' : m >= 1 ? '#ffd76a' : '#ff9c8a'; ctx.fill();
    text(ctx, 'x' + m.toFixed(2), 1250, y, 12.5, '#17324a', 'right');
  });
  text(ctx, 'J journal · M market/shop', 1140, 616, 12.5, '#5c7284', 'center', 700);
}

function chainLadder(ctx, g, t) {
  const x = 946, top = 196, rungH = 96;
  panel(ctx, 908, 168, 92, 452, 'rgba(6,48,74,0.55)');
  text(ctx, 'CHAIN', 954, 188, 13, '#ffd76a', 'center');
  const labels = ['SAFE', 'FEED', 'FEED', 'APEX'];
  for (let i = 0; i < 4; i++) {
    const y = top + 34 + i * rungH;
    const active = g.chain === i && (g.phase === 'decision' || g.phase === 'predator' || g.phase === 'fight');
    const done = g.chain > i;
    ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2);
    ctx.fillStyle = active ? '#ffd76a' : done ? '#3ddc84' : 'rgba(255,255,255,0.20)';
    ctx.fill();
    ctx.strokeStyle = active ? '#ffffff' : 'rgba(255,255,255,0.5)'; ctx.lineWidth = active ? 3 : 1.6; ctx.stroke();
    text(ctx, i === 0 ? '1' : 'x' + CHAIN_MULTS[i], x, y, 15, active ? '#7a3c12' : '#ffffff', 'center');
    text(ctx, labels[i], 954, y + 34, 11.5, active ? '#ffd76a' : '#c8ecf7', 'center', 700);
    if (i < 3) {
      ctx.strokeStyle = done || active ? '#ffd76a' : 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 3; ctx.setLineDash([5, 5]); ctx.lineDashOffset = -t * 20;
      ctx.beginPath(); ctx.moveTo(x, y + 23); ctx.lineTo(x, y + rungH - 23); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

function drawPlay(ctx, g, t, ui, buttons) {
  skyAndSea(ctx, g, t);
  // rival boat on the surface, right of centre
  drawBoat(ctx, 600, SURFACE - 16, 126, t + 2, '#8a4d6b', '#5c2e44');
  text(ctx, 'RIVAL', 600, SURFACE - 46, 12, '#7a2e44', 'center');
  // apex silhouette cruising the abyss band
  const apexX = 560 + Math.sin(t * 0.16) * 190;
  drawFish(ctx, apexX, bandCenterY(4) - 6, 460, PREDATORS[5], Math.cos(t * 0.16) >= 0 ? 1 : -1, t * 0.6, { silhouette: 'rgba(4,24,44,0.55)' });
  // player boat + fisher (big, face readable)
  drawBoat(ctx, 330, SURFACE - 14, 300, t, '#c46a2e', '#8a4a1e');
  const rodBend = g.phase === 'fight' || g.phase === 'predator' ? Math.min(1, g.tension / 100) : g.phase === 'decision' ? 0.35 : 0.08;
  const tip = drawFisher(ctx, 318, SURFACE - 70, 0.84, t, rodBend, ui.holding);
  // hooked fish + predator + line
  let fishPos = null;
  if (g.fish && (g.phase === 'fight' || g.phase === 'decision' || g.phase === 'predator')) {
    if (g.phase === 'decision') fishPos = { x: 512, y: SURFACE + 34 + Math.sin(t * 7) * 5 };
    else if (g.phase === 'predator') fishPos = { x: 600, y: bandCenterY(g.hookBand) + Math.sin(t * 5) * 8 };
    else fishPos = { x: 780 - g.reelProgress * 2.4, y: bandCenterY(g.hookBand) - g.reelProgress * 0.55 + Math.sin(t * 6) * 7 };
    const len = 92 + Math.min(90, g.fish.kg * 7);
    // splash rings at decision
    if (g.phase === 'decision') {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.6;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(fishPos.x, SURFACE + 8, 34 + i * 22 + Math.sin(t * 6 + i) * 5, 8 + i * 4, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    drawFish(ctx, fishPos.x, fishPos.y, len, g.fish.species, -1, t * 1.6);
    // name plate over hooked fish
    const label = g.fish.species.name + ' ' + g.fish.kg.toFixed(1) + 'kg · ' + g.chainValue + 'c';
    ctx.font = '800 14px "Trebuchet MS", Verdana, sans-serif';
    const tw = ctx.measureText(label).width + 22;
    panel(ctx, fishPos.x - tw / 2, fishPos.y - len * 0.42 - 40, tw, 27, 'rgba(6,48,74,0.82)');
    text(ctx, label, fishPos.x, fishPos.y - len * 0.42 - 26, 14, '#ffffff', 'center');
  }
  if (g.predator && fishPos) {
    const px = fishPos.x + 96 + g.predator.x * 185;
    const py = fishPos.y + 66 + Math.sin(t * 2.4) * 8;
    const plen = 168 + g.predator.def.tier * 23;
    drawFish(ctx, px, py, plen, g.predator.def, -1, t * 1.2);
    const label = g.predator.def.name + ' ' + g.predator.kg.toFixed(0) + 'kg · STRIKE IN ' + Math.max(0, g.predator.timer).toFixed(0) + 's';
    ctx.font = '900 15px "Trebuchet MS", Verdana, sans-serif';
    const tw = ctx.measureText(label).width + 24;
    panel(ctx, Math.min(px - tw / 2, 1004 - tw), py - plen * 0.30 - 44, tw, 29, 'rgba(122,26,26,0.88)');
    text(ctx, label, Math.min(px, 1004 - tw / 2), py - plen * 0.30 - 29, 15, '#ffe2e2', 'center');
  }
  // line from rod tip to fish (or lure while waiting/casting)
  let lineEnd = fishPos;
  if (!lineEnd && (g.phase === 'waiting' || g.phase === 'casting')) {
    lineEnd = { x: 640 + Math.sin(t * 1.8) * 14, y: bandCenterY(g.hookBand) };
  }
  if (lineEnd) {
    const sag = g.phase === 'fight' || g.phase === 'predator' ? Math.max(2, 26 - g.tension * 0.24) : 20;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + lineEnd.x) / 2, Math.max(tip.y, lineEnd.y) + sag, lineEnd.x - 30, lineEnd.y - 6);
    ctx.stroke();
    // lure
    ctx.beginPath(); ctx.arc(lineEnd.x - 32, lineEnd.y - 6, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd76a'; ctx.fill();
    ctx.strokeStyle = '#c46a1e'; ctx.lineWidth = 2; ctx.stroke();
  }
  depthRail(ctx, g);
  chainLadder(ctx, g, t);
  ledgerPanel(ctx, g);
  topBar(ctx, g, buttons);
  bottomStrip(ctx, g, t, ui, buttons);
  if (g.bannerT > 0 && g.banner) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, g.bannerT);
    textShadow(ctx, g.banner, 500, 196, 40, '#ffd76a', 'center');
    ctx.restore();
  }
}

function bottomStrip(ctx, g, t, ui, buttons) {
  panel(ctx, 92, 630, 912, 82, 'rgba(6,48,74,0.88)');
  if (g.phase === 'decision' && g.fish) {
    const nextMult = CHAIN_MULTS[Math.min(3, g.chain + 1)];
    const target = Math.round(g.chainValue * 2.6);
    text(ctx, 'SNAP RISK ' + g.snapRisk + '%   LINE ' + Math.max(0, Math.round(g.lineHp)) + '/' + g.lineMax() + '   CHAIN x' + CHAIN_MULTS[g.chain], 548, 648, 15, '#aee6f5', 'center');
    buttons.push({ id: 'land', x: 150, y: 660, w: 360, h: 44 });
    rr(ctx, 150, 660, 360, 44, 12); ctx.fillStyle = '#2ea86a'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, 'LAND IT · +' + g.chainValue + 'c SAFE  [L]', 330, 683, 19, '#ffffff', 'center');
    buttons.push({ id: 'livebait', x: 540, y: 660, w: 420, h: 44 });
    const grad = ctx.createLinearGradient(540, 660, 960, 704);
    grad.addColorStop(0, '#e85d1e'); grad.addColorStop(1, '#c22e2e');
    rr(ctx, 540, 660, 420, 44, 12); ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.6; ctx.stroke();
    text(ctx, 'LIVE BAIT x' + nextMult + ' · AIM ' + target + 'c  [B]', 750, 683, 19, '#ffffff', 'center');
    return;
  }
  if (g.phase === 'fight' || g.phase === 'predator') {
    const apexIn = g.predator ? '   APEX IN ' + Math.max(0, g.predator.timer).toFixed(0) + 's' : '';
    text(ctx, 'TENSION ' + Math.round(g.tension) + '   SNAP RISK ' + g.snapRisk + '%   LINE ' + Math.max(0, Math.round(g.lineHp)) + '/' + g.lineMax() + apexIn + '   CHAIN x' + CHAIN_MULTS[g.chain], 548, 648, 15.5, g.snapRisk > 55 ? '#ffb0b0' : '#aee6f5', 'center');
    // tension bar with safe/danger zones
    rr(ctx, 140, 664, 620, 22, 10); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
    const tw = Math.min(620, 620 * g.tension / 112);
    const tgrad = ctx.createLinearGradient(140, 0, 760, 0);
    tgrad.addColorStop(0, '#3ddc84'); tgrad.addColorStop(0.62, '#ffd76a'); tgrad.addColorStop(1, '#ff5252');
    rr(ctx, 140, 664, Math.max(14, tw), 22, 10); ctx.fillStyle = tgrad; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; rr(ctx, 140, 664, 620, 22, 10); ctx.stroke();
    text(ctx, 'SAFE', 210, 675, 11, '#083650', 'center');
    text(ctx, 'SNAP ZONE', 700, 675, 11, '#ffffff', 'center');
    // reel progress
    text(ctx, g.phase === 'predator' ? 'KEEP IT DANCING' : 'REEL ' + Math.round(g.reelProgress) + '%', 858, 664, 13, '#ffffff', 'center');
    rr(ctx, 786, 676, 144, 14, 7); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
    const prog = g.phase === 'predator' ? (1 - Math.max(0, g.predator.timer) / 9.5) : g.reelProgress / 100;
    rr(ctx, 786, 676, Math.max(10, 144 * Math.min(1, prog)), 14, 7); ctx.fillStyle = '#ffd76a'; ctx.fill();
    text(ctx, ui.holding ? 'REELING...' : 'HOLD SPACE TO REEL · RELEASE IN RED', 548, 702, 12, '#c8ecf7', 'center', 700);
    return;
  }
  // idle / casting / waiting: spot + bait chips + cast button + message
  text(ctx, g.message, 548, 646, 14.5, '#ffffff', 'center', 700);
  SPOTS.forEach((s, i) => {
    const x = 112 + i * 148;
    buttons.push({ id: 'spot' + i, x, y: 660, w: 140, h: 40 });
    rr(ctx, x, 660, 140, 40, 10);
    ctx.fillStyle = g.spot === i ? '#ffd76a' : 'rgba(255,255,255,0.16)'; ctx.fill();
    text(ctx, (i + 1) + ' ' + s.name, x + 70, 674, 12.5, g.spot === i ? '#7a3c12' : '#ffffff', 'center');
    text(ctx, s.note, x + 70, 691, 10.5, g.spot === i ? '#a86a1e' : '#aee6f5', 'center', 700);
  });
  buttons.push({ id: 'bait', x: 712, y: 660, w: 150, h: 40 });
  rr(ctx, 712, 660, 150, 40, 10); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  text(ctx, 'BAIT: ' + BAITS[g.bait].name, 787, 674, 12, '#ffffff', 'center');
  text(ctx, BAITS[g.bait].price + 'c · band ' + (BAITS[g.bait].band + 1) + '  [Q]', 787, 691, 10.5, '#aee6f5', 'center', 700);
  buttons.push({ id: 'cast', x: 876, y: 656, w: 112, h: 48 });
  const cgrad = ctx.createLinearGradient(876, 656, 988, 704);
  cgrad.addColorStop(0, '#ffb84d'); cgrad.addColorStop(1, '#e85d1e');
  rr(ctx, 876, 656, 112, 48, 12); ctx.fillStyle = cgrad; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, ui.charging ? 'POWER ' + Math.round(ui.castPower * 100) + '%' : 'CAST', 932, 674, 17, '#ffffff', 'center');
  text(ctx, 'hold SPACE', 932, 693, 10.5, '#ffe9c4', 'center', 700);
  if (ui.charging) {
    rr(ctx, 876, 648, 112 * ui.castPower, 6, 3); ctx.fillStyle = '#3ddc84'; ctx.fill();
  }
  void t;
}

function drawTitle(ctx, g, t, buttons) {
  skyAndSea(ctx, g, t);
  drawFish(ctx, 620 + Math.sin(t * 0.2) * 160, bandCenterY(4) + 10, 520, PREDATORS[5], 1, t * 0.6, { silhouette: 'rgba(4,24,44,0.6)' });
  drawBoat(ctx, 920, SURFACE - 14, 320, t, '#c46a2e', '#8a4a1e');
  drawFisher(ctx, 908, SURFACE - 72, 0.88, t, 0.25, false);
  // hero hooked fish + predator tease
  drawFish(ctx, 640, bandCenterY(2), 150, SPECIES[11], -1, t * 1.6);
  drawFish(ctx, 920, bandCenterY(3), 300, PREDATORS[2], -1, t * 1.1);
  panel(ctx, 92, 64, 560, 300, 'rgba(6,48,74,0.82)');
  textShadow(ctx, 'BAITLADDER', 372, 122, 58, '#ffd76a', 'center');
  textShadow(ctx, 'APEX CHAIN', 372, 176, 44, '#ffffff', 'center');
  text(ctx, 'Land it safe — or feed it to something bigger.', 372, 222, 17, '#aee6f5', 'center', 700);
  const chips = ['24 SPECIES', '5 DEPTH BANDS', '6 PREDATORS', 'x8 CHAIN', '7-DAY MARKET', '4 SPOTS'];
  chips.forEach((c, i) => {
    const x = 128 + (i % 3) * 168, y = 248 + Math.floor(i / 3) * 42;
    rr(ctx, x, y, 156, 32, 9); ctx.fillStyle = 'rgba(255,215,106,0.22)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, c, x + 78, y + 16, 13.5, '#ffe9a8', 'center');
  });
  buttons.push({ id: 'start', x: 212, y: 392, w: 320, h: 58 });
  const grad = ctx.createLinearGradient(212, 392, 532, 450);
  grad.addColorStop(0, '#ffb84d'); grad.addColorStop(1, '#e85d1e');
  rr(ctx, 212, 392, 320, 58, 14); ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, 'START FISHING  [ENTER]', 372, 422, 21, '#ffffff', 'center');
  panel(ctx, 92, 472, 560, 196, 'rgba(255,251,238,0.94)');
  text(ctx, 'HOW THE LADDER WORKS', 372, 500, 16, '#0d4a6e', 'center');
  const lines = [
    '1. Cast into a depth band. Reel the fish in — mind the tension.',
    '2. LAND it for safe coins, or LIVE-BAIT it: x2, x4, x8 chain.',
    '3. A bigger predator comes for the bait. Snap = chain gone.',
    '4. Sell into a 7-day market. Beat the rival boat to ' + CONTRACT_GOAL + 'c.',
  ];
  lines.forEach((l, i) => text(ctx, l, 124, 534 + i * 30, 14.5, '#2c4a62', 'left', 700));
  text(ctx, 'SPACE cast/reel · L land · B live-bait · 1-4 spot · Q bait · J journal · M market', 640, 700, 13.5, '#ffffff', 'center', 700);
  topBar(ctx, g, buttons);
}

function drawJournal(ctx, g, t, buttons) {
  skyAndSea(ctx, g, t);
  panel(ctx, 70, 62, 1140, 600, 'rgba(255,251,238,0.96)', 'rgba(13,74,110,0.5)');
  text(ctx, 'DEPTH JOURNAL — 24 SPECIES · 5 BANDS', 640, 96, 24, '#0d4a6e', 'center');
  text(ctx, 'seen ' + g.journal.size + '/24 · today: ' + g.market.label + ' · tide ' + (g.tideDir > 0 ? 'pushing right >>>' : '<<< pulling left'), 640, 126, 14.5, '#5c7284', 'center', 700);
  for (let b = 0; b < 5; b++) {
    const y = 180 + b * 90;
    rr(ctx, 92, y - 38, 1096, 84, 12);
    const grad = ctx.createLinearGradient(92, y - 38, 1188, y + 46);
    grad.addColorStop(0, BANDS[b].top); grad.addColorStop(1, BANDS[b].bottom);
    ctx.fillStyle = grad; ctx.fill();
    text(ctx, BANDS[b].depth, 150, y - 24, 15, '#ffffff', 'center');
    BANDS[b].name.split(' ').forEach((w, i) => text(ctx, w, 150, y - 6 + i * 15, 11.5, '#dcf7ff', 'center', 700));
    text(ctx, 'market x' + g.market.mult[b].toFixed(2), 150, y + 30, 11.5, '#ffd76a', 'center');
    const inBand = SPECIES.filter((s) => s.band === b);
    inBand.forEach((s, i) => {
      const x = 330 + i * 168;
      const seen = g.journal.has(s.name);
      drawFish(ctx, x, y - 6, 92, s, 1, t + i * 2, seen ? {} : { alpha: 0.45 });
      text(ctx, seen ? s.name : '???', x, y + 26, 12, '#ffffff', 'center');
      text(ctx, s.kg[0] + '-' + s.kg[1] + 'kg · base ' + Math.round(s.price * g.priceMult(b)) + 'c', x, y + 42, 10.5, '#dcf7ff', 'center', 700);
    });
  }
  buttons.push({ id: 'back', x: 540, y: 664, w: 200, h: 42 });
  rr(ctx, 540, 664, 200, 42, 11); ctx.fillStyle = '#0d6e9e'; ctx.fill();
  text(ctx, 'BACK TO SEA  [J]', 640, 686, 15, '#ffffff', 'center');
  topBar(ctx, g, buttons);
}

function drawMarket(ctx, g, t, buttons) {
  skyAndSea(ctx, g, t);
  drawBoat(ctx, 300, SURFACE - 14, 300, t, '#c46a2e', '#8a4a1e');
  drawFisher(ctx, 288, SURFACE - 70, 0.84, t, 0.1, false);
  panel(ctx, 470, 62, 740, 600, 'rgba(255,251,238,0.97)', 'rgba(13,74,110,0.5)');
  text(ctx, 'MARKET & TACKLE SHOP', 840, 94, 24, '#0d4a6e', 'center');
  text(ctx, g.market.label + ' · coins ' + g.coins + 'c · contract ' + g.totalEarned + '/' + CONTRACT_GOAL + 'c · rival ' + g.rivalCoins + 'c', 840, 124, 14, '#5c7284', 'center', 700);
  // day ledger mini
  text(ctx, "TODAY'S CATCH", 512, 152, 13.5, '#c46a1e');
  const today = g.log.filter((e) => e.day === g.day);
  if (today.length === 0) text(ctx, 'nothing landed yet today', 512, 176, 13, '#7a8a96', 'left', 700);
  today.slice(0, 4).forEach((e, i) => {
    text(ctx, e.name + ' ' + e.kg.toFixed(1) + 'kg', 512, 176 + i * 22, 13, '#17324a', 'left', 700);
    text(ctx, (e.mult > 1 ? 'x' + e.mult + ' ' : '') + e.coins + 'c', 760, 176 + i * 22, 13, '#c46a1e', 'right');
  });
  text(ctx, 'day value ' + today.reduce((a, e) => a + e.coins, 0) + 'c · caught ' + g.caughtCount + ' · best ' + g.bestKg.toFixed(1) + 'kg', 512, 272, 13.5, '#0d4a6e', 'left');
  // tackle grid 12
  TACKLE.forEach((item, i) => {
    const x = 496 + (i % 3) * 238, y = 296 + Math.floor(i / 3) * 76;
    const owned = g.owned.has(i);
    const afford = g.coins >= item.price;
    buttons.push({ id: 'buy' + i, x, y, w: 226, h: 66 });
    rr(ctx, x, y, 226, 66, 11);
    ctx.fillStyle = owned ? 'rgba(61,220,132,0.30)' : afford ? 'rgba(31,168,196,0.14)' : 'rgba(120,130,140,0.14)';
    ctx.fill();
    ctx.strokeStyle = owned ? '#2ea86a' : 'rgba(13,74,110,0.4)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, item.name, x + 12, y + 18, 14, '#17324a');
    text(ctx, item.blurb, x + 12, y + 40, 12, '#5c7284', 'left', 700);
    text(ctx, owned ? 'OWNED' : item.price + 'c', x + 214, y + 18, 14, owned ? '#2ea86a' : afford ? '#c46a1e' : '#9aa8b2', 'right');
  });
  buttons.push({ id: 'nextday', x: 640, y: 612, w: 400, h: 44 });
  const grad = ctx.createLinearGradient(640, 612, 1040, 656);
  grad.addColorStop(0, '#ffb84d'); grad.addColorStop(1, '#e85d1e');
  rr(ctx, 640, 612, 400, 44, 12); ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, g.day >= 7 ? 'FINAL AUCTION — SEE RESULT' : 'END DAY ' + g.day + ' → DAY ' + (g.day + 1), 840, 635, 17, '#ffffff', 'center');
  buttons.push({ id: 'back', x: 496, y: 612, w: 120, h: 44 });
  rr(ctx, 496, 612, 120, 44, 12); ctx.fillStyle = '#0d6e9e'; ctx.fill();
  text(ctx, 'SEA [M]', 556, 635, 14, '#ffffff', 'center');
  topBar(ctx, g, buttons);
}

function drawEnd(ctx, g, t, buttons) {
  skyAndSea(ctx, g, t);
  drawFish(ctx, 640 + Math.sin(t * 0.18) * 150, bandCenterY(4) + 8, 500, PREDATORS[5], 1, t * 0.6, { silhouette: 'rgba(4,24,44,0.6)' });
  drawBoat(ctx, 640, SURFACE - 14, 340, t, '#c46a2e', '#8a4a1e');
  drawFisher(ctx, 628, SURFACE - 72, 0.88, t, 0.15, false);
  panel(ctx, 340, 196, 600, 400, 'rgba(255,251,238,0.97)', 'rgba(13,74,110,0.5)');
  text(ctx, '7-DAY CONTRACT RESULT', 640, 238, 26, '#0d4a6e', 'center');
  const won = g.totalEarned >= CONTRACT_GOAL && g.totalEarned > g.rivalCoins;
  text(ctx, won ? 'YOU BEAT THE RIVAL BOAT!' : 'THE RIVAL BOAT TAKES IT', 640, 276, 19, won ? '#2ea86a' : '#c22e2e', 'center');
  // grade seal
  ctx.beginPath(); ctx.arc(640, 356, 44, 0, Math.PI * 2);
  const seal = ctx.createRadialGradient(624, 340, 6, 640, 356, 46);
  seal.addColorStop(0, '#ffe9a8'); seal.addColorStop(1, '#e89c1e');
  ctx.fillStyle = seal; ctx.fill();
  ctx.strokeStyle = '#a86a1e'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, g.grade(), 640, 358, 46, '#7a3c12', 'center');
  const rows = [
    ['contract earned', g.totalEarned + 'c / ' + CONTRACT_GOAL + 'c'],
    ['rival boat', g.rivalCoins + 'c'],
    ['fish landed', g.stats.landed + ' · ' + g.caughtKg.toFixed(1) + 'kg · best ' + g.bestKg.toFixed(1) + 'kg'],
    ['live-bait chains', g.stats.chains + ' · snaps ' + g.stats.snaps + ' · apex seen ' + g.stats.apexSeen],
    ['species journal', g.journal.size + '/24'],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 420, 434 + i * 30, 15, '#5c7284', 'left', 700);
    text(ctx, v, 860, 434 + i * 30, 15, '#17324a', 'right');
  });
  buttons.push({ id: 'restart', x: 490, y: 612, w: 300, h: 48 });
  const grad = ctx.createLinearGradient(490, 612, 790, 660);
  grad.addColorStop(0, '#ffb84d'); grad.addColorStop(1, '#e85d1e');
  rr(ctx, 490, 612, 300, 48, 12); ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'FISH AGAIN  [ENTER]', 640, 637, 17, '#ffffff', 'center');
  topBar(ctx, g, buttons);
}

export function draw(ctx, g, t, ui) {
  const buttons = [];
  ctx.clearRect(0, 0, W, H);
  if (g.scene === 'title') drawTitle(ctx, g, t, buttons);
  else if (g.scene === 'journal') drawJournal(ctx, g, t, buttons);
  else if (g.scene === 'market') drawMarket(ctx, g, t, buttons);
  else if (g.scene === 'end') drawEnd(ctx, g, t, buttons);
  else drawPlay(ctx, g, t, ui, buttons);
  return buttons;
}
export { MARKET_DAYS };
