// LEAPFALL: GORGE CHAIN — hand-drawn code art, SHADEFALL method.
// Every element is drawn in code: strata slabs with height, textured stone /
// moss / water per zone, faceted props with cast shadows, volumetric fish and
// fisher, bevelled slab HUD. No generated imagery anywhere.
import { BANDS, SPECIES, BAITS, TACKLE, SPOTS, CONTRACT_GOAL, CHAIN_MULTS } from './data.js';

export const W = 1280;
export const H = 720;
const FONT = '"Trebuchet MS", Verdana, sans-serif';
const OUT = 'rgba(23,42,36,0.85)'; // one outline colour for the whole game
export function isArtReady() { return true; } // code art: nothing to load

function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function txt(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = weight + ' ' + size + 'px ' + FONT; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function shade(hex, amt = 46) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, (n >> 16) - amt), g = Math.max(0, ((n >> 8) & 255) - amt), b = Math.max(0, (n & 255) - amt * 0.85);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
function tint(hex, amt = 46) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (n >> 16) + amt), g = Math.min(255, ((n >> 8) & 255) + amt), b = Math.min(255, (n & 255) + amt * 0.85);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
function pill(ctx, s, x, y, size, fg, bg) {
  ctx.font = 'bold ' + size + 'px ' + FONT;
  const w = ctx.measureText(s).width + 24;
  ctx.shadowColor = 'rgba(10,25,20,0.5)'; ctx.shadowBlur = 7; ctx.shadowOffsetY = 3;
  const g = ctx.createLinearGradient(0, y - size, 0, y + size);
  g.addColorStop(0, bg); g.addColorStop(1, 'rgba(6,28,38,0.92)');
  ctx.fillStyle = g; rr(ctx, x - w / 2, y - size * 0.88, w, size * 1.76, size * 0.88); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,222,160,0.75)'; ctx.lineWidth = 1.6;
  rr(ctx, x - w / 2, y - size * 0.88, w, size * 1.76, size * 0.88); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.30)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x - w / 2 + 12, y - size * 0.88 + 2.5); ctx.lineTo(x + w / 2 - 12, y - size * 0.88 + 2.5); ctx.stroke();
  txt(ctx, s, x, y + 1, size, fg, 'center');
  return w;
}
// Bevelled slab panel: stone/wood material, grain, rivets, cast shadow.
function slab(ctx, x, y, w, h, top, bottom, r = 14) {
  ctx.shadowColor = 'rgba(8,22,18,0.55)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  const g = ctx.createLinearGradient(x, y, x + w * 0.3, y + h);
  g.addColorStop(0, top); g.addColorStop(0.55, bottom); g.addColorStop(1, shade(bottom.startsWith('#') ? bottom : '#0a2c3a', 18));
  ctx.fillStyle = g; rr(ctx, x, y, w, h, r); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.save(); rr(ctx, x, y, w, h, r); ctx.clip();
  const gr = rng(Math.floor(x + y));
  ctx.lineWidth = 1.2;
  for (let i = 0; i < Math.floor(w / 14); i++) {
    const gy = y + gr() * h;
    ctx.strokeStyle = gr() > 0.5 ? 'rgba(255,240,205,0.05)' : 'rgba(0,0,0,0.10)';
    ctx.beginPath(); ctx.moveTo(x, gy);
    ctx.quadraticCurveTo(x + w / 2, gy + (gr() - 0.5) * 10, x + w, gy + (gr() - 0.5) * 6); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,222,160,0.70)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, r); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + r, y + 2.5); ctx.lineTo(x + w - r, y + 2.5); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.moveTo(x + r, y + h - 2.5); ctx.lineTo(x + w - r, y + h - 2.5); ctx.stroke();
  for (const [rx, ry] of [[x + 11, y + 11], [x + w - 11, y + 11], [x + 11, y + h - 11], [x + w - 11, y + h - 11]]) {
    const rg = ctx.createRadialGradient(rx - 1.5, ry - 1.5, 0.5, rx, ry, 4.5);
    rg.addColorStop(0, '#ffe9b8'); rg.addColorStop(1, '#8c5f24');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(rx, ry, 3.6, 0, 7); ctx.fill();
  }
}

