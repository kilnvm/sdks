"use client";
"use strict";

const React = require("react");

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

function loadEmbedScriptInBrowser(host) {
  if (typeof document === "undefined") return;
  const src = `${cleanOrigin(host)}/kilnvm-embed.js`;
  const existing = document.querySelector(`script[src="${src}"]`);
  if (existing) {
    if (typeof window !== "undefined" && window.KilnVMEmbed && typeof window.KilnVMEmbed.mountAll === "function") {
      window.KilnVMEmbed.mountAll();
    }
    return;
  }
  const script = document.createElement("script");
  script.src = src;
  script.defer = true;
  script.addEventListener(
    "load",
    () => {
      if (typeof window !== "undefined" && window.KilnVMEmbed && typeof window.KilnVMEmbed.mountAll === "function") {
        window.KilnVMEmbed.mountAll();
      }
    },
    { once: true }
  );
  (document.head || document.body || document.documentElement).appendChild(script);
}

function KilnSandbox(props = {}) {
  const {
    project = "demo",
    id,
    host,
    theme,
    accent,
    bg,
    surface,
    fg,
    border,
    cmd,
    fallbackCmd,
    height,
    autoboot,
    files,
    className,
    style,
  } = props;

  if (typeof React.useEffect === "function") {
    React.useEffect(() => {
      loadEmbedScriptInBrowser(host);
    }, [host, project, id]);
  }

  const domProps = {
    className,
    style,
    "data-kilnvm-project": project ? String(project) : "demo",
  };

  if (id) domProps["data-kilnvm-id"] = String(id);
  if (theme) domProps["data-kilnvm-theme"] = String(theme);
  const colorMap = { accent, bg, surface, fg, border };
  for (const field of HEX_FIELDS) {
    if (colorMap[field]) {
      domProps[`data-kilnvm-${field}`] = String(colorMap[field]);
    }
  }
  if (cmd) domProps["data-kilnvm-cmd"] = String(cmd);
  if (fallbackCmd) domProps["data-kilnvm-fallback-cmd"] = String(fallbackCmd);
  if (height !== undefined && height !== null) {
    domProps["data-kilnvm-height"] = String(height);
  }
  if (typeof autoboot === "boolean") {
    domProps["data-kilnvm-autoboot"] = autoboot ? "true" : "false";
  }
  if (files && typeof files === "object" && Object.keys(files).length > 0) {
    domProps["data-kilnvm-files"] = JSON.stringify(files);
  }

  return React.createElement("div", domProps);
}

function KilnRunButton(props = {}) {
  const {
    command,
    target,
    type = "button",
    className,
    style,
    children = "Run in Terminal",
    onClick,
  } = props;

  const btnProps = {
    type,
    className,
    style,
    "data-kilnvm-run": command ? String(command) : "",
    onClick,
  };
  if (target) {
    btnProps["data-kilnvm-target"] = String(target);
  }

  return React.createElement("button", btnProps, children);
}

module.exports = {
  KilnSandbox,
  KilnRunButton,
};
