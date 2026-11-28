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
      // Warm yellows only — bright vs deep gold
      hue: Math.random() > 0.5 ? "bright" : "gold",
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

  // Far tree silhouettes (positive-wrap modulo — JS % keeps negative sign)
  const farParallax = camX * 0.25;
  const span = W + 140;
  ctx.fillStyle = "#0f2218";
  for (let i = 0; i < 14; i++) {
    const raw = i * 110 - farParallax;
    const tx = ((raw % span) + span) % span - 40;
    drawTreeSilhouette(ctx, tx, 300, 0.7);
  }
}

function drawTreeSilhouette(ctx, x, baseY, scale) {
  const trunkH = 36 * scale;
  const trunkW = 5 * scale;
  ctx.fillStyle = PALETTE.bark;
  ctx.fillRect(x + 10 * scale, baseY - trunkH, trunkW, trunkH);

  // Far pine: stacked triangles (dark silhouette)
  ctx.fillStyle = PALETTE.canopy;
  drawPixelTriangle(ctx, x + 12 * scale, baseY - trunkH + 6 * scale, 22 * scale, 28 * scale);
  drawPixelTriangle(ctx, x + 12 * scale, baseY - trunkH - 14 * scale, 16 * scale, 24 * scale);
  drawPixelTriangle(ctx, x + 12 * scale, baseY - trunkH - 32 * scale, 10 * scale, 20 * scale);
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
  // Trunk
  ctx.fillStyle = "#243830";
  ctx.fillRect(x + 12, baseY - 70, 8, 70);

  // Chunky triangular pine canopy (3 tiers, wider at bottom)
  ctx.fillStyle = "#1a4028";
  drawPixelTriangle(ctx, x + 16, baseY - 58, 44, 48);
  drawPixelTriangle(ctx, x + 16, baseY - 92, 32, 42);
  drawPixelTriangle(ctx, x + 16, baseY - 122, 20, 36);

  // Lit edge on left of mid/top tiers
  ctx.fillStyle = "#2e5840";
  drawPixelTriangle(ctx, x + 10, baseY - 98, 14, 28);
  drawPixelTriangle(ctx, x + 12, baseY - 124, 10, 22);

  // Soft glow leaf speck
  ctx.fillStyle = "rgba(110, 168, 106, 0.35)";
  ctx.fillRect(x + 14, baseY - 110, 5, 5);
}

/** Filled triangle pointing up, built from chunky horizontal rows. */
function drawPixelTriangle(ctx, cx, bottomY, halfW, height) {
  const rows = Math.max(4, Math.floor(height / 4));
  const rowH = height / rows;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1); // 0 at tip → 1 at base
    const hw = Math.max(2, halfW * t);
    const y = bottomY - height + i * rowH;
    ctx.fillRect(Math.round(cx - hw), Math.round(y), Math.round(hw * 2), Math.ceil(rowH) + 1);
  }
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
    if (f.hue === "bright") {
      ctx.fillStyle = `rgba(255, 236, 120, ${alpha})`;
    } else {
      ctx.fillStyle = `rgba(240, 200, 60, ${alpha})`;
    }
    ctx.fillRect(sx, sy, f.size + 1, f.size + 1);
    ctx.fillStyle =
      f.hue === "bright"
        ? `rgba(255, 236, 120, ${alpha * 0.28})`
        : `rgba(240, 200, 60, ${alpha * 0.25})`;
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