// ---------- hand-drawn gorge ----------
function pine(ctx, x, y, h, tone) {
  ctx.fillStyle = 'rgba(20,34,24,0.35)';
  ctx.beginPath(); ctx.ellipse(x + h * 0.10, y + 2, h * 0.26, h * 0.045, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a3421';
  ctx.beginPath();
  ctx.moveTo(x - h * 0.028, y); ctx.lineTo(x - h * 0.016, y - h * 0.30);
  ctx.lineTo(x + h * 0.016, y - h * 0.30); ctx.lineTo(x + h * 0.028, y); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const w = h * (0.52 - i * 0.088), yy = y - h * (0.16 + i * 0.155), top = yy - h * 0.30;
    const g = ctx.createLinearGradient(x - w / 2, yy, x + w / 2, yy);
    g.addColorStop(0, shade(tone, 26)); g.addColorStop(0.45, tone); g.addColorStop(1, tint(tone, 30));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yy);
    ctx.quadraticCurveTo(x - w * 0.22, yy - h * 0.10, x, top);
    ctx.quadraticCurveTo(x + w * 0.22, yy - h * 0.10, x + w / 2, yy);
    ctx.quadraticCurveTo(x + w * 0.26, yy + h * 0.035, x, yy + h * 0.01);
    ctx.quadraticCurveTo(x - w * 0.26, yy + h * 0.035, x - w / 2, yy);
    ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(1, h * 0.012); ctx.stroke();
  }
}
function boulder(ctx, x, y, w, h, seed, tone = '#7d6c54') {
  const r = rng(seed);
  ctx.fillStyle = 'rgba(18,28,20,0.38)';
  ctx.beginPath(); ctx.ellipse(x + w * 0.06, y + h * 0.44, w * 0.52, h * 0.16, 0, 0, 7); ctx.fill();
  const pts = [];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([x + Math.cos(a) * w * (0.42 + r() * 0.12), y + Math.sin(a) * h * (0.40 + r() * 0.14)]);
  }
  const g = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  g.addColorStop(0, tint(tone, 44)); g.addColorStop(0.5, tone); g.addColorStop(1, shade(tone, 52));
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
  // facet planes: lit top, shadow side, crack lines
  ctx.fillStyle = 'rgba(255,240,205,0.30)';
  ctx.beginPath(); ctx.moveTo(x - w * 0.34, y - h * 0.10); ctx.lineTo(x - w * 0.05, y - h * 0.44);
  ctx.lineTo(x + w * 0.30, y - h * 0.22); ctx.lineTo(x + w * 0.05, y + h * 0.02); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(20,30,26,0.28)';
  ctx.beginPath(); ctx.moveTo(x + w * 0.05, y + h * 0.02); ctx.lineTo(x + w * 0.42, y + h * 0.10);
  ctx.lineTo(x + w * 0.20, y + h * 0.42); ctx.lineTo(x - w * 0.10, y + h * 0.34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,34,0.5)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x - w * 0.3 + r() * w * 0.5, y - h * 0.3 + r() * h * 0.3);
    ctx.lineTo(x - w * 0.2 + r() * w * 0.5, y + r() * h * 0.35); ctx.stroke();
  }
  // moss cap
  ctx.fillStyle = 'rgba(74,148,82,0.75)';
  ctx.beginPath(); ctx.ellipse(x - w * 0.08, y - h * 0.34, w * 0.30, h * 0.13, -0.12, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(110,190,104,0.8)';
  ctx.beginPath(); ctx.ellipse(x - w * 0.14, y - h * 0.38, w * 0.18, h * 0.08, -0.12, 0, 7); ctx.fill();
}
function strataCliff(ctx, pts, seed, tones) {
  // stacked rock slabs with height: each band a lit top face + shadow front
  const r = rng(seed);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.clip();
  let y = 40;
  let band = 0;
  while (y < 740) {
    const bh = 34 + r() * 40;
    const tone = tones[band % tones.length];
    const g = ctx.createLinearGradient(0, y, 0, y + bh);
    g.addColorStop(0, tint(tone, 40)); g.addColorStop(0.28, tone); g.addColorStop(1, shade(tone, 58));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-40, y + (r() - 0.5) * 10);
    for (let x = 0; x <= 1320; x += 160) ctx.lineTo(x, y + (r() - 0.5) * 14);
    ctx.lineTo(1320, y + bh); ctx.lineTo(-40, y + bh); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,205,0.35)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-40, y + 2);
    for (let x = 0; x <= 1320; x += 160) ctx.lineTo(x, y + 2 + (r() - 0.5) * 12);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(16,28,24,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-40, y + bh - 2); ctx.lineTo(1320, y + bh - 2); ctx.stroke();
    // stone texture: cracks + speckle + moss in the seams
    for (let i = 0; i < 26; i++) {
      const sx = r() * 1280, sy = y + 4 + r() * (bh - 8);
      ctx.strokeStyle = r() > 0.45 ? 'rgba(255,240,205,0.14)' : 'rgba(18,30,26,0.26)';
      ctx.lineWidth = 1.4 + r() * 2;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx + (r() - 0.5) * 46, sy + (r() - 0.5) * 18); ctx.stroke();
    }
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = 'rgba(70,146,80,' + (0.25 + r() * 0.4) + ')';
      ctx.beginPath(); ctx.ellipse(r() * 1280, y + bh - 4 - r() * 8, 18 + r() * 44, 5 + r() * 7, 0, 0, 7); ctx.fill();
    }
    y += bh; band++;
  }
  ctx.restore();
  ctx.strokeStyle = OUT; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.stroke();
}
const POOLS = [
  { x: 730, y: 150, w: 540, h: 60, band: 4, label: 'TIER 5 · CROWN POOL', lx: 418, ly: 122 },
  { x: 600, y: 258, w: 580, h: 68, band: 3, label: 'TIER 4 · MIST FALLS', lx: 848, ly: 296 },
  { x: 660, y: 374, w: 660, h: 78, band: 2, label: 'TIER 3 · SALMON STEPS', lx: 852, ly: 404 },
  { x: 570, y: 480, w: 720, h: 86, band: 1, label: 'TIER 2 · FERN POOL', lx: 852, ly: 508 },
  { x: 660, y: 566, w: 920, h: 76, band: 0, label: 'TIER 1 · LOWER RUN', lx: 640, ly: 582 },
];
const FALLS = [
  { x: 545, y0: 178, y1: 262, w: 64 }, { x: 775, y0: 294, y1: 378, w: 78 },
  { x: 495, y0: 416, y1: 484, w: 88 }, { x: 815, y0: 522, y1: 570, w: 96 },
];
function poolBasin(ctx, p, seed) {
  const { x, y, w, h, band } = p;
  const r = rng(seed);
  // back rock rim the water sits inside
  ctx.fillStyle = '#5c4c38';
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 26, y + h * 0.62);
  ctx.quadraticCurveTo(x - w / 2 - 30, y - h * 0.20, x - w * 0.28, y - h * 0.18);
  ctx.quadraticCurveTo(x, y - h * 0.34, x + w * 0.30, y - h * 0.18);
  ctx.quadraticCurveTo(x + w / 2 + 30, y - h * 0.20, x + w / 2 + 26, y + h * 0.62);
  ctx.quadraticCurveTo(x, y + h * 0.30, x - w / 2 - 26, y + h * 0.62);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,205,0.22)';
  ctx.beginPath(); ctx.ellipse(x, y - h * 0.16, w * 0.46, h * 0.12, 0, Math.PI, 0); ctx.fill();
  // water body: irregular surface, deep centre, lit shallows at the edges
  const wg = ctx.createRadialGradient(x, y + h * 0.18, w * 0.08, x, y + h * 0.3, w * 0.55);
  wg.addColorStop(0, BANDS[band].bottom);
  wg.addColorStop(0.55, BANDS[band].top);
  wg.addColorStop(0.88, tint(BANDS[band].top, 52));
  wg.addColorStop(1, '#eafff6');
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y + h * 0.16);
  for (let i = 1; i <= 8; i++) {
    const px = x - w / 2 + (w / 8) * i;
    ctx.quadraticCurveTo(px - w / 16, y - h * (0.10 + r() * 0.08), px, y + h * (0.04 + r() * 0.12));
  }
  ctx.quadraticCurveTo(x + w / 2 + 8, y + h * 0.72, x + w * 0.34, y + h * 0.86);
  ctx.quadraticCurveTo(x, y + h * 1.02, x - w * 0.34, y + h * 0.86);
  ctx.quadraticCurveTo(x - w / 2 - 8, y + h * 0.72, x - w / 2, y + h * 0.16);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  // submerged rocks + caustic light web
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = 'rgba(14,44,52,' + (0.16 + r() * 0.2) + ')';
    ctx.beginPath();
    ctx.ellipse(x - w / 2 + r() * w, y + h * (0.35 + r() * 0.5), 26 + r() * 60, 8 + r() * 13, (r() - 0.5) * 0.4, 0, 7);
    ctx.fill();
  }
  ctx.lineWidth = 1.7;
  for (let i = 0; i < 30; i++) {
    const sx = x - w / 2 + r() * w, sy = y + r() * h * 0.85;
    ctx.strokeStyle = 'rgba(255,252,225,' + (0.10 + r() * 0.24) + ')';
    ctx.beginPath(); ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + 18 + r() * 26, sy - 4 - r() * 5, sx + 40 + r() * 44, sy);
    ctx.stroke();
  }
  // sun reflection column
  const sg = ctx.createLinearGradient(x + w * 0.16, y, x + w * 0.34, y);
  sg.addColorStop(0, 'rgba(255,244,190,0)');
  sg.addColorStop(0.5, 'rgba(255,244,190,0.34)');
  sg.addColorStop(1, 'rgba(255,244,190,0)');
  ctx.fillStyle = sg; ctx.fillRect(x + w * 0.14, y - 6, w * 0.22, h + 12);
  ctx.restore();
  // foam lace where water meets rock
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.46, y + h * 0.78);
  for (let i = 1; i <= 10; i++) {
    const px = x - w * 0.46 + (w * 0.92 / 10) * i;
    ctx.quadraticCurveTo(px - w * 0.046, y + h * (0.70 + r() * 0.08), px, y + h * (0.78 + r() * 0.06));
  }
  ctx.stroke();
  // front lip: row of faceted boulders holding the pool up
  const n = Math.floor(w / 92);
  for (let i = 0; i < n; i++) {
    const bx = x - w / 2 + 46 + i * 92 + (r() - 0.5) * 16;
    boulder(ctx, bx, y + h * 0.94, 104 + r() * 30, 44 + r() * 16, seed + i * 13);
  }
}
function waterfallBase(ctx, f) {
  const { x, y0, y1, w } = f;
  const g = ctx.createLinearGradient(x - w / 2, y0, x + w / 2, y0);
  g.addColorStop(0, 'rgba(150,214,238,0.92)');
  g.addColorStop(0.32, 'rgba(238,252,255,0.98)');
  g.addColorStop(0.55, 'rgba(196,236,250,0.95)');
  g.addColorStop(1, 'rgba(120,196,230,0.92)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y0);
  ctx.quadraticCurveTo(x - w * 0.60, (y0 + y1) / 2, x - w * 0.86, y1);
  ctx.quadraticCurveTo(x, y1 + 14, x + w * 0.86, y1);
  ctx.quadraticCurveTo(x + w * 0.60, (y0 + y1) / 2, x + w / 2, y0);
  ctx.quadraticCurveTo(x, y0 - 10, x - w / 2, y0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,160,200,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  // vertical fall strands, dark between lit
  const r = rng(Math.floor(x));
  ctx.save(); ctx.clip();
  for (let i = 0; i < 22; i++) {
    const fx = x - w / 2 + r() * w;
    ctx.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(110,190,228,0.5)';
    ctx.lineWidth = 1.6 + r() * 3.2;
    ctx.beginPath(); ctx.moveTo(fx, y0 - 4);
    ctx.quadraticCurveTo(fx + (r() - 0.5) * 14, (y0 + y1) / 2, fx + (r() - 0.5) * 26, y1 + 6);
    ctx.stroke();
  }
  ctx.restore();
  // plunge foam mound
  for (let i = 0; i < 11; i++) {
    const fx = x + Math.sin(i * 2.39) * w * 0.62;
    ctx.fillStyle = 'rgba(255,255,255,' + (0.55 + (i % 3) * 0.14) + ')';
    ctx.beginPath();
    ctx.ellipse(fx, y1 + 4 + (i % 3) * 6, w * (0.20 + (i % 4) * 0.06), 8 + (i % 3) * 3.4, 0, 0, 7);
    ctx.fill();
  }
}
function fern(ctx, x, y, s, tone) {
  ctx.strokeStyle = tone; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    const bend = i * s * 0.30;
    ctx.lineWidth = Math.max(1.6, s * 0.045);
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + bend * 0.4, y - s * 0.62, x + bend, y - s * (0.78 - Math.abs(i) * 0.07));
    ctx.stroke();
    ctx.lineWidth = Math.max(1.1, s * 0.028);
    for (let k = 1; k <= 4; k++) {
      const px = x + bend * (k / 5) * 0.8, py = y - s * 0.62 * (k / 4.4);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - s * 0.16, py - s * 0.05); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + s * 0.16, py - s * 0.05); ctx.stroke();
    }
  }
}
let bgCache = null;
function gorgeBase() {
  if (bgCache) return bgCache;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#7ec8e8'); sky.addColorStop(0.55, '#bfe8dc'); sky.addColorStop(1, '#fdf0c0');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const sun = ctx.createRadialGradient(1085, 82, 6, 1085, 82, 340);
  sun.addColorStop(0, 'rgba(255,242,195,0.98)'); sun.addColorStop(0.22, 'rgba(255,222,155,0.5)'); sun.addColorStop(1, 'rgba(255,222,155,0)');
  ctx.fillStyle = sun; ctx.fillRect(720, 0, 560, 440);
  ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.arc(1085, 82, 30, 0, 7); ctx.fill();
  // shaded clouds: lit top, grey belly
  for (const [cx, cy, s] of [[210, 86, 1], [520, 62, 0.72], [860, 104, 0.85]]) {
    for (const [ox, oy, rad, col] of [[0, 10, 46, 'rgba(148,175,190,0.85)'], [-44, 14, 34, 'rgba(160,188,200,0.85)'],
      [46, 14, 36, 'rgba(160,188,200,0.85)'], [0, 0, 44, '#ffffff'], [-42, 6, 32, '#f4fbff'], [44, 6, 34, '#f4fbff']]) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(cx + ox * s, cy + oy * s, rad * s, rad * 0.52 * s, 0, 0, 7); ctx.fill();
    }
  }
  // far forested ridge, two depth layers
  for (const [base, tone, seed] of [[196, '#6fa287', 5], [238, '#4d8266', 9]]) {
    ctx.fillStyle = tone;
    ctx.beginPath(); ctx.moveTo(0, base + 60);
    const r = rng(seed);
    for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, base - 30 - r() * 56);
    ctx.lineTo(1280, base + 90); ctx.lineTo(0, base + 90); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 60; i++) pine(ctx, r() * 1280, base + 6 + r() * 44, 26 + r() * 34, shade(tone, 22));
  }
  // god rays
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const gx = 800 + i * 128;
    const gg = ctx.createLinearGradient(gx, 50, gx - 300, 640);
    gg.addColorStop(0, 'rgba(255,238,180,0.055)'); gg.addColorStop(1, 'rgba(255,238,180,0)');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.moveTo(gx, 40); ctx.lineTo(gx + 58, 40);
    ctx.lineTo(gx - 220, 650); ctx.lineTo(gx - 312, 650); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // gorge walls: strata slabs left and right
  strataCliff(ctx, [[0, 108], [238, 168], [322, 320], [292, 500], [352, 720], [0, 720]], 31,
    ['#7d6c54', '#66755c', '#8a775c', '#5c6b52']);
  strataCliff(ctx, [[1280, 100], [1052, 164], [972, 318], [1014, 512], [958, 720], [1280, 720]], 41,
    ['#77644e', '#5f7057', '#847052', '#55654e']);
  const rp = rng(51);
  for (let i = 0; i < 13; i++) pine(ctx, 16 + rp() * 215, 178 + rp() * 120, 52 + rp() * 62, '#2c5c3e');
  for (let i = 0; i < 13; i++) pine(ctx, 1052 + rp() * 212, 172 + rp() * 120, 52 + rp() * 62, '#27543a');
  // terraced pools + falls, top tier first
  POOLS.forEach((p, i) => {
    poolBasin(ctx, p, 300 + i * 37);
    if (FALLS[i]) waterfallBase(ctx, FALLS[i]);
  });
  // foreground rock shelves the fisher stands in the scene on
  strataCliff(ctx, [[0, 720], [0, 548], [118, 502], [262, 520], [332, 616], [368, 720]], 61,
    ['#6f5d46', '#5c4c3a', '#7d6a50']);
  strataCliff(ctx, [[1280, 720], [1280, 566], [1160, 528], [1042, 592], [1006, 720]], 71,
    ['#6a5842', '#574737', '#77644c']);
  boulder(ctx, 292, 584, 130, 62, 91);
  boulder(ctx, 1006, 606, 118, 56, 97);
  boulder(ctx, 392, 628, 92, 44, 103);
  // camp props with mass: crate, lantern post, creel bucket, signpost
  ctx.fillStyle = 'rgba(18,28,20,0.4)';
  ctx.beginPath(); ctx.ellipse(316, 642, 52, 10, 0, 0, 7); ctx.fill();
  const crate = ctx.createLinearGradient(282, 588, 350, 640);
  crate.addColorStop(0, '#a87c4c'); crate.addColorStop(1, '#6e4c28');
  ctx.fillStyle = crate; rr(ctx, 284, 590, 64, 50, 5); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; rr(ctx, 284, 590, 64, 50, 5); ctx.stroke();
  ctx.strokeStyle = 'rgba(62,40,18,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(284, 606); ctx.lineTo(348, 606); ctx.moveTo(284, 623); ctx.lineTo(348, 623);
  ctx.moveTo(284, 590); ctx.lineTo(348, 640); ctx.moveTo(348, 590); ctx.lineTo(284, 640); ctx.stroke();
  ctx.strokeStyle = '#3c2c1c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(386, 640); ctx.lineTo(386, 528); ctx.lineTo(416, 528); ctx.stroke();
  const lampGlow = ctx.createRadialGradient(416, 548, 3, 416, 548, 52);
  lampGlow.addColorStop(0, 'rgba(255,214,130,0.85)'); lampGlow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = lampGlow; ctx.beginPath(); ctx.arc(416, 548, 52, 0, 7); ctx.fill();
  ctx.fillStyle = '#2c3438'; rr(ctx, 404, 530, 24, 34, 5); ctx.fill();
  ctx.fillStyle = '#ffd98a'; rr(ctx, 409, 537, 14, 20, 4); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2; rr(ctx, 404, 530, 24, 34, 5); ctx.stroke();
  // ferns + grass + flowers foreground
  const rf = rng(111);
  for (let i = 0; i < 22; i++) {
    const x = rf() * 1280, y = 636 + rf() * 76;
    if (x > 240 && x < 1040 && y < 668) continue;
    fern(ctx, x, y, 34 + rf() * 40, rf() > 0.5 ? '#2e7d4c' : '#3f9c5c');
  }
  for (let i = 0; i < 46; i++) {
    const x = rf() * 1280, y = 648 + rf() * 66;
    ctx.fillStyle = ['#ffd34d', '#ff9db8', '#ffffff', '#c9a8e8'][i % 4];
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8762e'; ctx.beginPath(); ctx.arc(x, y, 1.4, 0, 7); ctx.fill();
  }
  bgCache = c;
  return c;
}
function gorge(ctx, t, labels = true) {
  ctx.drawImage(gorgeBase(), 0, 0);
  // living water over the hand-drawn base: fall streaks, ripples, mist, motes
  for (const f of FALLS) {
    ctx.save();
    ctx.beginPath(); ctx.rect(f.x - f.w * 0.9, f.y0, f.w * 1.8, f.y1 - f.y0 + 14); ctx.clip();
    const r = rng(Math.floor(f.x) + 3);
    for (let i = 0; i < 16; i++) {
      const fx = f.x - f.w / 2 + r() * f.w;
      const off = (t * (170 + r() * 190) + r() * 260) % (f.y1 - f.y0 + 70);
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 + r() * 0.45) + ')';
      ctx.lineWidth = 2 + r() * 3;
      ctx.beginPath(); ctx.moveTo(fx, f.y0 + off - 52); ctx.lineTo(fx + (r() - 0.5) * 10, f.y0 + off); ctx.stroke();
    }
    ctx.restore();
    const mg = ctx.createRadialGradient(f.x, f.y1 + 2, 4, f.x, f.y1 + 2, f.w * 1.25);
    mg.addColorStop(0, 'rgba(255,252,240,' + (0.30 + Math.sin(t * 2.1 + f.x) * 0.07) + ')');
    mg.addColorStop(1, 'rgba(255,252,240,0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.ellipse(f.x, f.y1, f.w * 1.25, 40, 0, 0, 7); ctx.fill();
  }
  POOLS.forEach((p, i) => {
    for (let k = 0; k < 3; k++) {
      const ph = ((t * 0.32 + k / 3 + i * 0.19) % 1 + 1) % 1;
      ctx.strokeStyle = 'rgba(240,252,255,' + (0.36 * (1 - ph)) + ')'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(p.x + Math.sin(i * 7) * p.w * 0.16, p.y + p.h * 0.42, p.w * 0.34 * ph, p.h * 0.30 * ph, 0, 0, 7);
      ctx.stroke();
    }
  });
  for (let i = 0; i < 3; i++) {
    const mx = 430 + i * 270 + Math.sin(t * 0.22 + i * 2.1) * 38;
    const mg = ctx.createRadialGradient(mx, 320 + i * 96, 8, mx, 320 + i * 96, 200);
    mg.addColorStop(0, 'rgba(255,250,235,0.16)'); mg.addColorStop(1, 'rgba(255,250,235,0)');
    ctx.fillStyle = mg; ctx.fillRect(mx - 210, 110 + i * 96, 420, 420);
  }
  const rm = rng(7);
  for (let i = 0; i < 34; i++) {
    const x = ((rm() * 1280 + t * (6 + rm() * 12)) % 1280 + 1280) % 1280;
    const y = 90 + rm() * 480 + Math.sin(t * 1.4 + i) * 7;
    ctx.fillStyle = 'rgba(255,244,200,' + (0.24 + rm() * 0.4) + ')';
    ctx.beginPath(); ctx.arc(x, y, 1.4 + rm() * 2.2, 0, 7); ctx.fill();
  }
  if (labels) for (const p of POOLS) pill(ctx, p.label, p.lx, p.ly, 13, '#ffe9b8', 'rgba(10,44,56,0.85)');
}

