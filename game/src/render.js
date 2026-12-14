// LEAPFALL: GORGE CHAIN — cinematic waterfall gorge renderer. One painted scene, slim HUD.
import { BANDS, SPECIES, BAITS, TACKLE, SPOTS, CONTRACT_GOAL, CHAIN_MULTS } from './data.js';

export const W = 1280;
export const H = 720;
const FONT = '"Trebuchet MS", Verdana, sans-serif';
// v4 painted art (oil-painting gorge + sprites), loaded once
const ART = {};
let artLoaded = 0;
for (const [key, src] of [['gorge', 'assets/gorge.jpg'], ['fisher', 'assets/fisher.webp'],
  ['salmon', 'assets/salmon.webp'], ['predator', 'assets/predator.webp']]) {
  const img = new Image();
  img.onload = () => { artLoaded++; };
  img.src = src;
  ART[key] = img;
}
export function isArtReady() { return artLoaded >= 4; }
function sprite(ctx, img, x, y, w) {
  if (!img.complete || !img.naturalWidth) return 0;
  const h = w * img.naturalHeight / img.naturalWidth;
  ctx.drawImage(img, x, y, w, h);
  return h;
}

function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function txt(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = weight + ' ' + size + 'px ' + FONT; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function pill(ctx, s, x, y, size, fg, bg) {
  ctx.font = 'bold ' + size + 'px ' + FONT;
  const w = ctx.measureText(s).width + 22;
  ctx.fillStyle = bg; rr(ctx, x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85); ctx.fill();
  txt(ctx, s, x, y + 1, size, fg, 'center');
  return w;
}
function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, (n >> 16) - 46), gg = Math.max(0, ((n >> 8) & 255) - 46), b = Math.max(0, (n & 255) - 40);
  return 'rgb(' + r + ',' + gg + ',' + b + ')';
}

