import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import Module, { createRequire, registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PACKAGES_DIR = path.resolve(__dirname, "..");
const require = createRequire(import.meta.url);

const mockReactCalls = {
  effects: 0,
  createElementCalls: [],
};

const MOCK_REACT_SOURCE = `
export function createElement(type, props, ...children) {
  return { $$typeof: "mock.element", type, props: props || {}, children };
}
export function useEffect(fn) {
  if (typeof globalThis.__kilnMockUseEffectHook === "function") {
    globalThis.__kilnMockUseEffectHook(fn);
  }
}
export default { createElement, useEffect };
`;

const hookHandle = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "react") {
      return {
        shortCircuit: true,
        url: "mock://react.mjs",
      };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === "mock://react.mjs") {
      return {
        shortCircuit: true,
        format: "module",
        source: MOCK_REACT_SOURCE,
      };
    }
    return nextLoad(url, context);
  },
});

test.after(() => {
  hookHandle.deregister();
});

test("kilnvm-embed builds /embed URLs, mount attributes, and works cleanly in ESM + CJS", async () => {
  const esm = await import("../kilnvm-embed/index.mjs");
  const cjs = require("../kilnvm-embed/index.cjs");

  for (const mod of [esm, cjs]) {
    const urlStr = mod.buildKilnEmbedUrl({
      project: "proj_0123456789abcdef01234567",
      theme: "midnight",
      accent: "#F97316",
      bg: "#abc",
      cmd: "mycli check config.yaml",
      autoboot: false,
      path: "/docs/quickstart",
      files: { "config.yaml": "mode: strict\n" },
    });
    const parsed = new URL(urlStr);
    assert.equal(parsed.origin, "https://kilnvm.dev");
    assert.equal(parsed.pathname, "/embed");
    assert.equal(parsed.searchParams.get("project"), "proj_0123456789abcdef01234567");
    assert.equal(parsed.searchParams.get("theme"), "midnight");
    assert.equal(parsed.searchParams.get("accent"), "f97316");
    assert.equal(parsed.searchParams.get("bg"), "aabbcc");
    assert.equal(parsed.searchParams.get("cmd"), "mycli check config.yaml");
    assert.equal(parsed.searchParams.get("autoboot"), "false");
    assert.equal(parsed.searchParams.get("path"), "/docs/quickstart");
    const decodedFiles = JSON.parse(
      Buffer.from(parsed.searchParams.get("files"), "base64url").toString("utf8")
    );
    assert.deepEqual(decodedFiles, { "config.yaml": "mode: strict\n" });

    const attrs = mod.buildKilnMountAttributes({
      id: "qs-1",
      project: "demo",
      theme: "light",
      accent: "#123456",
      cmd: "duckdb --version",
      fallbackCmd: "duckdb --help",
      height: 380,
      autoboot: true,
      files: { "query.sql": "SELECT 1;\n" },
    });
    assert.deepEqual(attrs, {
      "data-kilnvm-project": "demo",
      "data-kilnvm-id": "qs-1",
      "data-kilnvm-theme": "light",
      "data-kilnvm-accent": "#123456",
      "data-kilnvm-cmd": "duckdb --version",
      "data-kilnvm-fallback-cmd": "duckdb --help",
      "data-kilnvm-height": "380",
      "data-kilnvm-autoboot": "true",
      "data-kilnvm-files": JSON.stringify({ "query.sql": "SELECT 1;\n" }),
    });

    assert.equal(await mod.loadKilnEmbedScript(), null);
    assert.equal(mod.runKilnCommand("ls", "qs-1"), false);
  }
});

test("kilnvm-react renders SSR-safe KilnSandbox and KilnRunButton in ESM + CJS with mock React", async () => {
  mockReactCalls.effects = 0;
  globalThis.__kilnMockUseEffectHook = (fn) => {
    mockReactCalls.effects += 1;
    fn();
  };

  const originalLoad = Module._load;
  const mockReactCjs = {
    createElement(type, props, ...children) {
      return { $$typeof: "mock.element", type, props: props || {}, children };
    },
    useEffect(fn) {
      mockReactCalls.effects += 1;
      fn();
    },
  };
  Module._load = function (request, parent, isMain) {
    if (request === "react") return mockReactCjs;
    return originalLoad.call(this, request, parent, isMain);
  };

  try {
    const esm = await import("../kilnvm-react/index.mjs");
    const cjs = require("../kilnvm-react/index.cjs");

    for (const mod of [esm, cjs]) {
      const box = mod.KilnSandbox({
        id: "hero-demo",
        project: "proj_0123456789abcdef01234567",
        theme: "dark",
        accent: "#f97316",
        cmd: "mycli run",
        height: 400,
        autoboot: false,
        files: { "a.txt": "hello" },
        className: "my-box",
      });
      assert.equal(box.type, "div");
      assert.equal(box.props["data-kilnvm-id"], "hero-demo");
      assert.equal(box.props["data-kilnvm-project"], "proj_0123456789abcdef01234567");
      assert.equal(box.props["data-kilnvm-theme"], "dark");
      assert.equal(box.props["data-kilnvm-accent"], "#f97316");
      assert.equal(box.props["data-kilnvm-cmd"], "mycli run");
      assert.equal(box.props["data-kilnvm-height"], "400");
      assert.equal(box.props["data-kilnvm-autoboot"], "false");
      assert.equal(box.props["data-kilnvm-files"], JSON.stringify({ "a.txt": "hello" }));
      assert.equal(box.props.className, "my-box");

      const btn = mod.KilnRunButton({
        command: "mycli test",
        target: "hero-demo",
        children: "Execute Test",
      });
      assert.equal(btn.type, "button");
      assert.equal(btn.props["data-kilnvm-run"], "mycli test");
      assert.equal(btn.props["data-kilnvm-target"], "hero-demo");
      assert.deepEqual(btn.children, ["Execute Test"]);
    }
    assert.equal(mockReactCalls.effects, 2);
  } finally {
    Module._load = originalLoad;
    delete globalThis.__kilnMockUseEffectHook;
  }
});

