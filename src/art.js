// BAITLADDER art: volumetric canvas painting — fish, fisher, boat, reef cross-section.
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function panel(ctx, x, y, w, h, fill, stroke) {
  ctx.save();
  ctx.shadowColor = 'rgba(4,40,60,0.35)';
  ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 12);
  ctx.strokeStyle = stroke || 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6; ctx.stroke();
  rr(ctx, x + 2, y + 2, w - 4, Math.min(16, h - 4), 9);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
}
export function text(ctx, str, x, y, size, color, align = 'left', weight = 800) {
  ctx.font = weight + ' ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
export function textShadow(ctx, str, x, y, size, color, align = 'left', weight = 900) {
  ctx.font = weight + ' ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(3,38,58,0.55)';
  ctx.fillText(str, x + 2, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// A fish with layered shading: gradient body, belly, tail + dorsal + pectoral fins,
// gill curve, pattern stripes, eye with highlight. dir: 1 faces right, -1 faces left.
export function drawFish(ctx, x, y, len, def, dir = 1, t = 0, opts = {}) {
  const h = len * (def.shape || 0.4);
  const wag = Math.sin(t * 6 + x * 0.01) * len * 0.045;
  // soft cast shadow below the fish for water depth
  if (!opts.silhouette && len > 60) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x + len * 0.04, y + h * 0.62, len * 0.42, h * 0.20, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(3,42,66,0.20)'; ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  if (opts.silhouette) {
    ctx.fillStyle = opts.silhouette;
  }
  // tail fin
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.62, -h * 0.62 + wag, -len * 0.66, -h * 0.72 + wag);
  ctx.quadraticCurveTo(-len * 0.56, 0, -len * 0.66, h * 0.72 + wag);
  ctx.quadraticCurveTo(-len * 0.62, h * 0.62 + wag, -len * 0.42, 0);
  ctx.closePath();
  ctx.fillStyle = opts.silhouette || def.fin; ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.95, len * 0.22, -h * 0.40);
  ctx.quadraticCurveTo(0, -h * 0.30, -len * 0.18, -h * 0.42);
  ctx.closePath();
  ctx.fillStyle = opts.silhouette || def.fin; ctx.fill();
  if (!opts.silhouette) {
    // fin rays on tail + dorsal
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1, len * 0.008);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.44, 0);
      ctx.quadraticCurveTo(-len * 0.56, i * h * 0.22 + wag * 0.6, -len * 0.65, i * h * 0.33 + wag);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.12 + i * len * 0.09, -h * 0.40);
      ctx.quadraticCurveTo(-len * 0.06 + i * len * 0.08, -h * 0.72, len * 0.02 + i * len * 0.06, -h * (0.88 - i * 0.13));
      ctx.stroke();
    }
  }
  // body
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  if (opts.silhouette) { grad.addColorStop(0, opts.silhouette); grad.addColorStop(1, opts.silhouette); }
  else { grad.addColorStop(0, def.body); grad.addColorStop(0.55, def.body); grad.addColorStop(1, def.belly); }
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.bezierCurveTo(-len * 0.30, -h * 0.58, len * 0.18, -h * 0.60, len * 0.42, -h * 0.16);
  ctx.quadraticCurveTo(len * 0.52, 0, len * 0.42, h * 0.16);
  ctx.bezierCurveTo(len * 0.18, h * 0.60, -len * 0.30, h * 0.58, -len * 0.46, 0);
  ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  if (!opts.silhouette) {
    // top sheen
    ctx.beginPath();
    ctx.ellipse(len * 0.02, -h * 0.30, len * 0.30, h * 0.16, -0.08, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
    // stripes / pattern
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-len * 0.46, 0);
    ctx.bezierCurveTo(-len * 0.30, -h * 0.58, len * 0.18, -h * 0.60, len * 0.42, -h * 0.16);
    ctx.quadraticCurveTo(len * 0.52, 0, len * 0.42, h * 0.16);
    ctx.bezierCurveTo(len * 0.18, h * 0.60, -len * 0.30, h * 0.58, -len * 0.46, 0);
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = 'rgba(10,40,70,0.20)';
    if (def.stripe === 1) {
      for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(-len * 0.22 + i * len * 0.16, 0); ctx.rotate(0.35); ctx.fillRect(-len * 0.035, -h * 0.7, len * 0.07, h * 1.4); ctx.restore(); }
    } else if (def.stripe === 2) {
      ctx.fillRect(-len * 0.5, -h * 0.10, len, h * 0.20);
    } else if (def.stripe === 3) {
      for (let i = 0; i < 9; i++) {
        const sx = -len * 0.34 + (i % 3) * len * 0.26;
        const sy = -h * 0.26 + Math.floor(i / 3) * h * 0.26;
        ctx.beginPath(); ctx.arc(sx, sy, len * 0.045, 0, Math.PI * 2); ctx.fill();
      }
    }
    // scale arcs + lateral line, clipped to the body
    ctx.strokeStyle = 'rgba(255,255,255,0.20)';
    ctx.lineWidth = Math.max(1, len * 0.007);
    const sr = len * 0.055;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 7; col++) {
        const sx = -len * 0.36 + col * len * 0.105 + (row % 2) * sr * 0.6;
        const sy = -h * 0.30 + row * h * 0.20;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(10,40,70,0.28)';
    ctx.lineWidth = Math.max(1.2, len * 0.009);
    ctx.beginPath();
    ctx.moveTo(-len * 0.44, h * 0.02);
    ctx.quadraticCurveTo(0, -h * 0.06, len * 0.30, -h * 0.02);
    ctx.stroke();
    // belly shade + back rim light
    const bellyGrad = ctx.createLinearGradient(0, 0, 0, h / 2);
    bellyGrad.addColorStop(0, 'rgba(6,40,66,0)');
    bellyGrad.addColorStop(1, 'rgba(6,40,66,0.30)');
    ctx.fillStyle = bellyGrad; ctx.fillRect(-len * 0.5, 0, len, h / 2);
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-len * 0.42, -h * 0.10);
    ctx.bezierCurveTo(-len * 0.26, -h * 0.56, len * 0.18, -h * 0.60, len * 0.42, -h * 0.16);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = Math.max(1.6, len * 0.016); ctx.lineCap = 'round'; ctx.stroke();
    // gill curve
    ctx.beginPath();
    ctx.arc(len * 0.24, 0, h * 0.34, -1.1, 1.1);
    ctx.strokeStyle = 'rgba(10,40,70,0.35)'; ctx.lineWidth = Math.max(1.5, len * 0.014); ctx.stroke();
    // pectoral fin
    ctx.beginPath();
    ctx.moveTo(len * 0.12, h * 0.14);
    ctx.quadraticCurveTo(-len * 0.06, h * 0.55, -len * 0.16, h * 0.52);
    ctx.quadraticCurveTo(-len * 0.02, h * 0.20, len * 0.12, h * 0.14);
    ctx.closePath();
    ctx.fillStyle = def.fin; ctx.globalAlpha *= 0.9; ctx.fill(); ctx.globalAlpha = opts.alpha !== undefined ? opts.alpha : 1;
    // mouth + teeth for predators
    if (def.teeth) {
      ctx.beginPath();
      ctx.moveTo(len * 0.30, h * 0.20);
      ctx.quadraticCurveTo(len * 0.50, h * 0.10, len * 0.50, -h * 0.02);
      ctx.strokeStyle = 'rgba(8,30,50,0.7)'; ctx.lineWidth = Math.max(2, len * 0.018); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      const teeth = Math.round(4 + def.teeth * 5);
      for (let i = 0; i < teeth; i++) {
        const tx = len * (0.34 + i * 0.022);
        const ty = h * (0.16 - i * 0.018);
        ctx.beginPath();
        ctx.moveTo(tx, ty); ctx.lineTo(tx + len * 0.012, ty); ctx.lineTo(tx + len * 0.006, ty + h * 0.11);
        ctx.closePath(); ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.arc(len * 0.44, h * 0.06, len * 0.035, 0.4, 2.4);
      ctx.strokeStyle = 'rgba(10,40,70,0.55)'; ctx.lineWidth = Math.max(1.5, len * 0.012); ctx.stroke();
    }
    // eye
    const ex = len * 0.32, ey = -h * 0.14, er = Math.min(9, Math.max(2.5, len * 0.030));
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + er * 0.25, ey, er * 0.58, 0, Math.PI * 2); ctx.fillStyle = '#10222e'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + er * 0.45, ey - er * 0.3, er * 0.22, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
  }
  ctx.restore();
}

