import { isDown } from "./input.js";
import { applyGravity, resolvePlatforms } from "./physics.js";

/** Slower, more controllable run — friendly for ages ~10–60. */
const MOVE_SPEED = 140;
const JUMP_VELOCITY = -460;
const DOUBLE_JUMP_VELOCITY = -400;
const COYOTE_TIME = 0.15;
const JUMP_BUFFER = 0.16;
/** Early release softens the hop instead of killing it. */
const JUMP_CUT_VY = -140;

/** Tiny pixel maps for idle / run / jump (8×10, color indices). */
const COLORS = [
  null,
  "#2a1a28", // outline / hair
  "#e8c8a8", // skin
  "#6ec8a0", // tunic
  "#3a6a58", // tunic dark
  "#c9a8e8", // magic accent
  "#e8c86a", // boots / glow
];

const IDLE = [
  "00111100",
  "01222110",
  "01222110",
  "00333300",
  "03355330",
  "03333330",
  "00333300",
  "00222200",
  "00600600",
  "06600660",
];

const RUN_A = [
  "00111100",
  "01222110",
  "01222110",
  "00333300",
  "03355330",
  "03333330",
  "00333300",
  "00222200",
  "00660000",
  "06600000",
];

const RUN_B = [
  "00111100",
  "01222110",
  "01222110",
  "00333300",
  "03355330",
  "03333330",
  "00333300",
  "00222200",
  "00006600",
  "00006660",
];

const JUMP = [
  "00111100",
  "01222110",
  "01222110",
  "00333300",
  "03355330",
  "03333330",
  "00555500",
  "00222200",
  "06000060",
  "66000066",
];

export function createPlayer(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    w: 16,
    h: 20,
    vx: 0,
    vy: 0,
    grounded: true,
    facing: 1,
    anim: "idle",
    animTimer: 0,
    frame: 0,
    coyote: COYOTE_TIME,
    jumpBuf: 0,
    /** One mid-air jump; refreshed on landing. */
    canDouble: true,
    jumpHeld: false,
    /** True after a jump that started while the button was held (allows cut). */
    jumpCutArmed: false,
    dead: false,
    won: false,
  };
}

export function resetPlayer(player, spawn) {
  player.x = spawn.x;
  player.y = spawn.y;
  player.vx = 0;
  player.vy = 0;
  player.grounded = true;
  player.facing = 1;
  player.anim = "idle";
  player.animTimer = 0;
  player.frame = 0;
  player.coyote = COYOTE_TIME;
  player.jumpBuf = 0;
  player.canDouble = true;
  player.jumpHeld = false;
  player.jumpCutArmed = false;
  player.dead = false;
  player.won = false;
}

export function updatePlayer(player, platforms, dt) {
  if (player.dead || player.won) return;

  const left = isDown("left");
  const right = isDown("right");
  const jump = isDown("jump");
  const jumpPressed = jump && !player.jumpHeld;
  const jumpReleased = !jump && player.jumpHeld;
  player.jumpHeld = jump;

  if (left && !right) {
    player.vx = -MOVE_SPEED;
    player.facing = -1;
  } else if (right && !left) {
    player.vx = MOVE_SPEED;
    player.facing = 1;
  } else {
    player.vx = 0;
  }

  if (player.grounded) {
    player.coyote = COYOTE_TIME;
    player.canDouble = true;
  } else {
    player.coyote = Math.max(0, player.coyote - dt);
  }

  // Buffer only for ground/coyote landings — never spend as a double jump
  if (jumpPressed) {
    player.jumpBuf = JUMP_BUFFER;
  } else {
    player.jumpBuf = Math.max(0, player.jumpBuf - dt);
  }

  if (player.jumpBuf > 0 && player.coyote > 0) {
    player.vy = JUMP_VELOCITY;
    player.grounded = false;
    player.coyote = 0;
    player.jumpBuf = 0;
    player.canDouble = true;
    // Arm cut only if key still held (buffered press with key up → full hop)
    player.jumpCutArmed = jump;
  } else if (jumpPressed && !player.grounded && player.coyote <= 0 && player.canDouble) {
    // Double jump only on a distinct press while airborne (not from leftover buffer)
    player.vy = DOUBLE_JUMP_VELOCITY;
    player.canDouble = false;
    player.jumpBuf = 0;
    player.jumpCutArmed = true;
  }

  // Variable jump height: cut only on release after a jump that started while held
  if (jumpReleased && player.jumpCutArmed && player.vy < JUMP_CUT_VY) {
    player.vy = JUMP_CUT_VY;
  }
  if (!jump) player.jumpCutArmed = false;

  applyGravity(player, dt);

  const prevX = player.x;
  const prevY = player.y;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  resolvePlatforms(player, platforms, prevX, prevY);

  // Animation state
  if (!player.grounded) {
    player.anim = "jump";
  } else if (Math.abs(player.vx) > 10) {
    player.anim = "run";
  } else {
    player.anim = "idle";
  }

  player.animTimer += dt;
  if (player.animTimer > 0.12) {
    player.animTimer = 0;
    player.frame = (player.frame + 1) % 2;
  }
}

function spriteFor(player) {
  if (player.anim === "jump") return JUMP;
  if (player.anim === "run") return player.frame === 0 ? RUN_A : RUN_B;
  return IDLE;
}

/**
 * Draw chunky pixel player (2px scale inside 16×20 box).
 */
export function drawPlayer(ctx, player, camX) {
  const sx = Math.round(player.x - camX);
  const sy = Math.round(player.y);
  const map = spriteFor(player);
  const px = 2;
  const ox = (player.w - map[0].length * px) / 2;
  const oy = player.h - map.length * px;

  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      const c = COLORS[Number(map[row][col])];
      if (!c) continue;
      const drawCol = player.facing < 0 ? map[row].length - 1 - col : col;
      ctx.fillStyle = c;
      ctx.fillRect(sx + ox + drawCol * px, sy + oy + row * px, px, px);
    }
  }

  // Soft magic glow under feet when jumping
  if (player.anim === "jump") {
    ctx.fillStyle = "rgba(201, 168, 232, 0.25)";
    ctx.fillRect(sx + 2, sy + player.h - 2, player.w - 4, 3);
  }
}