test("docusaurus-plugin-kilnvm returns valid injectHtmlTags in ESM + CJS", async () => {
  const esmMod = await import("../docusaurus-plugin-kilnvm/index.mjs");
  const cjsPlugin = require("../docusaurus-plugin-kilnvm/index.cjs");

  for (const pluginFn of [esmMod.default, cjsPlugin, cjsPlugin.default]) {
    const defaultPlugin = pluginFn({});
    assert.equal(defaultPlugin.name, "docusaurus-plugin-kilnvm");
    assert.deepEqual(defaultPlugin.injectHtmlTags(), {
      headTags: [
        {
          tagName: "script",
          attributes: {
            src: "https://kilnvm.dev/kilnvm-embed.js",
            defer: true,
          },
        },
      ],
    });

    const customPlugin = pluginFn({}, { host: "https://sandbox.example.com/" });
    assert.deepEqual(customPlugin.injectHtmlTags().headTags[0].attributes.src, "https://sandbox.example.com/kilnvm-embed.js");
  }
});

test("kilnvm-embed, kilnvm-react, and docusaurus-plugin-kilnvm reject non-HTTP hosts and include use client", async () => {
  const embedEsm = await import("../kilnvm-embed/index.mjs");
  const embedCjs = require("../kilnvm-embed/index.cjs");
  assert.equal(embedEsm.buildKilnEmbedUrl({ host: "javascript:alert(1)" }).startsWith("https://kilnvm.dev/embed?"), true);
  assert.equal(embedCjs.buildKilnEmbedUrl({ host: "data:text/html,foo" }).startsWith("https://kilnvm.dev/embed?"), true);

  const docusaurusEsm = await import("../docusaurus-plugin-kilnvm/index.mjs");
  const docusaurusCjs = require("../docusaurus-plugin-kilnvm/index.cjs");
  assert.equal(
    docusaurusEsm.default({}, { host: "javascript:alert(1)" }).injectHtmlTags().headTags[0].attributes.src,
    "https://kilnvm.dev/kilnvm-embed.js"
  );
  assert.equal(
    docusaurusCjs({}, { host: "ftp://bad.example" }).injectHtmlTags().headTags[0].attributes.src,
    "https://kilnvm.dev/kilnvm-embed.js"
  );

  for (const rel of ["kilnvm-react/index.mjs", "kilnvm-react/index.cjs"]) {
    const content = fs.readFileSync(path.join(PACKAGES_DIR, rel), "utf8");
    assert.equal(content.startsWith('"use client";'), true, `${rel} must start with "use client";`);
  }

  for (const rel of ["README.md", "kilnvm-embed/README.md", "kilnvm-react/README.md", "docusaurus-plugin-kilnvm/README.md"]) {
    const text = fs.readFileSync(path.join(PACKAGES_DIR, rel), "utf8");
    assert.equal(text.includes("300 sessions"), false, `${rel} still contains stale 300 sessions`);
    if (rel !== "README.md") {
      assert.equal(text.includes("(../") || text.includes("(./LICENSE)"), false, `${rel} contains relative link broken on npm`);
    }
  }
});

test("packages/ files contain zero em dashes and pass npm pack --dry-run", () => {
  const emDashRe = new RegExp("\\u2014|&md" + "ash;|&#82" + "12;", "i");
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const text = fs.readFileSync(full, "utf8");
        assert.equal(emDashRe.test(text), false, `Em dash found in ${full}`);
      }
    }
  };
  walk(PACKAGES_DIR);

  for (const pkgDir of ["kilnvm-embed", "kilnvm-react", "docusaurus-plugin-kilnvm"]) {
    const cwd = path.join(PACKAGES_DIR, pkgDir);
    const out = execFileSync("npm", ["pack", "--dry-run", "--json"], {
      cwd,
      encoding: "utf8",
    });
    const parsed = JSON.parse(out);
    assert.equal(Array.isArray(parsed) && parsed.length === 1, true, `Expected single tarball from ${pkgDir}`);
    const packedFiles = new Set(parsed[0].files.map((f) => f.path));
    for (const reqFile of ["package.json", "index.mjs", "index.cjs", "index.d.ts", "README.md", "LICENSE"]) {
      assert.equal(packedFiles.has(reqFile), true, `${pkgDir} missing ${reqFile} in npm pack`);
    }
  }
});
