# kilnvm-embed

Zero-dependency JavaScript and TypeScript helper for embedding [KilnVM](https://kilnvm.dev/) live Linux terminal sandboxes in documentation sites, tutorials, and interactive guides.

## Install

```bash
npm install kilnvm-embed
```

## Usage

### Mount in any DOM container

```js
import { mountKilnSandbox, runKilnCommand } from "kilnvm-embed";

await mountKilnSandbox("#sandbox", {
  project: "proj_your_project_id",
  id: "quickstart",
  theme: "dark",
  cmd: "mycli check config.yaml",
  files: {
    "config.yaml": "mode: strict\n",
  },
});

runKilnCommand("mycli --version", "quickstart");
```

### Build an iframe URL (MDX / Mintlify / Nextra)

```js
import { buildKilnEmbedUrl } from "kilnvm-embed";

const src = buildKilnEmbedUrl({
  project: "proj_your_project_id",
  theme: "auto",
  cmd: "mycli --help",
});
```

Docs: https://kilnvm.dev/docs
