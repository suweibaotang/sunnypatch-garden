// Procedural plant art for Sunnypatch Garden.
// Every crop is drawn from code at four growth stages, so each stage is
// recognisable at a glance: seed, sprout, growing, mature.
import { CROPS } from './config.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, yBase, yTop, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, yBase);
  ctx.quadraticCurveTo(x + 3, (yBase + yTop) / 2, x, yTop);
  ctx.stroke();
}

function flower(ctx, x, y, r, petal, center) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.7, r * 0.7, petal);
  }
  ellipse(ctx, x, y, r * 0.55, r * 0.55, center);
}

// Draw one plant. (cx, baseY) is the soil line under it; h is the plot
// height budget. t is seconds, for the gentle mature sway.
export function drawPlant(ctx, cropId, stage, cx, baseY, h, t) {
  const crop = CROPS[cropId];
  const sway = stage === 3 ? Math.sin(t * 1.6 + cx * 0.05) * 2 : 0;
  const x = cx + sway;
  if (stage === 0) {
    // Seed: three dots in a row on the soil.
    ctx.fillStyle = '#8a6b3f';
    for (const dx of [-8, 0, 8]) ellipse(ctx, cx + dx, baseY - 4, 3.5, 2.8, '#8a6b3f');
    return;
  }
  if (stage === 1) {
    // Sprout: two small leaves.
    stem(ctx, x, baseY, baseY - 12, crop.leaf, 2);
    leaf(ctx, x, baseY - 12, 14, -0.7, crop.leaf);
    leaf(ctx, x, baseY - 12, 14, Math.PI + 0.7, crop.leaf);
    return;
  }
  if (cropId === 'radish') {
    if (stage === 2) {
      stem(ctx, x, baseY, baseY - 22, crop.leaf, 3);
      leaf(ctx, x, baseY - 20, 20, -0.6, crop.leaf);
      leaf(ctx, x, baseY - 20, 20, Math.PI + 0.6, '#5da83c');
      ellipse(ctx, x, baseY - 3, 7, 5, '#e85d75');
    } else {
      stem(ctx, x, baseY, baseY - 30, crop.leaf, 3);
      leaf(ctx, x, baseY - 28, 26, -0.5, crop.leaf);
      leaf(ctx, x, baseY - 28, 26, Math.PI + 0.5, '#5da83c');
      leaf(ctx, x, baseY - 26, 22, -1.2, '#6fbf5a');
      ellipse(ctx, x, baseY - 4, 13, 11, '#ef6f88');
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ellipse(ctx, x - 4, baseY - 8, 3, 2, 'rgba(255,255,255,0.55)');
    }
    return;
  }
  if (cropId === 'lettuce') {
    if (stage === 2) {
      ellipse(ctx, x, baseY - 10, 16, 10, crop.leaf);
      ellipse(ctx, x, baseY - 16, 11, 8, '#8fce62');
    } else {
      ellipse(ctx, x, baseY - 10, 24, 13, '#5da83c');
      ellipse(ctx, x - 6, baseY - 18, 16, 11, '#7bc043');
      ellipse(ctx, x + 6, baseY - 18, 16, 11, '#8fce62');
      ellipse(ctx, x, baseY - 24, 12, 9, '#a5dd7e');
    }
    return;
  }
  if (cropId === 'tomato') {
    if (stage === 2) {
      stem(ctx, x, baseY, baseY - 34, crop.leaf, 3);
      leaf(ctx, x, baseY - 22, 22, -0.6, crop.leaf);
      leaf(ctx, x, baseY - 28, 20, Math.PI + 0.6, '#4c8a2f');
      flower(ctx, x + 8, baseY - 34, 4, '#ffe066', '#e8a100');
      flower(ctx, x - 9, baseY - 28, 4, '#ffe066', '#e8a100');
    } else {
      stem(ctx, x, baseY, baseY - 44, '#3e7d32', 4);
      leaf(ctx, x, baseY - 24, 26, -0.5, crop.leaf);
      leaf(ctx, x, baseY - 32, 24, Math.PI + 0.5, '#4c8a2f');
      leaf(ctx, x, baseY - 40, 20, -1.1, '#5da83c');
      ellipse(ctx, x - 12, baseY - 18, 8, 8, '#e0393e');
      ellipse(ctx, x + 12, baseY - 26, 8, 8, '#e0393e');
      ellipse(ctx, x + 2, baseY - 12, 9, 9, '#d62828');
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ellipse(ctx, x - 15, baseY - 21, 2.5, 2, 'rgba(255,255,255,0.5)');
      ellipse(ctx, x + 9, baseY - 29, 2.5, 2, 'rgba(255,255,255,0.5)');
    }
    return;
  }
  if (cropId === 'strawberry') {
    if (stage === 2) {
      leaf(ctx, x, baseY - 10, 22, -0.5, crop.leaf);
      leaf(ctx, x, baseY - 10, 22, Math.PI + 0.5, '#3f9e46');
      leaf(ctx, x, baseY - 12, 18, -1.4, '#57b25e');
      flower(ctx, x + 10, baseY - 18, 4, '#ffffff', '#ffd23e');
    } else {
      leaf(ctx, x, baseY - 8, 26, -0.4, crop.leaf);
      leaf(ctx, x, baseY - 8, 26, Math.PI + 0.4, '#3f9e46');
      leaf(ctx, x, baseY - 12, 22, -1.3, '#57b25e');
      leaf(ctx, x, baseY - 12, 22, Math.PI + 1.3, '#2f8f3a');
      ellipse(ctx, x - 11, baseY - 5, 6, 7, '#ff4d6d');
      ellipse(ctx, x + 11, baseY - 5, 6, 7, '#ff4d6d');
      ellipse(ctx, x, baseY - 3, 7, 8, '#e63956');
      ctx.fillStyle = '#ffe066';
      ellipse(ctx, x - 11, baseY - 7, 1.2, 1.2, '#ffe066');
      ellipse(ctx, x + 11, baseY - 7, 1.2, 1.2, '#ffe066');
      ellipse(ctx, x, baseY - 5, 1.2, 1.2, '#ffe066');
    }
    return;
  }
  // pumpkin
  if (stage === 2) {
    ctx.strokeStyle = '#4c8a2f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 18, baseY - 2);
    ctx.quadraticCurveTo(x, baseY - 14, x + 18, baseY - 2);
    ctx.stroke();
    leaf(ctx, x - 8, baseY - 8, 20, -0.9, crop.leaf);
    leaf(ctx, x + 8, baseY - 8, 20, Math.PI + 0.9, '#5da83c');
    flower(ctx, x, baseY - 16, 5, '#ffd23e', '#e8a100');
  } else {
    ctx.strokeStyle = '#4c8a2f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 26, baseY - 2);
    ctx.quadraticCurveTo(x, baseY - 18, x + 26, baseY - 2);
    ctx.stroke();
    leaf(ctx, x - 16, baseY - 12, 24, -0.8, crop.leaf);
    leaf(ctx, x + 16, baseY - 12, 24, Math.PI + 0.8, '#5da83c');
    ellipse(ctx, x, baseY - 8, 20, 15, '#ff8c1a');
    ellipse(ctx, x, baseY - 8, 13, 15, '#ffa94d');
    ctx.strokeStyle = '#d96c00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, baseY - 22);
    ctx.lineTo(x, baseY + 6);
    ctx.stroke();
    stem(ctx, x, baseY - 22, baseY - 30, '#6b8e23', 3);
  }
}

// A weed: scraggly dark tuft with a tiny purple flower.
export function drawWeed(ctx, x, baseY, t) {
  const sway = Math.sin(t * 2 + x) * 1.5;
  ctx.strokeStyle = '#5b7a3a';
  ctx.lineWidth = 2;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, baseY);
    ctx.quadraticCurveTo(x + dx + sway, baseY - 14, x + dx + sway * 2, baseY - 22);
    ctx.stroke();
  }
  ellipse(ctx, x + 10, baseY - 22, 3, 3, '#b388eb');
}

// Mini icon of a crop (for seed cards, toolbar and HUD): mature plant,
// small, centred at (cx, cy) in a box of size s.
export function drawCropIcon(ctx, cropId, cx, cy, s) {
  const scale = s / 64;
  ctx.save();
  ctx.translate(cx, cy + s * 0.18);
  ctx.scale(scale, scale);
  drawPlant(ctx, cropId, 3, 0, 0, 40, 0);
  ctx.restore();
}
