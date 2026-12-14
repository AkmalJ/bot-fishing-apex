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
  sky.addColorStop(0, '#6fd3ee'); sky.addColorStop(0.55, '#a8ecf7'); sky.addColorStop(1, '#e8fbff');
  ctx.fillStyle = sky; ctx.fillRect(0, 44, W, SURFACE - 44);
  // warm sun glow, no icon rays
  const glow = ctx.createRadialGradient(1120, 86, 6, 1120, 86, 150);
  glow.addColorStop(0, 'rgba(255,240,180,0.95)');
  glow.addColorStop(0.25, 'rgba(255,214,110,0.55)');
  glow.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = glow; ctx.fillRect(940, 44, 340, SURFACE - 44);
  const sun = ctx.createRadialGradient(1112, 78, 4, 1120, 86, 34);
  sun.addColorStop(0, '#fff8d8'); sun.addColorStop(0.7, '#ffd76a'); sun.addColorStop(1, '#ffb84d');
  ctx.beginPath(); ctx.arc(1120, 86, 29, 0, Math.PI * 2); ctx.fillStyle = sun; ctx.fill();
  // painterly clouds: shaded underside, lit tops, soft edges
  for (const [cx, cy, s] of [[190, 82, 1.05], [540, 66, 0.8], [830, 90, 1.2], [1030, 62, 0.65]]) {
    const drift = Math.sin(t * 0.12 + cx) * 8;
    for (const [ox, oy, r] of [[-46, 8, 22], [-18, -4, 30], [16, -10, 34], [48, 2, 25], [74, 10, 17]]) {
      const cg = ctx.createRadialGradient(cx + drift + ox * s - 6, cy + oy * s - 8, 3, cx + drift + ox * s, cy + oy * s, r * s);
      cg.addColorStop(0, 'rgba(255,255,255,0.98)');
      cg.addColorStop(0.65, 'rgba(240,250,255,0.92)');
      cg.addColorStop(1, 'rgba(196,228,242,0.55)');
      ctx.beginPath(); ctx.arc(cx + drift + ox * s, cy + oy * s, r * s, 0, Math.PI * 2); ctx.fillStyle = cg; ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(cx + drift + 12 * s, cy + 16 * s, 72 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(150,200,224,0.35)'; ctx.fill();
  }
  // layered distant headlands: far haze ridge, near green ridge with tree speckle
  for (const [base, amp, col, seed] of [[SURFACE, 52, 'rgba(110,180,196,0.55)', 3], [SURFACE, 34, '#4da87e', 7]]) {
    ctx.beginPath(); ctx.moveTo(0, base);
    for (let x = 0; x <= W; x += 64) {
      const y = base - amp * (0.45 + 0.55 * Math.abs(Math.sin(x * 0.006 + seed))) - Math.sin(x * 0.02 + seed) * 5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, base); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  ctx.fillStyle = 'rgba(24,96,64,0.5)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 149) % W;
    const y = SURFACE - 8 - ((i * 37) % 26);
    ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(0, SURFACE - 4, W, 4);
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
    // painterly water texture per band: current streaks, caustics, plankton
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.16 - b * 0.022) + ')';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const sx = 90 + ((i * 167 + b * 61) % 900);
      const sy = y + 14 + ((i * 29 + b * 17) % (BAND_H - 26));
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 34, sy - 4, sx + 72, sy + 1);
      ctx.stroke();
    }
    if (b < 2) {
      ctx.strokeStyle = 'rgba(255,255,240,0.30)'; ctx.lineWidth = 2.4;
      for (let i = 0; i < 12; i++) {
        const cx2 = 110 + ((i * 197 + b * 83) % 880);
        const cy2 = y + 16 + ((i * 41) % (BAND_H - 30));
        ctx.beginPath(); ctx.ellipse(cx2, cy2, 26, 6, 0.12, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(230,250,255,' + (0.5 - b * 0.07) + ')';
    for (let i = 0; i < 34; i++) {
      const px = 88 + ((i * 271 + b * 131) % 920);
      const py = y + 6 + ((i * 53 + b * 29) % (BAND_H - 12));
      ctx.beginPath(); ctx.arc(px, py, 1 + (i % 3) * 0.7, 0, Math.PI * 2); ctx.fill();
    }
    // distant rock silhouette per band for atmospheric depth
    ctx.fillStyle = 'rgba(6,52,84,' + (0.16 + b * 0.05) + ')';
    ctx.beginPath();
    const rx0 = 84 + (b % 2) * 560;
    ctx.moveTo(rx0, y + BAND_H);
    ctx.quadraticCurveTo(rx0 + 60, y + BAND_H - 44 - b * 5, rx0 + 130, y + BAND_H - 30);
    ctx.quadraticCurveTo(rx0 + 200, y + BAND_H - 52, rx0 + 270, y + BAND_H);
    ctx.closePath(); ctx.fill();
    // band separator foam line
    ctx.strokeStyle = 'rgba(255,255,255,0.34)'; ctx.lineWidth = 1.8;
    ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 14 * g.tideDir;
    ctx.beginPath(); ctx.moveTo(96, y + 1); ctx.lineTo(1004, y + 1); ctx.stroke();
    ctx.setLineDash([]);
  }
  // depth vignette: darker edges + abyss floor glow spots (bioluminescence)
  const vig = ctx.createLinearGradient(0, SURFACE, 0, H);
  vig.addColorStop(0, 'rgba(4,40,66,0)');
  vig.addColorStop(1, 'rgba(2,22,44,0.42)');
  ctx.fillStyle = vig; ctx.fillRect(0, SURFACE, W, H - SURFACE);
  for (let i = 0; i < 16; i++) {
    const gx = 120 + ((i * 239) % 860);
    const gy = SURFACE + BAND_H * 4 + 18 + ((i * 31) % 70);
    const gg = ctx.createRadialGradient(gx, gy, 1, gx, gy, 16);
    gg.addColorStop(0, 'rgba(120,240,220,0.75)');
    gg.addColorStop(1, 'rgba(120,240,220,0)');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(gx, gy, 16, 0, Math.PI * 2); ctx.fill();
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

function kelpBlade(ctx, kx, baseY, height, sway, hue) {
  // filled ribbon blade with gradient, centre vein and edge light
  const grad = ctx.createLinearGradient(kx, baseY, kx, baseY - height);
  grad.addColorStop(0, 'rgba(18,110,66,0.92)');
  grad.addColorStop(0.6, hue);
  grad.addColorStop(1, 'rgba(120,230,160,0.9)');
  ctx.beginPath();
  ctx.moveTo(kx - 7, baseY);
  ctx.bezierCurveTo(kx - 16 + sway * 0.4, baseY - height * 0.4, kx + sway - 9, baseY - height * 0.75, kx + sway * 1.5, baseY - height);
  ctx.bezierCurveTo(kx + sway + 10, baseY - height * 0.72, kx + 15 + sway * 0.4, baseY - height * 0.38, kx + 7, baseY);
  ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = 'rgba(220,255,230,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(kx, baseY - 4);
  ctx.bezierCurveTo(kx + sway * 0.4, baseY - height * 0.45, kx + sway, baseY - height * 0.78, kx + sway * 1.5, baseY - height + 3);
  ctx.stroke();
  // side leaflets
  ctx.fillStyle = 'rgba(64,196,116,0.85)';
  for (let j = 1; j <= 3; j++) {
    const ly = baseY - height * j * 0.24;
    const lx = kx + sway * j * 0.32;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(lx + side * 26, ly - 8, lx + side * 34, ly + 8);
      ctx.quadraticCurveTo(lx + side * 16, ly + 10, lx, ly + 6);
      ctx.closePath(); ctx.fill();
    }
  }
}

function reefAndKelp(ctx, t) {
  // kelp forest: layered ribbon blades, back row darker/smaller, front row lit
  for (let i = 0; i < 7; i++) {
    const kx = 150 + i * 138 + (i % 3) * 26;
    kelpBlade(ctx, kx, SURFACE + BAND_H * 2.62, 96 + (i % 3) * 22, Math.sin(t * 1.2 + i * 1.9) * 8, 'rgba(34,150,92,0.85)');
  }
  for (let i = 0; i < 6; i++) {
    const kx = 196 + i * 152 + (i % 2) * 30;
    kelpBlade(ctx, kx, SURFACE + BAND_H * 2.72, 128 + (i % 3) * 26, Math.sin(t * 1.5 + i * 2.4) * 11, 'rgba(46,186,110,0.94)');
  }
  // seagrass tufts on band floors
  ctx.strokeStyle = 'rgba(52,190,120,0.8)'; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const gx = 110 + ((i * 173) % 880);
    const gy = SURFACE + BAND_H * (2 + (i % 3)) - 2;
    ctx.lineWidth = 2.4;
    for (let b = -2; b <= 2; b++) {
      ctx.beginPath();
      ctx.moveTo(gx + b * 4, gy);
      ctx.quadraticCurveTo(gx + b * 7, gy - 16, gx + b * 10 + Math.sin(t * 2 + i) * 3, gy - 26 - Math.abs(b) * -3);
      ctx.stroke();
    }
  }
  // natural reef clusters: shaded rock, brain-coral dome, sea fan, anemone, tube sponges
  const corals = [[168, 3, '#ff7d9c'], [356, 3, '#ffb84d'], [572, 3, '#c97fe8'], [796, 3, '#ff8c6a'], [238, 5, '#e85d8d'], [502, 5, '#f26d8d'], [742, 5, '#9c6fe8'], [948, 5, '#ff7d6a']];
  corals.forEach(([cx, band, col], ci) => {
    const baseY = SURFACE + BAND_H * band - 2;
    // rock cluster with facets
    for (const [ox, rw, rh, shade] of [[-34, 52, 26, 'rgba(30,72,98,0.85)'], [8, 64, 34, 'rgba(42,92,120,0.9)'], [44, 44, 22, 'rgba(24,60,86,0.85)']]) {
      ctx.beginPath();
      ctx.moveTo(cx + ox - rw / 2, baseY + 3);
      ctx.quadraticCurveTo(cx + ox - rw * 0.28, baseY - rh, cx + ox + rw * 0.1, baseY - rh - 4);
      ctx.quadraticCurveTo(cx + ox + rw * 0.42, baseY - rh * 0.7, cx + ox + rw / 2, baseY + 3);
      ctx.closePath(); ctx.fillStyle = shade; ctx.fill();
      ctx.strokeStyle = 'rgba(190,235,250,0.35)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + ox - rw * 0.3, baseY - rh * 0.72);
      ctx.quadraticCurveTo(cx + ox, baseY - rh - 2, cx + ox + rw * 0.3, baseY - rh * 0.66);
      ctx.stroke();
    }
    if (ci % 3 === 0) {
      // brain coral dome with groove arcs
      const dome = ctx.createRadialGradient(cx - 12, baseY - 34, 5, cx, baseY - 16, 44);
      dome.addColorStop(0, '#ffd9e2'); dome.addColorStop(0.55, col); dome.addColorStop(1, 'rgba(90,30,60,0.9)');
      ctx.beginPath(); ctx.ellipse(cx, baseY - 8, 42, 30, 0, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = dome; ctx.fill();
      ctx.strokeStyle = 'rgba(90,26,52,0.55)'; ctx.lineWidth = 2;
      for (let a = 0; a < 5; a++) {
        ctx.beginPath();
        ctx.ellipse(cx, baseY - 8, 36 - a * 7, 25 - a * 5, 0, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      }
    } else if (ci % 3 === 1) {
      // sea fan: translucent fan with mesh veins
      ctx.save();
      ctx.translate(cx, baseY - 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-46, -26, -40, -66, -12, -78);
      ctx.bezierCurveTo(16, -88, 44, -62, 40, -24);
      ctx.bezierCurveTo(28, -8, 12, -2, 0, 0);
      ctx.closePath();
      ctx.fillStyle = col + '55'; ctx.fill();
      ctx.clip();
      ctx.strokeStyle = col; ctx.lineWidth = 1.4;
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * 9, -42, i * 11, -84); ctx.stroke();
      }
      for (let r = 14; r < 84; r += 13) {
        ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      }
      ctx.restore();
    } else {
      // anemone: soft tentacles with lit tips + tube sponges beside
      ctx.strokeStyle = col; ctx.lineCap = 'round';
      for (let i = 0; i < 15; i++) {
        const a = Math.PI * (0.08 + i * 0.06);
        const tx = cx + Math.cos(a) * 30;
        const ty = baseY - 12 - Math.sin(a) * 34;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 10, baseY - 8);
        ctx.quadraticCurveTo(cx + Math.cos(a) * 24, baseY - 22, tx + Math.sin(t * 2.4 + i) * 3, ty);
        ctx.stroke();
        ctx.fillStyle = '#ffe9f2';
        ctx.beginPath(); ctx.arc(tx + Math.sin(t * 2.4 + i) * 3, ty, 3.4, 0, Math.PI * 2); ctx.fill();
      }
      for (const [ox, hh] of [[-52, 38], [-40, 52], [48, 44]]) {
        const tube = ctx.createLinearGradient(cx + ox - 8, 0, cx + ox + 8, 0);
        tube.addColorStop(0, '#8a5a9e'); tube.addColorStop(0.5, '#c97fe8'); tube.addColorStop(1, '#6a3f82');
        rr(ctx, cx + ox - 8, baseY - hh, 16, hh, 7); ctx.fillStyle = tube; ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + ox, baseY - hh, 8, 4, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#2c1838'; ctx.fill();
      }
    }
  });
  // abyss floor: rippled sand shelf, shaded boulders, shells and starfish
  const sand = ctx.createLinearGradient(0, H - 44, 0, H);
  sand.addColorStop(0, 'rgba(214,196,150,0.55)');
  sand.addColorStop(1, 'rgba(120,104,74,0.75)');
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, H - 30 - Math.sin(x * 0.012) * 9);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = sand; ctx.fill();
  ctx.strokeStyle = 'rgba(255,244,210,0.4)'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 12; i++) {
    const sx = 90 + i * 102;
    ctx.beginPath();
    ctx.moveTo(sx, H - 18 - (i % 3) * 5);
    ctx.quadraticCurveTo(sx + 26, H - 24 - (i % 3) * 5, sx + 54, H - 17 - (i % 3) * 5);
    ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const rx = 150 + i * 178;
    const rock = ctx.createLinearGradient(rx, H - 52, rx, H);
    rock.addColorStop(0, 'rgba(66,104,128,0.95)');
    rock.addColorStop(1, 'rgba(16,44,66,0.95)');
    ctx.beginPath();
    ctx.moveTo(rx - 58, H);
    ctx.quadraticCurveTo(rx - 30, H - 44 - (i % 3) * 9, rx + 8, H - 38);
    ctx.quadraticCurveTo(rx + 48, H - 30, rx + 62, H);
    ctx.closePath(); ctx.fillStyle = rock; ctx.fill();
    ctx.strokeStyle = 'rgba(200,240,252,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx - 34, H - 34 - (i % 3) * 7);
    ctx.quadraticCurveTo(rx, H - 44 - (i % 3) * 9, rx + 34, H - 32);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const sx = 130 + ((i * 211) % 840);
    const sy = H - 14 - (i % 3) * 6;
    if (i % 2) {
      ctx.fillStyle = '#ffb84d';
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(i * 0.7);
      ctx.beginPath();
      for (let p = 0; p < 10; p++) {
        const a = p * Math.PI / 5 - Math.PI / 2;
        const r = p % 2 ? 4.5 : 11;
        if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill(); ctx.restore();
    } else {
      ctx.beginPath(); ctx.ellipse(sx, sy, 10, 6, 0.3, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#ffe3ee'; ctx.fill();
      ctx.strokeStyle = 'rgba(196,106,140,0.7)'; ctx.lineWidth = 1.4;
      for (let l = -2; l <= 2; l++) {
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + l * 4, sy - 6); ctx.stroke();
      }
    }
  }
}