// ---------- creatures, drawn in code ----------
export function drawFish(ctx, x, y, len, def, t, flip = 1, rot = 0, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(flip, 1); ctx.globalAlpha = alpha;
  const h = len * (def.shape || 0.38);
  const wag = Math.sin(t * 6 + x * 0.01) * len * 0.03;
  // forked tail with fin rays and translucent edge
  const tg = ctx.createLinearGradient(-len * 0.62, 0, -len * 0.34, 0);
  tg.addColorStop(0, tint(def.fin, 42)); tg.addColorStop(1, def.fin);
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.moveTo(-len * 0.36, 0);
  ctx.quadraticCurveTo(-len * 0.56, -h * 0.66 + wag, -len * 0.64, -h * 0.74 + wag);
  ctx.quadraticCurveTo(-len * 0.52, -h * 0.18 + wag * 0.5, -len * 0.50, wag * 0.4);
  ctx.quadraticCurveTo(-len * 0.52, h * 0.18 + wag * 0.5, -len * 0.64, h * 0.74 + wag);
  ctx.quadraticCurveTo(-len * 0.56, h * 0.66 + wag, -len * 0.36, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(1.8, len * 0.008); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = Math.max(1.1, len * 0.004);
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(-len * 0.40, wag * 0.3);
    ctx.lineTo(-len * 0.60, i * h * 0.22 + wag); ctx.stroke();
  }
  // body volume: dark back, lit flank, pale belly, outline
  const g = ctx.createLinearGradient(0, -h * 0.62, 0, h * 0.62);
  g.addColorStop(0, shade(def.body, 54));
  g.addColorStop(0.34, def.body);
  g.addColorStop(0.68, tint(def.body, 26));
  g.addColorStop(1, def.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-len * 0.44, 0);
  ctx.quadraticCurveTo(-len * 0.12, -h * 0.64, len * 0.26, -h * 0.36);
  ctx.quadraticCurveTo(len * 0.50, -h * 0.12, len * 0.54, h * 0.02);
  ctx.quadraticCurveTo(len * 0.50, h * 0.18, len * 0.24, h * 0.40);
  ctx.quadraticCurveTo(-len * 0.14, h * 0.64, -len * 0.44, 0);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  // scale armour: two-tone arcs
  const sr = Math.max(5, len * 0.042);
  for (let row = -4; row <= 4; row++) for (let col = 0; col < 10; col++) {
    const sx = -len * 0.38 + col * sr * 1.5 + (row % 2) * sr * 0.7;
    const sy = row * sr * 1.02;
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = Math.max(1, len * 0.005);
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
    ctx.strokeStyle = 'rgba(18,36,40,0.20)';
    ctx.beginPath(); ctx.arc(sx, sy + sr * 0.34, sr, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
  }
  if (def.stripe === 3) {
    const r = rng(Math.floor(len) + 7);
    ctx.fillStyle = 'rgba(28,40,48,0.42)';
    for (let i = 0; i < 34; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.40 + r() * len * 0.84, -h * 0.48 + r() * h * 0.72, len * 0.010 + r() * len * 0.013, 0, 7);
      ctx.fill();
    }
    const pg = ctx.createLinearGradient(0, -h * 0.10, 0, h * 0.22);
    pg.addColorStop(0, 'rgba(232,106,140,0)'); pg.addColorStop(0.5, 'rgba(232,106,140,0.42)'); pg.addColorStop(1, 'rgba(232,106,140,0)');
    ctx.fillStyle = pg; ctx.fillRect(-len * 0.44, -h * 0.10, len * 0.96, h * 0.32);
  } else if (def.stripe === 1) {
    const pg = ctx.createLinearGradient(0, -h * 0.08, 0, h * 0.18);
    pg.addColorStop(0, 'rgba(255,255,255,0)'); pg.addColorStop(0.5, 'rgba(255,255,255,0.42)'); pg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = pg; ctx.fillRect(-len * 0.44, -h * 0.08, len * 0.98, h * 0.26);
  } else if (def.stripe === 2) {
    ctx.fillStyle = 'rgba(18,40,40,0.30)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(-len * 0.32 + i * len * 0.17, 0, len * 0.028, h * 0.56, 0.16, 0, 7);
      ctx.fill();
    }
  }
  // cheek plate shading + rim light along the back
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.ellipse(len * 0.34, -h * 0.05, len * 0.13, h * 0.34, 0.2, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,250,220,0.80)'; ctx.lineWidth = Math.max(2, len * 0.013);
  ctx.beginPath(); ctx.moveTo(-len * 0.42, -h * 0.10);
  ctx.quadraticCurveTo(-len * 0.08, -h * 0.62, len * 0.28, -h * 0.35); ctx.stroke();
  ctx.strokeStyle = 'rgba(14,34,40,0.35)'; ctx.lineWidth = Math.max(2, len * 0.011);
  ctx.beginPath(); ctx.moveTo(-len * 0.40, h * 0.16);
  ctx.quadraticCurveTo(-len * 0.05, h * 0.60, len * 0.26, h * 0.38); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(2.2, len * 0.009);
  ctx.beginPath();
  ctx.moveTo(-len * 0.44, 0);
  ctx.quadraticCurveTo(-len * 0.12, -h * 0.64, len * 0.26, -h * 0.36);
  ctx.quadraticCurveTo(len * 0.50, -h * 0.12, len * 0.54, h * 0.02);
  ctx.quadraticCurveTo(len * 0.50, h * 0.18, len * 0.24, h * 0.40);
  ctx.quadraticCurveTo(-len * 0.14, h * 0.64, -len * 0.44, 0);
  ctx.stroke();
  // dorsal + pectoral fins with rays
  const fg = ctx.createLinearGradient(0, -h * 0.9, 0, -h * 0.3);
  fg.addColorStop(0, tint(def.fin, 48)); fg.addColorStop(1, def.fin);
  ctx.fillStyle = fg; ctx.globalAlpha = alpha * 0.95;
  ctx.beginPath();
  ctx.moveTo(-len * 0.20, -h * 0.40);
  ctx.quadraticCurveTo(-len * 0.02, -h * 0.74, len * 0.22, -h * 0.38);
  ctx.quadraticCurveTo(0, -h * 0.28, -len * 0.20, -h * 0.40);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(1.6, len * 0.006); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = Math.max(1.1, len * 0.004);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(-len * 0.14 + i * len * 0.085, -h * 0.38);
    ctx.lineTo(-len * 0.08 + i * len * 0.075, -h * (0.64 - Math.abs(i - 2) * 0.07)); ctx.stroke();
  }
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(len * 0.10, h * 0.20);
  ctx.quadraticCurveTo(-len * 0.02, h * 0.78, -len * 0.18, h * 0.84);
  ctx.quadraticCurveTo(-len * 0.04, h * 0.36, len * 0.10, h * 0.20);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(1.6, len * 0.006); ctx.stroke();
  ctx.globalAlpha = alpha;
  // gill curve, eye with ring + highlight, mouth, teeth
  ctx.strokeStyle = 'rgba(18,36,44,0.55)'; ctx.lineWidth = Math.max(2, len * 0.010);
  ctx.beginPath(); ctx.arc(len * 0.24, h * 0.02, h * 0.36, -1.12, 1.12); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1.2, len * 0.005);
  ctx.beginPath(); ctx.arc(len * 0.255, h * 0.02, h * 0.36, -1.0, 1.0); ctx.stroke();
  ctx.fillStyle = tint(def.fin, 30);
  ctx.beginPath(); ctx.arc(len * 0.385, -h * 0.15, len * 0.026, 0, 7); ctx.fill();
  ctx.fillStyle = '#101e28';
  ctx.beginPath(); ctx.arc(len * 0.39, -h * 0.15, len * 0.017, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.397, -h * 0.175, len * 0.006, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(18,36,44,0.72)'; ctx.lineWidth = Math.max(2, len * 0.009);
  ctx.beginPath(); ctx.moveTo(len * 0.54, h * 0.03);
  ctx.quadraticCurveTo(len * 0.44, h * 0.16, len * 0.34, h * 0.13); ctx.stroke();
  if (def.teeth) {
    ctx.fillStyle = '#f7f2e2';
    const n = Math.round(4 + def.teeth * 6);
    for (let i = 0; i < n; i++) {
      const tx = len * (0.335 + i * 0.019);
      ctx.beginPath(); ctx.moveTo(tx, h * 0.115);
      ctx.lineTo(tx + len * 0.008, h * (0.115 + def.teeth * 0.15));
      ctx.lineTo(tx + len * 0.016, h * 0.115); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(120,110,80,0.6)'; ctx.lineWidth = 1; ctx.stroke();
    }
  }
  ctx.restore();
}
function splashArc(ctx, x, y, t, scale = 1) {
  const r = rng(99);
  for (let i = 0; i < 52; i++) {
    const a = -0.35 - r() * 2.3, d = (26 + r() * 128) * scale;
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * 0.74 + ((t * 66 + r() * 44) % 28);
    ctx.fillStyle = 'rgba(240,252,255,' + (0.35 + r() * 0.55) + ')';
    ctx.beginPath(); ctx.arc(px, py, (1.6 + r() * 3.6) * scale, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 - i * 0.07) + ')';
    ctx.lineWidth = 2.6 - i * 0.3;
    ctx.beginPath();
    ctx.ellipse(x, y + 7, (36 + i * 28 + Math.sin(t * 3 + i) * 6) * scale, (8 + i * 5.4) * scale, 0, 0, 7);
    ctx.stroke();
  }
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = 'rgba(255,255,255,' + (0.5 + (i % 3) * 0.16) + ')';
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(i * 2.4 + t) * 58 * scale, y + 4 + (i % 3) * 6, (20 + (i % 4) * 8) * scale, 6.5 * scale, 0, 0, 7);
    ctx.fill();
  }
}
function fisher(ctx, x, y, s, t, rodTip) {
  // x,y = feet centre, s = height px, rodTip in world coords
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 340, s / 340);
  const tip = { x: (rodTip.x - x) * 340 / s, y: (rodTip.y - y) * 340 / s };
  ctx.fillStyle = 'rgba(16,26,18,0.45)';
  ctx.beginPath(); ctx.ellipse(6, 6, 88, 15, 0, 0, 7); ctx.fill();
  const lean = Math.sin(t * 2.2) * 3;
  const strain = Math.sin(t * 5.1) * 1.6;
  // wader legs with shading, knee fold, boots
  for (const [hipX, footX, tone] of [[-14, -46, '#33523f'], [20, 58, '#3d6349']]) {
    const lg = ctx.createLinearGradient(hipX - 16, -140, footX + 16, 0);
    lg.addColorStop(0, tint(tone, 26)); lg.addColorStop(1, shade(tone, 30));
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(hipX - 17, -142);
    ctx.quadraticCurveTo((hipX + footX) / 2 - 20, -76, footX - 15, -14);
    ctx.lineTo(footX + 17, -14);
    ctx.quadraticCurveTo((hipX + footX) / 2 + 18, -80, hipX + 19, -142);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hipX - 8, -132); ctx.quadraticCurveTo((hipX + footX) / 2 - 10, -78, footX - 6, -24); ctx.stroke();
    // boot
    const bg = ctx.createLinearGradient(footX - 18, -26, footX + 34, 0);
    bg.addColorStop(0, '#54402a'); bg.addColorStop(1, '#2c2013');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(footX - 17, -26); ctx.lineTo(footX + 15, -26);
    ctx.quadraticCurveTo(footX + 38, -16, footX + 40, -4);
    ctx.lineTo(footX + 40, 2); ctx.lineTo(footX - 17, 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,205,0.35)'; ctx.fillRect(footX - 17, -26, 32, 5);
  }
  // creel basket on the back hip, woven bands
  ctx.save(); ctx.translate(-52 + lean * 0.4, -128); ctx.rotate(0.10);
  const cg = ctx.createLinearGradient(-30, -34, 30, 40);
  cg.addColorStop(0, '#c49a5c'); cg.addColorStop(1, '#7d5a30');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.moveTo(-30, -32); ctx.lineTo(30, -32); ctx.lineTo(22, 38); ctx.lineTo(-22, 38); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(84,56,24,0.75)'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-29 + i * 1.6, -14 + i * 15); ctx.lineTo(29 - i * 1.6, -14 + i * 15); ctx.stroke(); }
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 12, -32); ctx.lineTo(i * 9, 38); ctx.stroke(); }
  ctx.fillStyle = '#5c4020'; rr(ctx, -33, -42, 66, 13, 6); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; rr(ctx, -33, -42, 66, 13, 6); ctx.stroke();
  ctx.restore();
  // jacket torso: gradient volume, fold lines, vest, belt, pocket
  const jg = ctx.createLinearGradient(-56, -268, 62, -128);
  jg.addColorStop(0, '#f08a3c'); jg.addColorStop(0.55, '#dd6c24'); jg.addColorStop(1, '#a84a12');
  ctx.fillStyle = jg;
  ctx.beginPath();
  ctx.moveTo(-50, -132);
  ctx.quadraticCurveTo(-62 + lean, -214, -30 + lean, -254);
  ctx.quadraticCurveTo(8 + lean, -272, 44 + lean, -250);
  ctx.quadraticCurveTo(62, -196, 50, -132);
  ctx.quadraticCurveTo(0, -118, -50, -132);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,52,12,0.55)'; ctx.lineWidth = 2.6;
  for (const fx of [-30, -8, 22]) {
    ctx.beginPath(); ctx.moveTo(fx + lean, -246);
    ctx.quadraticCurveTo(fx + lean - 6, -192, fx, -140); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,226,180,0.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-44 + lean, -238); ctx.quadraticCurveTo(-54 + lean, -192, -44, -142); ctx.stroke();
  // fishing vest panels + pockets + fly patches
  ctx.fillStyle = 'rgba(84,110,66,0.92)';
  ctx.beginPath(); ctx.moveTo(-34 + lean, -250); ctx.lineTo(2 + lean, -258); ctx.lineTo(0, -150); ctx.lineTo(-36, -148); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.stroke();
  for (const [px, py] of [[-30, -224], [-30, -182], [14, -214]]) {
    ctx.fillStyle = '#6d8c52'; rr(ctx, px + lean, py, 30, 30, 5); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; rr(ctx, px + lean, py, 30, 30, 5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.30)'; ctx.fillRect(px + lean + 3, py + 3, 24, 5);
    ctx.fillStyle = '#3c2c1c'; ctx.beginPath(); ctx.arc(px + lean + 15, py + 10, 3.4, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#5c3a1c'; ctx.fillRect(-52, -146, 104, 15);
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.strokeRect(-52, -146, 104, 15);
  ctx.fillStyle = '#e8c268'; rr(ctx, -11, -145, 24, 13, 3); ctx.fill();
  ctx.strokeStyle = '#7d5a1c'; ctx.lineWidth = 2; rr(ctx, -11, -145, 24, 13, 3); ctx.stroke();
  // head: face, beard, nose, brow, hat with flies
  const hx = 14 + lean, hy = -292;
  ctx.fillStyle = '#e8b088'; ctx.fillRect(hx - 13, hy + 26, 26, 24);
  const hg = ctx.createRadialGradient(hx - 10, hy - 14, 6, hx, hy, 42);
  hg.addColorStop(0, '#ffd9b0'); hg.addColorStop(0.6, '#f2c49b'); hg.addColorStop(1, '#d99c6e');
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.ellipse(hx, hy, 34, 40, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#e0a878';
  ctx.beginPath(); ctx.ellipse(hx - 34, hy + 2, 8, 12, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
  // beard mass with strand texture
  ctx.fillStyle = '#6e4a2c';
  ctx.beginPath();
  ctx.moveTo(hx - 30, hy + 8);
  ctx.quadraticCurveTo(hx - 26, hy + 52, hx + 2, hy + 62);
  ctx.quadraticCurveTo(hx + 34, hy + 54, hx + 33, hy + 10);
  ctx.quadraticCurveTo(hx + 16, hy + 30, hx, hy + 30);
  ctx.quadraticCurveTo(hx - 18, hy + 30, hx - 30, hy + 8);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(46,30,16,0.65)'; ctx.lineWidth = 2;
  const rb = rng(17);
  for (let i = 0; i < 12; i++) {
    const bx = hx - 24 + rb() * 52;
    ctx.beginPath(); ctx.moveTo(bx, hy + 26 + rb() * 8);
    ctx.quadraticCurveTo(bx + (rb() - 0.5) * 8, hy + 44, bx + (rb() - 0.5) * 12, hy + 56); ctx.stroke();
  }
  ctx.fillStyle = '#8a5f38';
  ctx.beginPath(); ctx.ellipse(hx + 12, hy + 24, 17, 8, 0.12, 0, 7); ctx.fill(); // moustache
  ctx.fillStyle = '#e8a878'; // nose
  ctx.beginPath(); ctx.moveTo(hx + 26, hy - 2); ctx.quadraticCurveTo(hx + 40, hy + 10, hx + 27, hy + 17);
  ctx.quadraticCurveTo(hx + 20, hy + 12, hx + 24, hy + 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(140,84,44,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(hx + 15, hy - 9, 7.5, 5.4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#26303a'; ctx.beginPath(); ctx.arc(hx + 17.5, hy - 9, 3.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(hx + 18.6, hy - 10.4, 1.3, 0, 7); ctx.fill();
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx + 4, hy - 20); ctx.quadraticCurveTo(hx + 16, hy - 25 + strain, hx + 27, hy - 19); ctx.stroke();
  ctx.fillStyle = 'rgba(232,120,90,0.35)';
  ctx.beginPath(); ctx.ellipse(hx + 4, hy + 10, 10, 6.5, 0, 0, 7); ctx.fill();
  // hat: crown volume, brim shadow, band, pinned flies
  ctx.fillStyle = 'rgba(20,34,24,0.35)';
  ctx.beginPath(); ctx.ellipse(hx + 4, hy - 26, 56, 11, -0.05, 0, 7); ctx.fill();
  const hatG = ctx.createLinearGradient(hx - 40, hy - 78, hx + 44, hy - 30);
  hatG.addColorStop(0, '#4d8c62'); hatG.addColorStop(0.55, '#2e6b4f'); hatG.addColorStop(1, '#1d4a34');
  ctx.fillStyle = hatG;
  ctx.beginPath(); ctx.ellipse(hx + 2, hy - 34, 58, 13, -0.05, 0, 7); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hx - 36, hy - 36);
  ctx.quadraticCurveTo(hx - 30, hy - 82, hx + 4, hy - 84);
  ctx.quadraticCurveTo(hx + 40, hy - 82, hx + 42, hy - 36);
  ctx.quadraticCurveTo(hx + 2, hy - 26, hx - 36, hy - 36);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2b04d'; ctx.fillRect(hx - 35, hy - 48, 76, 11);
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.strokeRect(hx - 35, hy - 48, 76, 11);
  for (const [fx2, col] of [[-24, '#ff7d6b'], [-6, '#ffd34d'], [14, '#7dd8f2']]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(hx + fx2, hy - 42.5, 4.6, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(hx + fx2, hy - 42.5); ctx.lineTo(hx + fx2 - 7, hy - 50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + fx2, hy - 42.5); ctx.lineTo(hx + fx2 + 7, hy - 50); ctx.stroke();
  }
  // arms straining to the rod grip, sleeves shaded, hands wrapped
  const grip1 = { x: 118 + lean, y: -196 + strain };
  const grip2 = { x: 92 + lean, y: -168 - strain };
  for (const [sx, sy, gx, gy, tone] of [[36, -238, grip1.x, grip1.y, '#dd6c24'], [24, -222, grip2.x, grip2.y, '#c85c1c']]) {
    ctx.strokeStyle = shade(tone, 34); ctx.lineWidth = 30; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx + lean, sy);
    ctx.quadraticCurveTo((sx + gx) / 2 + 16, (sy + gy) / 2 + 26, gx, gy); ctx.stroke();
    ctx.strokeStyle = tone; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.moveTo(sx + lean, sy);
    ctx.quadraticCurveTo((sx + gx) / 2 + 16, (sy + gy) / 2 + 26, gx, gy); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,226,180,0.55)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(sx + lean - 4, sy - 8);
    ctx.quadraticCurveTo((sx + gx) / 2 + 10, (sy + gy) / 2 + 14, gx - 4, gy - 8); ctx.stroke();
  }
  // rod: tapered, bent under load, guides, cork grip, reel with spool
  ctx.strokeStyle = '#3c2a18'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(64 + lean, -148);
  ctx.quadraticCurveTo(150, -300 + Math.sin(t * 3) * 5, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#7a5636'; ctx.lineWidth = 4.6;
  ctx.beginPath(); ctx.moveTo(64 + lean, -148);
  ctx.quadraticCurveTo(150, -300 + Math.sin(t * 3) * 5, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#c9a268'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(70 + lean, -156); ctx.lineTo(126 + lean, -204); ctx.stroke();
  ctx.strokeStyle = 'rgba(92,64,32,0.8)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const gx = 78 + lean + i * 11, gy = -163 - i * 9.4;
    ctx.beginPath(); ctx.moveTo(gx - 5, gy + 5); ctx.lineTo(gx + 5, gy - 5); ctx.stroke();
  }
  for (const f of [0.34, 0.52, 0.70, 0.86]) {
    const qx = (1 - f) * (1 - f) * (64 + lean) + 2 * (1 - f) * f * 150 + f * f * tip.x;
    const qy = (1 - f) * (1 - f) * -148 + 2 * (1 - f) * f * -300 + f * f * tip.y;
    ctx.strokeStyle = '#d8e2e8'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(qx, qy + 7, 6.5 - f * 2.4, 0, 7); ctx.stroke();
  }
  const reelG = ctx.createRadialGradient(88 + lean, -160, 3, 92 + lean, -156, 24);
  reelG.addColorStop(0, '#e8f0f4'); reelG.addColorStop(0.6, '#9cb2be'); reelG.addColorStop(1, '#54666f');
  ctx.fillStyle = reelG; ctx.beginPath(); ctx.arc(92 + lean, -156, 21, 0, 7); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.8; ctx.stroke();
  ctx.strokeStyle = '#3c4c54'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(92 + lean, -156, 13.5, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(92 + lean, -156);
  ctx.lineTo(92 + lean + Math.cos(t * 7) * 17, -156 + Math.sin(t * 7) * 17); ctx.stroke();
  ctx.fillStyle = '#2c3438';
  ctx.beginPath(); ctx.arc(92 + lean + Math.cos(t * 7) * 19, -156 + Math.sin(t * 7) * 19, 5, 0, 7); ctx.fill();
  for (const gp of [grip1, grip2]) {
    const handG = ctx.createRadialGradient(gp.x - 4, gp.y - 5, 3, gp.x, gp.y, 17);
    handG.addColorStop(0, '#ffd9b0'); handG.addColorStop(1, '#d99c6e');
    ctx.fillStyle = handG; ctx.beginPath(); ctx.ellipse(gp.x, gp.y, 15, 12.5, -0.6, 0, 7); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(140,84,44,0.75)'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(gp.x - 9 + i * 7, gp.y - 8);
      ctx.quadraticCurveTo(gp.x - 4 + i * 7, gp.y + 2, gp.x - 8 + i * 7, gp.y + 9); ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------- HUD ----------
function topBar(ctx, g) {
  const bg = ctx.createLinearGradient(0, 0, 0, 49);
  bg.addColorStop(0, '#17455a'); bg.addColorStop(0.8, '#0c3042'); bg.addColorStop(1, '#08222f');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 49);
  const gr = rng(3);
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 70; i++) {
    ctx.strokeStyle = gr() > 0.5 ? 'rgba(255,240,205,0.05)' : 'rgba(0,0,0,0.14)';
    const gy = gr() * 46;
    ctx.beginPath(); ctx.moveTo(gr() * 1280, gy); ctx.lineTo(gr() * 1280, gy + (gr() - 0.5) * 6); ctx.stroke();
  }
  ctx.fillStyle = '#f2b04d'; ctx.fillRect(0, 46, W, 3);
  ctx.fillStyle = 'rgba(255,240,205,0.5)'; ctx.fillRect(0, 0, W, 2);
  txt(ctx, 'LEAPFALL: GORGE CHAIN', 16, 24, 21, '#ffe9b8');
  txt(ctx, g.market.label, 330, 24, 16, '#bfe6f2');
  txt(ctx, 'COINS ' + g.coins + 'c', 560, 24, 19, '#ffd34d');
  txt(ctx, 'CASTS ' + g.castsLeft, 700, 24, 17, '#eaf6ff');
  txt(ctx, 'CONTRACT ' + g.totalEarned + '/' + CONTRACT_GOAL + 'c', 812, 17, 14, '#eaf6ff');
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(ctx, 812, 28, 190, 10, 5); ctx.fill();
  const pg = ctx.createLinearGradient(812, 28, 812, 38);
  pg.addColorStop(0, '#8cf2a4'); pg.addColorStop(1, '#2ea84f');
  ctx.fillStyle = pg; rr(ctx, 813, 29, 188 * Math.min(1, g.totalEarned / CONTRACT_GOAL), 8, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(255,222,160,0.6)'; ctx.lineWidth = 1.4; rr(ctx, 812, 28, 190, 10, 5); ctx.stroke();
  ctx.fillStyle = '#ff7d6b';
  const rx = 812 + 190 * Math.min(1, g.rivalCoins / CONTRACT_GOAL);
  ctx.beginPath(); ctx.moveTo(rx, 25); ctx.lineTo(rx + 6.5, 33); ctx.lineTo(rx, 41); ctx.lineTo(rx - 6.5, 33); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 1.4; ctx.stroke();
  txt(ctx, 'RIVAL ' + g.rivalCoins + 'c', 1022, 24, 15, '#ffb0a0');
  txt(ctx, g.tideDir > 0 ? 'CURRENT >>>' : '<<< CURRENT', 1136, 24, 14, '#bfe6f2');
}
function ledger(ctx, g) {
  const x = 1018, y = 60, w = 248, h = 500;
  slab(ctx, x, y, w, h, 'rgba(22,68,86,0.94)', '#0a2c3e');
  txt(ctx, "TODAY'S LEDGER", x + w / 2, y + 26, 19, '#ffe9b8', 'center');
  const dayValue = g.log.filter((e) => e.day === g.day).reduce((a, e) => a + e.coins, 0);
  txt(ctx, 'caught ' + g.caughtCount + ' · ' + g.caughtKg + 'kg · best ' + g.bestKg + 'kg', x + w / 2, y + 50, 14, '#cfeaf5', 'center');
  txt(ctx, 'day value ' + dayValue + 'c', x + w / 2, y + 74, 18, '#ffd34d', 'center');
  let ly = y + 104;
  for (const e of g.log.slice(0, 6)) {
    const rg = ctx.createLinearGradient(x + 12, ly - 14, x + 12, ly + 16);
    rg.addColorStop(0, 'rgba(255,255,255,0.14)'); rg.addColorStop(1, 'rgba(255,255,255,0.04)');
    ctx.fillStyle = rg; rr(ctx, x + 12, ly - 14, w - 24, 30, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,222,160,0.28)'; ctx.lineWidth = 1.2; rr(ctx, x + 12, ly - 14, w - 24, 30, 7); ctx.stroke();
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
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, x + 138, ly - 7, 46, 13, 4); ctx.fill();
    const bg2 = ctx.createLinearGradient(0, ly - 7, 0, ly + 6);
    const col = m >= 1.3 ? '#57d977' : m >= 1 ? '#ffd34d' : '#ff9d7d';
    bg2.addColorStop(0, tint(col, 42)); bg2.addColorStop(1, shade(col, 36));
    ctx.fillStyle = bg2; rr(ctx, x + 139, ly - 6, 44 * Math.min(1.4, m) / 1.4, 11, 4); ctx.fill();
    txt(ctx, 'x' + m.toFixed(2), x + w - 18, ly, 13, '#f2f9fc', 'right');
    ly += 24;
  });
  txt(ctx, 'J journal · M market/shop', x + w / 2, y + h - 18, 13, '#9fc9da', 'center');
}
function chainRail(ctx, g) {
  const x = 972, y0 = 150;
  slab(ctx, x - 31, y0 - 36, 62, 322, 'rgba(18,60,76,0.90)', '#082a3a', 16);
  txt(ctx, 'CHAIN', x, y0 - 17, 13, '#ffd34d', 'center');
  CHAIN_MULTS.forEach((m, i) => {
    const y = y0 + 34 + i * 74;
    if (i < 3) {
      ctx.strokeStyle = 'rgba(255,217,150,0.65)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x, y + 25); ctx.lineTo(x, y + 49); ctx.stroke(); ctx.setLineDash([]);
    }
    const active = g.chain === i, done = g.chain > i;
    ctx.fillStyle = 'rgba(8,22,18,0.5)';
    ctx.beginPath(); ctx.ellipse(x + 2, y + 24, 20, 5.5, 0, 0, 7); ctx.fill();
    const og = ctx.createRadialGradient(x - 8, y - 9, 3, x, y, 25);
    if (active) { og.addColorStop(0, '#fff3c4'); og.addColorStop(0.55, '#ffd34d'); og.addColorStop(1, '#c98a1c'); }
    else if (done) { og.addColorStop(0, '#b8f4c8'); og.addColorStop(0.55, '#57d977'); og.addColorStop(1, '#1f7d3c'); }
    else { og.addColorStop(0, 'rgba(200,228,240,0.55)'); og.addColorStop(1, 'rgba(70,110,128,0.55)'); }
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(x, y, 23, 0, 7); ctx.fill();
    ctx.strokeStyle = active ? '#fff3c4' : 'rgba(255,222,160,0.65)'; ctx.lineWidth = active ? 3.2 : 2;
    ctx.beginPath(); ctx.arc(x, y, active ? 27 : 23, 0, 7); ctx.stroke();
    txt(ctx, i === 0 ? '1' : 'x' + m, x, y + 1, 17, active || done ? '#17301f' : '#cfeaf5', 'center');
    txt(ctx, ['SAFE', 'FEED', 'FEED', 'CROWN'][i], x, y + 38, 11, '#cfeaf5', 'center');
  });
}
function button(ctx, buttons, id, x, y, w, h, label, bg, fg = '#ffffff', size = 20) {
  ctx.shadowColor = 'rgba(8,22,18,0.6)'; ctx.shadowBlur = 13; ctx.shadowOffsetY = 6;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, tint(bg, 44)); g.addColorStop(0.5, bg); g.addColorStop(1, shade(bg, 52));
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 13); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.30)'; rr(ctx, x + 4, y + 3, w - 8, h * 0.40, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,244,214,0.9)'; ctx.lineWidth = 2.2; rr(ctx, x, y, w, h, 13); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.42)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x + 13, y + h - 2.5); ctx.lineTo(x + w - 13, y + h - 2.5); ctx.stroke();
  for (const rx of [x + 12, x + w - 12]) {
    const rg = ctx.createRadialGradient(rx - 1.2, y + h / 2 - 1.2, 0.5, rx, y + h / 2, 4.4);
    rg.addColorStop(0, '#fff3c4'); rg.addColorStop(1, '#8c5f24');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(rx, y + h / 2, 3.6, 0, 7); ctx.fill();
  }
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowOffsetY = 2;
  txt(ctx, label, x + w / 2, y + h / 2 + 1, size, fg, 'center');
  ctx.shadowOffsetY = 0;
  buttons.push({ id, x, y, w, h });
}

