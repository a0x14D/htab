export const MODES = {
  personal: {
    label: "PERSONAL",
    accent: "#3fb950",
    accentRgb: "63, 185, 80",
    defaultEngine: "ddg",
    links: [
      {
        name: "YouTube",
        url: "https://youtube.com",
        icon: "📺",
        flaticonIcon: "fi fi-brands-youtube",
      },
      {
        name: "Gmail",
        url: "https://mail.google.com",
        icon: "✉️",
        flaticonIcon: "fi fi-brands-google",
      },
      { name: "ProtonMail", url: "https://mail.proton.me", icon: "🔒" },
      {
        name: "WhatsApp",
        url: "https://web.whatsapp.com",
        icon: "💬",
        flaticonIcon: "fi fi-brands-whatsapp",
      },
      {
        name: "Instagram",
        url: "https://instagram.com",
        icon: "📸",
        flaticonIcon: "fi fi-brands-instagram",
      },
      {
        name: "Discord",
        url: "https://discord.com",
        icon: "💬",
        flaticonIcon: "fi fi-brands-discord",
      },
      { name: "YTMusic", url: "https://music.youtube.com", icon: "🎵" },
      { name: "ChatGPT", url: "https://chatgpt.com", icon: "🤖" },
      { name: "Notion", url: "https://www.notion.so", icon: "📝" },
      { name: "Calendar", url: "https://calendar.google.com", icon: "📅" },
      { name: "Spotify", url: "https://open.spotify.com", icon: "🎧" },
    ],
  },
  research: {
    label: "RESEARCH",
    accent: "#d29922",
    accentRgb: "210, 153, 34",
    defaultEngine: "google",
    pivot: true,
    dorks: [
      "site:",
      "inurl:",
      "intitle:",
      "intext:",
      "filetype:pdf",
      "filetype:sql",
      "-inurl:",
      "ext:log",
    ],
    links: [
      { name: "Shodan", url: "https://shodan.io", icon: "🌐" },
      { name: "VirusTotal", url: "https://virustotal.com", icon: "🛡️" },
      { name: "urlscan.io", url: "https://urlscan.io", icon: "🔬" },
      { name: "crt.sh", url: "https://crt.sh", icon: "📜" },
      { name: "Wayback Machine", url: "https://web.archive.org", icon: "🗄️" },
      { name: "DNSDumpster", url: "https://dnsdumpster.com", icon: "🧭" },
      { name: "Exploit-DB", url: "https://exploit-db.com", icon: "⚡" },
      {
        name: "Hubrid-analysis",
        url: "https://hybrid-analysis.com",
        flaticonIcon: "fi fi-bs-circle",
      },
      {
        name: "fofa",
        url: "https://fofa.info",
        flaticonIcon: "fi fi-br-search",
      },
      { name: "censys", url: "https://search.censys.io", icon: "⚡" },
      { name: "SecurityTrails", url: "https://securitytrails.com", icon: "🔍" },
      { name: "GreyNoise", url: "https://www.greynoise.io", icon: "👁️" },
      { name: "AlienVault OTX", url: "https://otx.alienvault.com", icon: "🌐" },
      { name: "Hunter.how", url: "https://hunter.how", icon: "🔭" },
    ],
  },
  dev: {
    label: "DEV",
    accent: "#58a6ff",
    accentRgb: "88, 166, 255",
    defaultEngine: "ddg",
    links: [
      {
        name: "GitHub",
        url: "https://github.com",
        icon: "🐙",
        flaticonIcon: "fi fi-brands-github",
      },
      {
        name: "Stack Overflow",
        url: "https://stackoverflow.com",
        icon: "💬",
        flaticonIcon: "fi fi-brands-stack-overflow",
      },

      {
        name: "Reddit",
        url: "https://reddit.com",
        icon: "🤖",
        flaticonIcon: "fi fi-brands-reddit",
      },
      {
        name: "MDN Docs",
        url: "https://developer.mozilla.org",
        icon: "📖",
        flaticonIcon: "fi fi-brands-firefox-browser",
      },
      { name: "DevDocs", url: "https://devdocs.io", icon: "📚" },
      {
        name: "npm",
        url: "https://www.npmjs.com",
        icon: "📦",
        flaticonIcon: "fi fi-brands-npm",
      },
      { name: "Regex101", url: "https://regex101.com", icon: "🧪" },
      { name: "Can I use", url: "https://caniuse.com", icon: "🧷" },
      {
        name: "Medium",
        url: "https://medium.com",
        icon: "✍️",
        flaticonIcon: "fi fi-brands-medium",
      },
      { name: "DEV.to", url: "https://dev.to", icon: "✍️" },
      { name: "Roadmap.sh", url: "https://roadmap.sh", icon: "🗺️" },
      { name: "Odin Project", url: "https://www.theodinproject.com", icon: "⚔️" },
      { name: "LeetCode", url: "https://leetcode.com", icon: "💡" },
      { name: "Exercism", url: "https://exercism.org", icon: "🛠️" },
      { name: "Hacker News", url: "https://news.ycombinator.com", icon: "📰" },
      { name: "Man Pages", url: "https://man7.org/linux/man-pages/", icon: "🐧" },
      { name: "freeCodeCamp", url: "https://www.freecodecamp.org", icon: "🎓" },
      { name: "The Hacker News", url: "https://thehackernews.com", icon: "📰" },
    ],
  },
  ctf: {
    label: "CTF",
    accent: "#f85149",
    accentRgb: "248, 81, 73",
    defaultEngine: "google",
    pivot: true,
    links: [
      { name: "HackTheBox", url: "https://www.hackthebox.com", icon: "📦" },
      { name: "TryHackMe", url: "https://tryhackme.com", icon: "🔴" },
      { name: "CTFtime", url: "https://ctftime.org", icon: "🚩" },
      {
        name: "PortSwigger",
        url: "https://portswigger.net/web-security",
        icon: "🧪",
      },
      { name: "CTF Sites", url: "https://ctfsites.github.io/", icon: "📚" },
      {
        name: "CyberChef",
        url: "https://gchq.github.io/CyberChef/",
        icon: "🧰",
      },
      { name: "RevShells", url: "https://www.revshells.com", icon: "🐚" },
      { name: "GTFOBins", url: "https://gtfobins.github.io", icon: "🐧" },
      {
        name: "PayloadsAllTheThings",
        url: "https://github.com/swisskyrepo/PayloadsAllTheThings",
        icon: "💥",
        flaticonIcon: "fi fi-brands-github",
      },
      { name: "HackTricks", url: "https://book.hacktricks.xyz", icon: "📖" },
      { name: "OverTheWire", url: "https://overthewire.org", icon: "🛡️" },
      { name: "PicoCTF", url: "https://picoctf.org", icon: "🚩" },
      { name: "Root-Me", url: "https://www.root-me.org", icon: "🎯" },
    ],
  },
};