// Fisher with clean readable face, hat, jacket, rod bending under tension.
export function drawFisher(ctx, x, y, scale, t, rodBend, holding) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = Math.sin(t * 2) * 1.5;
  ctx.translate(0, bob);
  // legs / boots
  ctx.fillStyle = '#2e4a66';
  rr(ctx, -16, 34, 13, 30, 5); ctx.fill();
  rr(ctx, 4, 34, 13, 30, 5); ctx.fill();
  ctx.fillStyle = '#17324a';
  rr(ctx, -19, 60, 18, 8, 3); ctx.fill();
  rr(ctx, 2, 60, 18, 8, 3); ctx.fill();
  // jacket torso with shading
  const jacket = ctx.createLinearGradient(-24, -34, 24, 40);
  jacket.addColorStop(0, '#ffb84d'); jacket.addColorStop(0.6, '#f08c2e'); jacket.addColorStop(1, '#d86a1e');
  ctx.beginPath();
  ctx.moveTo(-23, 40);
  ctx.quadraticCurveTo(-27, -18, -14, -34);
  ctx.lineTo(16, -34);
  ctx.quadraticCurveTo(27, -16, 23, 40);
  ctx.closePath();
  ctx.fillStyle = jacket; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, -20, -30, 10, 62, 5); ctx.fill();
  // vest pockets + belt
  ctx.fillStyle = '#b85a1e';
  rr(ctx, -18, 8, 14, 16, 3); ctx.fill();
  rr(ctx, 6, 8, 14, 16, 3); ctx.fill();
  ctx.fillStyle = '#7a3c12'; ctx.fillRect(-23, 32, 46, 7);
  ctx.fillStyle = '#ffd76a'; rr(ctx, -5, 32, 10, 7, 2); ctx.fill();
  // scarf
  ctx.fillStyle = '#1fa8a0';
  rr(ctx, -13, -40, 28, 11, 5); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-12, -32); ctx.quadraticCurveTo(-30, -16 + Math.sin(t * 3) * 3, -26, 2);
  ctx.lineTo(-14, 0); ctx.quadraticCurveTo(-16, -16, -6, -30);
  ctx.closePath(); ctx.fill();
  // head: clean face
  const skin = ctx.createRadialGradient(-6, -58, 4, 0, -52, 26);
  skin.addColorStop(0, '#ffd9b0'); skin.addColorStop(1, '#eda96e');
  ctx.beginPath(); ctx.arc(0, -52, 21, 0, Math.PI * 2); ctx.fillStyle = skin; ctx.fill();
  // ears + hair sides
  ctx.fillStyle = '#eda96e';
  ctx.beginPath(); ctx.arc(-20, -50, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(20, -50, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2e1c';
  ctx.beginPath(); ctx.arc(-17, -58, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(17, -58, 7, 0, Math.PI * 2); ctx.fill();
  // eyes, brows, nose, grin, blush
  ctx.fillStyle = '#1c2a36';
  ctx.beginPath(); ctx.arc(-7, -54, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -54, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-6, -55, 1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, -55, 1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a2e1c'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-11, -60); ctx.quadraticCurveTo(-7, -62, -3, -60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -60); ctx.quadraticCurveTo(8, -62, 12, -60); ctx.stroke();
  ctx.strokeStyle = '#c47a42'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(1, -52); ctx.quadraticCurveTo(3, -48, 0, -46); ctx.stroke();
  ctx.strokeStyle = '#8c4a26'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(1, -44, 7, 0.25, Math.PI - 0.6); ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,110,0.45)';
  ctx.beginPath(); ctx.ellipse(-13, -46, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(15, -46, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
  // sou'wester hat
  const hat = ctx.createLinearGradient(0, -82, 0, -62);
  hat.addColorStop(0, '#ffd76a'); hat.addColorStop(1, '#f0a832');
  ctx.beginPath();
  ctx.ellipse(0, -66, 30, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = hat; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-19, -66);
  ctx.quadraticCurveTo(-16, -86, 0, -87);
  ctx.quadraticCurveTo(17, -86, 19, -66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1fa8a0'; ctx.fillRect(-19, -71, 38, 6);
  // arms to rod grip
  const gripX = 34, gripY = -8 + (holding ? Math.sin(t * 9) * 1.6 : 0);
  ctx.strokeStyle = '#e07f2a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(14, -24); ctx.quadraticCurveTo(30, -18, gripX, gripY); ctx.stroke();
  ctx.strokeStyle = '#c46a1e';
  ctx.beginPath(); ctx.moveTo(-14, -22); ctx.quadraticCurveTo(6, -6, gripX - 8, gripY + 7); ctx.stroke();
  ctx.fillStyle = '#f2bc86';
  ctx.beginPath(); ctx.arc(gripX, gripY, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX - 9, gripY + 8, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // rod (drawn in world space, returns tip position)
  const gx = x + 34 * scale, gy = y + (-8) * scale;
  const tipX = gx + 150 * scale;
  const tipY = gy - 92 * scale + rodBend * 58 * scale;
  ctx.save();
  ctx.strokeStyle = '#5c3a1e'; ctx.lineWidth = 5 * scale; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(gx - 16 * scale, gy + 10 * scale); ctx.lineTo(gx, gy); ctx.stroke();
  ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 3.4 * scale;
  ctx.beginPath();
  ctx.moveTo(gx, gy);
  ctx.quadraticCurveTo(gx + 86 * scale, gy - 78 * scale + rodBend * 20 * scale, tipX, tipY);
  ctx.stroke();
  // reel
  ctx.beginPath(); ctx.arc(gx + 4 * scale, gy + 9 * scale, 8 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#2e4a66'; ctx.fill();
  ctx.beginPath(); ctx.arc(gx + 4 * scale, gy + 9 * scale, 3.4 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd76a'; ctx.fill();
  ctx.restore();
  return { x: tipX, y: tipY };
}

export function drawBoat(ctx, x, y, w, t, hull, trim) {
  const bob = Math.sin(t * 2 + x * 0.01) * 2.5;
  // hull reflection + wake foam on the water
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y + 46, w * 0.46, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(6,60,90,0.28)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y + 40 + i * 7, w * (0.34 + i * 0.09) + Math.sin(t * 3 + i) * 4, 5 + i * 2.4, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(t * 1.6 + x * 0.01) * 0.012);
  // hull with plank shading
  const grad = ctx.createLinearGradient(0, 0, 0, 44);
  grad.addColorStop(0, hull); grad.addColorStop(1, '#5c3a1e');
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.lineTo(w / 2, 0);
  ctx.quadraticCurveTo(w / 2 - 18, 34, w / 2 - 52, 42);
  ctx.lineTo(-w / 2 + 52, 42);
  ctx.quadraticCurveTo(-w / 2 + 18, 34, -w / 2, 0);
  ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,8,0.35)'; ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 12 + i * 8, i * 11);
    ctx.quadraticCurveTo(0, i * 11 + 7, w / 2 - 12 - i * 8, i * 11);
    ctx.stroke();
  }
  // rim + deck
  rr(ctx, -w / 2 - 6, -10, w + 12, 14, 6);
  ctx.fillStyle = trim; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  rr(ctx, -w / 2 - 6, -10, w + 12, 5, 3); ctx.fill();
  // crates + barrel + lantern post
  ctx.fillStyle = '#a86a34'; rr(ctx, -w / 2 + 18, -34, 34, 26, 3); ctx.fill();
  ctx.strokeStyle = '#7a4a20'; ctx.lineWidth = 2; rr(ctx, -w / 2 + 18, -34, 34, 26, 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w / 2 + 18, -34); ctx.lineTo(-w / 2 + 52, -8); ctx.stroke();
  ctx.fillStyle = '#7a4a20'; rr(ctx, w / 2 - 52, -30, 26, 22, 6); ctx.fill();
  ctx.fillStyle = '#5c3a1e'; ctx.fillRect(w / 2 - 52, -22, 26, 4); ctx.fillRect(w / 2 - 52, -14, 26, 4);
  // stern lantern post with warm glow + pennant
  if (w > 180) {
    ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-w / 2 + 16, -8); ctx.lineTo(-w / 2 + 16, -58); ctx.stroke();
    const glow = ctx.createRadialGradient(-w / 2 + 16, -64, 2, -w / 2 + 16, -64, 30);
    glow.addColorStop(0, 'rgba(255,214,106,0.85)'); glow.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.beginPath(); ctx.arc(-w / 2 + 16, -64, 30, 0, Math.PI * 2); ctx.fillStyle = glow; ctx.fill();
    rr(ctx, -w / 2 + 9, -72, 14, 17, 3); ctx.fillStyle = '#ffd76a'; ctx.fill();
    ctx.strokeStyle = '#7a4a20'; ctx.lineWidth = 2; rr(ctx, -w / 2 + 9, -72, 14, 17, 3); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 16, -58);
    ctx.quadraticCurveTo(-w / 2 + 38, -54 + Math.sin(t * 4) * 3, -w / 2 + 52, -50);
    ctx.quadraticCurveTo(-w / 2 + 36, -46, -w / 2 + 16, -44);
    ctx.closePath(); ctx.fillStyle = '#e85d6a'; ctx.fill();
  }
  // hull name plate + rivets + waterline stripe
  ctx.fillStyle = 'rgba(255,240,200,0.92)';
  rr(ctx, -44, 12, 88, 17, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,20,0.7)'; ctx.lineWidth = 1.6; rr(ctx, -44, 12, 88, 17, 4); ctx.stroke();
  if (w > 180) text(ctx, 'APEX', 0, 21, 12, '#7a3c12', 'center');
  ctx.fillStyle = '#1fa8a0'; ctx.fillRect(-w / 2 + 26, 34, w - 52, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-w / 2 + 34 + i * (w - 68) / 6, 6, 2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  return bob;
}
