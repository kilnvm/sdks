# docusaurus-plugin-kilnvm

Zero-config Docusaurus v2 and v3 plugin that adds interactive Linux terminal sandboxes to Markdown and MDX documentation pages via [KilnVM](https://kilnvm.dev/).

When a reader opens a page, each embed renders a compact terminal card with a **Launch Terminal** button (click-to-run by default so page loads stay fast and crawlers do not consume quota). Clicking Launch boots a disposable, non-root (`uid=1000`) `linux/amd64` container built from your Dockerfile or public OCI image, mounts starter files into `/workspace`, and optionally runs an initial command.

## Try It Live (No Signup Required)

- Live Docusaurus preview and integration guide: https://kilnvm.dev/integrations/docusaurus
- Live standalone CLI walkthrough (`trivy`): https://kilnvm.dev/lab/trivy-iac-audit
- Cloneable Docusaurus v3 starter repo: https://github.com/kilnvm/docusaurus-starter

## Quickstart (3 Steps)

### 1. Install the plugin

```bash
npm install docusaurus-plugin-kilnvm
```

### 2. Enable it in `docusaurus.config.js`

```js
// docusaurus.config.js
export default {
  plugins: ["docusaurus-plugin-kilnvm"],
};
```

You can also pass options using tuple syntax if you use a custom embed origin:

```js
// docusaurus.config.js
export default {
  plugins: [
    ["docusaurus-plugin-kilnvm", { host: "https://kilnvm.dev" }],
  ],
};
```

The plugin injects `<script src="https://kilnvm.dev/kilnvm-embed.js" defer></script>` once globally. Because `kilnvm-embed.js` watches DOM mutations with a `MutationObserver`, client-side React route transitions in Docusaurus mount new terminal blocks automatically.

### 3. Drop a terminal into any `.md` or `.mdx` page

You can start immediately with `data-kilnvm-project="demo"` to test everything with `npm start` before creating an account:

```mdx
<div
  data-kilnvm-project="demo"
  data-kilnvm-theme="auto"
  data-kilnvm-autoboot="false"
  data-kilnvm-cmd="uname -a && ls -la"
/>
```

When you are ready to ship your own CLI environment:

1. Create a workspace at https://kilnvm.dev/dashboard and build or register your container image.
2. Add your local (`http://localhost:3000`) and production docs origins under **Allowed Docs Origins** in project settings.
3. Replace `"demo"` with your `proj_...` project ID.

## Practical MDX Recipes

### Seed `/workspace` starter files and add clickable Run buttons

Authors often want prose steps to send commands directly into an open sandbox. Give the sandbox container an `id` with `data-kilnvm-id`, and point any button at it with `data-kilnvm-target` and `data-kilnvm-run`:

```mdx
<button
  type="button"
  data-kilnvm-run="cat config.yaml && mycli validate config.yaml"
  data-kilnvm-target="quickstart-demo"
>
  Validate Starter Config
</button>

<div
  data-kilnvm-id="quickstart-demo"
  data-kilnvm-project="proj_your_project_id"
  data-kilnvm-theme="auto"
  data-kilnvm-cmd="mycli --help"
  data-kilnvm-files={JSON.stringify({
    "config.yaml": "env: production\nretries: 3\n",
  })}
/>
```

Two helpful Docusaurus details:

- `data-kilnvm-theme="auto"` follows Docusaurus Classic's light/dark theme switcher without extra client JavaScript.
- Using `JSON.stringify(...)` inside JSX curly braces and self-closing `<div ... />` tags prevents MDX from misparsing JSON braces inside starter files.

### Optional: Typed React components

If you prefer JSX props over `data-kilnvm-*` DOM attributes, install [`kilnvm-react`](https://www.npmjs.com/package/kilnvm-react) alongside or instead of this plugin:

```tsx
import { KilnRunButton, KilnSandbox } from "kilnvm-react";

<KilnRunButton command="mycli validate config.yaml" target="qs">
  Validate Config
</KilnRunButton>

<KilnSandbox
  id="qs"
  project="proj_your_project_id"
  theme="auto"
  files={{ "config.yaml": "env: production\nretries: 3\n" }}
/>
```

## Reference

### Plugin Options

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `host` | `string` | `"https://kilnvm.dev"` | Origin serving `/kilnvm-embed.js`. Trailing slashes are trimmed automatically. |

### Sandbox Container Attributes

| Attribute | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `data-kilnvm-project` | Yes | `"demo"` | Project ID (`proj_...`) or `"demo"` for the built-in public sandbox image. |
| `data-kilnvm-id` | No | Generated | Identifier targeted by `data-kilnvm-target` Run buttons. |
| `data-kilnvm-cmd` | No | None | Startup command sent once the PTY shell finishes connecting. |
| `data-kilnvm-fallback-cmd` | No | Value of `data-kilnvm-cmd` | Local CLI snippet shown if sandboxes are at capacity. |
| `data-kilnvm-files` | No | None | JSON map of `{ "relative/path": "content" }` written into `/workspace` (up to 64 KiB total). |
| `data-kilnvm-theme` | No | `"dark"` | Preset theme: `"dark"`, `"light"`, `"midnight"`, `"emerald"`, or `"auto"`. |
| `data-kilnvm-height` | No | `"424"` | Terminal card height in pixels (`260` to `900`). |
| `data-kilnvm-autoboot` | No | `"false"` (`"true"` for `"demo"`) | Set `"true"` to boot immediately on scroll into view, or `"false"` for Click-to-Run. |
| `data-kilnvm-accent` | No | Theme default | Custom hex accent color (for example `#f97316`). |
| `data-kilnvm-bg` | No | Theme default | Custom hex terminal background color. |
| `data-kilnvm-surface` | No | Theme default | Custom hex header/toolbar surface color. |
| `data-kilnvm-fg` | No | Theme default | Custom hex foreground text color. |
| `data-kilnvm-border` | No | Theme default | Custom hex card border color. |

### Run Button Attributes

| Attribute | Required | Description |
| :--- | :--- | :--- |
| `data-kilnvm-run` | Yes | Command executed in the targeted sandbox when the button is clicked. |
| `data-kilnvm-target` | No | Matches `data-kilnvm-id` on the sandbox to target. Defaults to the first sandbox on the page if omitted. |

## Security, Fallbacks & Free Tier

- **Container isolation:** Sandboxes run as unprivileged `uid=1000` inside `/workspace`, with outbound container networking disabled by default unless allowlisted on Pro (up to 2 HTTPS hostnames) or Scale (up to 20 HTTPS hostnames).
- **Graceful capacity fallback:** If concurrent slots are full or your workspace hits its monthly quota, the terminal card renders a copyable local CLI snippet (`data-kilnvm-fallback-cmd`, `data-kilnvm-cmd`, or your first starter file) instead of a broken frame.
- **Free forever tier:** Solo developers and open-source docs get 100 sessions per month, 2 concurrent sandboxes, and 1 custom Dockerfile environment with no credit card required ([pricing](https://kilnvm.dev/#pricing)).

## License

MIT ([LICENSE](https://github.com/kilnvm/sdks/blob/main/LICENSE))
