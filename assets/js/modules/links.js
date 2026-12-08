import { MODES } from "./data.js";
import { state } from "./state.js";
import { escapeHtml } from "./utils.js";
import { safeSetItem, safeGetItem, safeParseJSON } from "./storage.js";

const CUSTOM_LINKS_KEY = "hacker_custom_links";
const FRECENCY_KEY = "hacker_link_frecency";
const ORDER_KEY = "hacker_link_order";
const PIN_KEY = "hacker_link_pins";
const MANUAL_ORDER_KEY = "hacker_link_manual_order";
const TARGET_KEY = "hacker_link_target";

const MAX_CUSTOM_LINKS = 30;
const MAX_LINK_NAME = 32;

let linkTarget = safeGetItem(TARGET_KEY) === "new" ? "new" : "self";
let tileOrderSetting = safeGetItem(ORDER_KEY) === "frecency" ? "frecency" : "default";

export function getLinkTarget() {
  return linkTarget;
}

export function setLinkTarget(val) {
  linkTarget = val === "new" ? "new" : "self";
  safeSetItem(TARGET_KEY, linkTarget);
}

export function getCustomLinks() {
  try {
    const parsed = JSON.parse(safeGetItem(CUSTOM_LINKS_KEY) || "{}");
    if (!parsed || typeof parsed !== "object") return {};
    const clean = {};
    Object.entries(parsed).forEach(([modeKey, list]) => {
      if (!Array.isArray(list)) return;
      clean[modeKey] = list
        .filter((link) => link && typeof link.url === "string" && link.url)
        .map((link) => ({
          name: String(link.name || link.url).slice(0, MAX_LINK_NAME),
          url: link.url,
          icon: typeof link.icon === "string" && link.icon ? link.icon : "🔗",
          custom: true,
        }));
    });
    return clean;
  } catch (err) {
    return {};
  }
}

export function saveCustomLinks(all) {
  safeSetItem(CUSTOM_LINKS_KEY, JSON.stringify(all));
}

export function getCustomLinksFor(modeKey) {
  return getCustomLinks()[modeKey] || [];
}