// ---------- painted gorge ----------
function cliff(ctx, pts, base, dark, light, seed) {
  const g = ctx.createLinearGradient(0, 40, 0, 720);
  g.addColorStop(0, light); g.addColorStop(0.55, base); g.addColorStop(1, dark);
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  const r = rng(seed);
  for (let i = 0; i < 90; i++) {
    const y = 60 + r() * 640, x = r() * 1280, len = 40 + r() * 180;
    ctx.strokeStyle = r() > 0.5 ? 'rgba(255,235,200,0.13)' : 'rgba(20,30,40,0.20)';
    ctx.lineWidth = 2 + r() * 5;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y + (r() - 0.5) * 22, x + len, y + (r() - 0.5) * 14); ctx.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const x = r() * 1280, y = 120 + r() * 560;
    ctx.fillStyle = 'rgba(64,140,84,' + (0.12 + r() * 0.2) + ')';
    ctx.beginPath(); ctx.ellipse(x, y, 14 + r() * 42, 6 + r() * 14, r() * 0.6 - 0.3, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function pine(ctx, x, y, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - h * 0.02, y - h * 0.18, h * 0.04, h * 0.18);
  for (let i = 0; i < 4; i++) {
    const w = h * (0.42 - i * 0.085), yy = y - h * (0.14 + i * 0.2);
    ctx.beginPath(); ctx.moveTo(x - w / 2, yy); ctx.lineTo(x, yy - h * 0.34); ctx.lineTo(x + w / 2, yy); ctx.closePath(); ctx.fill();
  }
}
function waterfall(ctx, x, y0, y1, w, t) {
  const g = ctx.createLinearGradient(x, y0, x, y1);
  g.addColorStop(0, 'rgba(240,252,255,0.95)'); g.addColorStop(0.7, 'rgba(170,225,245,0.85)'); g.addColorStop(1, 'rgba(220,248,255,0.95)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y0);
  ctx.quadraticCurveTo(x - w * 0.62, (y0 + y1) / 2, x - w * 0.78, y1);
  ctx.lineTo(x + w * 0.78, y1);
  ctx.quadraticCurveTo(x + w * 0.62, (y0 + y1) / 2, x + w / 2, y0);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  const r = rng(77);
  for (let i = 0; i < 26; i++) {
    const fx = x - w / 2 + r() * w, off = (t * (140 + r() * 160) + r() * 300) % (y1 - y0 + 80);
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.25 + r() * 0.5) + ')';
    ctx.lineWidth = 1.5 + r() * 3;
    ctx.beginPath(); ctx.moveTo(fx, y0 + off - 60); ctx.lineTo(fx + (r() - 0.5) * 8, y0 + off); ctx.stroke();
  }
  ctx.restore();
  for (let i = 0; i < 9; i++) {
    const fx = x + Math.sin(i * 2.4 + t * 1.3) * w * 0.55;
    ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.1 * Math.sin(t * 2 + i)) + ')';
    ctx.beginPath(); ctx.ellipse(fx, y1 + 2 + (i % 3) * 5, w * (0.22 + (i % 4) * 0.07), 7 + (i % 3) * 3, 0, 0, 7); ctx.fill();
  }
  const mg = ctx.createRadialGradient(x, y1 - 8, 4, x, y1 - 8, w * 1.15);
  mg.addColorStop(0, 'rgba(255,255,255,0.34)'); mg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(x, y1 - 10, w * 1.15, 42, 0, 0, 7); ctx.fill();
}
function pool(ctx, x, y, w, h, band, t) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, BANDS[band].top); g.addColorStop(1, BANDS[band].bottom);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y + h / 2, w / 2, h / 2, 0, 0, 7); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x, y + h / 2, w / 2, h / 2, 0, 0, 7); ctx.clip();
  const r = rng(300 + band * 17);
  for (let i = 0; i < 22; i++) {
    const sy = y + 6 + r() * (h - 12), sx = x - w / 2 + ((r() * w + t * (18 + r() * 30)) % w);
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.10 + r() * 0.22) + ')';
    ctx.lineWidth = 1.6 + r() * 2;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + 26, sy - 3, sx + 54 + r() * 40, sy); ctx.stroke();
  }
  const sg = ctx.createLinearGradient(0, y, 0, y + h * 0.5);
  sg.addColorStop(0, 'rgba(255,246,200,0.30)'); sg.addColorStop(1, 'rgba(255,246,200,0)');
  ctx.fillStyle = sg; ctx.fillRect(x - w / 2, y, w, h * 0.5);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y + h / 2, w / 2, h / 2, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  // rocky front lip so the pool sits in the gorge, not on it
  ctx.fillStyle = 'rgba(74,60,44,0.92)';
  ctx.beginPath(); ctx.ellipse(x, y + h - 4, w / 2 + 6, h * 0.30, 0, 0.12 * Math.PI, 0.88 * Math.PI); ctx.fill();
  ctx.fillStyle = 'rgba(146,124,92,0.9)';
  ctx.beginPath(); ctx.ellipse(x, y + h - 8, w / 2 + 2, h * 0.24, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(x, y + h - 10, w / 2 - 4, h * 0.22, 0, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
}
function gorge(ctx, t, labels = true) {
  if (ART.gorge.complete && ART.gorge.naturalWidth) {
    ctx.drawImage(ART.gorge, 0, 0, W, H);
    // drifting mist bands over the falls
    for (let i = 0; i < 3; i++) {
      const mx = 420 + i * 260 + Math.sin(t * 0.24 + i * 2.1) * 34;
      const mg = ctx.createRadialGradient(mx, 330 + i * 90, 8, mx, 330 + i * 90, 190);
      mg.addColorStop(0, 'rgba(255,250,235,0.20)'); mg.addColorStop(1, 'rgba(255,250,235,0)');
      ctx.fillStyle = mg; ctx.fillRect(mx - 200, 130 + i * 90, 400, 400);
    }
    // tier labels pinned to the painted pools (measured on gorge.jpg 1280x720)
    const tiers = [['TIER 5 · CROWN POOL', 862, 138], ['TIER 4 · MIST FALLS', 596, 318],
      ['TIER 3 · SALMON STEPS', 782, 430], ['TIER 2 · FERN POOL', 322, 438], ['TIER 1 · LOWER RUN', 640, 578]];
    if (labels) for (const [s, x, y] of tiers) pill(ctx, s, x, y, 13, '#ffe9b8', 'rgba(10,38,48,0.72)');
    // living water: foam rings + current ripples on the painted pools, falls shimmer
    const pools = [[760, 318, 150], [820, 428, 140], [500, 432, 110], [730, 584, 130]];
    pools.forEach(([px, py, pw], i) => {
      for (let k = 0; k < 3; k++) {
        const ph = (t * 0.35 + k / 3 + i * 0.17) % 1;
        ctx.strokeStyle = 'rgba(240,252,255,' + (0.34 * (1 - ph)) + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(px, py, pw * ph, pw * 0.16 * ph, 0, 0, 7); ctx.stroke();
      }
    });
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [fx2, fy2, fh] of [[952, 180, 190], [612, 352, 84], [792, 486, 96], [408, 486, 80]]) {
      const fg = ctx.createLinearGradient(fx2, fy2, fx2, fy2 + fh);
      fg.addColorStop(0, 'rgba(255,246,220,' + (0.10 + Math.sin(t * 3 + fx2) * 0.04) + ')');
      fg.addColorStop(1, 'rgba(255,246,220,0)');
      ctx.fillStyle = fg; ctx.fillRect(fx2 - 16, fy2, 32, fh);
    }
    ctx.restore();
    return;
  }
  gorgeVector(ctx, t);
}
function gorgeVector(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#8fd4ee'); sky.addColorStop(0.6, '#cdeeda'); sky.addColorStop(1, '#fdf0c4');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const sun = ctx.createRadialGradient(1060, 86, 8, 1060, 86, 300);
  sun.addColorStop(0, 'rgba(255,240,190,0.95)'); sun.addColorStop(0.25, 'rgba(255,220,150,0.45)'); sun.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = sun; ctx.fillRect(700, 0, 580, 420);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(1060, 86, 34, 0, 7); ctx.fill();
  cliff(ctx, [[0, 210], [180, 130], [420, 170], [640, 105], [900, 150], [1120, 100], [1280, 160], [1280, 720], [0, 720]], '#5d8a72', '#33523f', '#8fb894', 11);
  const r1 = rng(21);
  for (let i = 0; i < 46; i++) pine(ctx, r1() * 1280, 150 + r1() * 90, 34 + r1() * 46, 'rgba(38,84,58,0.75)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const gx = 760 + i * 130;
    const gg = ctx.createLinearGradient(gx, 60, gx - 260, 620);
    gg.addColorStop(0, 'rgba(255,238,180,0.08)'); gg.addColorStop(1, 'rgba(255,238,180,0)');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.moveTo(gx, 40); ctx.lineTo(gx + 54, 40); ctx.lineTo(gx - 190, 640); ctx.lineTo(gx - 280, 640); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  cliff(ctx, [[0, 120], [250, 190], [330, 340], [300, 520], [360, 720], [0, 720]], '#6b5a48', '#3c3126', '#9a8468', 31);
  cliff(ctx, [[1280, 110], [1030, 180], [960, 330], [1010, 520], [950, 720], [1280, 720]], '#65543f', '#382c20', '#94805f', 41);
  const r2 = rng(51);
  for (let i = 0; i < 16; i++) pine(ctx, 20 + r2() * 230, 190 + r2() * 130, 44 + r2() * 60, '#274d36');
  for (let i = 0; i < 16; i++) pine(ctx, 1040 + r2() * 220, 180 + r2() * 130, 44 + r2() * 60, '#22452f');
  pool(ctx, 720, 150, 430, 64, 4, t);
  waterfall(ctx, 640, 196, 300, 74, t);
  pool(ctx, 610, 282, 520, 72, 3, t);
  waterfall(ctx, 720, 336, 448, 88, t);
  pool(ctx, 640, 428, 640, 86, 2, t);
  waterfall(ctx, 520, 492, 586, 96, t);
  pool(ctx, 640, 548, 860, 120, 1, t);
  pill(ctx, 'TIER 5 · CROWN POOL', 560, 146, 13, '#eaf6ff', 'rgba(10,40,70,0.72)');
  pill(ctx, 'TIER 4 · MIST FALLS', 420, 292, 13, '#eaf6ff', 'rgba(10,40,70,0.72)');
  pill(ctx, 'TIER 3 · SALMON STEPS', 845, 508, 13, '#eaf6ff', 'rgba(10,40,70,0.72)');
  pill(ctx, 'TIER 2 · FERN POOL', 640, 566, 13, '#eaf6ff', 'rgba(10,40,70,0.72)');
  cliff(ctx, [[0, 720], [0, 560], [120, 512], [268, 528], [330, 620], [360, 720]], '#5c4c3a', '#33291d', '#8d7757', 61);
  cliff(ctx, [[1280, 720], [1280, 580], [1150, 540], [1030, 600], [1000, 720]], '#574737', '#2f261b', '#86714f', 71);
  const r3 = rng(81);
  for (let i = 0; i < 26; i++) {
    const x = r3() * 1280, y = 640 + r3() * 70;
    ctx.strokeStyle = 'rgba(46,120,66,' + (0.5 + r3() * 0.4) + ')'; ctx.lineWidth = 2.4;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + k * 9, y - 20 - r3() * 14, x + k * 17, y - 30 - r3() * 18); ctx.stroke();
    }
  }
}

