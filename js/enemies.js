import { aabb } from "./physics.js";

/**
 * Patrol mushroom critters — touch = death.
 * Hurt mushrooms / thorns live in level.hazards.
 */

const MUSH_COLORS = {
  cap: "#c07090",
  capDark: "#8a4060",
  spots: "#e8d0e0",
  stem: "#e8d8b8",
  eye: "#1a1018",
};

const BOB_AMP = 1.5;

export function createEnemies() {
  return [
    {
      x: 560,
      y: 400,
      w: 20,
      h: 20,
      vx: 55,
      minX: 520,
      maxX: 660,
      bob: 0,
    },
    {
      x: 1080,
      y: 380,
      w: 20,
      h: 20,
      vx: -50,
      minX: 1040,
      maxX: 1200,
      bob: 1.2,
    },
    {
      x: 1840,
      y: 400,
      w: 20,
      h: 20,
      vx: 45,
      minX: 1800,
      maxX: 1960,
      bob: 0.6,
    },
  ];
}

export function updateEnemies(enemies, dt) {
  for (const e of enemies) {
    e.x += e.vx * dt;
    if (e.x <= e.minX) {
      e.x = e.minX;
      e.vx = Math.abs(e.vx);
    } else if (e.x + e.w >= e.maxX) {
      e.x = e.maxX - e.w;
      e.vx = -Math.abs(e.vx);
    }
    e.bob += dt * 4;
  }
}

function enemyHitBox(e) {
  return {
    x: e.x,
    y: e.y + Math.sin(e.bob) * BOB_AMP,
    w: e.w,
    h: e.h,
  };
}

export function checkEnemyHit(player, enemies) {
  for (const e of enemies) {
    if (aabb(player, enemyHitBox(e))) return true;
  }
  return false;
}

/** Per-kind pads: thorns need a little forgiveness; hurt mush stays close to art. */
function hazardHitBox(h) {
  if (h.kind === "thorns") {
    return { x: h.x - 1, y: h.y - 2, w: h.w + 2, h: h.h + 3 };
  }
  // hurtMush — slight top pad only
  return { x: h.x, y: h.y - 2, w: h.w, h: h.h + 2 };
}

export function checkHazardHit(player, hazards) {
  for (const h of hazards) {
    if (aabb(player, hazardHitBox(h))) return true;
  }
  return false;
}

export function drawEnemies(ctx, enemies, camX, time) {
  for (const e of enemies) {
    const sx = Math.round(e.x - camX);
    const bobY = Math.sin(e.bob) * BOB_AMP;
    const sy = Math.round(e.y + bobY);
    drawMushroom(ctx, sx, sy, e.vx < 0);
  }
}

function drawMushroom(ctx, x, y, faceLeft) {
  // Stem
  ctx.fillStyle = MUSH_COLORS.stem;
  ctx.fillRect(x + 6, y + 10, 8, 10);
  // Cap
  ctx.fillStyle = MUSH_COLORS.cap;
  ctx.fillRect(x + 2, y + 4, 16, 8);
  ctx.fillRect(x + 4, y + 2, 12, 4);
  ctx.fillStyle = MUSH_COLORS.capDark;
  ctx.fillRect(x + 2, y + 10, 16, 2);
  // Spots
  ctx.fillStyle = MUSH_COLORS.spots;
  ctx.fillRect(x + 5, y + 5, 3, 3);
  ctx.fillRect(x + 12, y + 6, 3, 3);
  // Eyes
  ctx.fillStyle = MUSH_COLORS.eye;
  const eyeY = y + 12;
  if (faceLeft) {
    ctx.fillRect(x + 7, eyeY, 2, 2);
    ctx.fillRect(x + 11, eyeY, 2, 2);
  } else {
    ctx.fillRect(x + 8, eyeY, 2, 2);
    ctx.fillRect(x + 12, eyeY, 2, 2);
  }
}

export function drawHazards(ctx, hazards, camX, time) {
  for (const h of hazards) {
    const sx = Math.round(h.x - camX);
    const sy = Math.round(h.y);
    if (h.kind === "thorns") {
      drawThorns(ctx, sx, sy, h.w);
    } else if (h.kind === "hurtMush") {
      drawHurtMush(ctx, sx, sy, time);
    }
  }
}

function drawThorns(ctx, x, y, w) {
  const spikes = Math.floor(w / 8);
  for (let i = 0; i < spikes; i++) {
    const bx = x + i * 8;
    ctx.fillStyle = "#4a3050";
    ctx.fillRect(bx + 2, y + 8, 4, 8);
    ctx.fillStyle = "#8a6098";
    ctx.beginPath();
    ctx.moveTo(bx + 4, y);
    ctx.lineTo(bx + 8, y + 10);
    ctx.lineTo(bx, y + 10);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHurtMush(ctx, x, y, time) {
  const pulse = 0.7 + Math.sin(time * 5) * 0.3;
  ctx.fillStyle = `rgba(180, 60, 90, ${0.2 * pulse})`;
  ctx.fillRect(x - 2, y - 2, 24, 24);
  ctx.fillStyle = "#a04060";
  ctx.fillRect(x + 2, y + 4, 16, 8);
  ctx.fillRect(x + 4, y + 2, 12, 4);
  ctx.fillStyle = "#e8c86a";
  ctx.fillRect(x + 6, y + 5, 3, 3);
  ctx.fillRect(x + 12, y + 6, 2, 2);
  ctx.fillStyle = "#d8c8a0";
  ctx.fillRect(x + 6, y + 12, 8, 8);
}
