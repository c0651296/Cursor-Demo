/** Gravity, AABB collision, and platform resolution. */

/** Softer gravity / fall cap — floatier, more forgiving jumps. */
export const GRAVITY = 1350;
export const MAX_FALL = 620;

/**
 * Axis-aligned bounding box overlap test.
 * @param {{x:number,y:number,w:number,h:number}} a
 * @param {{x:number,y:number,w:number,h:number}} b
 */
export function aabb(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

/**
 * Resolve player against solid platforms (AABB, separate axes).
 * Prefers landing when previous feet were above a platform top (avoids corner shove).
 * Falls back to min-penetration separation when already overlapping with no clear approach.
 * Mutates entity position / velocity / grounded.
 */
export function resolvePlatforms(entity, platforms, prevX, prevY) {
  entity.grounded = false;

  // Vertical first when we were above a surface — prefer landing over side-push
  for (const p of platforms) {
    if (!aabb(entity, p)) continue;
    if (prevY + entity.h <= p.y) {
      entity.y = p.y - entity.h;
      entity.vy = 0;
      entity.grounded = true;
    } else if (prevY >= p.y + p.h) {
      entity.y = p.y + p.h;
      if (entity.vy < 0) entity.vy = 0;
    }
  }

  // Horizontal
  for (const p of platforms) {
    if (!aabb(entity, p)) continue;
    if (prevX + entity.w <= p.x) {
      entity.x = p.x - entity.w;
      entity.vx = 0;
    } else if (prevX >= p.x + p.w) {
      entity.x = p.x + p.w;
      entity.vx = 0;
    }
  }

  // Escape / tunnel fix: still overlapping with no approach predicate match
  for (const p of platforms) {
    if (!aabb(entity, p)) continue;

    const overlapL = entity.x + entity.w - p.x;
    const overlapR = p.x + p.w - entity.x;
    const overlapT = entity.y + entity.h - p.y;
    const overlapB = p.y + p.h - entity.y;
    const minX = Math.min(overlapL, overlapR);
    const minY = Math.min(overlapT, overlapB);

    if (minY <= minX) {
      if (overlapT <= overlapB) {
        entity.y = p.y - entity.h;
        entity.vy = 0;
        entity.grounded = true;
      } else {
        entity.y = p.y + p.h;
        if (entity.vy < 0) entity.vy = 0;
      }
    } else if (overlapL <= overlapR) {
      entity.x = p.x - entity.w;
      entity.vx = 0;
    } else {
      entity.x = p.x + p.w;
      entity.vx = 0;
    }
  }
}

export function applyGravity(entity, dt) {
  entity.vy += GRAVITY * dt;
  if (entity.vy > MAX_FALL) entity.vy = MAX_FALL;
}
