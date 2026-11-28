import { initInput, clearInput } from "./input.js";
import { aabb, MAX_FALL } from "./physics.js";
import { createPlayer, resetPlayer, updatePlayer, drawPlayer } from "./player.js";
import { createLevel } from "./level.js";
import {
  createEnemies,
  updateEnemies,
  checkEnemyHit,
  checkHazardHit,
  drawEnemies,
  drawHazards,
} from "./enemies.js";
import {
  createFireflies,
  updateFireflies,
  drawBackground,
  drawMidTrees,
  drawPlatforms,
  drawGoal,
  drawFireflies,
  drawHudHint,
} from "./render.js";
import { showStart, showDeath, showWin } from "./ui.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const VIEW_W = 960;
const VIEW_H = 540;
/** Fixed sim step — keeps jump height / collision consistent across refresh rates. */
const FIXED_DT = 1 / 60;
/** Cap catch-up so a long tab pause doesn't spiral. */
const MAX_FRAME_DT = 0.05;
/** Keep vertical travel under thinnest platform height (moss h: 20). */
const MAX_FALL_STEP = 18 / MAX_FALL;

let level = createLevel();
let player = createPlayer(level.spawn);
let enemies = createEnemies();
let fireflies = createFireflies(48, level.worldWidth);

let state = "start"; // start | playing | dead | won
let camX = 0;
let time = 0;
let lastTs = 0;
let accumulator = 0;

function resizeCanvas() {
  // Keep internal resolution fixed for crisp pixels; CSS scales the element.
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  ctx.imageSmoothingEnabled = false;
}

function startGame() {
  level = createLevel();
  player = createPlayer(level.spawn);
  enemies = createEnemies();
  fireflies = createFireflies(48, level.worldWidth);
  clearInput();
  camX = 0;
  accumulator = 0;
  state = "playing";
}

function retryGame() {
  resetPlayer(player, level.spawn);
  enemies = createEnemies();
  clearInput();
  camX = Math.max(0, player.x - VIEW_W * 0.35);
  accumulator = 0;
  state = "playing";
}

function updateCamera(dt) {
  const target = player.x - VIEW_W * 0.35;
  // Frame-rate independent lerp (~0.12 at 60fps)
  const t = 1 - Math.pow(1 - 0.12, dt / FIXED_DT);
  camX += (target - camX) * t;
  camX = Math.max(0, Math.min(camX, level.worldWidth - VIEW_W));
}

function update(dt) {
  time += dt;
  updateFireflies(fireflies, dt, level.worldWidth);

  if (state !== "playing") return;

  updatePlayer(player, level.platforms, dt);
  updateEnemies(enemies, dt);
  updateCamera(dt);

  // Keep player inside world horizontally
  if (player.x < 0) {
    player.x = 0;
    player.vx = 0;
  } else if (player.x + player.w > level.worldWidth) {
    player.x = level.worldWidth - player.w;
    player.vx = 0;
  }

  // Pit / void: kill once feet leave the world
  if (player.y + player.h > level.worldHeight) {
    killPlayer("pit");
    return;
  }

  // Goal before hazards so shrine contact wins on the same frame
  if (aabb(player, level.goal)) {
    winGame();
    return;
  }

  if (checkEnemyHit(player, enemies) || checkHazardHit(player, level.hazards)) {
    killPlayer("hit");
  }
}

function killPlayer(reason = "hit") {
  if (state !== "playing") return;
  player.dead = true;
  player.vx = 0;
  player.vy = 0;
  // Keep the full fallen body on-screen for pit deaths
  if (reason === "pit") {
    player.y = Math.min(player.y, level.worldHeight - player.h);
  }
  state = "dead";
  clearInput();
  showDeath(retryGame);
}

function winGame() {
  if (state !== "playing") return;
  player.won = true;
  state = "won";
  clearInput();
  showWin(startGame);
}

function draw() {
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);

  drawBackground(ctx, VIEW_W, VIEW_H, camX, time);
  drawMidTrees(ctx, level.trees, camX, 460);
  drawPlatforms(ctx, level.platforms, camX);
  drawHazards(ctx, level.hazards, camX, time);
  drawGoal(ctx, level.goal, camX, time);
  drawEnemies(ctx, enemies, camX, time);
  drawPlayer(ctx, player, camX);
  drawFireflies(ctx, fireflies, camX, time);
  drawHudHint(ctx, VIEW_W);
}

function stepSim(dt) {
  // Substep fast falls so we don't tunnel thin moss platforms
  let left = dt;
  while (left > 1e-6) {
    const step =
      state === "playing" ? Math.min(left, MAX_FALL_STEP, FIXED_DT) : left;
    update(step);
    left -= step;
    if (state !== "playing") {
      if (left > 0) {
        time += left;
        updateFireflies(fireflies, left, level.worldWidth);
      }
      break;
    }
  }
}

function frame(ts) {
  if (!lastTs) lastTs = ts;
  let frameDt = (ts - lastTs) / 1000;
  lastTs = ts;
  if (frameDt > MAX_FRAME_DT) frameDt = MAX_FRAME_DT;

  accumulator += frameDt;
  while (accumulator >= FIXED_DT) {
    stepSim(FIXED_DT);
    accumulator -= FIXED_DT;
  }

  draw();
  requestAnimationFrame(frame);
}

function boot() {
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  initInput();
  showStart(startGame);
  requestAnimationFrame(frame);
}

boot();
