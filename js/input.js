/** Keyboard input: Arrow keys or WASD; Space / Up / W to jump. */

const pressed = new Set();

const CODE_MAP = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "jump",
  KeyA: "left",
  KeyD: "right",
  KeyW: "jump",
  Space: "jump",
};

function onKeyDown(e) {
  const action = CODE_MAP[e.code];
  if (!action) return;
  e.preventDefault();
  pressed.add(action);
}

function onKeyUp(e) {
  const action = CODE_MAP[e.code];
  if (!action) return;
  e.preventDefault();
  pressed.delete(action);
}

export function initInput() {
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", () => pressed.clear());
}

export function isDown(action) {
  return pressed.has(action);
}

export function clearInput() {
  pressed.clear();
}
