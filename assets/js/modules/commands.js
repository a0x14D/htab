import { MODES, SEARCH_ENGINES, BANGS, COMMAND_ACTIONS, EXPLICIT_UTILITY } from "./data.js";
import { state, setCurrentMode, setMenuItems, setSelectedIndex } from "./state.js";
import { escapeHtml } from "./utils.js";
import { safeSetItem, safeRemoveItem, safeGetItem } from "./storage.js";
import { getModeLinks, getCustomLinksFor, addCustomLink, removeCustomLink, clearCustomLinks, getPins, setPinned, getTileOrder, setTileOrder, clearManualOrder, openLink, getLinkTarget, setLinkTarget } from "./links.js";
import { getTodos, addTodo, setTodoDone, removeTodo, clearDoneTodos, todoSummary, findTodoIndex, getNotes, saveNotes, toggleScratchpad, getScratchpadTab } from "./scratchpad.js";
import { exportAll, importAll, createImportInput } from "./backup.js";
import { detectUtilities, mathUtility, cidrUtility, epochUtility } from "./decoders.js";
import { updateActiveModeUI, renderLinks } from "./events.js";
import { renderConsole } from "./console.js";

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("visible");
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("visible");
    toast.classList.remove("show");
  }, 2500);
}

export function parseCommand(value) {
  if (!value.startsWith(":")) return null;
  const body = value.slice(1);
  const spaceIndex = body.indexOf(" ");
  return {
    name: (spaceIndex === -1 ? body : body.slice(0, spaceIndex)).toLowerCase(),
    args: spaceIndex === -1 ? "" : body.slice(spaceIndex + 1).trim(),
  };
}

export function findLinkInMode(modeKey, term) {
  const links = getModeLinks(modeKey);
  const query = term.toLowerCase();
  return (
    links.find((link) => link.name.toLowerCase() === query) ||
    links.find((link) => link.name.toLowerCase().includes(query)) ||
    links.find((link) => fuzzyScore(link.name, query) >= 0) ||
    null
  );
}

export function buildCommandItems(value) {
  const command = parseCommand(value);
  if (!command) return [];

  const query = command.name;
  const matches = COMMAND_ACTIONS.filter((action) =>
    action.name.includes(query) || (action.alias && action.alias.includes(query))
  );
  const list = matches.length ? matches : COMMAND_ACTIONS;

  return list.map((action) => ({
    type: "command",
    name: action.name,
    icon: action.icon,
    detail:
      action.name === "mode" && !command.args
        ? `${action.detail} · now ${state.currentMode}`
        : action.name === "order" && !command.args
          ? `${action.detail} · now ${getTileOrder()}`
          : action.name === "link" && !command.args
            ? `${action.detail} · ${getCustomLinksFor(state.currentMode).length} custom`
            : action.detail,
    hint: command.args ? `${action.hint} · ${command.args}` : action.hint,
    args: command.args,
    label: `:${action.name}`,
  }));
}

