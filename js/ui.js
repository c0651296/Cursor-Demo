/**
 * Start / win / death overlays driven by the #overlay element in index.html.
 */

const overlay = () => document.getElementById("overlay");

function setPanel(html) {
  const el = overlay();
  el.innerHTML = `<div class="panel">${html}</div>`;
}

export function showStart(onStart) {
  const el = overlay();
  el.dataset.screen = "start";
  setPanel(`
    <h1 class="title">Whisperwood</h1>
    <p class="tagline">A soft path through a mystical forest</p>
    <p class="hint">
      Move with <kbd>←</kbd><kbd>→</kbd> or <kbd>A</kbd><kbd>D</kbd><br />
      Jump with <kbd>Space</kbd>, <kbd>↑</kbd>, or <kbd>W</kbd>
    </p>
    <p class="hint subtle">Reach the glowing shrine. Avoid mushrooms &amp; thorns.</p>
    <button id="btn-start" class="btn" type="button">Begin</button>
  `);
  el.classList.add("visible");
  document.getElementById("btn-start").addEventListener("click", () => {
    hideOverlay();
    onStart();
  });
}

export function showDeath(onRetry) {
  const el = overlay();
  el.dataset.screen = "death";
  setPanel(`
    <h1 class="title">Fallen</h1>
    <p class="tagline">The forest softens your landing… try again.</p>
    <button id="btn-retry" class="btn" type="button">Try again</button>
  `);
  el.classList.add("visible");
  document.getElementById("btn-retry").addEventListener("click", () => {
    hideOverlay();
    onRetry();
  });
}

export function showWin(onAgain) {
  const el = overlay();
  el.dataset.screen = "win";
  setPanel(`
    <h1 class="title">Shrine Reached</h1>
    <p class="tagline">The forest glows with your quiet victory.</p>
    <button id="btn-again" class="btn" type="button">Play again</button>
  `);
  el.classList.add("visible");
  document.getElementById("btn-again").addEventListener("click", () => {
    hideOverlay();
    onAgain();
  });
}

export function hideOverlay() {
  overlay().classList.remove("visible");
}

export function isOverlayVisible() {
  return overlay().classList.contains("visible");
}
