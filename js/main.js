import { initInput, clearInput } from "./input.js";
import { aabb } from "./physics.js";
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
import { showStart, showDeath, showWin, isOverlayVisible } from "./ui.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const VIEW_W = 960;
const VIEW_H = 540;

let level = createLevel();
let player = createPlayer(level.spawn);
let enemies = createEnemies();
let fireflies = createFireflies(48, level.worldWidth);

let state = "start"; // start | playing | dead | won
let camX = 0;
let time = 0;
let lastTs = 0;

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
  state = "playing";
}

function retryGame() {
  resetPlayer(player, level.spawn);
  enemies = createEnemies();
  clearInput();
  camX = Math.max(0, player.x - VIEW_W * 0.35);
  state = "playing";
}

function updateCamera() {
  const target = player.x - VIEW_W * 0.35;
  camX += (target - camX) * 0.12;
  camX = Math.max(0, Math.min(camX, level.worldWidth - VIEW_W));
}

function update(dt) {
  time += dt;
  updateFireflies(fireflies, dt, level.worldWidth);

  if (state !== "playing") return;

  updatePlayer(player, level.platforms, dt);
  updateEnemies(enemies, dt);
  updateCamera();

  // Fall out of world
  if (player.y > level.worldHeight + 40) {
    killPlayer();
    return;
  }

  if (checkEnemyHit(player, enemies) || checkHazardHit(player, level.hazards)) {
    killPlayer();
    return;
  }

  if (aabb(player, level.goal)) {
    winGame();
  }
}

function killPlayer() {
  if (state !== "playing") return;
  player.dead = true;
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

function frame(ts) {
  if (!lastTs) lastTs = ts;
  let dt = (ts - lastTs) / 1000;
  lastTs = ts;
  // Clamp to avoid spiral after tab switch
  if (dt > 0.05) dt = 0.05;

  // Pause sim under overlay (except ambient fireflies via update when not playing)
  if (!isOverlayVisible() || state === "playing") {
    // When overlay visible and not playing, still animate ambience lightly
  }
  update(dt);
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
