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
  // each tree seeded by position: lean, width, tier count all vary
  const r = rng(Math.floor(x * 3 + y * 7 + h));
  const lean = (r() - 0.5) * h * 0.10;
  const wide = 0.86 + r() * 0.34;
  const tiers = 4 + Math.floor(r() * 3);
  ctx.fillStyle = 'rgba(20,34,24,0.35)';
  ctx.beginPath(); ctx.ellipse(x + h * 0.10, y + 2, h * 0.26 * wide, h * 0.045, 0, 0, 7); ctx.fill();
  const tg = ctx.createLinearGradient(x - h * 0.04, y, x + h * 0.04, y);
  tg.addColorStop(0, '#5c4128'); tg.addColorStop(0.55, '#4a3421'); tg.addColorStop(1, '#2e2013');
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.moveTo(x - h * 0.030, y);
  ctx.quadraticCurveTo(x - h * 0.018 + lean * 0.4, y - h * 0.18, x - h * 0.014 + lean, y - h * 0.34);
  ctx.lineTo(x + h * 0.014 + lean, y - h * 0.34);
  ctx.quadraticCurveTo(x + h * 0.018 + lean * 0.4, y - h * 0.18, x + h * 0.030, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,20,10,0.6)'; ctx.lineWidth = Math.max(1, h * 0.010);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x - h * 0.016 + i * h * 0.014, y - 2);
    ctx.quadraticCurveTo(x - h * 0.010 + i * h * 0.012 + lean * 0.5, y - h * 0.16, x - h * 0.006 + i * h * 0.010 + lean, y - h * 0.30);
    ctx.stroke();
  }
  for (let i = 0; i < tiers; i++) {
    const f = i / tiers;
    const w = h * wide * (0.56 - f * 0.42) * (0.92 + r() * 0.16);
    const yy = y - h * (0.14 + f * 0.66), top = yy - h * (0.34 - f * 0.10);
    const cx = x + lean * (0.35 + f * 0.65);
    const g = ctx.createLinearGradient(cx - w / 2, yy, cx + w / 2, yy);
    g.addColorStop(0, shade(tone, 34)); g.addColorStop(0.42, tone);
    g.addColorStop(0.78, tint(tone, 26)); g.addColorStop(1, tint(tone, 48));
    ctx.fillStyle = g;
    // ragged bough edge: drooping needle tips, not a smooth triangle
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, yy);
    const steps = 6;
    for (let k = 1; k <= steps; k++) {
      const px = cx - w / 2 + (w / 2) * (k / steps);
      const py = yy - (top ? (yy - top) : 0) * Math.pow(k / steps, 1.35) + (k % 2 ? h * 0.022 : -h * 0.008);
      ctx.lineTo(px - w * 0.035, py + h * 0.030);
      ctx.lineTo(px, py);
    }
    for (let k = steps - 1; k >= 0; k--) {
      const px = cx + (w / 2) * (k / steps);
      const py = yy - (yy - top) * Math.pow(k / steps, 1.35) + (k % 2 ? h * 0.022 : -h * 0.008);
      ctx.lineTo(px + w * 0.035, py + h * 0.030);
      ctx.lineTo(px, py);
    }
    ctx.quadraticCurveTo(cx + w * 0.24, yy + h * 0.040, cx, yy + h * 0.012);
    ctx.quadraticCurveTo(cx - w * 0.24, yy + h * 0.040, cx - w / 2, yy);
    ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(1, h * 0.011); ctx.stroke();
    // needle texture: short strokes, lit on the sun side, dark in the core
    ctx.lineCap = 'round';
    for (let k = 0; k < 14; k++) {
      const nx = cx + (r() - 0.5) * w * 0.86;
      const ny = yy - r() * (yy - top) * 0.72;
      ctx.strokeStyle = nx > cx ? 'rgba(190,235,170,' + (0.16 + r() * 0.26) + ')' : 'rgba(10,34,20,' + (0.20 + r() * 0.26) + ')';
      ctx.lineWidth = Math.max(1, h * 0.012);
      ctx.beginPath(); ctx.moveTo(nx, ny);
      ctx.lineTo(nx + (r() - 0.5) * h * 0.05, ny + h * (0.03 + r() * 0.035)); ctx.stroke();
    }
    // warm rim where the low sun catches the right boughs
    ctx.strokeStyle = 'rgba(255,226,160,0.5)'; ctx.lineWidth = Math.max(1.2, h * 0.014);
    ctx.beginPath(); ctx.moveTo(cx + w * 0.16, top + (yy - top) * 0.36);
    ctx.quadraticCurveTo(cx + w * 0.40, yy - (yy - top) * 0.30, cx + w * 0.48, yy - 2); ctx.stroke();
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
  // late-afternoon sky: deep zenith melting into warm horizon haze
  const sky = ctx.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, '#4d94c4'); sky.addColorStop(0.34, '#83c2dc');
  sky.addColorStop(0.62, '#c4e6da'); sky.addColorStop(0.86, '#f7e3ae'); sky.addColorStop(1, '#f9d894');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const sun = ctx.createRadialGradient(1085, 92, 6, 1085, 92, 420);
  sun.addColorStop(0, 'rgba(255,246,205,0.98)'); sun.addColorStop(0.16, 'rgba(255,226,160,0.55)');
  sun.addColorStop(0.5, 'rgba(255,214,150,0.20)'); sun.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = sun; ctx.fillRect(640, 0, 640, 520);
  const sunDisc = ctx.createRadialGradient(1076, 84, 3, 1085, 92, 32);
  sunDisc.addColorStop(0, '#fffdf2'); sunDisc.addColorStop(0.75, '#ffedb8'); sunDisc.addColorStop(1, 'rgba(255,226,160,0.55)');
  ctx.fillStyle = sunDisc; ctx.beginPath(); ctx.arc(1085, 92, 31, 0, 7); ctx.fill();
  // layered clouds: many overlapping puffs, warm lit crowns, blue-grey bellies,
  // soft shadow offset — built up, never one white ellipse
  function cloud(cx, cy, s, seed, warm) {
    const r = rng(seed);
    const puffs = [];
    const n = 16;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      const px = cx + (f - 0.5) * 210 * s + (r() - 0.5) * 26 * s;
      const arch = Math.sin(f * Math.PI);
      const py = cy - arch * 26 * s + (r() - 0.5) * 14 * s;
      const rad = (22 + arch * 30 + r() * 15) * s;
      puffs.push([px, py, rad]);
    }
    // cast shadow layer first, dropped and cooled
    for (const [px, py, rad] of puffs) {
      ctx.fillStyle = 'rgba(96,128,152,0.42)';
      ctx.beginPath(); ctx.ellipse(px + 7 * s, py + rad * 0.34, rad * 1.04, rad * 0.52, 0, 0, 7); ctx.fill();
    }
    for (const [px, py, rad] of puffs) {
      const g = ctx.createRadialGradient(px - rad * 0.32, py - rad * 0.42, rad * 0.14, px, py, rad * 1.12);
      g.addColorStop(0, warm ? '#fff6e2' : '#ffffff');
      g.addColorStop(0.55, warm ? '#f6e8d2' : '#eef6fa');
      g.addColorStop(0.86, 'rgba(176,200,216,0.92)');
      g.addColorStop(1, 'rgba(150,180,202,0.78)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(px, py, rad, rad * 0.60, 0, 0, 7); ctx.fill();
    }
    // sun-kissed crowns on the puffs nearest the light
    for (const [px, py, rad] of puffs) {
      if (px < cx) continue;
      ctx.fillStyle = 'rgba(255,232,178,0.38)';
      ctx.beginPath(); ctx.ellipse(px + rad * 0.30, py - rad * 0.30, rad * 0.55, rad * 0.30, -0.3, 0, 7); ctx.fill();
    }
  }
  cloud(228, 92, 1.05, 211, false);
  cloud(548, 64, 0.72, 223, false);
  cloud(842, 118, 0.88, 227, true);
  cloud(1168, 66, 0.62, 229, true);
  cloud(96, 152, 0.58, 233, false);
  // high cirrus wisps streaking toward the sun
  const rc = rng(239);
  ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const y = 34 + rc() * 128, x = rc() * 900, len = 90 + rc() * 260;
    ctx.strokeStyle = 'rgba(255,250,238,' + (0.10 + rc() * 0.22) + ')';
    ctx.lineWidth = 2 + rc() * 5;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 6 - rc() * 10, x + len, y - 2); ctx.stroke();
  }
  // distant birds riding the evening air
  ctx.strokeStyle = 'rgba(40,66,80,0.72)'; ctx.lineWidth = 2.4;
  for (const [bx, by, bs] of [[430, 118, 1], [478, 102, 0.8], [392, 140, 0.7], [712, 88, 0.9], [756, 106, 0.66]]) {
    ctx.beginPath();
    ctx.moveTo(bx - 11 * bs, by); ctx.quadraticCurveTo(bx - 4 * bs, by - 6 * bs, bx, by);
    ctx.quadraticCurveTo(bx + 4 * bs, by - 6 * bs, bx + 11 * bs, by);
    ctx.stroke();
  }
  // far forested ridges: three haze layers, paler with distance
  for (const [base, tone, seed, haze] of [[176, '#8fb4a4', 5, 0.52], [212, '#63917a', 9, 0.30], [246, '#47755e', 13, 0.14]]) {
    const r = rng(seed);
    const rg = ctx.createLinearGradient(0, base - 90, 0, base + 90);
    rg.addColorStop(0, tint(tone, 30)); rg.addColorStop(0.6, tone); rg.addColorStop(1, shade(tone, 34));
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.moveTo(0, base + 70);
    let py = base - 26 - r() * 40;
    ctx.lineTo(0, py);
    for (let x = 64; x <= 1280; x += 64) {
      const ny = base - 20 - r() * 66 - Math.sin(x * 0.004 + seed) * 18;
      ctx.quadraticCurveTo(x - 32, py - 12 - r() * 16, x, ny);
      py = ny;
    }
    ctx.lineTo(1280, base + 90); ctx.lineTo(0, base + 90); ctx.closePath(); ctx.fill();
    // slope shading: lit faces toward the sun, cool gullies between
    for (let i = 0; i < 30; i++) {
      const gx = r() * 1280, gy = base - 44 + r() * 74;
      ctx.strokeStyle = r() > 0.5 ? 'rgba(255,240,205,0.13)' : 'rgba(24,52,44,0.20)';
      ctx.lineWidth = 3 + r() * 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 26 + r() * 60, gy + 20 + r() * 30); ctx.stroke();
    }
    for (let i = 0; i < 64; i++) {
      pine(ctx, r() * 1280, base + 4 + r() * 48, (24 + r() * 40) * (1.14 - haze), shade(tone, 20));
    }
    // aerial haze wash over the whole layer
    const hz = ctx.createLinearGradient(0, base - 96, 0, base + 92);
    hz.addColorStop(0, 'rgba(206,232,228,' + haze + ')');
    hz.addColorStop(1, 'rgba(246,232,196,' + haze * 0.55 + ')');
    ctx.fillStyle = hz; ctx.fillRect(0, base - 96, W, 188);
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
  // ===== V6 FOKUS MANCING: one wide lake dominates the frame =====
  // Far shore: low cliff + pine backdrop + one small falls, far away.
  strataCliff(ctx, [[0, 262], [0, 168], [300, 138], [640, 158], [980, 132], [1280, 160], [1280, 262]], 131,
    ['#77644e', '#5f7057', '#847052', '#55654e']);
  // grassy slope over the strata: lit meadow rolling down to the shoreline,
  // texture strokes + warm patches so the far bank is not a flat brown band
  const slopeG = ctx.createLinearGradient(0, 150, 0, 262);
  slopeG.addColorStop(0, 'rgba(122,168,104,0.88)');
  slopeG.addColorStop(0.55, 'rgba(84,138,88,0.92)');
  slopeG.addColorStop(1, 'rgba(52,104,70,0.96)');
  ctx.fillStyle = slopeG;
  ctx.beginPath();
  ctx.moveTo(0, 262); ctx.lineTo(0, 196);
  ctx.quadraticCurveTo(240, 158, 520, 178);
  ctx.quadraticCurveTo(820, 198, 1040, 172);
  ctx.quadraticCurveTo(1180, 160, 1280, 182);
  ctx.lineTo(1280, 262); ctx.closePath(); ctx.fill();
  const rsl = rng(171);
  ctx.lineCap = 'round';
  for (let i = 0; i < 260; i++) {
    const x = rsl() * 1280, y = 172 + rsl() * 84;
    ctx.strokeStyle = rsl() > 0.55 ? 'rgba(196,232,160,' + (0.14 + rsl() * 0.24) + ')'
      : 'rgba(30,76,48,' + (0.16 + rsl() * 0.26) + ')';
    ctx.lineWidth = 1.6 + rsl() * 2.6;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + 8 + rsl() * 22, y + 3 + rsl() * 7); ctx.stroke();
  }
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = 'rgba(240,214,150,' + (0.10 + rsl() * 0.16) + ')';
    ctx.beginPath();
    ctx.ellipse(rsl() * 1280, 186 + rsl() * 62, 36 + rsl() * 74, 7 + rsl() * 11, -0.08, 0, 7);
    ctx.fill();
  }
  const rshore = rng(137);
  for (let i = 0; i < 34; i++) pine(ctx, rshore() * 1280, 158 + rshore() * 58, 40 + rshore() * 58, i % 2 ? '#2c5c3e' : '#27543a');
  waterfallBase(ctx, { x: 905, y0: 148, y1: 262, w: 54 });
  boulder(ctx, 120, 252, 150, 54, 139); boulder(ctx, 1150, 250, 170, 58, 141); boulder(ctx, 905, 268, 120, 40, 143);
  // THE LAKE: horizon at 252, water fills the frame to the HUD.
  const lake = ctx.createLinearGradient(0, 252, 0, 720);
  lake.addColorStop(0, '#9fe0e2'); lake.addColorStop(0.16, '#3fb6c4');
  lake.addColorStop(0.45, '#177e9e'); lake.addColorStop(0.78, '#0b5578'); lake.addColorStop(1, '#073c5c');
  ctx.fillStyle = lake; ctx.fillRect(0, 252, W, 468);
  const rl = rng(149);
  // submerged rock shelves + weed beds (depth, darker with distance down)
  for (let i = 0; i < 26; i++) {
    const y = 300 + rl() * 360, w = 60 + rl() * 190;
    ctx.fillStyle = 'rgba(8,44,60,' + (0.10 + rl() * 0.22) + ')';
    ctx.beginPath(); ctx.ellipse(rl() * 1280, y, w, 7 + rl() * 15, (rl() - 0.5) * 0.16, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 40; i++) {
    const x = rl() * 1280, y = 560 + rl() * 140, h = 34 + rl() * 74;
    ctx.strokeStyle = 'rgba(24,110,84,' + (0.30 + rl() * 0.35) + ')';
    ctx.lineWidth = 3 + rl() * 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + (rl() - 0.5) * 26, y - h * 0.6, x + (rl() - 0.5) * 40, y - h); ctx.stroke();
  }
  // caustic light web + current streaks, wider near the viewer
  for (let i = 0; i < 150; i++) {
    const y = 262 + Math.pow(rl(), 1.4) * 440, x = rl() * 1280;
    const len = 18 + (y - 252) * (0.10 + rl() * 0.22);
    ctx.strokeStyle = 'rgba(255,252,225,' + (0.08 + rl() * 0.26) + ')';
    ctx.lineWidth = 1.2 + (y - 252) / 220;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 2.5 - rl() * 4, x + len, y); ctx.stroke();
  }
  // sun reflection column on the water
  const sunCol = ctx.createLinearGradient(800, 252, 980, 252);
  sunCol.addColorStop(0, 'rgba(255,244,190,0)'); sunCol.addColorStop(0.5, 'rgba(255,244,190,0.30)'); sunCol.addColorStop(1, 'rgba(255,244,190,0)');
  ctx.fillStyle = sunCol; ctx.fillRect(800, 252, 180, 468);
  for (let i = 0; i < 46; i++) {
    const y = 266 + rl() * 420, w = 14 + (y - 252) * 0.16 * rl();
    ctx.fillStyle = 'rgba(255,248,210,' + (0.20 + rl() * 0.4) + ')';
    rr(ctx, 890 - w / 2 + (rl() - 0.5) * 90, y, w, 2.6 + (y - 252) / 130, 3); ctx.fill();
  }
  // shoreline foam where water meets the far shore
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 258);
  for (let x = 80; x <= 1280; x += 80) ctx.quadraticCurveTo(x - 40, 252 + rl() * 6, x, 258 + rl() * 4);
  ctx.stroke();
  // reflections: far-shore pines and cliff smeared down the surface in
  // broken vertical streaks, shorter and paler toward the viewer
  const rr2 = rng(157);
  for (let i = 0; i < 130; i++) {
    const x = rr2() * 1280;
    const depth = Math.pow(rr2(), 1.7);
    const y = 262 + depth * 210;
    const len = 12 + rr2() * 30 * (1 - depth * 0.5);
    const pineTone = rr2() > 0.42;
    ctx.fillStyle = pineTone
      ? 'rgba(30,84,58,' + (0.17 - depth * 0.10) + ')'
      : 'rgba(122,100,72,' + (0.15 - depth * 0.08) + ')';
    const wob = Math.sin(y * 0.14 + x) * 3;
    rr(ctx, x + wob, y, 5 + rr2() * 10, len * 0.62, 3); ctx.fill();
  }
  // sky sheen band just off the far shore, then deepening foreground shade
  const sheen = ctx.createLinearGradient(0, 252, 0, 360);
  sheen.addColorStop(0, 'rgba(214,244,248,0.40)'); sheen.addColorStop(1, 'rgba(214,244,248,0)');
  ctx.fillStyle = sheen; ctx.fillRect(0, 252, W, 108);
  const fgShade = ctx.createLinearGradient(0, 540, 0, 720);
  fgShade.addColorStop(0, 'rgba(4,34,52,0)'); fgShade.addColorStop(1, 'rgba(4,34,52,0.42)');
  ctx.fillStyle = fgShade; ctx.fillRect(0, 540, W, 180);
  // drifting foam flecks and current seams across the whole lake
  for (let i = 0; i < 90; i++) {
    const y = 272 + Math.pow(rr2(), 1.3) * 420, x = rr2() * 1280;
    ctx.fillStyle = 'rgba(255,255,255,' + (0.14 + rr2() * 0.4) + ')';
    ctx.beginPath();
    ctx.ellipse(x, y, 3 + (y - 252) * 0.02 * rr2() + rr2() * 7, 1.4 + (y - 252) / 260, 0, 0, 7);
    ctx.fill();
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const y = 300 + rr2() * 360, x = rr2() * 1100, len = 70 + rr2() * 190;
    ctx.strokeStyle = 'rgba(196,240,248,' + (0.10 + rr2() * 0.16) + ')';
    ctx.lineWidth = 2 + (y - 252) / 160;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + len * 0.3, y - 5, x + len * 0.7, y + 5, x + len, y - 2);
    ctx.stroke();
  }
  // depth-zone buoys marking the 5 fishing spots on open water
  for (const bx of [392, 528, 664, 800, 916]) {
    ctx.strokeStyle = 'rgba(240,252,255,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(bx, 316, 34, 7, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(bx, 316, 20, 4.4, 0, 0, 7); ctx.stroke();
    const bg3 = ctx.createRadialGradient(bx - 4, 300, 2, bx, 306, 15);
    bg3.addColorStop(0, '#fff3c4'); bg3.addColorStop(0.45, '#ff7d4d'); bg3.addColorStop(1, '#c23c14');
    ctx.fillStyle = bg3; ctx.beginPath(); ctx.arc(bx, 306, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(bx - 11, 302, 22, 5);
    ctx.strokeStyle = '#3c2c1c'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(bx, 295); ctx.lineTo(bx, 284); ctx.stroke();
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath(); ctx.moveTo(bx, 284); ctx.lineTo(bx + 15, 288); ctx.lineTo(bx, 293); ctx.closePath(); ctx.fill();
  }
  // wooden dock foreground left: planks in perspective, posts in the water
  ctx.fillStyle = 'rgba(8,34,44,0.45)';
  ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 612); ctx.lineTo(356, 548); ctx.lineTo(392, 612); ctx.lineTo(300, 720); ctx.closePath(); ctx.fill();
  for (const [px, py] of [[52, 640], [176, 612], [308, 580], [368, 600]]) {
    const pg3 = ctx.createLinearGradient(px - 9, py, px + 9, py);
    pg3.addColorStop(0, '#7a5636'); pg3.addColorStop(0.5, '#54381e'); pg3.addColorStop(1, '#33200f');
    ctx.fillStyle = pg3; rr(ctx, px - 9, py - 44, 18, 104, 5); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; rr(ctx, px - 9, py - 44, 18, 104, 5); ctx.stroke();
    ctx.fillStyle = '#8a683f'; ctx.beginPath(); ctx.ellipse(px, py - 44, 10, 4.4, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(240,252,255,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(px, py + 52, 30, 6.5, 0, 0, 7); ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const y0 = 596 - i * 9.5, y1 = y0 + 26 + i * 3;
    const pg4 = ctx.createLinearGradient(0, y0, 380, y0);
    pg4.addColorStop(0, i % 2 ? '#9c7448' : '#a87f52'); pg4.addColorStop(1, i % 2 ? '#6e4c28' : '#7a5636');
    ctx.fillStyle = pg4;
    ctx.beginPath();
    ctx.moveTo(0, y0 + i * 13); ctx.lineTo(356 - i * 6, y0 - 34 + i * 4);
    ctx.lineTo(366 - i * 6, y0 - 12 + i * 4); ctx.lineTo(0, y1 + i * 13); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(46,30,14,0.8)'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,205,0.28)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, y0 + i * 13 + 2); ctx.lineTo(356 - i * 6, y0 - 32 + i * 4); ctx.stroke();
  }
  // dock deck the fisher stands on, planks + edge beam + posts
  const deckG = ctx.createLinearGradient(0, 566, 0, 640);
  deckG.addColorStop(0, '#b08254'); deckG.addColorStop(1, '#6e4c28');
  ctx.fillStyle = deckG;
  ctx.beginPath(); ctx.moveTo(0, 592); ctx.lineTo(372, 556); ctx.lineTo(392, 592); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(46,30,14,0.75)'; ctx.lineWidth = 2.4;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(i * 62, 592 - i * 6); ctx.lineTo(i * 62 + 16, 640 - i * 8); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,240,205,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 594); ctx.lineTo(372, 558); ctx.stroke();
  ctx.fillStyle = '#54381e'; ctx.fillRect(0, 632, 300, 16);
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.strokeRect(0, 632, 300, 16);
  // dock grain, knots and nail heads on the deck planks
  const rd = rng(163);
  ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const gx = rd() * 350, gy = 566 + rd() * 62 - gx * 0.055;
    ctx.strokeStyle = rd() > 0.5 ? 'rgba(70,44,20,0.4)' : 'rgba(255,232,190,0.28)';
    ctx.lineWidth = 1.4 + rd() * 1.6;
    ctx.beginPath(); ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + 22, gy - 2, gx + 44 + rd() * 40, gy - 4); ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const nx = 18 + (i % 6) * 62, ny = 588 - (i % 6) * 6 + Math.floor(i / 6) * 34;
    ctx.fillStyle = '#2e2a24'; ctx.beginPath(); ctx.arc(nx, ny, 2.8, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(nx - 0.9, ny - 0.9, 1.1, 0, 7); ctx.fill();
  }
  // coiled rope, tackle crate, bucket and lantern living on the dock
  ctx.fillStyle = 'rgba(16,26,18,0.42)';
  ctx.beginPath(); ctx.ellipse(306, 574, 44, 8, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = i % 2 ? '#b08c58' : '#c9a468'; ctx.lineWidth = 7 - i * 1.2;
    ctx.beginPath(); ctx.ellipse(306, 566 - i * 6, 34 - i * 8, 9.5 - i * 1.6, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(84,60,30,0.65)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(306, 566 - i * 6, 34 - i * 8, 9.5 - i * 1.6, 0, 0.3, Math.PI - 0.3); ctx.stroke();
  }
  ctx.strokeStyle = '#b08c58'; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.moveTo(338, 570); ctx.quadraticCurveTo(376, 584, 384, 618); ctx.stroke();
  const crate2 = ctx.createLinearGradient(18, 540, 96, 606);
  crate2.addColorStop(0, '#b08254'); crate2.addColorStop(1, '#6e4c28');
  ctx.fillStyle = 'rgba(16,26,18,0.42)';
  ctx.beginPath(); ctx.ellipse(58, 608, 46, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = crate2; rr(ctx, 20, 544, 74, 60, 5); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; rr(ctx, 20, 544, 74, 60, 5); ctx.stroke();
  ctx.strokeStyle = 'rgba(62,40,18,0.85)'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(20, 564); ctx.lineTo(94, 564); ctx.moveTo(20, 584); ctx.lineTo(94, 584);
  ctx.moveTo(20, 544); ctx.lineTo(94, 604); ctx.moveTo(94, 544); ctx.lineTo(20, 604); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,232,190,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(23, 547); ctx.lineTo(91, 547); ctx.stroke();
  // bucket with the day's catch tails poking out
  const bucketG = ctx.createLinearGradient(238, 556, 292, 612);
  bucketG.addColorStop(0, '#9cb2be'); bucketG.addColorStop(0.5, '#6d8593'); bucketG.addColorStop(1, '#42565f');
  ctx.fillStyle = 'rgba(16,26,18,0.42)';
  ctx.beginPath(); ctx.ellipse(266, 614, 34, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = bucketG;
  ctx.beginPath(); ctx.moveTo(240, 562); ctx.lineTo(292, 562); ctx.lineTo(284, 610); ctx.lineTo(248, 610); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = '#cfe8f2'; ctx.beginPath(); ctx.ellipse(266, 562, 26, 6.5, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(70,96,110,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(266, 562, 26, 6.5, 0, 0, 7); ctx.stroke();
  for (const [tx, tilt, col] of [[254, -0.5, '#7d9cb0'], [272, 0.35, '#c98a6b'], [263, 0.05, '#8fb8a8']]) {
    ctx.save(); ctx.translate(tx, 560); ctx.rotate(tilt);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-11, -22); ctx.quadraticCurveTo(0, -15, 11, -22); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(46,60,68,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(266, 560, 27, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  // lantern on the end post, warm glass, glow pooling on the planks
  const lampGlow2 = ctx.createRadialGradient(356, 512, 4, 356, 512, 86);
  lampGlow2.addColorStop(0, 'rgba(255,216,140,0.80)'); lampGlow2.addColorStop(0.5, 'rgba(255,196,110,0.28)');
  lampGlow2.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = lampGlow2; ctx.beginPath(); ctx.arc(356, 512, 86, 0, 7); ctx.fill();
  ctx.fillStyle = '#3c2c1c'; rr(ctx, 350, 528, 12, 44, 4); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; rr(ctx, 350, 528, 12, 44, 4); ctx.stroke();
  ctx.fillStyle = '#2c3438'; rr(ctx, 341, 492, 30, 40, 6); ctx.fill();
  const glassG = ctx.createRadialGradient(352, 506, 2, 356, 512, 17);
  glassG.addColorStop(0, '#fff6d8'); glassG.addColorStop(0.6, '#ffd98a'); glassG.addColorStop(1, '#e89a3c');
  ctx.fillStyle = glassG; rr(ctx, 347, 499, 18, 26, 4); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; rr(ctx, 341, 492, 30, 40, 6); ctx.stroke();
  ctx.strokeStyle = '#2c3438'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(356, 492); ctx.lineTo(356, 482); ctx.stroke();
  ctx.beginPath(); ctx.arc(356, 478, 6, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = 'rgba(255,216,140,0.30)';
  ctx.beginPath(); ctx.ellipse(340, 578, 74, 12, -0.06, 0, 7); ctx.fill();
  // fisher + dock reflection shimmering off the dock edge
  for (let i = 0; i < 34; i++) {
    const y = 624 + rd() * 78, x = 30 + rd() * 330;
    ctx.fillStyle = rd() > 0.55
      ? 'rgba(221,108,36,' + (0.10 + rd() * 0.20) + ')'
      : 'rgba(140,104,66,' + (0.12 + rd() * 0.22) + ')';
    rr(ctx, x, y, 16 + rd() * 44, 3 + rd() * 3.4, 3); ctx.fill();
  }
  // right foreground bank: rocks + reeds framing the water
  boulder(ctx, 1216, 612, 190, 92, 151); boulder(ctx, 1128, 648, 128, 64, 153);
  for (let i = 0; i < 16; i++) {
    const x = 1086 + rl() * 186, y = 636 + rl() * 60;
    fern(ctx, x, y, 44 + rl() * 52, rl() > 0.5 ? '#2e7d4c' : '#3f9c5c');
  }
  for (let i = 0; i < 12; i++) {
    const x = 1030 + rl() * 90, y = 600 + rl() * 70, h = 60 + rl() * 70;
    ctx.strokeStyle = 'rgba(46,125,76,0.9)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - h * 0.6, x + (rl() - 0.5) * 30, y - h); ctx.stroke();
    ctx.fillStyle = '#7a4a26'; rr(ctx, x - 4, y - h - 16, 8, 24, 4); ctx.fill();
  }
  bgCache = c;
  return c;
}
function gorge(ctx, t, labels = true) {
  ctx.drawImage(gorgeBase(), 0, 0);
  // living lake: expanding ripple rings, drifting current lines, buoy bob
  for (let i = 0; i < 9; i++) {
    const rx = 360 + (i * 173) % 620, ry = 330 + (i * 97) % 230;
    const ph = ((t * 0.30 + i * 0.23) % 1 + 1) % 1;
    ctx.strokeStyle = 'rgba(240,252,255,' + (0.40 * (1 - ph)) + ')'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(rx, ry, 16 + ph * 64, 3.5 + ph * 13, 0, 0, 7); ctx.stroke();
  }
  for (const f of [{ x: 905, y0: 148, y1: 262, w: 54 }]) {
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
  // fish shadows cruising under the surface
  for (let i = 0; i < 4; i++) {
    const fx = ((t * (14 + i * 6) + i * 330) % 760) + 330;
    const fy = 420 + i * 44 + Math.sin(t * 1.3 + i * 2) * 6;
    ctx.fillStyle = 'rgba(8,44,60,0.30)';
    ctx.beginPath(); ctx.ellipse(fx, fy, 44 - i * 5, 8 - i, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(fx - 42 + i * 5, fy);
    ctx.lineTo(fx - 62 + i * 5, fy - 10); ctx.lineTo(fx - 62 + i * 5, fy + 10); ctx.closePath(); ctx.fill();
  }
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
  if (labels) {
    const spots = ['0-5m SHALLOWS', '5-12m REED BED', '12-25m SALMON RUN', '25-45m DEEP CHANNEL', '45m+ CROWN DEEP'];
    spots.forEach((s, i) => pill(ctx, s, [392, 528, 664, 800, 916][i], 348, 12, '#ffe9b8', 'rgba(10,44,56,0.82)'));
  }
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
  // lateral line stitching + dorsal spine ridge: anatomy, not a blank flank
  ctx.strokeStyle = 'rgba(20,42,48,0.42)'; ctx.lineWidth = Math.max(1.4, len * 0.005);
  ctx.setLineDash([len * 0.016, len * 0.012]);
  ctx.beginPath(); ctx.moveTo(-len * 0.42, -h * 0.02);
  ctx.quadraticCurveTo(0, h * 0.06, len * 0.30, h * 0.02); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = shade(def.fin, 18); ctx.lineWidth = Math.max(1.6, len * 0.006); ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const fx = -len * 0.16 + i * len * 0.055;
    const fy = -h * (0.44 + Math.sin(i / 6 * Math.PI) * 0.10);
    ctx.beginPath(); ctx.moveTo(fx, fy + h * 0.06);
    ctx.lineTo(fx + len * 0.012, fy - h * 0.13); ctx.stroke();
  }
  // anal fin under the tail stock, rayed like the others
  ctx.fillStyle = fg; ctx.globalAlpha = alpha * 0.92;
  ctx.beginPath();
  ctx.moveTo(-len * 0.30, h * 0.30);
  ctx.quadraticCurveTo(-len * 0.16, h * 0.66, -len * 0.04, h * 0.44);
  ctx.quadraticCurveTo(-len * 0.18, h * 0.30, -len * 0.30, h * 0.30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = OUT; ctx.lineWidth = Math.max(1.4, len * 0.005); ctx.stroke();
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
  // crown sheet of water thrown up where the fish breaks the surface
  const crownG = ctx.createLinearGradient(0, y - 64 * scale, 0, y + 10);
  crownG.addColorStop(0, 'rgba(240,252,255,0.10)');
  crownG.addColorStop(0.7, 'rgba(214,244,252,0.42)');
  crownG.addColorStop(1, 'rgba(255,255,255,0.72)');
  ctx.fillStyle = crownG;
  ctx.beginPath();
  ctx.moveTo(x - 86 * scale, y + 6);
  const cr = rng(103);
  for (let i = 1; i <= 9; i++) {
    const px = x - 86 * scale + i * 19.1 * scale;
    const peak = y - (18 + Math.sin(i / 9 * Math.PI) * 46 + cr() * 14) * scale;
    ctx.quadraticCurveTo(px - 9 * scale, peak, px, y - (6 + cr() * 12) * scale);
  }
  ctx.quadraticCurveTo(x, y + 14 * scale, x - 86 * scale, y + 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2 * scale; ctx.stroke();
  // falling droplet streaks with gravity tails, bright heads
  const r = rng(99);
  ctx.lineCap = 'round';
  for (let i = 0; i < 64; i++) {
    const a = -0.35 - r() * 2.3, d = (26 + r() * 138) * scale;
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * 0.74 + ((t * 66 + r() * 44) % 28);
    const tail = (7 + r() * 15) * scale;
    ctx.strokeStyle = 'rgba(226,248,255,' + (0.30 + r() * 0.45) + ')';
    ctx.lineWidth = (1.4 + r() * 2.6) * scale;
    ctx.beginPath(); ctx.moveTo(px - Math.cos(a) * tail * 0.4, py - tail);
    ctx.lineTo(px, py); ctx.stroke();
    ctx.fillStyle = 'rgba(248,254,255,' + (0.5 + r() * 0.5) + ')';
    ctx.beginPath(); ctx.arc(px, py, (1.6 + r() * 3.4) * scale, 0, 7); ctx.fill();
  }
  // mist puff hanging over the strike point
  const mist = ctx.createRadialGradient(x, y - 26 * scale, 4, x, y - 26 * scale, 92 * scale);
  mist.addColorStop(0, 'rgba(255,252,240,0.30)'); mist.addColorStop(1, 'rgba(255,252,240,0)');
  ctx.fillStyle = mist;
  ctx.beginPath(); ctx.ellipse(x, y - 26 * scale, 92 * scale, 40 * scale, 0, 0, 7); ctx.fill();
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
  // woven jacket texture + warm sun rim down the lit side
  const rj = rng(29);
  ctx.lineWidth = 1.7; ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const jx = -46 + rj() * 96 + lean * 0.6, jy = -248 + rj() * 104;
    ctx.strokeStyle = rj() > 0.5 ? 'rgba(255,214,170,0.20)' : 'rgba(110,46,10,0.24)';
    ctx.beginPath(); ctx.moveTo(jx, jy); ctx.lineTo(jx + 7 + rj() * 12, jy + (rj() - 0.5) * 7); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,226,160,0.85)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(42 + lean, -246);
  ctx.quadraticCurveTo(60, -196, 48, -140); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,226,160,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(30 + lean, -254);
  ctx.quadraticCurveTo(48 + lean, -248, 52, -226); ctx.stroke();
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
  txt(ctx, 'MARKET TODAY (per depth)', x + w / 2, ly + 8, 14, '#ffe9b8', 'center');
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
  const cx = 575, cy = 428 + Math.sin(t * 2.4) * 7, len = 430, rot = -0.52;
  ctx.fillStyle = 'rgba(10,34,40,0.34)';
  ctx.beginPath(); ctx.ellipse(cx - 20, 552, 178, 17, 0, 0, 7); ctx.fill();
  // broken reflection of the hero fish shimmering under the strike point
  const rh = rng(167);
  for (let i = 0; i < 30; i++) {
    const y = 548 + rh() * 44, x = cx - 150 + rh() * 300;
    ctx.fillStyle = rh() > 0.5
      ? 'rgba(232,150,170,' + (0.10 + rh() * 0.18) + ')'
      : 'rgba(190,220,232,' + (0.12 + rh() * 0.20) + ')';
    rr(ctx, x + Math.sin(t * 3 + i) * 4, y, 18 + rh() * 52, 3 + rh() * 3, 3); ctx.fill();
  }
  splashArc(ctx, cx - 140, 540, t, 1.45);
  drawFish(ctx, cx, cy, len, g.fish.species, t, 1, rot);
  splashArc(ctx, cx + 110, 528, t, 0.95);
  const mouth = { x: cx + Math.cos(rot) * len * 0.52, y: cy + Math.sin(rot) * len * 0.52 };
  pill(ctx, g.fish.species.name + ' ' + g.fish.kg + 'kg · ' + g.chainValue + 'c', 560, 262, 17, '#ffffff', 'rgba(10,52,72,0.92)');
  return mouth;
}
function predatorFish(ctx, g, t) {
  const cx = g.phase === 'predator' ? 680 + g.predator.x * 150 : 832;
  const cy = 318 + Math.sin(t * 1.7) * 5, len = 340;
  ctx.fillStyle = 'rgba(10,34,40,0.36)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 62, 150, 14, 0, 0, 7); ctx.fill();
  drawFish(ctx, cx, cy, len, g.predator.def, t, -1, -0.05);
  // waterline over the predator belly: it is IN the lake, closing in
  ctx.fillStyle = 'rgba(23,126,158,0.42)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 44, 196, 30, 0, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(240,252,255,0.75)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(cx, cy + 42, 196, 13, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  splashArc(ctx, cx + 130, cy + 52, t, 0.85);
  pill(ctx, g.predator.def.name + ' ' + g.predator.kg + 'kg · STRIKE IN ' + Math.ceil(g.predator.timer) + 's',
    cx - 40, 238, 16, '#ffffff', 'rgba(146,36,26,0.94)');
}
function playScene(ctx, g, t, ui, buttons) {
  gorge(ctx, t, g.phase === 'idle' || g.phase === 'waiting');
  // ambient leaps, each its own species drawn in code
  for (const [x, y, len, sp, ph] of [[470, 470, 118, SPECIES[12], 0], [880, 500, 104, SPECIES[6], 2.2], [700, 556, 92, SPECIES[5], 4.1]]) {
    const leap = Math.abs(Math.sin(t * 0.9 + ph)) * 34;
    drawFish(ctx, x, y - leap, len, sp, t, 1, -0.42 + Math.sin(t * 0.9 + ph) * 0.24, 0.94);
    if (leap < 8) splashArc(ctx, x - len * 0.3, y + 12, t, 0.55);
  }
  const tip = { x: 332, y: 238 };
  if (g.predator && (g.phase === 'decision' || g.phase === 'predator')) predatorFish(ctx, g, t);
  let mouth = null;
  if (g.fish && (g.phase === 'fight' || g.phase === 'decision' || g.phase === 'predator')) {
    mouth = heroFish(ctx, g, t);
  } else if (g.phase === 'casting' || g.phase === 'waiting' || g.phase === 'idle') {
    // bobber riding the surface, ripple rings spreading from it
    const bx = 664, by = 452 + Math.sin(t * 2.6) * 4;
    for (let k = 0; k < 3; k++) {
      const ph = ((t * 0.45 + k / 3) % 1 + 1) % 1;
      ctx.strokeStyle = 'rgba(240,252,255,' + (0.55 * (1 - ph)) + ')'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(bx, by + 8, 14 + ph * 58, 3.5 + ph * 12, 0, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(bx, by, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#e83c2a'; ctx.beginPath(); ctx.arc(bx, by, 11, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(bx, by, 11, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#3c2c1c'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(bx, by - 10); ctx.lineTo(bx, by - 26); ctx.stroke();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(bx, by - 28, 4.6, 0, 7); ctx.fill();
    mouth = { x: bx, y: by - 24 };
  }
  fisher(ctx, 168, 602, 372, t, tip);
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
  drawFish(ctx, 880, 330 + Math.sin(t * 1.6) * 5, 360, { body: '#5c6b78', belly: '#e8eef2', fin: '#38444e', shape: 0.32, teeth: 0.3, stripe: 2 }, t, -1, -0.05);
  splashArc(ctx, 1010, 384, t, 0.9);
  const cx = 720, cy = 452 + Math.sin(t * 2.2) * 7, len = 436, rot = -0.52;
  ctx.fillStyle = 'rgba(10,34,40,0.34)';
  ctx.beginPath(); ctx.ellipse(cx - 24, 574, 176, 17, 0, 0, 7); ctx.fill();
  splashArc(ctx, cx - 146, 560, t, 1.45);
  drawFish(ctx, cx, cy, len, SPECIES[10], t, 1, rot);
  const tip = { x: 332, y: 238 };
  fisher(ctx, 168, 602, 372, t, tip);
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
  txt(ctx, 'Land it safe — or feed it to something bigger.', 64, 208, 21, '#ffffff');
  ctx.shadowBlur = 0;
  const chips = ['24 SPECIES', '5 DEPTH ZONES', '6 PREDATORS', 'x8 CHAIN', '7-DAY MARKET', '8 FLIES', '12 TACKLE'];
  let cxp = 380;
  chips.forEach((c, i) => {
    if (i === 4) cxp = 380;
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
    'Cast to a depth zone. Reel against the current.',
    'LAND it safe, or LIVE-BAIT it: x2, x4, x8 chain.',
    'A bigger predator cruises in. Snap = chain gone.',
    'Sell into a 7-day market. Beat the rival angler to 2400c.',
  ];
  rules.forEach((r, i) => {
    const y = 348 + i * 46;
    slab(ctx, 380, y - 19, 452, 38, 'rgba(20,66,86,0.88)', '#082a3c', 10);
    const ng = ctx.createRadialGradient(314, y - 5, 2, 318, y, 15);
    ng.addColorStop(0, '#fff3c4'); ng.addColorStop(1, '#c98a1c');
    ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(408, y, 13.5, 0, 7); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    txt(ctx, String(i + 1), 408, y + 1, 15, '#17301f', 'center');
    txt(ctx, r, 434, y + 1, 16, '#f2f9fc');
  });
  button(ctx, buttons, 'start', 380, 548, 340, 62, 'START FISHING  [ENTER]', '#e85d1e', '#ffffff', 23);
  ctx.shadowColor = 'rgba(6,40,60,0.8)'; ctx.shadowBlur = 5;
  txt(ctx, 'SPACE cast/reel · L land · B live-bait · 1-4 spot · Q fly · J journal · M market', 640, 700, 15, '#eaf6ff', 'center');
  ctx.shadowBlur = 0;
  topBar(ctx, g);
}
function journalScene(ctx, g, t, buttons) {
  gorge(ctx, t, false);
  ctx.fillStyle = 'rgba(6,30,44,0.74)'; ctx.fillRect(0, 49, W, H - 49);
  txt(ctx, 'LAKE JOURNAL — 24 SPECIES · 5 DEPTHS', 640, 84, 30, '#ffe9b8', 'center');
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
  let ly = 194;
  for (const e of g.log.slice(0, 7)) {
    txt(ctx, 'D' + e.day + '  ' + e.name, 68, ly, 15, '#f2f9fc');
    txt(ctx, e.kg + 'kg', 330, ly, 14, '#bfe6f2', 'right');
    txt(ctx, (e.mult > 1 ? 'x' + e.mult + ' ' : '') + e.coins + 'c', 420, ly, 15, '#ffd34d', 'right');
    ly += 30;
  }
  txt(ctx, 'MARKET PER DEPTH', 244, ly + 10, 16, '#ffd34d', 'center');
  ly += 38;
  BANDS.forEach((b, i) => {
    txt(ctx, b.name, 68, ly, 13, '#d8eef7');
    txt(ctx, 'x' + g.market.mult[i].toFixed(2), 420, ly, 14, '#f2f9fc', 'right');
    ly += 22;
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
  button(ctx, buttons, 'back', 872, 596, 360, 54, 'BACK TO THE LAKE [M]', '#1d92c4', '#ffffff', 19);
  topBar(ctx, g);
}
function endScene(ctx, g, t, buttons) {
  gorge(ctx, t, false);
  drawFish(ctx, 880, 330 + Math.sin(t * 1.6) * 5, 360, { body: '#5c6b78', belly: '#e8eef2', fin: '#38444e', shape: 0.32, teeth: 0.3, stripe: 2 }, t, -1, -0.05);
  const cx = 720, cy = 452 + Math.sin(t * 2.2) * 7;
  splashArc(ctx, cx - 146, 560, t, 1.45);
  drawFish(ctx, cx, cy, 436, SPECIES[10], t, 1, -0.52);
  fisher(ctx, 1112, 600, 330, t, { x: 1180, y: 300 });
  ctx.fillStyle = 'rgba(6,30,44,0.68)'; ctx.fillRect(0, 49, 640, H - 49);
  txt(ctx, 'SEASON ON THE LAKE', 64, 110, 42, '#ffe9b8');
  txt(ctx, 'GRADE ' + g.grade(), 64, 176, 64, '#ffd34d');
  const lines = [
    'Earned ' + g.totalEarned + 'c of ' + CONTRACT_GOAL + 'c contract',
    'Rival angler banked ' + g.rivalCoins + 'c',
    'Caught ' + g.caughtCount + ' fish · ' + g.caughtKg + 'kg · best ' + g.bestKg + 'kg',
    'Journal ' + g.journal.size + '/24 species · chains ' + g.stats.chains + ' · snaps ' + g.stats.snaps,
    g.totalEarned >= CONTRACT_GOAL && g.totalEarned > g.rivalCoins
      ? 'The Crown Deep is yours. The lake remembers.'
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