export const SEARCH_ENGINES = [
  {
    name: "DuckDuckGo",
    urlTemplate: "https://duckduckgo.com/?q={{Q}}",
    shortcut: "ddg",
    icon: "🦆",
  },
  {
    name: "Google",
    urlTemplate: "https://www.google.com/search?q={{Q}}",
    shortcut: "google",
    icon: "🔍",
    flaticonIcon: "fi fi-brands-google",
  },
  {
    name: "Shodan",
    urlTemplate: "https://www.shodan.io/search?query={{Q}}",
    shortcut: "shodan",
    icon: "🌐",
  },
  {
    name: "VirusTotal",
    urlTemplate: "https://www.virustotal.com/gui/search?query={{Q}}",
    shortcut: "vt",
    icon: "🛡️",
  },
  {
    name: "GitHub",
    urlTemplate: "https://github.com/search?q={{Q}}",
    shortcut: "gh",
    icon: "🐙",
    flaticonIcon: "fi fi-brands-github",
  },
  {
    name: "Exploit-DB",
    urlTemplate: "https://www.exploit-db.com/search?q={{Q}}",
    shortcut: "edb",
    icon: "⚡",
  },
];

export const BANGS = {
  g: "google",
  google: "google",
  gh: "gh",
  github: "gh",
  vt: "vt",
  virustotal: "vt",
  sh: "shodan",
  shodan: "shodan",
  edb: "edb",
  d: "ddg",
  ddg: "ddg",
};