// ---------- creatures ----------
export function drawFish(ctx, x, y, len, def, t, flip = 1, rot = 0, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(flip, 1); ctx.globalAlpha = alpha;
  const h = len * (def.shape || 0.38);
  const wag = Math.sin(t * 6 + x * 0.01) * len * 0.03;
  ctx.fillStyle = def.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.38, 0);
  ctx.quadraticCurveTo(-len * 0.58, -h * 0.72 + wag, -len * 0.62, -h * 0.78 + wag);
  ctx.quadraticCurveTo(-len * 0.52, wag * 0.4, -len * 0.62, h * 0.78 + wag);
  ctx.quadraticCurveTo(-len * 0.58, h * 0.72 + wag, -len * 0.38, 0);
  ctx.fill();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, def.body); g.addColorStop(0.55, def.body); g.addColorStop(1, def.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-len * 0.44, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h * 0.62, len * 0.28, -h * 0.34);
  ctx.quadraticCurveTo(len * 0.52, -h * 0.08, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.52, h * 0.14, len * 0.26, h * 0.38);
  ctx.quadraticCurveTo(-len * 0.12, h * 0.62, -len * 0.44, 0);
  ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = Math.max(1, len * 0.006);
  const sr = Math.max(5, len * 0.045);
  for (let row = -3; row <= 3; row++) for (let col = 0; col < 9; col++) {
    ctx.beginPath();
    ctx.arc(-len * 0.36 + col * sr * 1.55 + (row % 2) * sr * 0.7, row * sr * 1.05, sr, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  if (def.stripe === 3) {
    const r = rng(Math.floor(len) + 7);
    ctx.fillStyle = 'rgba(30,40,50,0.35)';
    for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc(-len * 0.38 + r() * len * 0.8, -h * 0.42 + r() * h * 0.6, len * 0.012 + r() * len * 0.012, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(232,106,140,0.35)';
    ctx.fillRect(-len * 0.42, -h * 0.06, len * 0.9, h * 0.16);
  } else if (def.stripe === 1) {
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(-len * 0.42, -h * 0.04, len * 0.92, h * 0.13);
  } else if (def.stripe === 2) {
    ctx.fillStyle = 'rgba(20,40,40,0.28)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-len * 0.34 + i * len * 0.17, -h * 0.55, len * 0.06, h * 1.1);
  }
  ctx.strokeStyle = 'rgba(255,250,220,0.65)'; ctx.lineWidth = Math.max(1.6, len * 0.012);
  ctx.beginPath(); ctx.moveTo(-len * 0.4, -h * 0.12);
  ctx.quadraticCurveTo(-len * 0.05, -h * 0.6, len * 0.3, -h * 0.33); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = def.fin; ctx.globalAlpha = alpha * 0.92;
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.86, len * 0.2, -h * 0.4);
  ctx.quadraticCurveTo(0, -h * 0.3, -len * 0.18, -h * 0.42); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(len * 0.08, h * 0.22);
  ctx.quadraticCurveTo(-len * 0.04, h * 0.72, -len * 0.16, h * 0.78);
  ctx.quadraticCurveTo(-len * 0.02, h * 0.34, len * 0.08, h * 0.22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(-len * 0.12 + i * len * 0.09, -h * 0.4);
    ctx.lineTo(-len * 0.06 + i * len * 0.08, -h * 0.72 + Math.abs(i - 1.5) * h * 0.08); ctx.stroke();
  }
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = 'rgba(20,35,45,0.45)'; ctx.lineWidth = Math.max(1.6, len * 0.01);
  ctx.beginPath(); ctx.arc(len * 0.26, 0, h * 0.34, -1.15, 1.15); ctx.stroke();
  ctx.fillStyle = '#12222e'; ctx.beginPath(); ctx.arc(len * 0.385, -h * 0.14, len * 0.016, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(len * 0.39, -h * 0.16, len * 0.005, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,35,45,0.6)'; ctx.lineWidth = Math.max(1.6, len * 0.009);
  ctx.beginPath(); ctx.moveTo(len * 0.52, h * 0.02); ctx.quadraticCurveTo(len * 0.42, h * 0.14, len * 0.34, h * 0.12); ctx.stroke();
  if (def.teeth) {
    ctx.fillStyle = '#f7f2e2';
    const n = Math.round(4 + def.teeth * 5);
    for (let i = 0; i < n; i++) {
      const tx = len * (0.34 + i * 0.02);
      ctx.beginPath(); ctx.moveTo(tx, h * 0.1); ctx.lineTo(tx + len * 0.008, h * (0.1 + def.teeth * 0.13)); ctx.lineTo(tx + len * 0.016, h * 0.1); ctx.fill();
    }
  }
  ctx.restore();
}
function splashArc(ctx, x, y, t, scale = 1) {
  const r = rng(99);
  for (let i = 0; i < 42; i++) {
    const a = -0.4 - r() * 2.2, d = (30 + r() * 120) * scale;
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.72 + ((t * 60 + r() * 40) % 26);
    ctx.fillStyle = 'rgba(240,252,255,' + (0.35 + r() * 0.55) + ')';
    ctx.beginPath(); ctx.arc(px, py, (1.6 + r() * 3.4) * scale, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 - i * 0.07) + ')'; ctx.lineWidth = 2.4 - i * 0.3;
    ctx.beginPath(); ctx.ellipse(x, y + 6, (34 + i * 26 + Math.sin(t * 3 + i) * 5) * scale, (8 + i * 5) * scale, 0, 0, 7); ctx.stroke();
  }
}
function fisher(ctx, x, y, s, t, rodTip) {
  // painted sprite: x,y = feet center, s = height px; rod tip at sprite frac (0.97, 0.03)
  const w = s * 340 / 704;
  ctx.fillStyle = 'rgba(20,16,8,0.42)';
  ctx.beginPath(); ctx.ellipse(x, y + 4, w * 0.44, 11, 0, 0, 7); ctx.fill();
  const bob = Math.sin(t * 2.2) * 2;
  if (!sprite(ctx, ART.fisher, x - w / 2, y - s + bob, w)) fisherVector(ctx, x, y, 232, t, rodTip || { x: 205, y: -205 });
}
function fisherVector(ctx, x, y, s, t, rodTip) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 200, s / 200);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 4, 52, 10, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2e4a3a'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -78); ctx.lineTo(-24, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -78); ctx.lineTo(30, -8); ctx.stroke();
  ctx.strokeStyle = '#1d3327'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-24, -8); ctx.lineTo(-38, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30, -10); ctx.lineTo(46, -6); ctx.stroke();
  const lean = Math.sin(t * 2.2) * 2;
  const jg = ctx.createLinearGradient(-30, -160, 34, -70);
  jg.addColorStop(0, '#e8762e'); jg.addColorStop(1, '#b84d16');
  ctx.fillStyle = jg;
  ctx.beginPath();
  ctx.moveTo(-30, -72); ctx.quadraticCurveTo(-38 + lean, -128, -16 + lean, -152);
  ctx.quadraticCurveTo(14 + lean, -162, 30 + lean, -146);
  ctx.quadraticCurveTo(38, -104, 28, -72); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8c3a10'; ctx.fillRect(-30, -84, 60, 9);
  ctx.fillStyle = '#f2b04d'; rr(ctx, -24, -128, 20, 24, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,10,0.55)'; ctx.lineWidth = 2; rr(ctx, -24, -128, 20, 24, 4); ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(8 + lean, -172, 21, 0, 7); ctx.fill();
  ctx.fillStyle = '#e0a878'; ctx.beginPath(); ctx.arc(24 + lean, -168, 6, 0, 7); ctx.fill();
  ctx.fillStyle = '#26303a'; ctx.beginPath(); ctx.arc(17 + lean, -176, 2.8, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8c5a34'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(16 + lean, -162, 7, 0.25, 1.5); ctx.stroke();
  ctx.fillStyle = '#7a4a28'; ctx.beginPath(); ctx.ellipse(4 + lean, -158, 13, 7, 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#2e6b4f';
  ctx.beginPath(); ctx.ellipse(6 + lean, -188, 34, 8, -0.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-16 + lean, -188); ctx.quadraticCurveTo(6 + lean, -216, 28 + lean, -188); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2b04d'; ctx.fillRect(-15 + lean, -194, 42, 6);
  ctx.strokeStyle = '#d96624'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(22 + lean, -140); ctx.quadraticCurveTo(58, -128, 78, -106); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14 + lean, -132); ctx.quadraticCurveTo(44, -112, 64, -94); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(80, -105, 8, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(66, -93, 8, 0, 7); ctx.fill();
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(52, -82);
  ctx.quadraticCurveTo(150, -196 + Math.sin(t * 3) * 4, rodTip.x, rodTip.y); ctx.stroke();
  ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(52, -82);
  ctx.quadraticCurveTo(150, -196 + Math.sin(t * 3) * 4, rodTip.x, rodTip.y); ctx.stroke();
  ctx.fillStyle = '#c9d4da'; ctx.beginPath(); ctx.arc(74, -96, 10, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5c6b74'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(74, -96, 10, 0, 7); ctx.stroke();
  ctx.restore();
}

// ---------- HUD ----------
function topBar(ctx, g) {
  ctx.fillStyle = 'rgba(8,32,44,0.92)'; ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = '#f2b04d'; ctx.fillRect(0, 46, W, 3);
  txt(ctx, 'LEAPFALL: GORGE CHAIN', 16, 24, 21, '#ffe9b8');
  txt(ctx, g.market.label, 330, 24, 16, '#bfe6f2');
  txt(ctx, 'COINS ' + g.coins + 'c', 560, 24, 19, '#ffd34d');
  txt(ctx, 'CASTS ' + g.castsLeft, 700, 24, 17, '#eaf6ff');
  txt(ctx, 'CONTRACT ' + g.totalEarned + '/' + CONTRACT_GOAL + 'c', 812, 17, 14, '#eaf6ff');
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; rr(ctx, 812, 28, 190, 9, 4); ctx.fill();
  ctx.fillStyle = '#57d977'; rr(ctx, 812, 28, 190 * Math.min(1, g.totalEarned / CONTRACT_GOAL), 9, 4); ctx.fill();
  ctx.fillStyle = '#ff7d6b';
  const rx = 812 + 190 * Math.min(1, g.rivalCoins / CONTRACT_GOAL);
  ctx.beginPath(); ctx.moveTo(rx, 26); ctx.lineTo(rx + 6, 33); ctx.lineTo(rx, 40); ctx.lineTo(rx - 6, 33); ctx.fill();
  txt(ctx, 'RIVAL ' + g.rivalCoins + 'c', 1022, 24, 15, '#ffb0a0');
  txt(ctx, g.tideDir > 0 ? 'CURRENT >>>' : '<<< CURRENT', 1136, 24, 14, '#bfe6f2');
}
function ledger(ctx, g) {
  const x = 1018, y = 60, w = 248, h = 500;
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  const lg = ctx.createLinearGradient(x, y, x + w, y + h);
  lg.addColorStop(0, 'rgba(16,52,66,0.92)'); lg.addColorStop(0.5, 'rgba(10,40,54,0.90)'); lg.addColorStop(1, 'rgba(7,30,42,0.94)');
  ctx.fillStyle = lg; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,217,150,0.75)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x + 14, y + 3); ctx.lineTo(x + w - 14, y + 3); ctx.stroke();
  txt(ctx, "TODAY'S LEDGER", x + w / 2, y + 26, 19, '#ffe9b8', 'center');
  const dayValue = g.log.filter((e) => e.day === g.day).reduce((a, e) => a + e.coins, 0);
  txt(ctx, 'caught ' + g.caughtCount + ' · ' + g.caughtKg + 'kg · best ' + g.bestKg + 'kg', x + w / 2, y + 50, 14, '#cfeaf5', 'center');
  txt(ctx, 'day value ' + dayValue + 'c', x + w / 2, y + 74, 18, '#ffd34d', 'center');
  let ly = y + 104;
  for (const e of g.log.slice(0, 6)) {
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; rr(ctx, x + 12, ly - 14, w - 24, 30, 7); ctx.fill();
    txt(ctx, e.name, x + 20, ly + 1, 14, '#f2f9fc');
    txt(ctx, e.kg + 'kg', x + w - 78, ly + 1, 13, '#bfe6f2', 'right');
    txt(ctx, (e.mult > 1 ? 'x' + e.mult + ' ' : '') + e.coins + 'c', x + w - 18, ly + 1, 14, '#ffd34d', 'right');
    ly += 36;
  }
  txt(ctx, 'MARKET TODAY (per tier)', x + w / 2, ly + 8, 14, '#ffe9b8', 'center');
  ly += 32;
  BANDS.forEach((b, i) => {
    txt(ctx, b.name, x + 20, ly, 12, '#d8eef7');
    const m = g.market.mult[i];
    ctx.fillStyle = m >= 1.3 ? '#57d977' : m >= 1 ? '#ffd34d' : '#ff9d7d';
    rr(ctx, x + 138, ly - 7, 44 * Math.min(1.4, m) / 1.4, 13, 4); ctx.fill();
    txt(ctx, 'x' + m.toFixed(2), x + w - 18, ly, 13, '#f2f9fc', 'right');
    ly += 24;
  });
  txt(ctx, 'J journal · M market/shop', x + w / 2, y + h - 18, 13, '#9fc9da', 'center');
}
function chainRail(ctx, g) {
  const x = 972, y0 = 150;
  ctx.fillStyle = 'rgba(8,36,48,0.78)'; rr(ctx, x - 30, y0 - 34, 60, 318, 16); ctx.fill();
  txt(ctx, 'CHAIN', x, y0 - 16, 13, '#ffd34d', 'center');
  CHAIN_MULTS.forEach((m, i) => {
    const y = y0 + 34 + i * 74;
    if (i < 3) {
      ctx.strokeStyle = 'rgba(255,217,150,0.6)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.lineTo(x, y + 50); ctx.stroke(); ctx.setLineDash([]);
    }
    const active = g.chain === i, done = g.chain > i;
    ctx.fillStyle = active ? '#ffd34d' : done ? '#57d977' : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.arc(x, y, 23, 0, 7); ctx.fill();
    if (active) { ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 27, 0, 7); ctx.stroke(); }
    txt(ctx, i === 0 ? '1' : 'x' + m, x, y + 1, 17, active || done ? '#17301f' : '#cfeaf5', 'center');
    txt(ctx, ['SAFE', 'FEED', 'FEED', 'CROWN'][i], x, y + 38, 11, '#cfeaf5', 'center');
  });
}
function button(ctx, buttons, id, x, y, w, h, label, bg, fg = '#ffffff', size = 20) {
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, bg); g.addColorStop(0.55, bg); g.addColorStop(1, shade(bg));
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 13); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; rr(ctx, x + 4, y + 3, w - 8, h * 0.42, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.80)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 13); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 12, y + h - 2); ctx.lineTo(x + w - 12, y + h - 2); ctx.stroke();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowOffsetY = 2;
  txt(ctx, label, x + w / 2, y + h / 2 + 1, size, fg, 'center');
  ctx.shadowOffsetY = 0;
  buttons.push({ id, x, y, w, h });
}