export function runCommand(rawName, args) {
  const aliasMap = {
    m: "mode",
    t: "theme",
    tgt: "target",
    o: "order",
    "+": "link",
    add: "link",
    exp: "export",
    imp: "import",
    clr: "clear-history",
    clear: "clear-history",
    "?": "help",
  };
  const name = aliasMap[rawName.toLowerCase()] || rawName.toLowerCase();

  switch (name) {
    case "mode": {
      if (!args) {
        showToast(`Mode: ${state.currentMode}`);
        return;
      }
      if (MODES[args.toLowerCase()]) {
        const mode = args.toLowerCase();
        setCurrentMode(mode);
        safeSetItem("hacker_tab_mode", mode);
        showToast(`Mode: ${mode}`);
        import("./events.js").then(({ applyModeTheme }) => applyModeTheme(mode));
        updateActiveModeUI();
        renderLinks();
        renderConsole();
        window.dispatchEvent(new CustomEvent("mode:changed", { detail: mode }));
      } else {
        showToast(`Unknown mode: ${args}`);
      }
      break;
    }
    case "order": {
      if (!args) {
        showToast(`Order: ${getTileOrder()}`);
        return;
      }
      const next = args.toLowerCase();
      if (next === "default" || next === "frecency") {
        setTileOrder(next);
        showToast(`Tile order: ${next}`);
        window.dispatchEvent(new CustomEvent("order:changed"));
      } else {
        showToast("Use order: default or frecency");
      }
      break;
    }
    case "reset-order": {
      clearManualOrder(state.currentMode);
      showToast("Manual tile order reset");
      window.dispatchEvent(new CustomEvent("order:changed"));
      break;
    }
    case "pin": {
      if (!args) {
        showToast("Specify a link name to pin");
        return;
      }
      const link = findLinkInMode(state.currentMode, args);
      if (link) {
        setPinned(state.currentMode, link.url, true);
        showToast(`Pinned: ${link.name}`);
        window.dispatchEvent(new CustomEvent("links:changed"));
      } else {
        showToast(`Link not found: ${args}`);
      }
      break;
    }
    case "unpin": {
      if (!args) {
        showToast("Specify a link name to unpin");
        return;
      }
      const link = findLinkInMode(state.currentMode, args);
      if (link) {
        setPinned(state.currentMode, link.url, false);
        showToast(`Unpinned: ${link.name}`);
        window.dispatchEvent(new CustomEvent("links:changed"));
      } else {
        showToast(`Link not found: ${args}`);
      }
      break;
    }
    case "pins": {
      const pins = getPins()[state.currentMode] || [];
      showToast(pins.length ? `${pins.length} pinned links` : "No pinned links");
      break;
    }
    case "todo": {
      const parts = args.split(" ");
      const sub = parts[0].toLowerCase();
      const rest = parts.slice(1).join(" ");
      if (sub === "add" && rest) {
        addTodo(state.currentMode, rest);
        showToast("Task added");
        window.dispatchEvent(new CustomEvent("todos:changed"));
      } else if (sub === "done" && rest) {
        const idx = findTodoIndex(state.currentMode, rest);
        if (idx !== -1) {
          setTodoDone(state.currentMode, idx, true);
          showToast("Task marked done");
          window.dispatchEvent(new CustomEvent("todos:changed"));
        } else {
          showToast(`Task not found: ${rest}`);
        }
      } else if (sub === "delete" && rest) {
        const idx = findTodoIndex(state.currentMode, rest);
        if (idx !== -1) {
          removeTodo(state.currentMode, idx);
          showToast("Task deleted");
          window.dispatchEvent(new CustomEvent("todos:changed"));
        } else {
          showToast(`Task not found: ${rest}`);
        }
      } else if (sub === "clear") {
        clearDoneTodos(state.currentMode);
        showToast("Cleared completed tasks");
        window.dispatchEvent(new CustomEvent("todos:changed"));
      } else {
        toggleScratchpad(true);
      }
      break;
    }
    case "link": {
      const parts = args.split(" ");
      const sub = parts[0].toLowerCase();
      const rest = parts.slice(1).join(" ");
      if (sub === "add") {
        const [urlArg, ...nameParts] = rest.split(" ");
        const nameArg = nameParts.join(" ");
        const res = addCustomLink(state.currentMode, nameArg, urlArg);
        if (res.ok) {
          showToast(`Added link: ${res.link.name}`);
          window.dispatchEvent(new CustomEvent("links:changed"));
        } else {
          showToast(res.reason);
        }
      } else if (sub === "remove" && rest) {
        const link = findLinkInMode(state.currentMode, rest);
        if (link && link.custom) {
          removeCustomLink(state.currentMode, link.url);
          showToast(`Removed link: ${link.name}`);
          window.dispatchEvent(new CustomEvent("links:changed"));
        } else {
          showToast("Custom link not found");
        }
      } else {
        showToast("Usage: :link add <url> [name]");
      }
      break;
    }
    case "note": {
      toggleScratchpad(true);
      if (args) {
        const current = getNotes(state.currentMode);
        const next = current ? current + "\n" + args : args;
        saveNotes(state.currentMode, next);
        showToast("Note appended");
      }
      break;
    }
    case "clear-history": {
      safeRemoveItem("hacker_search_history");
      showToast("Search history cleared");
      break;
    }
    case "theme": {
      document.body.classList.toggle("no-fx");
      const isNoFx = document.body.classList.contains("no-fx");
      safeSetItem("hacker_link_theme", isNoFx ? "no-fx" : "fx");
      showToast(isNoFx ? "Effects disabled" : "CRT effects enabled");
      break;
    }
    case "target": {
      const next = args.toLowerCase();
      if (next === "new" || next === "self") {
        setLinkTarget(next);
        showToast(`Links open in: ${next === "new" ? "new tab" : "same tab"}`);
        window.dispatchEvent(new CustomEvent("target:changed"));
      } else {
        showToast(`Target is ${getLinkTarget()}`);
      }
      break;
    }
    case "export": {
      exportAll();
      showToast("Backup exported");
      break;
    }
    case "import": {
      const input = createImportInput();
      input.onchange = (e) => {
        const file = e.target.files[0];
        importAll(file).then(() => {
          showToast("Backup imported successfully");
          window.location.reload();
        }).catch(() => {
          showToast("Import failed");
        });
      };
      input.click();
      break;
    }
    case "help": {
      import("./events.js").then(({ toggleHelp }) => toggleHelp(true));
      showToast("System Help & Shortcuts");
      break;
    }
    case "reload": {
      window.location.reload();
      break;
    }
    default:
      showToast(`Unknown command: :${name}`);
      break;
  }
}

