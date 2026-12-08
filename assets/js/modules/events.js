import { MODES } from "./data.js";
import { state, setCurrentMode, setVimMode } from "./state.js";
import { safeSetItem } from "./storage.js";
import { getModeLinks, orderLinks, openLink, openDuckAi, getLinkTarget, setLinkTarget, applyLinkTarget, getTileOrder, setTileOrder, saveManualOrder, getManualOrderFor, isPinned, setPinned, refreshIcons } from "./links.js";
import { runSearch, updateMenu, closeMenu, moveSelection, activateSelected, runCommand } from "./commands.js";
import { getScratchpadTab, setScratchpadTab, getNotes, saveNotes, addTodo, setTodoDone, removeTodo, clearDoneTodos, renderTodos, toggleScratchpad, getTodos } from "./scratchpad.js";
// openDuckAi imported from links as needed via openLink logic or import
// (already imported as openDuckAi in links? check: it's in links.js)
import { renderConsole, saveOneThing, toggleSession, resetSession, renderIocPivots, runConverter, copyConverterResult, updateDevHash, saveCtfTarget } from "./console.js";
import { escapeHtml } from "./utils.js";

export function applyModeTheme(modeKey = state.currentMode) {
  const mode = MODES[modeKey];
  if (!mode) return;
  const root = document.documentElement;
  if (mode.accent) root.style.setProperty("--accent", mode.accent);
  if (mode.accentRgb) root.style.setProperty("--accent-rgb", mode.accentRgb);
}