function ambientFish(ctx, g, t) {
  SPECIES.forEach((s, i) => {
    if (g.fish && g.fish.species.name === s.name) return;
    if (g.scene === 'title' && i % 2 === 0) return;
    const lane = (i * 37) % 3;
    const speed = 9 + (i % 5) * 3;
    const span = 980;
    let x = 110 + ((i * 173 + t * speed * (i % 2 ? 1 : -1)) % span + span) % span;
    const y = bandCenterY(s.band) + (lane - 1) * 30 + Math.sin(t * 1.8 + i * 2.3) * 6;
    const len = 44 + (i % 4) * 11 + s.band * 5;
    drawFish(ctx, x, y, len, s, i % 2 ? 1 : -1, t + i, { alpha: g.scene === 'title' ? 0.55 : 0.85 });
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
  panel(ctx, 6, SURFACE + 8, 88, H - SURFACE - 16, 'rgba(6,48,74,0.66)');
  for (let b = 0; b < 5; b++) {
    const y = bandCenterY(b);
    const active = (g.phase === 'fight' || g.phase === 'predator' || g.phase === 'decision') && g.hookBand === b;
    if (active) { rr(ctx, 11, y - 36, 78, 72, 9); ctx.fillStyle = 'rgba(255,215,106,0.34)'; ctx.fill(); }
    text(ctx, BANDS[b].depth, 50, y - 20, 14.5, active ? '#ffd76a' : '#ffffff', 'center');
    const words = BANDS[b].name.split(' ');
    words.forEach((w, i) => text(ctx, w, 50, y + 1 + i * 16, 12, BANDS[b].label, 'center', 700));
    // tide migration arrow
    ctx.fillStyle = 'rgba(174,230,245,0.9)';
    const ax = 50 + g.tideDir * 17;
    ctx.beginPath();
    ctx.moveTo(ax + g.tideDir * 9, y + 38);
    ctx.lineTo(ax - g.tideDir * 7, y + 32);
    ctx.lineTo(ax - g.tideDir * 7, y + 44);
    ctx.closePath(); ctx.fill();
  }
}

function ledgerPanel(ctx, g) {
  panel(ctx, 1012, 56, 256, 486, 'rgba(255,251,238,0.95)', 'rgba(13,74,110,0.5)');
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
  text(ctx, 'J journal · M market/shop', 1140, 526, 12.5, '#5c7284', 'center', 700);
}

function chainLadder(ctx, g, t) {
  const x = 962, top = 196, rungH = 96;
  panel(ctx, 922, 168, 80, 452, 'rgba(6,48,74,0.55)');
  text(ctx, 'CHAIN', 962, 188, 13, '#ffd76a', 'center');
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
    rr(ctx, 962 - 24, y + 25, 48, 18, 8); ctx.fillStyle = 'rgba(6,48,74,0.85)'; ctx.fill();
    text(ctx, labels[i], 962, y + 34, 11.5, active ? '#ffd76a' : '#c8ecf7', 'center', 700);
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
  // rival boat: small, far right on the surface, clear of the hooked-fish zone
  drawBoat(ctx, 816, SURFACE - 20, 152, t + 2, '#8a4d6b', '#5c2e44');
  panel(ctx, 762, SURFACE - 68, 108, 25, 'rgba(92,32,52,0.88)');
  text(ctx, 'RIVAL BOAT', 816, SURFACE - 55, 12.5, '#ffe2ea', 'center');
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
    if (g.phase === 'decision') fishPos = { x: 528, y: SURFACE + 58 + Math.sin(t * 7) * 5 };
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
    ctx.font = '800 15px "Trebuchet MS", Verdana, sans-serif';
    const tw = ctx.measureText(label).width + 24;
    const lx = Math.max(108 + tw / 2, Math.min(912 - tw / 2, fishPos.x + 44));
    const ly = Math.max(56, fishPos.y - len * 0.42 - 42);
    panel(ctx, lx - tw / 2, ly, tw, 29, 'rgba(6,48,74,0.88)');
    text(ctx, label, lx, ly + 15, 15, '#ffffff', 'center');
  }
  if (g.predator && fishPos) {
    const plen = 182 + g.predator.def.tier * 23;
    // whole predator incl. tail stays left of the chain ladder (panel starts x=922)
    const px = Math.min(876 - plen * 0.70, fishPos.x + 100 + g.predator.x * 120);
    const py = fishPos.y + 92 + Math.sin(t * 2.4) * 8;
    drawFish(ctx, px, py, plen, g.predator.def, -1, t * 1.2);
    const label = g.predator.def.name + ' ' + g.predator.kg.toFixed(0) + 'kg · STRIKE IN ' + Math.max(0, g.predator.timer).toFixed(0) + 's';
    ctx.font = '900 16px "Trebuchet MS", Verdana, sans-serif';
    const tw = ctx.measureText(label).width + 26;
    const lx = Math.max(108 + tw / 2, Math.min(912 - tw / 2, px));
    const ly = py - plen * 0.30 - 46;
    panel(ctx, lx - tw / 2, ly, tw, 31, 'rgba(122,26,26,0.9)');
    text(ctx, label, lx, ly + 16, 16, '#ffe2e2', 'center');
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
    const apexIn = g.predator ? '   APEX IN ' + Math.max(0, g.predator.timer).toFixed(0) + 's' : '';
    text(ctx, 'SNAP RISK ' + g.snapRisk + '%   LINE ' + Math.max(0, Math.round(g.lineHp)) + '/' + g.lineMax() + apexIn + '   CHAIN x' + CHAIN_MULTS[g.chain], 548, 646, 16.5, g.snapRisk > 55 ? '#ffb0b0' : '#aee6f5', 'center');
    buttons.push({ id: 'land', x: 132, y: 658, w: 392, h: 48 });
    const lgrad = ctx.createLinearGradient(132, 658, 132, 706);
    lgrad.addColorStop(0, '#3cc47c'); lgrad.addColorStop(1, '#1e8c52');
    rr(ctx, 132, 658, 392, 48, 13); ctx.fillStyle = lgrad; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke();
    text(ctx, 'LAND IT · +' + g.chainValue + 'c SAFE  [L]', 328, 683, 21, '#ffffff', 'center');
    buttons.push({ id: 'livebait', x: 544, y: 658, w: 436, h: 48 });
    const grad = ctx.createLinearGradient(544, 658, 980, 706);
    grad.addColorStop(0, '#f06a24'); grad.addColorStop(1, '#c22e2e');
    rr(ctx, 544, 658, 436, 48, 13); ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, 'LIVE BAIT x' + nextMult + ' · AIM ' + target + 'c  [B]', 762, 683, 21, '#ffffff', 'center');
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
  // keyart scene: fisher mid-strike right, hooked tuna centre, predator closing,
  // APEX silhouette cruising the abyss — no panel boxes over the scene
  drawFish(ctx, 660 + Math.sin(t * 0.2) * 110, bandCenterY(4) + 26, 500, PREDATORS[5], 1, t * 0.6, { silhouette: 'rgba(4,24,44,0.48)' });
  drawBoat(ctx, 946, SURFACE - 14, 330, t, '#c46a2e', '#8a4a1e');
  const tip = drawFisher(ctx, 934, SURFACE - 74, 0.94, t, 0.42, false);
  const heroFish = { x: 724, y: bandCenterY(2) - 6 };
  drawFish(ctx, heroFish.x, heroFish.y, 168, SPECIES[11], -1, t * 1.6);
  drawFish(ctx, 966, bandCenterY(3) + 16, 316, PREDATORS[2], -1, t * 1.1);
  // taut line rod tip -> hooked fish + splash crown
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + heroFish.x) / 2, Math.max(tip.y, heroFish.y) + 8, heroFish.x + 58, heroFish.y - 14);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(heroFish.x + 40, SURFACE + 8, 36 + i * 24, 8 + i * 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // title lockup top-left, text over sky with soft shadow only
  textShadow(ctx, 'BAITLADDER', 64, 104, 72, '#ffd76a', 'left');
  textShadow(ctx, 'APEX CHAIN', 66, 162, 50, '#ffffff', 'left');
  textShadow(ctx, 'Land it safe — or feed it to something bigger.', 68, 202, 18, '#ffffff', 'left', 800);
  // spec chips: one translucent row under the tagline
  const chips = ['24 SPECIES', '5 BANDS', '6 PREDATORS', 'x8 CHAIN', '7-DAY MARKET', '8 BAITS', '12 TACKLE'];
  let chipX = 64;
  ctx.font = '800 13px "Trebuchet MS", Verdana, sans-serif';
  chips.forEach((c) => {
    const w = ctx.measureText(c).width + 24;
    rr(ctx, chipX, 232, w, 30, 15); ctx.fillStyle = 'rgba(6,48,74,0.62)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,0.85)'; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, c, chipX + w / 2, 248, 13, '#ffe9a8', 'center');
    chipX += w + 9;
  });
  // ladder rules as four numbered translucent strips, left column
  const lines = [
    'Cast into a depth band — reel it in, mind the tension',
    'LAND it safe, or LIVE-BAIT it: x2 · x4 · x8 chain',
    'A bigger predator comes for the bait — snap = chain gone',
    'Sell into a 7-day market — beat the rival boat to ' + CONTRACT_GOAL + 'c',
  ];
  lines.forEach((l, i) => {
    const y = 300 + i * 46;
    rr(ctx, 64, y, 492, 38, 11); ctx.fillStyle = 'rgba(6,48,74,0.58)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(92, y + 19, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd76a'; ctx.fill();
    text(ctx, String(i + 1), 92, y + 20, 14, '#7a3c12', 'center');
    text(ctx, l, 118, y + 20, 14, '#ffffff', 'left', 700);
  });
  buttons.push({ id: 'start', x: 64, y: 500, w: 340, h: 62 });
  const grad = ctx.createLinearGradient(64, 500, 404, 562);
  grad.addColorStop(0, '#ffb84d'); grad.addColorStop(1, '#e85d1e');
  rr(ctx, 64, 500, 340, 62, 15); ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.stroke();
  text(ctx, 'START FISHING  [ENTER]', 234, 532, 22, '#ffffff', 'center');
  // controls strip bottom, translucent, clear of the abyss silhouette head
  rr(ctx, 64, 664, 700, 34, 10); ctx.fillStyle = 'rgba(6,48,74,0.66)'; ctx.fill();
  text(ctx, 'SPACE cast/reel · L land · B live-bait · 1-4 spot · Q bait · J journal · M market', 414, 682, 13.5, '#eafcff', 'center', 700);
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