export function fuzzyScore(text, query) {
  const t = text.toLowerCase();
  const q = query.toLowerCase();
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.includes(q)) return 50;

  let ti = 0;
  let qi = 0;
  let matches = 0;
  while (ti < t.length && qi < q.length) {
    if (t[ti] === q[qi]) {
      matches++;
      qi++;
    }
    ti++;
  }
  return qi === q.length ? matches * 10 : -1;
}

export function matchLinks(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const links = getModeLinks(state.currentMode);
  return links
    .map((link) => {
      const score = Math.max(
        fuzzyScore(link.name, q),
        fuzzyScore(new URL(link.url).hostname, q),
      );
      return { link, score };
    })
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item) => ({
      type: "link",
      name: item.link.name,
      url: item.link.url,
      icon: item.link.icon,
      flaticonIcon: item.link.flaticonIcon,
    }));
}

export function updateMenu() {
  const searchInput = document.getElementById("search-input");
  const searchDropdown = document.getElementById("search-dropdown");
  if (!searchInput || !searchDropdown) return;

  const raw = searchInput.value;
  if (!raw.trim()) {
    closeMenu();
    return;
  }

  let items = [];
  if (raw.startsWith(":")) {
    items = buildCommandItems(raw);
  } else {
    const clean = raw.trim();
    if (/^calc:/i.test(clean)) {
      const util = mathUtility(clean);
      if (util) items.push(util);
    } else if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\/\d{1,2}$/.test(clean)) {
      const util = cidrUtility(clean);
      if (util) items.push(util);
    } else if (/^\d{10,13}$/.test(clean)) {
      const util = epochUtility(clean);
      if (util) items.push(util);
    } else {
      items = detectUtilities(clean);
      if (!items.length) {
        items = matchLinks(clean);
      }
    }
  }

  setMenuItems(items);
  setSelectedIndex(items.length ? 0 : -1);
  renderMenu();
}

export function closeMenu() {
  const searchDropdown = document.getElementById("search-dropdown");
  if (searchDropdown) {
    searchDropdown.style.display = "none";
    searchDropdown.classList.add("hidden");
    searchDropdown.innerHTML = "";
  }
  setMenuItems([]);
  setSelectedIndex(-1);
}

export function renderMenu() {
  const searchDropdown = document.getElementById("search-dropdown");
  if (!searchDropdown) return;
  const items = state.menuItems;
  if (!items.length) {
    searchDropdown.style.display = "none";
    searchDropdown.classList.add("hidden");
    return;
  }

  searchDropdown.classList.remove("hidden");
  searchDropdown.style.display = "block";
  searchDropdown.innerHTML = items
    .map(
      (item, index) => `
    <div class="search-item ${index === state.selectedIndex ? "selected" : ""}" data-index="${index}">
      <span class="search-item-icon">${escapeHtml(item.icon || "🔍")}</span>
      <span class="search-item-name">${escapeHtml(item.name || item.label || "")}</span>
      <span class="search-item-detail">${escapeHtml(item.detail || item.hint || "")}</span>
    </div>
  `,
    )
    .join("");
}

