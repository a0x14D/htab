export const state = {
    currentMode: "personal",
    menuItems: [],
    selectedIndex: -1,
    dragUrl: null,
    justDragged: false,
    pastedInput: false,
    vimMode: "normal"
};

export function setCurrentMode(mode) {
    state.currentMode = mode;
}

export function setMenuItems(items) {
    state.menuItems = items;
}

export function setSelectedIndex(index) {
    state.selectedIndex = index;
}

export function setVimMode(mode) {
    state.vimMode = mode;
    const badge = document.getElementById("vim-mode-badge");
    if (badge) {
        badge.textContent = mode === "insert" ? "INSERT" : "NORMAL";
        if (mode === "insert") {
            badge.className = "vim-mode-badge vim-mode-insert";
        } else {
            badge.className = "vim-mode-badge vim-mode-normal";
        }
    }
}

export function setDragUrl(url) {
    state.dragUrl = url;
}

export function setJustDragged(val) {
    state.justDragged = val;
}

export function setPastedInput(val) {
    state.pastedInput = val;
}