export function setupEventListeners() {
  // Mode tabs
  document.querySelectorAll(".mode-btn").forEach((tab) => {
    tab.addEventListener("click", () => {
      const mode = tab.dataset.mode;
      if (mode && MODES[mode]) {
        setCurrentMode(mode);
        safeSetItem("hacker_tab_mode", mode);
        applyModeTheme(mode);
        updateActiveModeUI();
        renderLinks();
        renderConsole();
      }
    });
  });

  // Target toggle
  const targetToggle = document.getElementById("target-toggle");
  if (targetToggle) {
    targetToggle.addEventListener("click", () => {
      const next = getLinkTarget() === "new" ? "self" : "new";
      setLinkTarget(next);
      applyLinkTarget();
    });
  }

  // Duck AI launcher
  const duckBtn = document.getElementById("duck-btn");
  if (duckBtn) {
    duckBtn.addEventListener("click", openDuckAi);
  }

  // Search input & dropdown
  const searchInput = document.getElementById("search-input");
  const searchDropdown = document.getElementById("search-dropdown");
  if (searchInput) {
    searchInput.addEventListener("input", updateMenu);
    searchInput.addEventListener("focus", () => setVimMode("insert"));
    searchInput.addEventListener("blur", () => setVimMode("normal"));
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        moveSelection(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        moveSelection(-1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        activateSelected();
      } else if (e.key === "Escape") {
        closeMenu();
        searchInput.blur();
        setVimMode("normal");
      }
    });
  }

  if (searchDropdown) {
    searchDropdown.addEventListener("mousedown", (e) => {
      e.preventDefault();
      const itemEl = e.target.closest(".search-item");
      if (!itemEl) return;
      const index = Number(itemEl.dataset.index);
      if (!Number.isNaN(index)) {
        state.selectedIndex = index;
        activateSelected();
      }
    });
  }

  // Help Modal
  const helpModal = document.getElementById("help-modal");
  const helpClose = document.getElementById("help-close");
  if (helpClose && helpModal) {
    helpClose.addEventListener("click", () => toggleHelp(false));
    helpModal.addEventListener("click", (e) => {
      if (e.target === helpModal) toggleHelp(false);
    });
  }
  const notesToggle = document.getElementById("notes-toggle");
  const scratchpad = document.getElementById("scratchpad");
  if (notesToggle && scratchpad) {
    notesToggle.addEventListener("click", () => toggleScratchpad());
  }

  const scratchpadClose = document.getElementById("scratchpad-close");
  if (scratchpadClose) {
    scratchpadClose.addEventListener("click", () => toggleScratchpad(false));
  }

  const tabTodos = document.getElementById("tab-todos");
  const tabNotes = document.getElementById("tab-notes");
  if (tabTodos) tabTodos.addEventListener("click", () => setScratchpadTab("todos"));
  if (tabNotes) tabNotes.addEventListener("click", () => setScratchpadTab("notes"));

  const todoInput = document.getElementById("todo-input");
  const todoAdd = document.getElementById("todo-add");
  if (todoAdd && todoInput) {
    todoAdd.addEventListener("click", () => {
      addTodo(state.currentMode, todoInput.value);
      todoInput.value = "";
      renderTodos();
    });
    todoInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        addTodo(state.currentMode, todoInput.value);
        todoInput.value = "";
        renderTodos();
      }
    });
  }

  const todoList = document.getElementById("todo-list");
  if (todoList) {
    todoList.addEventListener("click", (e) => {
      const item = e.target.closest(".todo-row") || e.target.closest(".todo-item");
      if (!item) return;
      const index = Number(item.dataset.index);
      if (Number.isNaN(index)) return;

      if (e.target.classList.contains("todo-delete") || e.target.classList.contains("todo-del")) {
        removeTodo(state.currentMode, index);
        renderTodos();
      } else if (e.target.classList.contains("todo-checkbox") || e.target.classList.contains("todo-check")) {
        setTodoDone(state.currentMode, index, e.target.checked);
        renderTodos();
      }
    });
  }

  const scratchpadNotes = document.getElementById("scratchpad-notes");
  if (scratchpadNotes) {
    let saveTimer = null;
    scratchpadNotes.addEventListener("input", () => {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        saveNotes(state.currentMode, scratchpadNotes.value);
      }, 300);
    });
  }

  // Console delegation
  document.addEventListener("input", (e) => {
    if (e.target.id === "one-thing-input") {
      saveOneThing(e.target.value);
    } else if (e.target.id === "ioc-input") {
      renderIocPivots(e.target.value);
    } else if (e.target.id === "converter-input") {
      // live conv optional
    } else if (e.target.id === "hash-converter-input") {
      updateDevHash();
    } else if (e.target.id === "ctf-target-input") {
      saveCtfTarget(e.target.value);
    }
  });

  document.addEventListener("click", (e) => {
    if (e.target.id === "open-scratchpad-btn") {
      toggleScratchpad(true);
    } else if (e.target.id === "timer-toggle-btn") {
      toggleSession();
    } else if (e.target.id === "timer-reset-btn") {
      resetSession();
    } else if (e.target.id === "converter-copy") {
      copyConverterResult();
    } else if (e.target.dataset.action) {
      runConverter(e.target.dataset.action);
    } else if (e.target.classList.contains("recent-search-item")) {
      const query = e.target.dataset.query;
      if (query) runSearch(query);
    }
  });

  // Global shortcuts & Vim keybindings
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      const searchInput = document.getElementById("search-input");
      if (searchInput) searchInput.focus();
      return;
    }
    if (e.key === "Escape") {
      toggleScratchpad(false);
      closeMenu();
      toggleHelp(false);
      const searchInput = document.getElementById("search-input");
      if (searchInput) searchInput.blur();
      setVimMode("normal");
      return;
    }
    const target = e.target;
    const tag = target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) {
      return;
    }
    if (e.key === "i") {
      e.preventDefault();
      const searchInput = document.getElementById("search-input");
      if (searchInput) searchInput.focus();
      return;
    }
    if (e.key === "/") {
      e.preventDefault();
      const searchInput = document.getElementById("search-input");
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      return;
    }
    if (e.key === ":") {
      e.preventDefault();
      const searchInput = document.getElementById("search-input");
      if (searchInput) {
        searchInput.value = ":";
        searchInput.focus();
        import("./commands.js").then(({ updateMenu }) => updateMenu());
      }
      return;
    }
    if (e.key === "?") {
      e.preventDefault();
      toggleHelp(true);
      return;
    }
    if (e.key === "n") {
      e.preventDefault();
      toggleScratchpad();
      return;
    }
    if (e.key === "q") {
      e.preventDefault();
      import("./links.js").then(({ openDuckAi }) => openDuckAi());
      return;
    }
  });

  // Custom events
  window.addEventListener("mode:changed", () => {
    applyModeTheme(state.currentMode);
    updateActiveModeUI();
    renderLinks();
    renderConsole();
  });
  window.addEventListener("links:changed", () => {
    renderLinks();
  });
  window.addEventListener("todos:changed", () => {
    renderTodos();
  });
  window.addEventListener("order:changed", () => {
    renderLinks();
  });
  window.addEventListener("target:changed", () => {
    applyLinkTarget();
  });

  window.addEventListener("resize", () => {
    renderConsole();
  });
}