// ---------- scenes ----------
function playScene(ctx, g, t, ui, buttons) {
  gorge(ctx, t);
  // ambient leaps in the painted pools (small painted salmon, hue-shifted)
  for (const [x, y, w, hue] of [[600, 392, 120, 40], [820, 300, 96, -30]]) {
    const leap = Math.abs(Math.sin(t * 0.9 + x)) * 30;
    ctx.save(); ctx.filter = 'hue-rotate(' + hue + 'deg) saturate(0.85)';
    ctx.globalAlpha = 0.92;
    sprite(ctx, ART.salmon, x - w / 2, y - leap - w * 0.55, w);
    ctx.restore();
    if (leap < 7) splashArc(ctx, x, y + 10, t, 0.6);
  }
  const fx = 128, fy = 602, fs = 372;
  const tipWorld = { x: fx + 24, y: fy - 344 };
  if (g.predator && (g.phase === 'decision' || g.phase === 'predator')) {
    const pw = 392;
    const px = g.phase === 'predator' ? 470 + g.predator.x * 220 : 548;
    const py = (g.phase === 'predator' ? 96 : 58) + Math.sin(t * 1.7) * 5;
    ctx.fillStyle = 'rgba(8,24,30,0.35)';
    ctx.beginPath(); ctx.ellipse(px + pw / 2, py + pw * 0.46, pw * 0.42, 15, 0, 0, 7); ctx.fill();
    sprite(ctx, ART.predator, px, py, pw);
    splashArc(ctx, px + 60, py + pw * 0.44, t, 0.9);
    pill(ctx, g.predator.def.name + ' ' + g.predator.kg + 'kg · STRIKE IN ' + Math.ceil(g.predator.timer) + 's',
      px + pw / 2, 66, 16, '#ffffff', 'rgba(140,32,24,0.90)');
  }
  let mouth = null;
  if (g.fish && (g.phase === 'fight' || g.phase === 'decision' || g.phase === 'predator')) {
    const sw = 396, sx = 372, sy = 178 + Math.sin(t * 2.4) * 7;
    ctx.fillStyle = 'rgba(8,24,30,0.30)';
    ctx.beginPath(); ctx.ellipse(sx + sw * 0.48, sy + sw * 0.94, sw * 0.36, 14, 0, 0, 7); ctx.fill();
    sprite(ctx, ART.salmon, sx, sy, sw);
    splashArc(ctx, sx + 70, sy + sw * 0.92, t, 1.3);
    mouth = { x: sx + sw * 0.90, y: sy + sw * 0.13 };
    pill(ctx, g.fish.species.name + ' ' + g.fish.kg + 'kg · ' + g.chainValue + 'c', sx + 118, sy + 6, 17, '#ffffff', 'rgba(8,44,64,0.88)');
  } else if (g.phase === 'casting' || g.phase === 'waiting') {
    splashArc(ctx, 640, 470, t, 0.8);
    mouth = { x: 640, y: 462 };
  }
  fisher(ctx, fx, fy, fs, t, null);
  if (mouth) {
    const tense = g.phase === 'fight' || g.phase === 'decision';
    ctx.strokeStyle = tense && g.tension > 75 ? 'rgba(255,120,90,0.98)' : 'rgba(255,255,255,0.94)';
    ctx.lineWidth = tense ? 2.6 : 2.2;
    ctx.shadowColor = 'rgba(255,240,200,0.8)'; ctx.shadowBlur = tense ? 5 : 2;
    const vib = tense ? Math.sin(t * 42) * Math.min(4, g.tension / 22) : 0;
    const sag = tense ? 10 + vib : 46;
    ctx.beginPath(); ctx.moveTo(tipWorld.x, tipWorld.y);
    ctx.quadraticCurveTo((tipWorld.x + mouth.x) / 2, (tipWorld.y + mouth.y) / 2 + sag, mouth.x, mouth.y);
    ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(mouth.x, mouth.y, 4.5, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,211,77,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mouth.x, mouth.y, 9 + Math.sin(t * 6) * 2, 0, 7); ctx.stroke();
  }
  if (g.bannerT > 0 && g.banner) {
    ctx.globalAlpha = Math.min(1, g.bannerT);
    pill(ctx, g.banner, 640, 92, 30, '#17301f', 'rgba(255,211,77,0.95)');
    ctx.globalAlpha = 1;
  }
  topBar(ctx, g);
  ledger(ctx, g);
  chainRail(ctx, g);
  ctx.fillStyle = 'rgba(7,30,42,0.90)'; ctx.fillRect(0, 596, W, 124);
  ctx.fillStyle = '#f2b04d'; ctx.fillRect(0, 596, W, 3);
  if (g.phase === 'decision' && g.fish) {
    const nextMult = CHAIN_MULTS[Math.min(3, g.chain + 1)];
    const aim = Math.round(g.chainValue * 2.6);
    txt(ctx, 'SNAP RISK ' + g.snapRisk + '%    LINE ' + Math.round(g.lineHp) + '/' + g.lineMax() +
      '    PREDATOR IN ' + (g.predator ? Math.ceil(g.predator.timer) : 9) + 's    CHAIN x' + CHAIN_MULTS[g.chain],
      640, 618, 19, '#ffe9b8', 'center');
    button(ctx, buttons, 'land', 120, 638, 470, 58, 'LAND IT · +' + g.chainValue + 'c SAFE  [L]', '#2ea84f', '#ffffff', 23);
    button(ctx, buttons, 'livebait', 640, 638, 520, 58, 'LIVE BAIT x' + nextMult + ' · AIM ' + aim + 'c  [B]', '#e85d1e', '#ffffff', 23);
  } else if (g.phase === 'fight') {
    txt(ctx, g.message, 640, 616, 17, '#eaf6ff', 'center');
    txt(ctx, 'TENSION', 150, 652, 15, '#ffb0a0', 'right');
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, 164, 640, 420, 22, 8); ctx.fill();
    ctx.fillStyle = g.tension > 82 ? '#ff5340' : g.tension > 60 ? '#ffb84d' : '#57d977';
    rr(ctx, 164, 640, 420 * Math.min(1, g.tension / 112), 22, 8); ctx.fill();
    txt(ctx, 'REEL ' + Math.round(g.reelProgress) + '%', 700, 652, 15, '#bfe6f2', 'right');
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, 714, 640, 330, 22, 8); ctx.fill();
    ctx.fillStyle = '#39c6d8'; rr(ctx, 714, 640, 330 * g.reelProgress / 100, 22, 8); ctx.fill();
    txt(ctx, 'HOLD SPACE to reel · release in the red · SNAP RISK ' + g.snapRisk + '%', 640, 690, 16, '#ffe9b8', 'center');
  } else if (g.phase === 'predator') {
    txt(ctx, g.message, 640, 618, 18, '#ffe9b8', 'center');
    txt(ctx, 'HOLD SPACE to dance the bait · release to rest the line · SNAP RISK ' + g.snapRisk + '% · LINE ' + Math.round(g.lineHp) + '/' + g.lineMax(),
      640, 656, 18, '#eaf6ff', 'center');
  } else {
    txt(ctx, g.message, 640, 616, 16, '#eaf6ff', 'center');
    SPOTS.forEach((s, i) => {
      button(ctx, buttons, 'spot' + i, 56 + i * 196, 636, 184, 46,
        (i + 1) + ' ' + s.name, g.spot === i ? '#1d92c4' : '#33566b', '#ffffff', 16);
    });
    button(ctx, buttons, 'bait', 852, 636, 196, 46, 'FLY: ' + BAITS[g.bait].name + ' [Q]', '#7d5c9e', '#ffffff', 15);
    button(ctx, buttons, 'cast', 1064, 636, 160, 46, ui.charging ? 'POWER ' + Math.round(ui.castPower * 100) + '%' : 'CAST [SPACE]', '#e85d1e', '#ffffff', 17);
  }
  button(ctx, buttons, 'mute', 1196, 564, 68, 26, 'SOUND', '#33566b', '#ffffff', 12);
}
function titleScene(ctx, g, t, buttons) {
  gorge(ctx, t, false);
  const dg = ctx.createLinearGradient(0, 0, 760, 0);
  dg.addColorStop(0, 'rgba(6,26,36,0.62)'); dg.addColorStop(1, 'rgba(6,26,36,0)');
  ctx.fillStyle = dg; ctx.fillRect(0, 46, 760, H - 46);
  sprite(ctx, ART.predator, 796, 66 + Math.sin(t * 1.6) * 5, 392);
  sprite(ctx, ART.salmon, 700, 238 + Math.sin(t * 2.2) * 7, 420);
  splashArc(ctx, 770, 600, t, 1.35);
  fisher(ctx, 128, 602, 372, t, null);
  ctx.strokeStyle = 'rgba(255,255,255,0.94)'; ctx.lineWidth = 2.4;
  ctx.shadowColor = 'rgba(255,240,200,0.8)'; ctx.shadowBlur = 5;
  ctx.beginPath(); ctx.moveTo(152, 258);
  ctx.quadraticCurveTo(620, 250, 700 + 420 * 0.90, 238 + 420 * 0.13); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'rgba(6,40,60,0.55)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
  txt(ctx, 'LEAPFALL', 58, 104, 84, '#ffe9b8');
  txt(ctx, 'GORGE CHAIN', 62, 168, 52, '#ffffff');
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.shadowColor='rgba(6,40,60,0.7)'; ctx.shadowBlur=5; txt(ctx, 'Land the leap safe — or feed it to the Crown.', 64, 208, 21, '#ffffff'); ctx.shadowBlur=0;
  const chips = ['24 SPECIES', '5 FALLS TIERS', '6 PREDATORS', 'x8 CHAIN', '7-DAY MARKET', '8 FLIES', '12 TACKLE'];
  let cx = 64;
  chips.forEach((c, i) => {
    if (i === 4) cx = 64;
    const y = i < 4 ? 246 : 286;
    ctx.font = 'bold 15px ' + FONT;
    const w = ctx.measureText(c).width + 26;
    ctx.fillStyle = 'rgba(8,44,64,0.85)'; rr(ctx, cx, y - 16, w, 32, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,150,0.8)'; ctx.lineWidth = 1.6; rr(ctx, cx, y - 16, w, 32, 16); ctx.stroke();
    txt(ctx, c, cx + w / 2, y + 1, 15, '#ffe9b8', 'center');
    cx += w + 10;
  });
  const rules = [
    'Cast up the tiers. Reel against the current.',
    'LAND it safe, or LIVE-BAIT it: x2, x4, x8 chain.',
    'A bigger predator drops from the Crown Pool. Snap = chain gone.',
    'Sell into a 7-day market. Beat the rival angler to 2400c.',
  ];
  rules.forEach((r, i) => {
    const y = 348 + i * 46;
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    ctx.fillStyle = 'rgba(8,40,58,0.84)'; rr(ctx, 252, y - 19, 478, 38, 10); ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(255,217,150,0.45)'; ctx.lineWidth = 1.4; rr(ctx, 252, y - 19, 478, 38, 10); ctx.stroke();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(280, y, 13, 0, 7); ctx.fill();
    txt(ctx, String(i + 1), 280, y + 1, 15, '#17301f', 'center');
    txt(ctx, r, 306, y + 1, 16, '#f2f9fc');
  });
  button(ctx, buttons, 'start', 252, 548, 340, 62, 'START FISHING  [ENTER]', '#e85d1e', '#ffffff', 23);
  txt(ctx, 'SPACE cast/reel · L land · B live-bait · 1-4 tier · Q fly · J journal · M market', 640, 700, 15, '#eaf6ff', 'center');
  topBar(ctx, g);
}
function journalScene(ctx, g, t, buttons) {
  gorge(ctx, t, false);
  ctx.fillStyle = 'rgba(6,30,44,0.72)'; ctx.fillRect(0, 46, W, H - 46);
  txt(ctx, 'GORGE JOURNAL — 24 SPECIES · 5 TIERS', 640, 84, 30, '#ffe9b8', 'center');
  txt(ctx, 'seen ' + g.journal.size + '/24 · market multiplier per tier on the left of each row', 640, 114, 16, '#bfe6f2', 'center');
  BANDS.forEach((b, bi) => {
    const y = 140 + bi * 104;
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; rr(ctx, 44, y, 1192, 94, 12); ctx.fill();
    txt(ctx, b.depth, 64, y + 28, 15, '#ffd34d');
    txt(ctx, b.name, 64, y + 54, 17, '#ffffff');
    txt(ctx, 'market x' + g.market.mult[bi].toFixed(2), 64, y + 78, 13, '#bfe6f2');
    SPECIES.filter((s) => s.band === bi).forEach((s, i) => {
      const x = 330 + i * 184;
      const seen = g.journal.has(s.name);
      ctx.save();
      ctx.filter = seen ? 'hue-rotate(' + ((bi * 47 + i * 31) % 160 - 80) + 'deg)' : 'grayscale(1) brightness(0.55)';
      ctx.globalAlpha = seen ? 1 : 0.5;
      if (bi >= 4) sprite(ctx, ART.predator, x - 62, y + 14, 124);
      else sprite(ctx, ART.salmon, x - 46, y - 6, 92);
      ctx.restore();
      txt(ctx, seen ? s.name : '???', x, y + 72, 14, seen ? '#f2f9fc' : '#7d99a8', 'center');
      txt(ctx, s.kg[0] + '-' + s.kg[1] + 'kg · ' + s.price + 'c', x, y + 88, 11, '#9fc9da', 'center');
    });
  });
  button(ctx, buttons, 'back', 540, 668, 200, 42, 'BACK [J]', '#1d92c4', '#ffffff', 17);
  topBar(ctx, g);
}
function marketScene(ctx, g, t, buttons) {
  gorge(ctx, t, false);
  ctx.fillStyle = 'rgba(6,30,44,0.74)'; ctx.fillRect(0, 46, W, H - 46);
  txt(ctx, 'CAMP MARKET — ' + g.market.label, 640, 82, 30, '#ffe9b8', 'center');
  const dayValue = g.log.filter((e) => e.day === g.day).reduce((a, e) => a + e.coins, 0);
  txt(ctx, 'coins ' + g.coins + 'c · caught ' + g.caughtCount + ' (' + g.caughtKg + 'kg) · day value ' + dayValue +
    'c · contract ' + g.totalEarned + '/' + CONTRACT_GOAL + 'c · rival ' + g.rivalCoins + 'c', 640, 112, 16, '#bfe6f2', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.07)'; rr(ctx, 44, 136, 400, 430, 14); ctx.fill();
  txt(ctx, 'CATCH LOG', 244, 164, 19, '#ffd34d', 'center');
  let ly = 198;
  for (const e of g.log.slice(0, 8)) {
    txt(ctx, 'D' + e.day + '  ' + e.name, 68, ly, 15, '#f2f9fc');
    txt(ctx, e.kg + 'kg', 330, ly, 14, '#bfe6f2', 'right');
    txt(ctx, (e.mult > 1 ? 'x' + e.mult + ' ' : '') + e.coins + 'c', 420, ly, 15, '#ffd34d', 'right');
    ly += 34;
  }
  txt(ctx, 'MARKET PER TIER', 244, ly + 14, 16, '#ffd34d', 'center');
  ly += 44;
  BANDS.forEach((b, i) => {
    txt(ctx, b.name, 68, ly, 13, '#d8eef7');
    txt(ctx, 'x' + g.market.mult[i].toFixed(2), 420, ly, 14, '#f2f9fc', 'right');
    ly += 24;
  });
  txt(ctx, 'TACKLE SHOP — 12 UPGRADES', 852, 164, 19, '#ffd34d', 'center');
  TACKLE.forEach((item, i) => {
    const x = 476 + (i % 3) * 252, y = 188 + Math.floor(i / 3) * 96;
    const owned = g.owned.has(i);
    ctx.fillStyle = owned ? 'rgba(87,217,119,0.20)' : 'rgba(255,255,255,0.09)';
    rr(ctx, x, y, 238, 84, 12); ctx.fill();
    ctx.strokeStyle = owned ? '#57d977' : 'rgba(255,217,150,0.45)'; ctx.lineWidth = 1.8;
    rr(ctx, x, y, 238, 84, 12); ctx.stroke();
    // dimensional tackle icon: bevelled medallion + glyph per item family
    const ig = ctx.createRadialGradient(x + 34, y + 32, 4, x + 38, y + 42, 30);
    ig.addColorStop(0, '#ffe9b8'); ig.addColorStop(0.55, '#c98a3d'); ig.addColorStop(1, '#7a4a1c');
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(x + 38, y + 42, 27, 0, 7); ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(255,240,200,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + 38, y + 42, 27, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const fam = i % 4;
    ctx.beginPath();
    if (fam === 0) { ctx.moveTo(x + 24, y + 58); ctx.quadraticCurveTo(x + 40, y + 26, x + 54, y + 24); }
    else if (fam === 1) { ctx.arc(x + 38, y + 44, 12, 0.4, 5.4); ctx.moveTo(x + 48, y + 34); ctx.lineTo(x + 54, y + 26); }
    else if (fam === 2) { ctx.moveTo(x + 24, y + 42); ctx.quadraticCurveTo(x + 38, y + 28, x + 52, y + 42); ctx.quadraticCurveTo(x + 38, y + 56, x + 24, y + 42); }
    else { ctx.moveTo(x + 38, y + 24); ctx.lineTo(x + 50, y + 52); ctx.lineTo(x + 26, y + 52); ctx.closePath(); }
    ctx.stroke();
    ctx.fillStyle = '#3a2410'; ctx.beginPath(); ctx.arc(x + 38, y + 42, 3.4, 0, 7); ctx.fill();
    txt(ctx, item.name, x + 78, y + 24, 16, '#ffffff');
    txt(ctx, item.blurb, x + 78, y + 48, 12, '#bfe6f2');
    txt(ctx, owned ? 'OWNED' : item.price + 'c', x + 222, y + 68, 15, owned ? '#57d977' : '#ffd34d', 'right');
    if (!owned) buttons.push({ id: 'buy' + i, x, y, w: 238, h: 84 });
  });
  button(ctx, buttons, 'nextday', 476, 596, 360, 54, g.day >= 7 ? 'FINAL DAY — CLOSE CAMP' : 'SLEEP → DAY ' + (g.day + 1), '#e85d1e', '#ffffff', 19);
  button(ctx, buttons, 'back', 872, 596, 360, 54, 'BACK TO THE FALLS [M]', '#1d92c4', '#ffffff', 19);
  topBar(ctx, g);
}
function endScene(ctx, g, t, buttons) {
  gorge(ctx, t, false);
  sprite(ctx, ART.predator, 796, 66 + Math.sin(t * 1.6) * 5, 392);
  sprite(ctx, ART.salmon, 700, 238 + Math.sin(t * 2.2) * 7, 420);
  splashArc(ctx, 770, 600, t, 1.35);
  fisher(ctx, 1100, 602, 340, t, null);
  ctx.fillStyle = 'rgba(6,30,44,0.66)'; ctx.fillRect(0, 46, 640, H - 46);
  txt(ctx, 'SEASON AT THE FALLS', 64, 110, 42, '#ffe9b8');
  txt(ctx, 'GRADE ' + g.grade(), 64, 176, 64, '#ffd34d');
  const lines = [
    'Earned ' + g.totalEarned + 'c of ' + CONTRACT_GOAL + 'c contract',
    'Rival angler banked ' + g.rivalCoins + 'c',
    'Caught ' + g.caughtCount + ' fish · ' + g.caughtKg + 'kg · best ' + g.bestKg + 'kg',
    'Journal ' + g.journal.size + '/24 species · chains ' + g.stats.chains + ' · snaps ' + g.stats.snaps,
    g.totalEarned >= CONTRACT_GOAL && g.totalEarned > g.rivalCoins
      ? 'The Crown Pool is yours. The gorge remembers.'
      : 'The Crown Maw still waits above the mist.',
  ];
  lines.forEach((l, i) => txt(ctx, l, 64, 240 + i * 42, 20, '#f2f9fc'));
  button(ctx, buttons, 'restart', 64, 500, 340, 60, 'FISH AGAIN  [ENTER]', '#e85d1e', '#ffffff', 22);
  topBar(ctx, g);
}

export function draw(ctx, g, t, ui) {
  const buttons = [];
  if (g.scene === 'title') titleScene(ctx, g, t, buttons);
  else if (g.scene === 'journal') journalScene(ctx, g, t, buttons);
  else if (g.scene === 'market') marketScene(ctx, g, t, buttons);
  else if (g.scene === 'end') endScene(ctx, g, t, buttons);
  else playScene(ctx, g, t, ui, buttons);
  return buttons;
}
