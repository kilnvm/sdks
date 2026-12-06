"use strict";

const DEFAULT_HOST = "https://kilnvm.dev";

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

function docusaurusPluginKilnvm(_context, options = {}) {
  const host = cleanOrigin(options.host);

  return {
    name: "docusaurus-plugin-kilnvm",
    injectHtmlTags() {
      return {
        headTags: [
          {
            tagName: "script",
            attributes: {
              src: `${host}/kilnvm-embed.js`,
              defer: true,
            },
          },
        ],
      };
    },
  };
}

docusaurusPluginKilnvm.default = docusaurusPluginKilnvm;
module.exports = docusaurusPluginKilnvm;