// ---------- scenes ----------
function heroFish(ctx, g, t) {
  // salmon hero mid-leap, drawn; returns mouth point for the line
  const cx = 545, cy = 352 + Math.sin(t * 2.4) * 7, len = 408, rot = -0.60;
  ctx.fillStyle = 'rgba(10,34,40,0.34)';
  ctx.beginPath(); ctx.ellipse(cx - 26, 512, 168, 17, 0, 0, 7); ctx.fill();
  splashArc(ctx, cx - 128, 500, t, 1.35);
  drawFish(ctx, cx, cy, len, g.fish.species, t, 1, rot);
  splashArc(ctx, cx + 92, 486, t, 0.9);
  const mouth = { x: cx + Math.cos(rot) * len * 0.52, y: cy + Math.sin(rot) * len * 0.52 };
  pill(ctx, g.fish.species.name + ' ' + g.fish.kg + 'kg · ' + g.chainValue + 'c', 428, 196, 17, '#ffffff', 'rgba(10,52,72,0.92)');
  return mouth;
}
function predatorFish(ctx, g, t) {
  const cx = g.phase === 'predator' ? 640 + g.predator.x * 190 : 762;
  const cy = 168 + Math.sin(t * 1.7) * 5, len = 384;
  ctx.fillStyle = 'rgba(10,34,40,0.32)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 76, 158, 14, 0, 0, 7); ctx.fill();
  drawFish(ctx, cx, cy, len, g.predator.def, t, 1, 0.07);
  splashArc(ctx, cx - 128, cy + 66, t, 0.95);
  pill(ctx, g.predator.def.name + ' ' + g.predator.kg + 'kg · STRIKE IN ' + Math.ceil(g.predator.timer) + 's',
    cx, 76, 16, '#ffffff', 'rgba(146,36,26,0.94)');
}
function playScene(ctx, g, t, ui, buttons) {
  gorge(ctx, t);
  // ambient leaps, each its own species drawn in code
  for (const [x, y, len, sp, ph] of [[612, 408, 132, SPECIES[12], 0], [742, 336, 104, SPECIES[6], 2.2], [420, 512, 96, SPECIES[5], 4.1]]) {
    const leap = Math.abs(Math.sin(t * 0.9 + ph)) * 34;
    drawFish(ctx, x, y - leap, len, sp, t, 1, -0.42 + Math.sin(t * 0.9 + ph) * 0.24, 0.94);
    if (leap < 8) splashArc(ctx, x - len * 0.3, y + 12, t, 0.55);
  }
  const tip = { x: 288, y: 252 };
  if (g.predator && (g.phase === 'decision' || g.phase === 'predator')) predatorFish(ctx, g, t);
  let mouth = null;
  if (g.fish && (g.phase === 'fight' || g.phase === 'decision' || g.phase === 'predator')) {
    mouth = heroFish(ctx, g, t);
  } else if (g.phase === 'casting' || g.phase === 'waiting') {
    splashArc(ctx, 640, 470, t, 0.8);
    mouth = { x: 640, y: 462 };
  }
  fisher(ctx, 150, 600, 356, t, tip);
  if (mouth) {
    const tense = g.phase === 'fight' || g.phase === 'decision';
    ctx.strokeStyle = tense && g.tension > 75 ? 'rgba(255,120,90,0.98)' : 'rgba(255,255,255,0.95)';
    ctx.lineWidth = tense ? 2.7 : 2.3;
    ctx.shadowColor = 'rgba(255,240,200,0.85)'; ctx.shadowBlur = tense ? 5 : 2;
    const vib = tense ? Math.sin(t * 42) * Math.min(4, g.tension / 22) : 0;
    const sag = tense ? 12 + vib : 48;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + mouth.x) / 2, (tip.y + mouth.y) / 2 + sag, mouth.x, mouth.y);
    ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(mouth.x, mouth.y, 4.8, 0, 7); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,211,77,0.9)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(mouth.x, mouth.y, 9.5 + Math.sin(t * 6) * 2.2, 0, 7); ctx.stroke();
  }
  if (g.bannerT > 0 && g.banner) {
    ctx.globalAlpha = Math.min(1, g.bannerT);
    pill(ctx, g.banner, 640, 92, 30, '#17301f', 'rgba(255,211,77,0.96)');
    ctx.globalAlpha = 1;
  }
  topBar(ctx, g);
  ledger(ctx, g);
  chainRail(ctx, g);
  const bb = ctx.createLinearGradient(0, 596, 0, 720);
  bb.addColorStop(0, '#0e3a4e'); bb.addColorStop(1, '#061e2c');
  ctx.fillStyle = bb; ctx.fillRect(0, 596, W, 124);
  ctx.fillStyle = '#f2b04d'; ctx.fillRect(0, 596, W, 3);
  ctx.fillStyle = 'rgba(255,240,205,0.4)'; ctx.fillRect(0, 599, W, 1.6);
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
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; rr(ctx, 164, 640, 420, 22, 8); ctx.fill();
    const tg2 = ctx.createLinearGradient(0, 640, 0, 662);
    const tc = g.tension > 82 ? '#ff5340' : g.tension > 60 ? '#ffb84d' : '#57d977';
    tg2.addColorStop(0, tint(tc, 44)); tg2.addColorStop(1, shade(tc, 36));
    ctx.fillStyle = tg2; rr(ctx, 165, 641, 418 * Math.min(1, g.tension / 112), 20, 7); ctx.fill();
    txt(ctx, 'REEL ' + Math.round(g.reelProgress) + '%', 700, 652, 15, '#bfe6f2', 'right');
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; rr(ctx, 714, 640, 330, 22, 8); ctx.fill();
    const rg2 = ctx.createLinearGradient(0, 640, 0, 662);
    rg2.addColorStop(0, '#8ce8f4'); rg2.addColorStop(1, '#1d92c4');
    ctx.fillStyle = rg2; rr(ctx, 715, 641, 328 * g.reelProgress / 100, 20, 7); ctx.fill();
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
  const dg = ctx.createLinearGradient(0, 0, 780, 0);
  dg.addColorStop(0, 'rgba(6,30,40,0.58)'); dg.addColorStop(1, 'rgba(6,30,40,0)');
  ctx.fillStyle = dg; ctx.fillRect(0, 49, 780, H - 49);
  drawFish(ctx, 838, 172 + Math.sin(t * 1.6) * 5, 392, { body: '#5c6b78', belly: '#e8eef2', fin: '#38444e', shape: 0.32, teeth: 0.3, stripe: 2 }, t, 1, 0.07);
  splashArc(ctx, 716, 238, t, 0.95);
  const cx = 742, cy = 402 + Math.sin(t * 2.2) * 7, len = 436, rot = -0.58;
  ctx.fillStyle = 'rgba(10,34,40,0.34)';
  ctx.beginPath(); ctx.ellipse(cx - 30, 566, 176, 17, 0, 0, 7); ctx.fill();
  splashArc(ctx, cx - 140, 552, t, 1.4);
  drawFish(ctx, cx, cy, len, SPECIES[10], t, 1, rot);
  const tip = { x: 288, y: 252 };
  fisher(ctx, 122, 600, 330, t, tip);
  const mouth = { x: cx + Math.cos(rot) * len * 0.52, y: cy + Math.sin(rot) * len * 0.52 };
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.5;
  ctx.shadowColor = 'rgba(255,240,200,0.85)'; ctx.shadowBlur = 5;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(620, 238, mouth.x, mouth.y); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'rgba(6,40,60,0.6)'; ctx.shadowBlur = 7; ctx.shadowOffsetY = 4;
  txt(ctx, 'LEAPFALL', 58, 104, 84, '#ffe9b8');
  txt(ctx, 'GORGE CHAIN', 62, 168, 52, '#ffffff');
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.shadowColor = 'rgba(6,40,60,0.75)'; ctx.shadowBlur = 5;
  txt(ctx, 'Land the leap safe — or feed it to the Crown.', 64, 208, 21, '#ffffff');
  ctx.shadowBlur = 0;
  const chips = ['24 SPECIES', '5 FALLS TIERS', '6 PREDATORS', 'x8 CHAIN', '7-DAY MARKET', '8 FLIES', '12 TACKLE'];
  let cxp = 64;
  chips.forEach((c, i) => {
    if (i === 4) cxp = 64;
    const y = i < 4 ? 246 : 286;
    ctx.font = 'bold 15px ' + FONT;
    const w = ctx.measureText(c).width + 26;
    const cg = ctx.createLinearGradient(0, y - 16, 0, y + 16);
    cg.addColorStop(0, 'rgba(24,76,98,0.92)'); cg.addColorStop(1, 'rgba(8,40,58,0.92)');
    ctx.fillStyle = cg; rr(ctx, cxp, y - 16, w, 32, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(255,222,160,0.85)'; ctx.lineWidth = 1.7; rr(ctx, cxp, y - 16, w, 32, 16); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cxp + 14, y - 13.5); ctx.lineTo(cxp + w - 14, y - 13.5); ctx.stroke();
    txt(ctx, c, cxp + w / 2, y + 1, 15, '#ffe9b8', 'center');
    cxp += w + 10;
  });
  const rules = [
    'Cast up the tiers. Reel against the current.',
    'LAND it safe, or LIVE-BAIT it: x2, x4, x8 chain.',
    'A bigger predator drops from the Crown Pool. Snap = chain gone.',
    'Sell into a 7-day market. Beat the rival angler to 2400c.',
  ];
  rules.forEach((r, i) => {
    const y = 348 + i * 46;
    slab(ctx, 290, y - 19, 452, 38, 'rgba(20,66,86,0.88)', '#082a3c', 10);
    const ng = ctx.createRadialGradient(314, y - 5, 2, 318, y, 15);
    ng.addColorStop(0, '#fff3c4'); ng.addColorStop(1, '#c98a1c');
    ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(318, y, 13.5, 0, 7); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    txt(ctx, String(i + 1), 318, y + 1, 15, '#17301f', 'center');
    txt(ctx, r, 344, y + 1, 16, '#f2f9fc');
  });
  button(ctx, buttons, 'start', 290, 548, 340, 62, 'START FISHING  [ENTER]', '#e85d1e', '#ffffff', 23);
  ctx.shadowColor = 'rgba(6,40,60,0.8)'; ctx.shadowBlur = 5;
  txt(ctx, 'SPACE cast/reel · L land · B live-bait · 1-4 tier · Q fly · J journal · M market', 640, 700, 15, '#eaf6ff', 'center');
  ctx.shadowBlur = 0;
  topBar(ctx, g);
}
function journalScene(ctx, g, t, buttons) {
  gorge(ctx, t, false);
  ctx.fillStyle = 'rgba(6,30,44,0.74)'; ctx.fillRect(0, 49, W, H - 49);
  txt(ctx, 'GORGE JOURNAL — 24 SPECIES · 5 TIERS', 640, 84, 30, '#ffe9b8', 'center');
  txt(ctx, 'seen ' + g.journal.size + '/24 · every species drawn to its own shape, colour and markings', 640, 114, 16, '#bfe6f2', 'center');
  BANDS.forEach((b, bi) => {
    const y = 140 + bi * 104;
    slab(ctx, 44, y, 1192, 94, 'rgba(20,62,82,0.82)', '#082838', 12);
    txt(ctx, b.depth, 64, y + 28, 15, '#ffd34d');
    txt(ctx, b.name, 64, y + 54, 17, '#ffffff');
    txt(ctx, 'market x' + g.market.mult[bi].toFixed(2), 64, y + 78, 13, '#bfe6f2');
    SPECIES.filter((s) => s.band === bi).forEach((s, i) => {
      const x = 330 + i * 184;
      const seen = g.journal.has(s.name);
      ctx.fillStyle = 'rgba(10,40,54,0.55)';
      ctx.beginPath(); ctx.ellipse(x, y + 44, 76, 27, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(160,220,240,0.30)'; ctx.lineWidth = 1.4; ctx.stroke();
      const def = seen ? s : { body: '#22343c', belly: '#33454e', fin: '#18262e', shape: s.shape, stripe: 0 };
      drawFish(ctx, x, y + 40, 128, def, t + i, 1, 0, seen ? 1 : 0.85);
      txt(ctx, seen ? s.name : '???', x, y + 74, 14, seen ? '#f2f9fc' : '#7d99a8', 'center');
      txt(ctx, s.kg[0] + '-' + s.kg[1] + 'kg · ' + s.price + 'c', x, y + 89, 11, '#9fc9da', 'center');
    });
  });
  button(ctx, buttons, 'back', 540, 668, 200, 42, 'BACK [J]', '#1d92c4', '#ffffff', 17);
  topBar(ctx, g);
}
function marketScene(ctx, g, t, buttons) {
  gorge(ctx, t, false);
  ctx.fillStyle = 'rgba(6,30,44,0.76)'; ctx.fillRect(0, 49, W, H - 49);
  txt(ctx, 'CAMP MARKET — ' + g.market.label, 640, 82, 30, '#ffe9b8', 'center');
  const dayValue = g.log.filter((e) => e.day === g.day).reduce((a, e) => a + e.coins, 0);
  txt(ctx, 'coins ' + g.coins + 'c · caught ' + g.caughtCount + ' (' + g.caughtKg + 'kg) · day value ' + dayValue +
    'c · contract ' + g.totalEarned + '/' + CONTRACT_GOAL + 'c · rival ' + g.rivalCoins + 'c', 640, 112, 16, '#bfe6f2', 'center');
  slab(ctx, 44, 136, 400, 430, 'rgba(20,62,82,0.88)', '#082838', 14);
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
    slab(ctx, x, y, 238, 84, owned ? 'rgba(34,96,58,0.90)' : 'rgba(22,66,88,0.90)', owned ? '#123c24' : '#082838', 12);
    if (owned) { ctx.strokeStyle = '#57d977'; ctx.lineWidth = 2.2; rr(ctx, x, y, 238, 84, 12); ctx.stroke(); }
    // dimensional tackle icon: bevelled medallion + drawn item per family
    const ig = ctx.createRadialGradient(x + 32, y + 30, 4, x + 38, y + 42, 30);
    ig.addColorStop(0, '#ffe9b8'); ig.addColorStop(0.55, '#c98a3d'); ig.addColorStop(1, '#7a4a1c');
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(x + 38, y + 42, 27, 0, 7); ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + 38, y + 42, 27, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    const fam = i % 4;
    ctx.beginPath();
    if (fam === 0) { // rod + line
      ctx.moveTo(x + 22, y + 60); ctx.quadraticCurveTo(x + 38, y + 28, x + 55, y + 22);
      ctx.moveTo(x + 55, y + 22); ctx.quadraticCurveTo(x + 56, y + 40, x + 50, y + 50);
    } else if (fam === 1) { // hook
      ctx.arc(x + 38, y + 46, 12, 0.4, 5.6);
      ctx.moveTo(x + 49, y + 36); ctx.lineTo(x + 55, y + 25);
      ctx.moveTo(x + 55, y + 25); ctx.lineTo(x + 47, y + 28);
    } else if (fam === 2) { // fly lure with wings
      ctx.moveTo(x + 24, y + 46); ctx.quadraticCurveTo(x + 38, y + 34, x + 52, y + 44);
      ctx.quadraticCurveTo(x + 38, y + 54, x + 24, y + 46);
      ctx.moveTo(x + 36, y + 38); ctx.quadraticCurveTo(x + 30, y + 24, x + 22, y + 22);
      ctx.moveTo(x + 40, y + 38); ctx.quadraticCurveTo(x + 42, y + 24, x + 50, y + 22);
    } else { // lantern / charm
      ctx.moveTo(x + 38, y + 22); ctx.lineTo(x + 50, y + 34); ctx.lineTo(x + 46, y + 58);
      ctx.lineTo(x + 30, y + 58); ctx.lineTo(x + 26, y + 34); ctx.closePath();
      ctx.moveTo(x + 38, y + 34); ctx.lineTo(x + 38, y + 52);
    }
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
  drawFish(ctx, 838, 172 + Math.sin(t * 1.6) * 5, 392, { body: '#5c6b78', belly: '#e8eef2', fin: '#38444e', shape: 0.32, teeth: 0.3, stripe: 2 }, t, 1, 0.07);
  const cx = 742, cy = 402 + Math.sin(t * 2.2) * 7;
  splashArc(ctx, cx - 140, 552, t, 1.4);
  drawFish(ctx, cx, cy, 436, SPECIES[10], t, 1, -0.58);
  fisher(ctx, 1112, 600, 330, t, { x: 1180, y: 300 });
  ctx.fillStyle = 'rgba(6,30,44,0.68)'; ctx.fillRect(0, 49, 640, H - 49);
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