export function moveSelection(delta) {
  const items = state.menuItems;
  if (!items.length) return;
  let next = state.selectedIndex + delta;
  if (next < 0) next = items.length - 1;
  if (next >= items.length) next = 0;
  setSelectedIndex(next);
  renderMenu();
}

export function getDefaultEngine() {
  const mode = MODES[state.currentMode];
  const shortcut = mode ? mode.defaultEngine : "ddg";
  return SEARCH_ENGINES.find((e) => e.shortcut === shortcut) || SEARCH_ENGINES[0];
}

export function engineForKeyword(keyword) {
  if (!keyword) return getDefaultEngine();
  const target = BANGS[keyword.toLowerCase()] || keyword.toLowerCase();
  return SEARCH_ENGINES.find((e) => e.shortcut === target) || getDefaultEngine();
}

export function buildEngineUrl(engine, query) {
  return engine.urlTemplate.replace("{{Q}}", encodeURIComponent(query));
}

export function resolveSearch(rawValue, engineOverride) {
  const raw = rawValue.trim();
  if (!raw) return { url: null, query: "", engineName: "" };

  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("ftp://")) {
    return { url: raw, query: raw, engineName: "Direct" };
  }

  if (raw.includes(".") && !raw.includes(" ") && !raw.startsWith(":")) {
    return { url: `https://${raw}`, query: raw, engineName: "Direct" };
  }

  let engine = engineOverride || getDefaultEngine();
  let query = raw;

  if (raw.startsWith("!")) {
    const spaceIndex = raw.indexOf(" ");
    const keyword = (spaceIndex === -1 ? raw.slice(1) : raw.slice(1, spaceIndex)).toLowerCase();
    const found = SEARCH_ENGINES.find((e) => e.shortcut === BANGS[keyword] || e.shortcut === keyword);
    if (found) {
      engine = found;
      query = spaceIndex === -1 ? "" : raw.slice(spaceIndex + 1).trim();
    }
  }

  return {
    url: buildEngineUrl(engine, query),
    query,
    engineName: engine.name,
  };
}

export function runSearch(rawValue, engineOverride) {
  const res = resolveSearch(rawValue, engineOverride);
  if (!res.url) return;
  if (res.query && res.engineName !== "Direct") {
    try {
      const history = JSON.parse(safeGetItem("hacker_search_history") || "[]");
      const filtered = history.filter((h) => !(h.query === res.query && h.engine === res.engineName));
      filtered.unshift({ query: res.query, engine: res.engineName });
      safeSetItem("hacker_search_history", JSON.stringify(filtered.slice(0, 8)));
    } catch {}
  }
  openLink(res.url);
}

export function handlePathShortcut() {
  const params = new URLSearchParams(window.location.search);
  const go = params.get("go");
  if (!go) return;
  const link = findLinkBySlug(go);
  if (link) {
    window.history.replaceState({}, "", "/");
    openLink(link.url);
  }
}

function findLinkBySlug(slug) {
  const q = slug.toLowerCase();
  for (const modeKey of Object.keys(MODES)) {
    const link = getModeLinks(modeKey).find((l) => l.name.toLowerCase().replace(/[^a-z0-9]/g, "") === q);
    if (link) return link;
  }
  return null;
}

export function activateSelected() {
  const searchInput = document.getElementById("search-input");
  const items = state.menuItems;
  if (state.selectedIndex >= 0 && state.selectedIndex < items.length) {
    const item = items[state.selectedIndex];
    if (item.type === "command") {
      runCommand(item.name, item.args);
      closeMenu();
      if (searchInput) searchInput.value = "";
    } else if (item.type === "link") {
      openLink(item.url);
      closeMenu();
    } else if (item.type === "utility") {
      if (item.copy) {
        navigator.clipboard.writeText(item.copy).catch(() => {});
        showToast("Copied to clipboard");
      }
      closeMenu();
    }
  } else if (searchInput && searchInput.value.trim()) {
    const val = searchInput.value.trim();
    closeMenu();
    if (val.startsWith(":")) {
      const cmd = parseCommand(val);
      if (cmd) runCommand(cmd.name, cmd.args);
    } else {
      runSearch(val);
    }
    searchInput.value = "";
  }
}
