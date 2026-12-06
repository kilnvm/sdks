# kilnvm-embed

Zero-dependency JavaScript and TypeScript helper (ESM + CJS) for mounting [KilnVM](https://kilnvm.dev/) live Linux terminal sandboxes, controlling sessions programmatically, and generating sandbox `<iframe>` URLs.

Use this package in vanilla JS/TS apps, VitePress, MkDocs Material, Astro Starlight, Mintlify, ReadMe, or any framework where you want programmatic mounting or safe `<iframe>` URL construction instead of raw HTML attributes.

## Documentation & Examples

- Quickstart and embed attributes reference: https://kilnvm.dev/docs
- Framework integration guides (VitePress, MkDocs, Starlight, Mintlify, ReadMe): https://kilnvm.dev/integrations
- Interactive theme builder and live examples: https://kilnvm.dev/examples#embeds

## Install

```bash
npm install kilnvm-embed
```

## Three Ways to Use It

### 1. Mount and control a sandbox in the DOM

`mountKilnSandbox` writes `data-kilnvm-*` attributes onto a target element, lazily loads `kilnvm-embed.js` once, and mounts an interactive click-to-run terminal card backed by a disposable `linux/amd64` container:

```js
import {
  mountKilnSandbox,
  reconnectKilnSandbox,
  runKilnCommand,
  setKilnTheme,
} from "kilnvm-embed";

await mountKilnSandbox("#sandbox", {
  id: "quickstart",
  project: "proj_your_project_id",
  theme: "dark",
  accent: "#f97316",
  cmd: "mycli check config.yaml",
  fallbackCmd: "npx mycli check config.yaml",
  files: {
    "config.yaml": "mode: strict\n",
  },
  height: 400,
});

// Send a command when the user clicks a walkthrough step:
runKilnCommand("mycli --version", "quickstart");

// Sync theme with your docs light/dark toggle:
setKilnTheme("light", undefined, "quickstart");

// Reconnect a timed-out container session:
reconnectKilnSandbox("quickstart");
```

### 2. Build `/embed` iframe URLs (Mintlify / ReadMe / locked-down MDX)

If a docs host restricts custom `<script>` tags, generate a clean `/embed` URL with `buildKilnEmbedUrl`. Starter `files` are UTF-8 encoded using `base64url` automatically:

```js
import { buildKilnEmbedUrl } from "kilnvm-embed";

const src = buildKilnEmbedUrl({
  project: "proj_your_project_id",
  theme: "auto",
  accent: "#f97316",
  cmd: "mycli --help",
  autoboot: false,
  path: "/docs/quickstart",
  files: {
    "config.yaml": "mode: strict\n",
  },
});

// Renders: https://kilnvm.dev/embed?project=...&theme=auto&accent=f97316&...
```

### 3. Generate `data-kilnvm-*` attributes for custom templates

Server-side templates or custom components can generate the exact DOM attribute dictionary cleanly without string concatenation:

```js
import { buildKilnMountAttributes, loadKilnEmbedScript } from "kilnvm-embed";

const attrs = buildKilnMountAttributes({
  id: "cli-demo",
  project: "demo",
  theme: "emerald",
  cmd: "uname -a",
});

// Later in the browser:
const embedApi = await loadKilnEmbedScript();
embedApi?.mountAll();
```

## Exported API Reference

| Export | Returns | Description |
| :--- | :--- | :--- |
| `mountKilnSandbox(target, options?)` | `Promise<KilnVMEmbedGlobal \| null>` | Applies `data-kilnvm-*` attributes to a selector or `Element`, loads `kilnvm-embed.js`, and calls `mountAll()`. |
| `buildKilnEmbedUrl(options?)` | `string` | Builds a normalized `https://kilnvm.dev/embed?...` URL with validated hex colors and `base64url`-encoded `files`. |
| `buildKilnMountAttributes(options?)` | `Record<string, string>` | Returns `{ "data-kilnvm-*": value }` attributes ready to spread onto a DOM node or SSR element. |
| `loadKilnEmbedScript(options?)` | `Promise<KilnVMEmbedGlobal \| null>` | Idempotently injects `<script src="https://kilnvm.dev/kilnvm-embed.js" defer>` in browser contexts (resolves `null` on SSR). |
| `runKilnCommand(cmd, target?)` | `boolean` | Executes a shell command in the mounted sandbox matching `target` (or the first sandbox on the page). |
| `reconnectKilnSandbox(target?)` | `boolean` | Re-boots an exited or timed-out sandbox session. |
| `setKilnTheme(theme, overrides?, target?)` | `boolean` | Dynamically updates theme preset (`"dark"`, `"light"`, `"midnight"`, `"emerald"`, `"auto"`) and optional hex overrides (`accent`, `bg`, `surface`, `fg`, `border`). |

## Testing Locally & Free Tier

Pass `project: "demo"` while prototyping locally (`localhost:3000`, `localhost:5173`, `localhost:8000`) to test the full terminal flow without an account. When ready for your own CLI image, create a workspace at https://kilnvm.dev/dashboard and add your docs origin under **Allowed Docs Origins**.

The Free forever plan includes 100 sessions per month, 2 concurrent sandboxes, and 1 custom Dockerfile environment with no credit card required ([kilnvm.dev/#pricing](https://kilnvm.dev/#pricing)). Outbound HTTPS allowlists are available on Pro (up to 2 hostnames) and Scale (up to 20 hostnames).

## License

MIT ([LICENSE](https://github.com/kilnvm/sdks/blob/main/LICENSE))
