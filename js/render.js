/**
 * Pixel-art world draw: parallax trees, platforms, fireflies, goal glow.
 */

const PALETTE = {
  skyTop: "#0e1a28",
  skyMid: "#152838",
  skyBot: "#1a3030",
  mist: "rgba(140, 180, 168, 0.08)",
  ground: "#2a4834",
  groundDark: "#1a3024",
  moss: "#4a7a52",
  mossLit: "#6fa86a",
  mossEdge: "#3a5a40",
  bark: "#2a3830",
  canopy: "#1e4030",
  canopyLit: "#2e5840",
  shrine: "#c9a8e8",
  shrineCore: "#e8c86a",
  shrineGlow: "rgba(201, 168, 232, 0.35)",
};

export function createFireflies(count, worldWidth) {
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push({
      x: Math.random() * worldWidth,
      y: 80 + Math.random() * 320,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.2,
      amp: 8 + Math.random() * 18,
      size: 1 + Math.floor(Math.random() * 2),
      hue: Math.random() > 0.45 ? "gold" : "lilac",
    });
  }
  return list;
}

export function updateFireflies(flies, dt, worldWidth) {
  for (const f of flies) {
    f.phase += dt * f.speed;
    f.x += Math.sin(f.phase * 0.4) * 12 * dt;
    if (f.x < -10) f.x = worldWidth + 10;
    if (f.x > worldWidth + 10) f.x = -10;
  }
}

export function drawBackground(ctx, W, H, camX, time) {
  // Sky gradient bands (chunky)
  const bands = 8;
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    ctx.fillStyle = lerpColor(PALETTE.skyTop, PALETTE.skyBot, t);
    ctx.fillRect(0, Math.floor((H / bands) * i), W, Math.ceil(H / bands) + 1);
  }

  // Distant mist strips (parallax)
  const mistX = -((camX * 0.15) % 120);
  ctx.fillStyle = PALETTE.mist;
  for (let x = mistX - 120; x < W + 120; x += 120) {
    ctx.fillRect(x, 180 + Math.sin(time + x * 0.01) * 6, 90, 28);
    ctx.fillRect(x + 40, 260, 70, 20);
  }

  // Far tree silhouettes
  const farParallax = camX * 0.25;
  ctx.fillStyle = "#0f2218";
  for (let i = 0; i < 14; i++) {
    const tx = ((i * 110 - farParallax) % (W + 140)) - 40;
    drawTreeSilhouette(ctx, tx, 300, 0.7);
  }
}

function drawTreeSilhouette(ctx, x, baseY, scale) {
  const w = 18 * scale;
  const h = 120 * scale;
  ctx.fillStyle = PALETTE.bark;
  ctx.fillRect(x + w * 0.35, baseY - h * 0.4, w * 0.3, h * 0.45);
  ctx.fillStyle = PALETTE.canopy;
  ctx.fillRect(x, baseY - h, w, h * 0.55);
  ctx.fillStyle = PALETTE.canopyLit;
  ctx.fillRect(x + w * 0.15, baseY - h + 8, w * 0.4, h * 0.25);
}

export function drawMidTrees(ctx, trees, camX, groundY) {
  const mid = camX * 0.55;
  for (const tx of trees) {
    const sx = Math.round(tx - mid);
    if (sx < -80 || sx > 1040) continue;
    drawForestTree(ctx, sx, groundY);
  }
}

function drawForestTree(ctx, x, baseY) {
  ctx.fillStyle = "#243830";
  ctx.fillRect(x + 10, baseY - 100, 12, 100);
  ctx.fillStyle = "#1a4028";
  ctx.fillRect(x - 8, baseY - 140, 48, 55);
  ctx.fillRect(x, baseY - 165, 32, 40);
  ctx.fillStyle = "#2e5840";
  ctx.fillRect(x - 2, baseY - 150, 20, 24);
  // Soft glow leaf speck
  ctx.fillStyle = "rgba(110, 168, 106, 0.35)";
  ctx.fillRect(x + 8, baseY - 130, 6, 6);
}

