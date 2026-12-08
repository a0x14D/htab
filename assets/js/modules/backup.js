import { MODES } from "./data.js";
import { safeSetItem, safeGetItem } from "./storage.js";

export function exportAll() {
    if (!data || typeof data !== "object") return false;
    if (data.version !== 1) return false;

    // Validate each section is correct type
    if (data.todos && (!data.todos || typeof data.todos !== "object" || Array.isArray(data.todos))) return false;
    if (data.notes && (!data.notes || typeof data.notes !== "object" || Array.isArray(data.notes))) return false;
    if (data.customLinks && !isValidCustomLinks(data.customLinks)) return false;
    if (data.pins && (!data.pins || typeof data.pins !== "object" || Array.isArray(data.pins))) return false;
    if (data.frecency && (!data.frecency || typeof data.frecency !== "object" || Array.isArray(data.frecency))) return false;
    if (data.manualOrder && (!data.manualOrder || typeof data.manualOrder !== "object" || Array.isArray(data.manualOrder))) return false;
    if (data.searchHistory && !Array.isArray(data.searchHistory)) return false;
    if (data.oneThing && (!data.oneThing || typeof data.oneThing !== "object" || Array.isArray(data.oneThing))) return false;

    // Validate string fields
    if (data.linkOrder && typeof data.linkOrder !== "string") return false;
    if (data.linkTarget && typeof data.linkTarget !== "string") return false;
    if (data.mode && typeof data.mode !== "string") return false;
    if (data.theme && typeof data.theme !== "string") return false;
    if (data.ctfTarget && typeof data.ctfTarget !== "string") return false;

    return true;
}

function isValidCustomLinks(links) {
    if (!links || typeof links !== "object" || Array.isArray(links)) return false;
    for (const [mode, linkList] of Object.entries(links)) {
        if (!Array.isArray(linkList)) return false;
        for (const link of linkList) {
            if (!link.url || typeof link.url !== "string") return false;
            if (link.url.length > 2048) return false;
            if (link.name && typeof link.name !== "string") return false;
            if (link.name && link.name.length > 256) return false;
        }
    }
    return true;
}

export function importAll(file) {
    return new Promise((resolve, reject) => {
        if (!file) {
            reject(new Error("No file provided"));
            return;
        }

        // Validate file size before reading
        if (file.size > 1024 * 1024) { // 1MB max
            reject(new Error("File too large (max 1MB)"));
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);

                // Validate backup structure
                if (!isValidBackup(data)) {
                    reject(new Error("Invalid backup format"));
                    return;
                }

                if (data.todos && typeof data.todos === "object") {
                    Object.entries(data.todos).forEach(([mode, list]) => {
                        safeSetItem(`hacker_todos_${mode}`, JSON.stringify(list));
                    });
                }
                if (data.notes && typeof data.notes === "object") {
                    Object.entries(data.notes).forEach(([mode, text]) => {
                        safeSetItem(`hacker_notes_${mode}`, String(text).slice(0, 100000));
                    });
                }
                if (data.pins) safeSetItem("hacker_link_pins", JSON.stringify(data.pins));
                if (data.customLinks) safeSetItem("hacker_custom_links", JSON.stringify(data.customLinks));
                if (data.frecency) safeSetItem("hacker_link_frecency", JSON.stringify(data.frecency));
                if (data.manualOrder) safeSetItem("hacker_link_manual_order", JSON.stringify(data.manualOrder));
                if (data.linkOrder) safeSetItem("hacker_link_order", data.linkOrder);
                if (data.linkTarget) safeSetItem("hacker_link_target", data.linkTarget);
                if (data.mode) safeSetItem("hacker_tab_mode", data.mode);
                if (data.theme) safeSetItem("hacker_link_theme", data.theme);
                if (data.searchHistory) safeSetItem("hacker_search_history", JSON.stringify(data.searchHistory.slice(0, 20)));
                if (data.oneThing) safeSetItem("hacker_one_thing", JSON.stringify(data.oneThing));
                if (data.session) safeSetItem("hacker_session", JSON.stringify(data.session));
                if (data.ctfTarget) safeSetItem("hacker_ctf_target", String(data.ctfTarget).slice(0, 2048));

                resolve(data);
            } catch (err) {
                reject(err);
            }
        };
        reader.onerror = reject;
        reader.readAsText(file);
    });
}

export function createImportInput() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.style.display = "none";
    document.body.appendChild(input);
    return input;
}
