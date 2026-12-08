import { utilityItem } from "./data.js";

function base64UrlDecode(value) {
  const padded = value
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function tryBase64Decode(value) {
  try {
    return base64UrlDecode(value);
  } catch (err) {
    return null;
  }
}

export function tryBase64Encode(value) {
  try {
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary);
  } catch (err) {
    return null;
  }
}

export function rot13(value) {
  return value.replace(/[a-z]/gi, (char) => {
    const base = char <= "Z" ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base + 13) % 26) + base);
  });
}

export function isJwt(value) {
  return /^eyJ[\w-]*\.[\w-]+\.[\w-]*$/.test(value);
}

export function decodeJwt(token) {
  const parts = token.split(".");
  if (parts.length < 2) return null;
  try {
    return {
      header: JSON.parse(base64UrlDecode(parts[0])),
      payload: JSON.parse(base64UrlDecode(parts[1])),
    };
  } catch (err) {
    return null;
  }
}

export function jwtUtilities(token) {
  const decoded = decodeJwt(token);
  if (!decoded) return [];

  const { header, payload } = decoded;
  let expiry = "";
  if (typeof payload.exp === "number") {
    const when = new Date(payload.exp * 1000);
    expiry =
      when.getTime() < Date.now()
        ? " · EXPIRED " + when.toISOString().slice(0, 10)
        : " · expires " + when.toISOString().slice(0, 10);
  }

  return [
    utilityItem(
      "JWT payload",
      JSON.stringify(payload).slice(0, 60) + expiry,
      JSON.stringify(payload, null, 2),
      "🔓",
    ),
    utilityItem(
      "JWT header",
      `alg: ${header.alg || "unknown"}`,
      JSON.stringify(header, null, 2),
      "🧾",
    ),
  ];
}

export function parseCidr(value) {
  const match = value.match(/^((?:\d{1,3}\.){3}\d{1,3})\/(\d{1,2})$/);
  if (!match) return null;

  const octets = match[1].split(".").map(Number);
  if (octets.some((octet) => octet > 255)) return null;
  const bits = Number(match[2]);
  if (bits > 32) return null;

  const ipInt =
    ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>>
    0;
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const hosts = bits >= 31 ? (bits === 32 ? 1 : 2) : Math.pow(2, 32 - bits) - 2;

  return {
    bits,
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    first: intToIp(bits >= 31 ? network : network + 1),
    last: intToIp(bits >= 31 ? broadcast : broadcast - 1),
    hosts,
  };
}

export function intToIp(value) {
  return [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join(".");
}

export function cidrUtility(value) {
  const info = parseCidr(value);
  if (!info) return null;
  return utilityItem(
    "CIDR",
    `${info.network}/${info.bits} · ${info.hosts} hosts · ${info.first} – ${info.last}`,
    `${info.network}/${info.bits}\nrange: ${info.first} – ${info.last}\nbroadcast: ${info.broadcast}\nhosts: ${info.hosts}`,
    "🧮",
  );
}

export function epochUtility(value) {
  if (!/^\d{10,13}$/.test(value)) return null;
  const ms = value.length === 13 ? Number(value) : Number(value) * 1000;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return null;

  const iso = date.toISOString();
  const utc = iso.slice(0, 19).replace("T", " ") + " UTC";
  return utilityItem(
    "Epoch",
    `${utc} · local ${date.toLocaleString()}`,
    iso,
    "🕰️",
  );
}

export function evaluateExpression(expression) {
  const compact = expression.replace(/\s+/g, "");
  if (!compact || !/^[\d.+\-*/%^()]+$/.test(compact)) return null;
  if (!/[+\-*/%^]/.test(compact) || !/\d/.test(compact)) return null;

  const tokens = compact.match(/\d+(?:\.\d+)?|[()+\-*/%^]/g);
  if (!tokens || tokens.join("") !== compact) return null;

  let index = 0;
  const peek = () => tokens[index];
  const next = () => tokens[index++];

  function parsePrimary() {
    const token = next();
    if (token === "(") {
      const value = parseExpression();
      if (next() !== ")") throw new Error("parenthesis");
      return value;
    }
    if (token === undefined || !/^\d/.test(token)) throw new Error("number");
    return Number(token);
  }

  function parsePower() {
    const base = parsePrimary();
    if (peek() === "^") {
      next();
      return Math.pow(base, parseUnary());
    }
    return base;
  }

  function parseUnary() {
    const token = peek();
    if (token === "+" || token === "-") {
      next();
      const value = parseUnary();
      return token === "-" ? -value : value;
    }
    return parsePower();
  }

  function parseTerm() {
    let value = parseUnary();
    while (peek() === "*" || peek() === "/" || peek() === "%") {
      const op = next();
      const right = parseUnary();
      if (op === "*") value *= right;
      else if (op === "/") value /= right;
      else value %= right;
    }
    return value;
  }

  function parseExpression() {
    let value = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = next();
      const right = parseTerm();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }

  try {
    const result = parseExpression();
    if (index !== tokens.length || !Number.isFinite(result)) return null;
    return result;
  } catch (err) {
    return null;
  }
}

export function mathUtility(value) {
  const expression = value.replace(/^calc:/i, "").trim();
  const result = evaluateExpression(expression);
  if (result === null) return null;
  const formatted = Number.isInteger(result)
    ? String(result)
    : String(Number(result.toFixed(10)));
  return utilityItem("Calc", `${expression} = ${formatted}`, formatted, "🧮");
}

export function identifyHash(value) {
  const clean = value.trim();
  if (!/^[a-f0-9]+$/i.test(clean)) return null;
  const len = clean.length;
  let matches = [];
  if (len === 32) matches.push("MD5", "NTLM", "MD4", "LM");
  else if (len === 40) matches.push("SHA-1", "RIPEMD-160", "Tiger-160");
  else if (len === 56) matches.push("SHA-224", "SHA3-224");
  else if (len === 64) matches.push("SHA-256", "SHA3-256", "BLAKE2s");
  else if (len === 96) matches.push("SHA-384", "SHA3-384");
  else if (len === 128) matches.push("SHA-512", "SHA3-512", "Whirlpool", "BLAKE2b");
  if (!matches.length) return null;
  return utilityItem("Hash Type", `${matches.join(", ")} (${len} hex chars)`, clean, "🔐");
}

export function detectUtilities(clean) {
  const items = [];
  if (isJwt(clean)) {
    items.push(...jwtUtilities(clean));
  }
  const hashItem = identifyHash(clean);
  if (hashItem) {
    items.push(hashItem);
  }
  const decodedB64 = tryBase64Decode(clean);
  if (decodedB64 && decodedB64.trim().length > 1 && /^[\x20-\x7e\s]+$/.test(decodedB64)) {
    items.push(utilityItem("Base64 Decoded", decodedB64.trim(), decodedB64.trim(), "🔓"));
  }
  const encodedB64 = tryBase64Encode(clean);
  if (encodedB64) {
    items.push(utilityItem("Base64 Encoded", encodedB64, encodedB64, "🔒"));
  }
  const rot = rot13(clean);
  if (rot && rot !== clean) {
    items.push(utilityItem("ROT13", rot, rot, "🔄"));
  }
  const calc = evaluateExpression(clean);
  if (calc !== null) {
    items.push(utilityItem("Calculation", String(calc), String(calc), "🧮"));
  }
  return items;
}
