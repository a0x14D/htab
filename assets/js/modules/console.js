import { CONSOLE_TEMPLATES, IOC_ACTIONS } from "./data.js";
import { state } from "./state.js";
import { escapeHtml } from "./utils.js";
import { tryBase64Decode, tryBase64Encode, identifyHash } from "./decoders.js";
import { safeSetItem, safeGetItem } from "./storage.js";

const ONE_THING_KEY = "hacker_one_thing";
const SESSION_KEY = "hacker_session";
const CTF_TARGET_KEY = "hacker_ctf_target";
const ONE_THING_MAX = 120;

let consoleConvResult = "";
let consoleDevHash = "";
let devHashToken = 0;
let devHashTimer = null;
let consoleTicker = null;

export function consoleStoreGet(key, fallback) {
  return safeGetItem(key, fallback);
}

export function consoleStoreSet(key, value) {
  safeSetItem(key, value);
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function renderOneThing() {
  const input = document.getElementById("one-thing-input");
  if (!input) return;
  const data = JSON.parse(consoleStoreGet(ONE_THING_KEY, "{}"));
  const current = data[todayKey()] || "";
  if (input.value !== current && document.activeElement !== input) {
    input.value = current;
  }
}

export function saveOneThing(value) {
  const text = String(value || "").slice(0, ONE_THING_MAX);
  try {
    const data = JSON.parse(consoleStoreGet(ONE_THING_KEY, "{}"));
    data[todayKey()] = text;
    consoleStoreSet(ONE_THING_KEY, JSON.stringify(data));
  } catch (err) {}
}

export function getSession() {
  try {
    return JSON.parse(consoleStoreGet(SESSION_KEY, "null")) || { active: false, start: 0, elapsed: 0 };
  } catch (err) {
    return { active: false, start: 0, elapsed: 0 };
  }
}

export function sessionElapsed(session) {
  if (!session.active) return session.elapsed;
  return session.elapsed + (Date.now() - session.start);
}

export function formatDuration(ms) {
  const totalSec = Math.floor(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs}h ${pad2(mins)}m ${pad2(secs)}s`;
  }
  return `${pad2(mins)}m ${pad2(secs)}s`;
}

export function toggleSession() {
  const session = getSession();
  if (session.active) {
    session.elapsed += Date.now() - session.start;
    session.active = false;
  } else {
    session.start = Date.now();
    session.active = true;
  }
  consoleStoreSet(SESSION_KEY, JSON.stringify(session));
  renderConsole();
}

export function resetSession() {
  const session = { active: false, start: 0, elapsed: 0 };
  consoleStoreSet(SESSION_KEY, JSON.stringify(session));
  renderConsole();
}

export function renderIocPivots(value) {
  const listEl = document.getElementById("ioc-results");
  if (!listEl) return;
  const raw = String(value || "").trim();
  if (!raw) {
    listEl.innerHTML = `<div class="console-empty">Type or paste an IP, domain, URL, hash, or CVE to generate pivot links.</div>`;
    return;
  }

  let type = "url";
  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(raw)) type = "ip";
  else if (/^[a-f0-9]{32}$|^[a-f0-9]{40}$|^[a-f0-9]{64}$/i.test(raw)) type = "hash";
  else if (/^cve-\d{4}-\d{4,}$/i.test(raw)) type = "cve";
  else if (/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(raw)) type = "domain";

  const actions = IOC_ACTIONS[type] || IOC_ACTIONS.url;
  listEl.innerHTML = actions
    .map(
      (action) => `
    <a href="${escapeHtml(action.url(raw))}" target="_blank" rel="noopener noreferrer" class="ioc-pill">
      <span>${action.icon}</span>
      <span>${escapeHtml(action.label)}</span>
      <span class="ioc-ext">⇗</span>
    </a>
  `,
    )
    .join("");
}

export function renderRecentSearches() {
  const listEl = document.getElementById("recent-searches-list");
  if (!listEl) return;
  try {
    const history = JSON.parse(safeGetItem("hacker_search_history") || "[]");
    if (!history.length) {
      listEl.innerHTML = `<div class="console-empty">No recent searches yet.</div>`;
      return;
    }
    listEl.innerHTML = history
      .slice(0, 5)
      .map(
        (item) => `
      <div class="recent-search-item" data-query="${escapeHtml(item.query)}">
        <span class="recent-engine">${escapeHtml(item.engine)}</span>
        <span class="recent-query">${escapeHtml(item.query)}</span>
      </div>
    `,
      )
      .join("");
  } catch (err) {
    listEl.innerHTML = `<div class="console-empty">Could not load history.</div>`;
  }
}

export function runConverter(action) {
  const inputEl = document.getElementById("converter-input");
  const outputEl = document.getElementById("converter-output");
  if (!inputEl || !outputEl) return;
  const val = inputEl.value;

  switch (action) {
    case "b64e":
      consoleConvResult = tryBase64Encode(val) || "Encoding failed";
      break;
    case "b64d":
      consoleConvResult = tryBase64Decode(val) || "Decoding failed";
      break;
    case "rot13":
      consoleConvResult = val.replace(/[a-z]/gi, (c) => {
        const b = c <= "Z" ? 65 : 97;
        return String.fromCharCode(((c.charCodeAt(0) - b + 13) % 26) + b);
      });
      break;
    case "url":
      try {
        consoleConvResult = encodeURIComponent(val);
      } catch {
        consoleConvResult = "Encoding failed";
      }
      break;
  }
  outputEl.textContent = consoleConvResult;
}

export function copyConverterResult() {
  if (!consoleConvResult) return;
  navigator.clipboard.writeText(consoleConvResult).catch(() => {});
}

export function updateDevHash() {
  const inputEl = document.getElementById("hash-converter-input");
  const outputEl = document.getElementById("hash-converter-output");
  if (!inputEl || !outputEl) return;
  const val = inputEl.value;
  if (!val) {
    outputEl.textContent = "Hash output will appear here...";
    return;
  }
  const token = ++devHashToken;
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(val);
    crypto.subtle.digest("SHA-256", data).then((buf) => {
      if (token !== devHashToken) return;
      const view = new Uint8Array(buf);
      let hex = "";
      for (let i = 0; i < view.length; i++) {
        hex += view[i].toString(16).padStart(2, "0");
      }
      outputEl.textContent = hex;
      consoleDevHash = hex;
    }).catch(() => {
      outputEl.textContent = "SHA-256 unavailable";
    });
  } else {
    outputEl.textContent = "Crypto unavailable";
  }
}

export function defaultCtfTarget() {
  return safeGetItem(CTF_TARGET_KEY, "");
}

export function renderCtfTarget() {
  const input = document.getElementById("ctf-target-input");
  if (!input) return;
  const val = defaultCtfTarget();
  if (input.value !== val && document.activeElement !== input) {
    input.value = val;
  }
}

export function saveCtfTarget(value) {
  safeSetItem(CTF_TARGET_KEY, String(value || "").trim());
}

export function renderConsole() {
  const leftRail = document.getElementById("console-left");
  const rightRail = document.getElementById("console-right");
  const underStrip = document.getElementById("mode-console");
  if (!leftRail || !rightRail || !underStrip) return;

  const template = CONSOLE_TEMPLATES[state.currentMode];
  if (!template) return;

  const renderCard = (card) => {
    if (card.type === "one-thing") {
      return `
        <div class="console-card">
          <div class="console-card-header">${escapeHtml(card.title)}</div>
          <div class="console-card-body">
            <input type="text" id="one-thing-input" class="console-input" placeholder="What is the one primary objective today?" maxlength="${ONE_THING_MAX}" />
          </div>
        </div>
      `;
    }
    if (card.type === "scratchpad-peek") {
      return `
        <div class="console-card">
          <div class="console-card-header">${escapeHtml(card.title)}</div>
          <div class="console-card-body">
            <button class="console-btn" id="open-scratchpad-btn">Open Scratchpad & Todos</button>
          </div>
        </div>
      `;
    }
    if (card.type === "session-timer") {
      const session = getSession();
      const dur = formatDuration(sessionElapsed(session));
      return `
        <div class="console-card">
          <div class="console-card-header">${escapeHtml(card.title)}</div>
          <div class="console-card-body timer-body">
            <div class="timer-display" id="session-timer-display">${dur}</div>
            <div class="timer-actions">
              <button class="console-btn" id="timer-toggle-btn">${session.active ? "Pause" : "Start"}</button>
              <button class="console-btn" id="timer-reset-btn">Reset</button>
            </div>
          </div>
        </div>
      `;
    }
    if (card.type === "ioc-desk") {
      return `
        <div class="console-card">
          <div class="console-card-header">${escapeHtml(card.title)}</div>
          <div class="console-card-body">
            <input type="text" id="ioc-input" class="console-input" placeholder="Enter IP, domain, URL, hash..." />
            <div class="ioc-results" id="ioc-results">
              <div class="console-empty">Type or paste an IP, domain, URL, hash, or CVE to generate pivot links.</div>
            </div>
          </div>
        </div>
      `;
    }
    if (card.type === "dev-converter") {
      return `
        <div class="console-card">
          <div class="console-card-header">${escapeHtml(card.title)}</div>
          <div class="console-card-body">
            <input type="text" id="converter-input" class="console-input" placeholder="Input text..." />
            <div class="converter-actions">
              <button class="console-btn" data-action="b64e">B64 Enc</button>
              <button class="console-btn" data-action="b64d">B64 Dec</button>
              <button class="console-btn" data-action="rot13">ROT13</button>
              <button class="console-btn" data-action="url">URL Enc</button>
              <button class="console-btn" id="converter-copy">Copy</button>
            </div>
            <div class="converter-output" id="converter-output">Output will appear here...</div>
          </div>
        </div>
      `;
    }
    if (card.type === "recent-searches") {
      return `
        <div class="console-card">
          <div class="console-card-header">${escapeHtml(card.title)}</div>
          <div class="console-card-body" id="recent-searches-list">
            <div class="console-empty">No recent searches yet.</div>
          </div>
        </div>
      `;
    }
    if (card.type === "ctf-target") {
      return `
        <div class="console-card">
          <div class="console-card-header">${escapeHtml(card.title)}</div>
          <div class="console-card-body">
            <input type="text" id="ctf-target-input" class="console-input" placeholder="IP, URL, or Room Name..." />
          </div>
        </div>
      `;
    }
    if (card.type === "hash-identifier") {
      return `
        <div class="console-card">
          <div class="console-card-header">${escapeHtml(card.title)}</div>
          <div class="console-card-body">
            <input type="text" id="hash-converter-input" class="console-input" placeholder="Paste hash for SHA-256..." />
            <div class="converter-output" id="hash-converter-output">Hash output will appear here...</div>
          </div>
        </div>
      `;
    }
    return "";
  };

  const isWide = window.innerWidth >= 1280;
  if (isWide) {
    leftRail.innerHTML = renderCard(template.left);
    rightRail.innerHTML = renderCard(template.right);
    underStrip.innerHTML = "";
  } else {
    leftRail.innerHTML = "";
    rightRail.innerHTML = "";
    underStrip.innerHTML = renderCard(template.left) + renderCard(template.right);
  }

  renderOneThing();
  renderCtfTarget();
  renderRecentSearches();
}

export function updateConsoleClocks() {
  const display = document.getElementById("session-timer-display");
  if (!display) return;
  const session = getSession();
  if (session.active) {
    display.textContent = formatDuration(sessionElapsed(session));
  }
}

export function startConsoleClock() {
  if (consoleTicker) clearInterval(consoleTicker);
  consoleTicker = setInterval(updateConsoleClocks, 1000);
}