export const QUOTES = [
  { text: "The code you write makes you a programmer. The code you delete makes you a good one.", author: "Programming Axiom" },
  { text: "Simplicity is prerequisite for reliability.", author: "Edsger W. Dijkstra" },
  { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
  { text: "There are two hard things in computer science: cache invalidation and naming things.", author: "Martin Fowler" },
  { text: "Premature optimization is the root of all evil.", author: "Donald Knuth" },
  { text: "Code is like humor. When you have to explain it, it’s bad.", author: "Cory House" },
  { text: "Perfection is achieved not when there is nothing more to add, but rather when there is nothing more to take away.", author: "Antoine de Saint-Exupéry" },
  { text: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", author: "Martin Fowler" },
];

export const EXPLICIT_UTILITY = [
  { prefix: "base64", label: "Base64 decode/encode", icon: "🔤" },
  { prefix: "rot13", label: "ROT13 cipher", icon: "🔄" },
  { prefix: "jwt", label: "JWT inspector", icon: "🎟️" },
  { prefix: "cidr", label: "CIDR network calculator", icon: "🌐" },
  { prefix: "epoch", label: "Epoch timestamp converter", icon: "⏰" },
  { prefix: "calc", label: "Expression calculator", icon: "🧮" },
];

export const IOC_ACTIONS = {
  ip: [
    { label: "VirusTotal", icon: "🛡️", url: (v) => `https://www.virustotal.com/gui/ip-address/${encodeURIComponent(v)}` },
    { label: "Shodan", icon: "🌐", url: (v) => `https://www.shodan.io/host/${encodeURIComponent(v)}` },
    { label: "Censys", icon: "⚡", url: (v) => `https://search.censys.io/hosts/${encodeURIComponent(v)}` },
    { label: "AbuseIPDB", icon: "🚨", url: (v) => `https://www.abuseipdb.com/check/${encodeURIComponent(v)}` },
    { label: "URLScan", icon: "🔬", url: (v) => `https://urlscan.io/search/#ip%3A%22${encodeURIComponent(v)}%22` },
  ],
  domain: [
    { label: "VirusTotal", icon: "🛡️", url: (v) => `https://www.virustotal.com/gui/domain/${encodeURIComponent(v)}` },
    { label: "Shodan", icon: "🌐", url: (v) => `https://www.shodan.io/search?query=hostname%3A${encodeURIComponent(v)}` },
    { label: "crt.sh", icon: "📜", url: (v) => `https://crt.sh/?q=${encodeURIComponent(v)}` },
    { label: "URLScan", icon: "🔬", url: (v) => `https://urlscan.io/search/#page.domain%3A%22${encodeURIComponent(v)}%22` },
    { label: "Wayback", icon: "🗄️", url: (v) => `https://web.archive.org/web/*/${encodeURIComponent(v)}/*` },
  ],
  url: [
    { label: "VirusTotal", icon: "🛡️", url: (v) => `https://www.virustotal.com/gui/search?query=${encodeURIComponent(v)}` },
    { label: "URLScan", icon: "🔬", url: (v) => `https://urlscan.io/search/#${encodeURIComponent(v)}` },
    { label: "Wayback", icon: "🗄️", url: (v) => `https://web.archive.org/web/*/${encodeURIComponent(v)}` },
  ],
  hash: [
    { label: "VirusTotal", icon: "🛡️", url: (v) => `https://www.virustotal.com/gui/file/${encodeURIComponent(v)}` },
    { label: "Hybrid Analysis", icon: "🔬", url: (v) => `https://www.hybrid-analysis.com/search?query=${encodeURIComponent(v)}` },
    { label: "Exploit-DB", icon: "⚡", url: (v) => `https://www.exploit-db.com/search?q=${encodeURIComponent(v)}` },
  ],
  cve: [
    { label: "NVD NIST", icon: "📖", url: (v) => `https://nvd.nist.gov/vuln/detail/${encodeURIComponent(v)}` },
    { label: "CVE Mitre", icon: "🛡️", url: (v) => `https://cve.mitre.org/cgi-bin/cvename.cgi?name=${encodeURIComponent(v)}` },
    { label: "Exploit-DB", icon: "⚡", url: (v) => `https://www.exploit-db.com/search?q=${encodeURIComponent(v)}` },
  ],
};

export const COMMAND_ACTIONS = [
  { name: "mode", alias: "m", icon: "🔀", hint: "personal | research | dev | ctf", detail: "Switch active mode" },
  { name: "theme", alias: "t", icon: "🎨", hint: "fx | no-fx", detail: "Toggle CRT / glitch visual effects" },
  { name: "target", alias: "tgt", icon: "🎯", hint: "self | new", detail: "Open links in same or new tab" },
  { name: "order", alias: "o", icon: "📊", hint: "default | frecency", detail: "Tile sort order" },
  { name: "add", alias: "+", icon: "➕", hint: "<name> | <url>", detail: "Add custom link tile to current mode" },
  { name: "export", alias: "exp", icon: "📤", hint: "", detail: "Export backup (todos, notes, links)" },
  { name: "import", alias: "imp", icon: "📥", hint: "", detail: "Import backup from JSON" },
  { name: "clear", alias: "clr", icon: "🗑️", hint: "custom | todos | notes | history | all", detail: "Clear data or storage" },
  { name: "help", alias: "?", icon: "❓", hint: "", detail: "Show command reference" },
];

export const CONSOLE_TEMPLATES = {
  personal: {
    left: { title: "THE ONE THING", type: "one-thing" },
    right: { title: "QUICK NOTES", type: "scratchpad-peek" },
  },
  research: {
    left: { title: "IOC PIVOT DESK", type: "ioc-desk" },
    right: { title: "SESSION TIMER", type: "session-timer" },
  },
  dev: {
    left: { title: "DEV CONVERTER & HASH", type: "dev-converter" },
    right: { title: "RECENT SEARCHES", type: "recent-searches" },
  },
  ctf: {
    left: { title: "CTF TARGET", type: "ctf-target" },
    right: { title: "HASH IDENTIFIER", type: "hash-identifier" },
  },
};

export function utilityItem(label, detail, copy, icon) {
  return {
    type: "utility",
    label,
    detail: String(detail),
    copy: String(copy),
    icon,
  };
}
