/** Gravity, AABB collision, and platform resolution. */

export const GRAVITY = 1800;
export const MAX_FALL = 900;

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
 * Mutates entity position / velocity / grounded.
 */
export function resolvePlatforms(entity, platforms, prevX, prevY) {
  entity.grounded = false;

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

  // Vertical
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
}

export function applyGravity(entity, dt) {
  entity.vy += GRAVITY * dt;
  if (entity.vy > MAX_FALL) entity.vy = MAX_FALL;
}
