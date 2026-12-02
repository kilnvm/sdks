const DEFAULT_HOST = "https://kilnvm.dev";

export default function docusaurusPluginKilnvm(_context, options = {}) {
  const rawHost = typeof options.host === "string" && options.host.trim() ? options.host.trim() : DEFAULT_HOST;
  const host = rawHost.replace(/\/+$/, "");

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
