/** Keyboard input: Arrow keys or WASD; Space / Up / W to jump. */

/** Physical key codes currently held (supports multi-key aliases). */
const heldCodes = new Set();

const CODE_MAP = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "jump",
  KeyA: "left",
  KeyD: "right",
  KeyW: "jump",
  Space: "jump",
};

/** After clearInput, ignore held keys until they are released once. */
const suppressUntilUp = new Set();

function onKeyDown(e) {
  const action = CODE_MAP[e.code];
  if (!action) return;
  e.preventDefault();
  if (suppressUntilUp.has(e.code)) return;
  heldCodes.add(e.code);
}

function onKeyUp(e) {
  const action = CODE_MAP[e.code];
  if (!action) return;
  e.preventDefault();
  heldCodes.delete(e.code);
  suppressUntilUp.delete(e.code);
}

export function initInput() {
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", () => {
    heldCodes.clear();
    suppressUntilUp.clear();
  });
}

export function isDown(action) {
  for (const code of heldCodes) {
    if (CODE_MAP[code] === action) return true;
  }
  return false;
}

/**
 * Clear gameplay input. Keys still physically held are ignored until released,
 * so retry / death doesn't inherit a stuck jump or move.
 */
export function clearInput() {
  for (const code of heldCodes) {
    suppressUntilUp.add(code);
  }
  heldCodes.clear();
}
