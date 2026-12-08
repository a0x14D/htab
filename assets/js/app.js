/* =========================================================
   Hacker New Tab — modules orchestrator
   ========================================================= */

import { MODES } from "./modules/data.js";
import { state, setCurrentMode } from "./modules/state.js";
import { applyLinkTarget, refreshIcons } from "./modules/links.js";
import { setupEventListeners, renderLinks, updateActiveModeUI, applyModeTheme } from "./modules/events.js";
import { renderConsole, startConsoleClock } from "./modules/console.js";
import { startQuotes } from "./modules/quotes.js";
import { handlePathShortcut } from "./modules/commands.js";
import { safeGetItem } from "./modules/storage.js";

// Initialize theme
try {
  if (safeGetItem("hacker_link_theme") === "no-fx") {
    document.body.classList.add("no-fx");
  }
} catch (err) {}

// Initial mode load
let savedMode = safeGetItem("hacker_tab_mode");
if (!MODES[savedMode]) savedMode = "personal";
setCurrentMode(savedMode);
applyModeTheme(savedMode);

// UI setup
applyLinkTarget();
setupEventListeners();
updateActiveModeUI();
renderLinks();
renderConsole();

// Clocks & Quotes
function startClock() {
  const clock = document.getElementById("clock");
  if (!clock) return;
  const update = () => {
    const now = new Date();
    clock.textContent = now.toLocaleTimeString([], { hour12: false });
  };
  update();
  setInterval(update, 1000);
}

startClock();
startConsoleClock();
startQuotes();

// Handle path shortcuts (?go=...)
handlePathShortcut();

// Search focus
function focusSearchBar() {
  const searchInput = document.getElementById("search-input");
  if (!searchInput) return;
  const active = document.activeElement;
  if (active === searchInput) return;
  if (
    active &&
    active !== document.body &&
    active !== document.documentElement
  ) {
    return;
  }
  try {
    searchInput.focus({ preventScroll: true });
  } catch (error) {
    searchInput.focus();
  }
}

focusSearchBar();
requestAnimationFrame(focusSearchBar);
setTimeout(focusSearchBar, 150);

window.addEventListener("pageshow", (event) => {
  if (event.persisted) focusSearchBar();
});

if (window.devIcons) refreshIcons();
