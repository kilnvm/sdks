# KilnVM Embed SDKs

Official lightweight client helpers, React components, and documentation framework plugins for embedding [KilnVM](https://kilnvm.dev/) live Linux terminal sandboxes in developer docs and interactive tutorials.

## Packages

| Package | Description | Docs |
| :--- | :--- | :--- |
| [`kilnvm-embed`](./kilnvm-embed) | Zero-dependency JS/TS helper (`buildKilnEmbedUrl`, `mountKilnSandbox`, `runKilnCommand`) | [Docs](https://kilnvm.dev/docs) |
| [`kilnvm-react`](./kilnvm-react) | SSR-safe React components (`<KilnSandbox />`, `<KilnRunButton />`) for Nextra & Fumadocs | [Nextra Guide](https://kilnvm.dev/integrations/nextra) |
| [`docusaurus-plugin-kilnvm`](./docusaurus-plugin-kilnvm) | Zero-config Docusaurus v2/v3 plugin injecting `kilnvm-embed.js` | [Docusaurus Guide](https://kilnvm.dev/integrations/docusaurus) |

## Quick Script Embed (No Install Required)

```html
<div data-kilnvm-project="proj_your_project_id" data-kilnvm-cmd="mycli --help"></div>
<script src="https://kilnvm.dev/kilnvm-embed.js" defer></script>
```

For declarative CI lab syncing (`kiln.yaml`) and custom image rebuilds, see [`kilnvm/sync-action`](https://github.com/kilnvm/sync-action).

Website: https://kilnvm.dev