export function updateActiveModeUI() {
  applyModeTheme(state.currentMode);
  document.querySelectorAll(".mode-btn").forEach((tab) => {
    if (tab.dataset.mode === state.currentMode) {
      tab.classList.add("active");
    } else {
      tab.classList.remove("active");
    }
  });
  const modeLabel = document.getElementById("current-mode-label");
  if (modeLabel && MODES[state.currentMode]) {
    modeLabel.textContent = MODES[state.currentMode].label;
  }
}

export function toggleHelp(show) {
  const modal = document.getElementById("help-modal");
  if (!modal) return;
  const isHidden = modal.classList.contains("hidden");
  const next = show !== undefined ? show : isHidden;
  if (next) {
    modal.classList.remove("hidden");
  } else {
    modal.classList.add("hidden");
  }
}

export function renderLinks() {
  const linksContainer = document.getElementById("links-container");
  if (!linksContainer) return;

  const mode = MODES[state.currentMode];
  if (!mode) return;

  const rawLinks = getModeLinks(state.currentMode);
  const ordered = orderLinks(rawLinks, getTileOrder() === "frecency");

  linksContainer.innerHTML = ordered
    .map((link) => {
      const pinned = isPinned(state.currentMode, link.url);
      const flaticon = link.flaticonIcon || "";
      const iconHtml = flaticon
        ? `<i class="${flaticon} link-flaticon"></i>`
        : `<span class="link-emoji">${escapeHtml(link.icon || "🔗")}</span>`;

      return `
      <div class="link-card" draggable="true" data-url="${escapeHtml(link.url)}" data-name="${escapeHtml(link.name)}">
        <button class="pin-btn ${pinned ? "pinned" : ""}" title="${pinned ? "Unpin link" : "Pin to top"}"><i class="fi fi-rr-thumbtack"></i></button>
        <div class="link-icon">${iconHtml}</div>
        <div class="link-info">
          <div class="link-name">${escapeHtml(link.name)}</div>
          <div class="link-url">${escapeHtml(new URL(link.url).hostname.replace(/^www\./, ""))}</div>
        </div>
        ${link.custom ? `<button class="link-del" title="Remove custom link">×</button>` : ""}
      </div>
    `;
    })
    .join("");

  // Attach card interaction events
  linksContainer.querySelectorAll(".link-card").forEach((card) => {
    const url = card.dataset.url;

    card.addEventListener("click", (e) => {
      if (e.target.closest(".pin-btn") || e.target.closest(".link-del")) return;
      openLink(url);
    });

    const pinBtn = card.querySelector(".pin-btn");
    if (pinBtn) {
      pinBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const nextPinned = !isPinned(state.currentMode, url);
        setPinned(state.currentMode, url, nextPinned);
        renderLinks();
      });
    }

    const removeBtn = card.querySelector(".link-del");
    if (removeBtn) {
      removeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        import("./links.js").then(({ removeCustomLink }) => {
          removeCustomLink(state.currentMode, url);
          renderLinks();
        });
      });
    }

    // Drag and drop
    card.addEventListener("dragstart", (e) => {
      state.dragUrl = url;
      e.dataTransfer.setData("text/plain", url);
      card.classList.add("dragging");
    });

    card.addEventListener("dragend", () => {
      card.classList.remove("dragging");
      state.dragUrl = null;
      document.querySelectorAll(".link-card").forEach((c) => c.classList.remove("drag-over"));
    });

    card.addEventListener("dragover", (e) => {
      e.preventDefault();
      if (!state.dragUrl || state.dragUrl === url) return;
      card.classList.add("drag-over");
    });

    card.addEventListener("dragleave", () => {
      card.classList.remove("drag-over");
    });

    card.addEventListener("drop", (e) => {
      e.preventDefault();
      card.classList.remove("drag-over");
      if (!state.dragUrl || state.dragUrl === url) return;

      const currentLinks = orderLinks(getModeLinks(state.currentMode), getTileOrder() === "frecency");
      const urls = currentLinks.map((l) => l.url);
      const fromIdx = urls.indexOf(state.dragUrl);
      const toIdx = urls.indexOf(url);

      if (fromIdx !== -1 && toIdx !== -1) {
        urls.splice(fromIdx, 1);
        urls.splice(toIdx, 0, state.dragUrl);
        saveManualOrder(state.currentMode, urls);
        renderLinks();
      }
    });
  });

  refreshIcons();
}
