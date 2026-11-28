/**
 * One mystical-forest level: mossy platforms, hazards, goal shrine.
 * Coordinates are in world pixels; tile-ish chunks of 16–32.
 */

export function createLevel() {
  const platforms = [
    // Starting grove
    { x: 0, y: 460, w: 320, h: 80, kind: "ground" },
    { x: 280, y: 400, w: 96, h: 20, kind: "moss" },
    { x: 400, y: 360, w: 80, h: 20, kind: "moss" },
    { x: 520, y: 420, w: 160, h: 120, kind: "ground" },

    // Mid climb
    { x: 700, y: 360, w: 72, h: 20, kind: "moss" },
    { x: 800, y: 300, w: 72, h: 20, kind: "moss" },
    { x: 920, y: 340, w: 96, h: 20, kind: "moss" },
    { x: 1040, y: 400, w: 200, h: 140, kind: "ground" },

    // Floating islands toward shrine
    { x: 1280, y: 360, w: 88, h: 20, kind: "moss" },
    { x: 1400, y: 300, w: 72, h: 20, kind: "moss" },
    { x: 1520, y: 260, w: 88, h: 20, kind: "moss" },
    { x: 1660, y: 320, w: 100, h: 20, kind: "moss" },

    // Final grove + shrine perch
    { x: 1800, y: 420, w: 360, h: 120, kind: "ground" },
    { x: 1980, y: 340, w: 120, h: 20, kind: "moss" },
  ];

  const hazards = [
    // Thorn patches
    { x: 560, y: 404, w: 48, h: 16, kind: "thorns" },
    { x: 1100, y: 384, w: 40, h: 16, kind: "thorns" },
    { x: 1860, y: 404, w: 48, h: 16, kind: "thorns" },
    // Hurt mushrooms (static)
    { x: 740, y: 340, w: 20, h: 20, kind: "hurtMush" },
    { x: 1440, y: 280, w: 20, h: 20, kind: "hurtMush" },
  ];

  const goal = {
    x: 2010,
    y: 276,
    w: 40,
    h: 64,
  };

  // Feet on starting ground top (y: 460) with player.h = 20
  const spawn = { x: 48, y: 440 };

  const worldWidth = 2200;
  const worldHeight = 540;

  // Decorative backdrop trees (world x positions)
  const trees = [
    40, 120, 220, 480, 640, 880, 1120, 1340, 1580, 1760, 1920, 2100,
  ];

  return { platforms, hazards, goal, spawn, worldWidth, worldHeight, trees };
}