export function normalizeUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  // Block dangerous protocols
  if (/^(javascript|data|file|vbscript):/i.test(raw)) return "";
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw)
    ? raw
    : `https://${raw}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    if (!parsed.hostname.includes(".")) return "";
    return parsed.href;
  } catch (err) {
    return "";
  }
}

export function nameFromUrl(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    const label = host.split(".")[0];
    return label.charAt(0).toUpperCase() + label.slice(1);
  } catch (err) {
    return url;
  }
}

export function sameUrl(a, b) {
  const left = normalizeUrl(a);
  const right = normalizeUrl(b);
  if (!left || !right) return String(a) === String(b);
  return left === right;
}

export function getModeLinks(modeKey) {
  const mode = MODES[modeKey];
  if (!mode) return [];

  const seen = new Set();
  const merged = [];

  [...mode.links, ...getCustomLinksFor(modeKey)].forEach((link) => {
    const key = normalizeUrl(link.url) || link.url;
    if (seen.has(key)) return;
    seen.add(key);
    merged.push(link);
  });

  return merged;
}

export function findLinkByUrl(modeKey, url) {
  return getModeLinks(modeKey).find((link) => sameUrl(link.url, url)) || null;
}

export function addCustomLink(modeKey, name, url, icon) {
  const all = getCustomLinks();
  const list = all[modeKey] || [];

  if (list.length >= MAX_CUSTOM_LINKS) {
    return {
      ok: false,
      reason: `Limit is ${MAX_CUSTOM_LINKS} custom links per mode`,
    };
  }
  if (MODES[modeKey].links.some((link) => sameUrl(link.url, url))) {
    return { ok: false, reason: "That link is already built in" };
  }
  if (list.some((link) => sameUrl(link.url, url))) {
    return { ok: false, reason: "That link is already added" };
  }

  const entry = {
    name: (name || nameFromUrl(url)).slice(0, MAX_LINK_NAME),
    url,
    icon: icon || "🔗",
    custom: true,
  };

  all[modeKey] = [...list, entry];
  saveCustomLinks(all);
  return { ok: true, link: entry };
}

export function removeCustomLink(modeKey, url) {
  const all = getCustomLinks();
  const list = all[modeKey] || [];
  const next = list.filter((link) => !sameUrl(link.url, url));
  if (next.length === list.length) return false;
  all[modeKey] = next;
  saveCustomLinks(all);
  return true;
}

export function clearCustomLinks(modeKey) {
  const all = getCustomLinks();
  const count = (all[modeKey] || []).length;
  delete all[modeKey];
  saveCustomLinks(all);
  return count;
}

export function isCustomLink(url) {
  return getCustomLinksFor(state.currentMode).some((link) => sameUrl(link.url, url));
}

export function getFrecency() {
  return safeParseJSON(FRECENCY_KEY, {});
}

export function recordLinkOpen(url) {
  const data = getFrecency();
  const entry = data[url] || { c: 0, t: 0 };
  entry.c += 1;
  entry.t = Date.now();
  data[url] = entry;
  safeSetItem(FRECENCY_KEY, JSON.stringify(data));
}

export function getPins() {
  try {
    const parsed = JSON.parse(safeGetItem(PIN_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (err) {
    return {};
  }
}

export function isPinned(mode, url) {
  return Boolean(getPins()[mode] && getPins()[mode].includes(url));
}

export function setPinned(mode, url, pinned) {
  const pins = getPins();
  const list = new Set(pins[mode] || []);
  if (pinned) list.add(url);
  else list.delete(url);
  pins[mode] = [...list];
  safeSetItem(PIN_KEY, JSON.stringify(pins));
}

export function getTileOrder() {
  return tileOrderSetting;
}

export function setTileOrder(mode) {
  tileOrderSetting = mode === "frecency" ? "frecency" : "default";
  safeSetItem(ORDER_KEY, tileOrderSetting);
}

export function getManualOrder() {
  try {
    const parsed = JSON.parse(safeGetItem(MANUAL_ORDER_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (err) {
    return {};
  }
}

export function getManualOrderFor(modeKey, links) {
  const saved = getManualOrder()[modeKey];
  if (!Array.isArray(saved)) return [];
  const present = new Set(links.map((link) => link.url));
  return saved.filter((url) => present.has(url));
}

export function saveManualOrder(modeKey, urls) {
  const all = getManualOrder();
  all[modeKey] = urls;
  safeSetItem(MANUAL_ORDER_KEY, JSON.stringify(all));
}

export function clearManualOrder(modeKey) {
  const all = getManualOrder();
  delete all[modeKey];
  safeSetItem(MANUAL_ORDER_KEY, JSON.stringify(all));
}

export function frecencyValue(url, freq) {
  const entry = (freq || getFrecency())[url];
  if (!entry || !entry.c) return 0;
  const ageDays = Math.max(0, (Date.now() - (entry.t || 0)) / 86400000);
  return entry.c * Math.pow(0.5, ageDays / 14);
}

export function orderLinks(links, applyFrecency) {
  const freq = getFrecency();
  const pins = getPins()[state.currentMode] || [];
  const pinnedSet = new Set(pins);

  const manual = getManualOrderFor(state.currentMode, links);
  const byUrl = new Map(links.map((link) => [link.url, link]));
  const manualBySlot = new Map(
    manual.map((url, index) => [index, byUrl.get(url)]),
  );

  let pool = links.filter((link) => !manual.includes(link.url));

  if (applyFrecency) {
    pool = pool
      .map((link, index) => ({
        link,
        index,
        score: frecencyValue(link.url, freq),
      }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map((entry) => entry.link);
  }

  const total = manual.length + pool.length;
  const ordered = [];
  for (let slot = 0; slot < total; slot += 1) {
    if (manualBySlot.has(slot)) ordered.push(manualBySlot.get(slot));
    else if (pool.length) ordered.push(pool.shift());
  }

  const pinnedLinks = ordered.filter((link) => pinnedSet.has(link.url));
  const rest = ordered.filter((link) => !pinnedSet.has(link.url));
  return [...pinnedLinks, ...rest];
}

const HOST_ICONS = new Map([
  ["youtube.com", "fi fi-brands-youtube"],
  ["mail.google.com", "fi fi-brands-google"],
  ["google.com", "fi fi-brands-google"],
  ["github.com", "fi fi-brands-github"],
  ["stackoverflow.com", "fi fi-brands-stack-overflow"],
  ["reddit.com", "fi fi-brands-reddit"],
  ["developer.mozilla.org", "fi fi-brands-firefox-browser"],
  ["npmjs.com", "fi fi-brands-npm"],
  ["medium.com", "fi fi-brands-medium"],
  ["discord.com", "fi fi-brands-discord"],
  ["whatsapp.com", "fi fi-brands-whatsapp"],
  ["instagram.com", "fi fi-brands-instagram"],
]);

export function inferDevIcon(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (HOST_ICONS.has(host)) return HOST_ICONS.get(host);
    for (const [domain, icon] of HOST_ICONS.entries()) {
      if (host.endsWith("." + domain)) return icon;
    }
  } catch (err) {}
  return null;
}

export function devIconNameFor(link) {
  if (link.flaticonIcon) return link.flaticonIcon;
  return inferDevIcon(link.url);
}

export function inferFlaticonIcon(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes("youtube")) return "fi fi-brands-youtube";
    if (host.includes("github")) return "fi fi-brands-github";
    if (host.includes("google")) return "fi fi-brands-google";
    if (host.includes("reddit")) return "fi fi-brands-reddit";
    if (host.includes("discord")) return "fi fi-brands-discord";
    if (host.includes("twitter") || host.includes("x.com")) return "fi fi-brands-twitter";
    if (host.includes("twitch")) return "fi fi-brands-twitch";
    if (host.includes("stackoverflow")) return "fi fi-brands-stack-overflow";
    if (host.includes("npm")) return "fi fi-brands-npm";
  } catch (err) {}
  return null;
}

export function inferDeviconIcon(url, name) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    const n = (name || "").toLowerCase();
    if (host.includes("github") || n.includes("github")) return "devicon-github-original";
    if (host.includes("stackoverflow") || n.includes("stack overflow")) return "devicon-stackoverflow-plain";
    if (host.includes("npmjs") || n.includes("npm")) return "devicon-npm-original-wordmark";
    if (host.includes("docker") || n.includes("docker")) return "devicon-docker-plain";
    if (host.includes("python") || n.includes("python")) return "devicon-python-plain";
    if (host.includes("javascript") || n.includes("js") || n.includes("node")) return "devicon-javascript-plain";
    if (host.includes("react")) return "devicon-react-original";
    if (host.includes("discord")) return "devicon-discord-plain";
    if (host.includes("linux") || host.includes("man7")) return "devicon-linux-plain";
  } catch (err) {}
  return null;
}

export function iconMarkup(link) {
  const devicon = link.deviconIcon || inferDeviconIcon(link.url, link.name);
  if (devicon) {
    return `<i class="${devicon} link-devicon colored"></i>`;
  }
  const flaticon = link.flaticonIcon || inferFlaticonIcon(link.url);
  if (flaticon) {
    return `<i class="${flaticon} link-flaticon"></i>`;
  }
  return `<span class="link-emoji">${escapeHtml(link.icon || "🔗")}</span>`;
}

export function refreshIcons() {
  const container = document.getElementById("links-container");
  if (!container) return;
  container.querySelectorAll(".link-card").forEach((card) => {
    const url = card.dataset.url;
    if (!url) return;
    const iconSlot = card.querySelector(".link-icon");
    if (!iconSlot) return;
    const link = findLinkByUrl(state.currentMode, url);
    if (link) {
      iconSlot.innerHTML = iconMarkup(link);
    }
  });
}

export function openLink(url) {
  if (!url) return;
  const normalized = normalizeUrl(url);
  if (!normalized) return;
  recordLinkOpen(normalized);
  const target = linkTarget === "new" ? "_blank" : "_self";
  window.open(normalized, target, target === "_blank" ? "noopener,noreferrer" : undefined);
}

export function openDuckAi() {
  openLink("https://duck.ai");
}

export function applyLinkTarget() {
  const targetToggleIcon = document.getElementById("target-toggle-icon");
  const targetToggleLabel = document.getElementById("target-toggle-label");
  if (linkTarget === "new") {
    if (targetToggleIcon) targetToggleIcon.textContent = "⇗";
    if (targetToggleLabel) targetToggleLabel.textContent = "NEW TAB";
  } else {
    if (targetToggleIcon) targetToggleIcon.textContent = "→";
    if (targetToggleLabel) targetToggleLabel.textContent = "SAME";
  }
}
