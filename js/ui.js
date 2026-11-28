/**
 * Start / win / death overlays driven by the #overlay element in index.html.
 */

const overlay = () => document.getElementById("overlay");

let unbindKeys = null;
let deathBindRaf = 0;
let screenGen = 0;
let actionPending = null;

function setPanel(html) {
  const el = overlay();
  el.innerHTML = `<div class="panel">${html}</div>`;
}

function clearKeyBinds() {
  if (unbindKeys) {
    unbindKeys();
    unbindKeys = null;
  }
  if (deathBindRaf) {
    cancelAnimationFrame(deathBindRaf);
    deathBindRaf = 0;
  }
}

function finishOverlay(onAction) {
  if (!actionPending) return;
  actionPending = null;
  clearKeyBinds();
  hideOverlay();
  onAction();
}

function bindActionButton(id, onAction) {
  const btn = document.getElementById(id);
  // Space is jump in-game — don't let it activate overlay buttons
  btn.addEventListener("keydown", (e) => {
    if (e.code === "Space") e.preventDefault();
  });
  btn.addEventListener("click", () => finishOverlay(onAction));
  // Focus so Enter works; Space is blocked above
  btn.focus({ preventScroll: true });
  return btn;
}

function bindConfirmKeys(screen, onAction, codes) {
  clearKeyBinds();
  const onKey = (e) => {
    const el = overlay();
    if (el.dataset.screen !== screen || !el.classList.contains("visible")) return;
    if (!codes.includes(e.code)) return;
    e.preventDefault();
    finishOverlay(onAction);
  };
  window.addEventListener("keydown", onKey);
  unbindKeys = () => window.removeEventListener("keydown", onKey);
}

export function showStart(onStart) {
  clearKeyBinds();
  screenGen += 1;
  actionPending = onStart;
  const el = overlay();
  el.dataset.screen = "start";
  el.hidden = false;
  el.inert = false;
  setPanel(`
    <h1 class="title">Whisperwood</h1>
    <p class="tagline">A soft path through a mystical forest</p>
    <p class="hint">
      Move with <kbd>←</kbd><kbd>→</kbd> or <kbd>A</kbd><kbd>D</kbd><br />
      Jump / double-jump with <kbd>Space</kbd>, <kbd>↑</kbd>, or <kbd>W</kbd>
    </p>
    <p class="hint subtle">Reach the glowing shrine. Avoid mushrooms &amp; thorns.</p>
    <button id="btn-start" class="btn" type="button">Begin</button>
  `);
  el.classList.add("visible");
  bindActionButton("btn-start", onStart);
  bindConfirmKeys("start", onStart, ["Enter"]);
}

export function showDeath(onRetry) {
  clearKeyBinds();
  screenGen += 1;
  actionPending = onRetry;
  const gen = screenGen;
  const el = overlay();
  el.dataset.screen = "death";
  el.hidden = false;
  el.inert = false;
  setPanel(`
    <h1 class="title">Fallen</h1>
    <p class="tagline">The forest softens your landing… try again.</p>
    <p class="hint subtle">Press <kbd>Enter</kbd> or <kbd>R</kbd> to retry</p>
    <button id="btn-retry" class="btn" type="button">Try again</button>
  `);
  el.classList.add("visible");
  bindActionButton("btn-retry", onRetry);
  // Defer key bind so a held key from the moment of death can't instantly retry
  deathBindRaf = requestAnimationFrame(() => {
    deathBindRaf = 0;
    if (screenGen !== gen) return;
    if (overlay().dataset.screen !== "death") return;
    if (!overlay().classList.contains("visible")) return;
    bindConfirmKeys("death", onRetry, ["Enter", "KeyR"]);
  });
}

export function showWin(onAgain) {
  clearKeyBinds();
  screenGen += 1;
  actionPending = onAgain;
  const el = overlay();
  el.dataset.screen = "win";
  el.hidden = false;
  el.inert = false;
  setPanel(`
    <h1 class="title">Shrine Reached</h1>
    <p class="tagline">The forest glows with your quiet victory.</p>
    <p class="hint subtle">Press <kbd>Enter</kbd> to play again</p>
    <button id="btn-again" class="btn" type="button">Play again</button>
  `);
  el.classList.add("visible");
  bindActionButton("btn-again", onAgain);
  bindConfirmKeys("win", onAgain, ["Enter"]);
}

export function hideOverlay() {
  clearKeyBinds();
  const el = overlay();
  el.classList.remove("visible");
  el.dataset.screen = "none";
  el.inert = true;
  el.hidden = true;
  const active = document.activeElement;
  if (active && el.contains(active) && typeof active.blur === "function") {
    active.blur();
  }
}

