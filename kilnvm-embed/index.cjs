"use strict";

const DEFAULT_HOST = "https://kilnvm.dev";
const HEX_FIELDS = ["accent", "bg", "surface", "fg", "border"];

function cleanOrigin(rawHost) {
  const base = typeof rawHost === "string" && rawHost.trim() ? rawHost.trim() : DEFAULT_HOST;
  try {
    const parsed = new URL(base);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return DEFAULT_HOST;
    }
    return base.replace(/\/+$/, "");
  } catch {
    return DEFAULT_HOST;
  }
}

function normalizeHex(raw) {
  if (typeof raw !== "string") return "";
  const cleaned = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      "#" +
      cleaned[0] +
      cleaned[0] +
      cleaned[1] +
      cleaned[1] +
      cleaned[2] +
      cleaned[2]
    ).toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return "#" + cleaned.toLowerCase();
  }
  return "";
}

function encodeBase64UrlUtf8(raw) {
  const input = String(raw || "");
  if (typeof Buffer !== "undefined") {
    return Buffer.from(input, "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }
  const bytes = new TextEncoder().encode(input);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function buildKilnEmbedUrl(options = {}) {
  const host = cleanOrigin(options.host);
  const params = new URLSearchParams();
  params.set("project", options.project ? String(options.project).trim() : "demo");
  if (options.theme) params.set("theme", String(options.theme).trim().toLowerCase());
  for (const field of HEX_FIELDS) {
    const hex = normalizeHex(options[field]);
    if (hex) params.set(field, hex.slice(1));
  }
  if (options.cmd) params.set("cmd", String(options.cmd).trim());
  if (typeof options.autoboot === "boolean") {
    params.set("autoboot", options.autoboot ? "true" : "false");
  }
  if (options.path) params.set("path", String(options.path).trim());
  if (options.origin) params.set("origin", String(options.origin).trim());
  if (options.files && typeof options.files === "object" && Object.keys(options.files).length > 0) {
    params.set("files", encodeBase64UrlUtf8(JSON.stringify(options.files)));
  }
  return `${host}/embed?${params.toString()}`;
}

function buildKilnMountAttributes(options = {}) {
  const attrs = {
    "data-kilnvm-project": options.project ? String(options.project).trim() : "demo",
  };
  if (options.id) attrs["data-kilnvm-id"] = String(options.id);
  if (options.theme) attrs["data-kilnvm-theme"] = String(options.theme);
  for (const field of HEX_FIELDS) {
    const hex = normalizeHex(options[field]);
    if (hex) attrs[`data-kilnvm-${field}`] = hex;
  }
  if (options.cmd) attrs["data-kilnvm-cmd"] = String(options.cmd);
  if (options.fallbackCmd) attrs["data-kilnvm-fallback-cmd"] = String(options.fallbackCmd);
  if (options.height !== undefined && options.height !== null) {
    attrs["data-kilnvm-height"] = String(options.height);
  }
  if (typeof options.autoboot === "boolean") {
    attrs["data-kilnvm-autoboot"] = options.autoboot ? "true" : "false";
  }
  if (options.files && typeof options.files === "object" && Object.keys(options.files).length > 0) {
    attrs["data-kilnvm-files"] = JSON.stringify(options.files);
  }
  return attrs;
}

function loadKilnEmbedScript(options = {}) {
  if (typeof document === "undefined") {
    return Promise.resolve(null);
  }
  const src = `${cleanOrigin(options.host)}/kilnvm-embed.js`;
  const existing = document.querySelector(`script[src="${src}"]`);
  if (existing) {
    if (typeof window !== "undefined" && window.KilnVMEmbed) {
      return Promise.resolve(window.KilnVMEmbed);
    }
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve(window.KilnVMEmbed || null), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load KilnVM embed script")), {
        once: true,
      });
    });
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.defer = true;
    script.addEventListener("load", () => resolve(window.KilnVMEmbed || null), { once: true });
    script.addEventListener("error", () => reject(new Error("Failed to load KilnVM embed script")), {
      once: true,
    });
    (document.head || document.body || document.documentElement).appendChild(script);
  });
}

async function mountKilnSandbox(target, options = {}) {
  if (typeof document === "undefined") return null;
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) {
    throw new Error("KilnVM mount target element not found");
  }
  const attrs = buildKilnMountAttributes(options);
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, val);
  }
  const api = await loadKilnEmbedScript({ host: options.host });
  if (api && typeof api.mountAll === "function") {
    api.mountAll();
  }
  return api;
}

function runKilnCommand(cmd, target) {
  if (typeof window === "undefined" || !window.KilnVMEmbed) return false;
  return Boolean(window.KilnVMEmbed.runCommand(cmd, target));
}

function reconnectKilnSandbox(target) {
  if (typeof window === "undefined" || !window.KilnVMEmbed) return false;
  return Boolean(window.KilnVMEmbed.reconnect(target));
}

function setKilnTheme(theme, overrides, target) {
  if (typeof window === "undefined" || !window.KilnVMEmbed) return false;
  return Boolean(window.KilnVMEmbed.setTheme(theme, overrides, target));
}

module.exports = {
  buildKilnEmbedUrl,
  buildKilnMountAttributes,
  loadKilnEmbedScript,
  mountKilnSandbox,
  runKilnCommand,
  reconnectKilnSandbox,
  setKilnTheme,
};