export function drawPlatforms(ctx, platforms, camX) {
  for (const p of platforms) {
    const sx = Math.round(p.x - camX);
    const sy = Math.round(p.y);
    if (sx + p.w < -20 || sx > 980) continue;

    if (p.kind === "ground") {
      ctx.fillStyle = PALETTE.ground;
      ctx.fillRect(sx, sy, p.w, p.h);
      ctx.fillStyle = PALETTE.groundDark;
      ctx.fillRect(sx, sy + 16, p.w, p.h - 16);
      // Moss top
      ctx.fillStyle = PALETTE.moss;
      ctx.fillRect(sx, sy, p.w, 8);
      ctx.fillStyle = PALETTE.mossLit;
      for (let i = 0; i < p.w; i += 16) {
        ctx.fillRect(sx + i + 4, sy - 2, 8, 4);
      }
      // Dirt flecks
      ctx.fillStyle = "#3a5840";
      for (let i = 0; i < p.w; i += 24) {
        ctx.fillRect(sx + i + 8, sy + 28, 4, 4);
      }
    } else {
      // Floating moss platform
      ctx.fillStyle = PALETTE.mossEdge;
      ctx.fillRect(sx, sy + 6, p.w, p.h - 4);
      ctx.fillStyle = PALETTE.moss;
      ctx.fillRect(sx, sy, p.w, 10);
      ctx.fillStyle = PALETTE.mossLit;
      ctx.fillRect(sx + 4, sy - 2, p.w - 8, 4);
      ctx.fillStyle = "rgba(201, 168, 232, 0.2)";
      ctx.fillRect(sx + 8, sy + 2, Math.max(8, p.w - 16), 3);
    }
  }
}

export function drawGoal(ctx, goal, camX, time) {
  const sx = Math.round(goal.x - camX);
  const sy = Math.round(goal.y);
  const pulse = 0.55 + Math.sin(time * 3) * 0.25;

  // Outer glow
  ctx.fillStyle = `rgba(201, 168, 232, ${0.15 * pulse})`;
  ctx.fillRect(sx - 16, sy - 12, goal.w + 32, goal.h + 28);
  ctx.fillStyle = `rgba(232, 200, 106, ${0.12 * pulse})`;
  ctx.fillRect(sx - 8, sy - 4, goal.w + 16, goal.h + 12);

  // Shrine pillars
  ctx.fillStyle = "#3a4858";
  ctx.fillRect(sx, sy + 16, 8, goal.h - 16);
  ctx.fillRect(sx + goal.w - 8, sy + 16, 8, goal.h - 16);
  ctx.fillStyle = "#4a6070";
  ctx.fillRect(sx - 2, sy + 12, 12, 6);
  ctx.fillRect(sx + goal.w - 10, sy + 12, 12, 6);

  // Arch / portal core
  ctx.fillStyle = PALETTE.shrine;
  ctx.fillRect(sx + 8, sy + 20, goal.w - 16, goal.h - 28);
  ctx.fillStyle = PALETTE.shrineCore;
  const coreH = 20 + Math.sin(time * 4) * 4;
  ctx.fillRect(sx + 12, sy + 28, goal.w - 24, coreH);

  // Floating rune sparks
  ctx.fillStyle = "#e8f0ff";
  ctx.fillRect(sx + 14, sy + 10 + Math.sin(time * 5) * 3, 3, 3);
  ctx.fillRect(sx + 24, sy + 8 + Math.cos(time * 4) * 3, 2, 2);

  // Base
  ctx.fillStyle = "#2a3838";
  ctx.fillRect(sx - 4, sy + goal.h - 4, goal.w + 8, 8);
  ctx.fillStyle = PALETTE.mossLit;
  ctx.fillRect(sx, sy + goal.h - 6, goal.w, 3);
}

export function drawFireflies(ctx, flies, camX, time) {
  for (const f of flies) {
    const sx = Math.round(f.x - camX);
    if (sx < -10 || sx > 980) continue;
    const sy = Math.round(f.y + Math.sin(f.phase) * f.amp);
    const alpha = 0.35 + (Math.sin(f.phase * 2) * 0.5 + 0.5) * 0.65;
    if (f.hue === "gold") {
      ctx.fillStyle = `rgba(232, 200, 106, ${alpha})`;
    } else {
      ctx.fillStyle = `rgba(201, 168, 232, ${alpha})`;
    }
    ctx.fillRect(sx, sy, f.size + 1, f.size + 1);
    ctx.fillStyle =
      f.hue === "gold"
        ? `rgba(232, 200, 106, ${alpha * 0.25})`
        : `rgba(201, 168, 232, ${alpha * 0.25})`;
    ctx.fillRect(sx - 2, sy - 2, f.size + 5, f.size + 5);
  }
}

function lerpColor(a, b, t) {
  const pa = hexToRgb(a);
  const pb = hexToRgb(b);
  const r = Math.round(pa.r + (pb.r - pa.r) * t);
  const g = Math.round(pa.g + (pb.g - pa.g) * t);
  const bch = Math.round(pa.b + (pb.b - pa.b) * t);
  return `rgb(${r},${g},${bch})`;
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

export function drawHudHint(ctx, W) {
  ctx.fillStyle = "rgba(232, 240, 228, 0.45)";
  ctx.font = "10px monospace";
  ctx.fillText("Whisperwood", 12, 20);
}
