# kilnvm-react

SSR-safe React components (`<KilnSandbox />` and `<KilnRunButton />`) for embedding live Linux terminal sandboxes from [KilnVM](https://kilnvm.dev/) inside Nextra, Fumadocs, Docusaurus MDX, Astro React islands, and Next.js documentation sites.

`<KilnSandbox />` renders clean `data-kilnvm-*` markup on the server during SSR and lazily loads `kilnvm-embed.js` inside `useEffect` in the browser, so server rendering never touches `window` or `document`. On the page, visitors see a terminal card with a **Launch Terminal** button (or auto-booted session) backed by a disposable, non-root (`uid=1000`) `linux/amd64` container with `/workspace` starter files.

## Live Examples & Starter Repo

- Nextra integration guide and live sandbox: https://kilnvm.dev/integrations/nextra
- Embed gallery and live theme customizer: https://kilnvm.dev/examples#embeds
- Cloneable Next.js + Nextra starter repo: https://github.com/kilnvm/nextra-starter

## Quickstart

### 1. Install the package

```bash
npm install kilnvm-react
```

### 2. Render `<KilnSandbox />` and `<KilnRunButton />`

You can test locally right away with `project="demo"`, then swap `"demo"` for your `proj_...` project ID from https://kilnvm.dev/dashboard and whitelist your docs origin under **Allowed Docs Origins**.

```tsx
import { KilnRunButton, KilnSandbox } from "kilnvm-react";

export function QuickstartDemo() {
  return (
    <div>
      <KilnRunButton command="mycli validate config.yaml" target="quickstart">
        Validate Starter Config
      </KilnRunButton>

      <KilnSandbox
        id="quickstart"
        project="proj_your_project_id"
        theme="auto"
        cmd="mycli --version"
        fallbackCmd="npx mycli validate config.yaml"
        files={{
          "config.yaml": "mode: strict\nretries: 3\n",
        }}
        height={400}
      />
    </div>
  );
}
```

`kilnvm-react` (`>=1.0.1`) includes the `"use client";` directive out of the box for Next.js App Router, Nextra, and Fumadocs Server Component pages. If your wrapper passes custom `onClick` handlers or dynamic props, mark that wrapper file `"use client";` as well.

## Props Reference

### `<KilnSandbox />`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `project` | `string` | `"demo"` | KilnVM project ID (`proj_...`) or `"demo"` for the built-in public sandbox. |
| `id` | `string` | Generated | Target identifier used by `<KilnRunButton target="..." />`. |
| `cmd` | `string` | None | Command sent once the PTY shell finishes connecting. |
| `fallbackCmd` | `string` | `cmd` | Command snippet displayed if sandboxes reach capacity. |
| `files` | `Record<string, string>` | None | Map of relative file paths to contents seeded into `/workspace` (up to 64 KiB). |
| `theme` | `"dark" \| "light" \| "midnight" \| "emerald" \| "auto"` | `"dark"` | Terminal card color preset. `"auto"` tracks the host site's color scheme. |
| `height` | `number` | `424` | Terminal card height in pixels (`260` to `900`). |
| `autoboot` | `boolean` | `false` (`true` for `"demo"`) | Boot automatically on scroll (`true`) or wait for **Launch Terminal** (`false`). |
| `accent` | `string` | Theme default | Hex accent override (for example `#f97316`). |
| `bg` | `string` | Theme default | Hex terminal background override. |
| `surface` | `string` | Theme default | Hex header/toolbar background override. |
| `fg` | `string` | Theme default | Hex foreground text color override. |
| `border` | `string` | Theme default | Hex card border color override. |
| `host` | `string` | `"https://kilnvm.dev"` | Custom embed runtime host origin. |
| `className` | `string` | None | CSS class applied to the outer container `<div>`. |
| `style` | `CSSProperties` | None | Inline React styles applied to the outer container `<div>`. |

### `<KilnRunButton />`

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `command` | `string` | `""` | Command sent to the targeted sandbox when clicked. |
| `target` | `string` | First sandbox | Matches the `id` prop on `<KilnSandbox />`. |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | Native HTML button type. |
| `children` | `ReactNode` | `"Run in Terminal"` | Button label or child elements. |
| `onClick` | `MouseEventHandler<HTMLButtonElement>` | None | Optional click handler invoked alongside the command trigger. |
| `className` | `string` | None | CSS class applied to the `<button>`. |
| `style` | `CSSProperties` | None | Inline React styles applied to the `<button>`. |

## Isolation, Fallbacks & Free Tier

- **Isolated Linux containers:** Sessions run as non-root `uid=1000` in `/workspace` with outbound container egress disabled by default (HTTPS allowlists available on Pro up to 2 hostnames and Scale up to 20 hostnames).
- **No dead embed frames:** When concurrent limits or monthly quotas fill up, the card shows a clean copy-command fallback (`fallbackCmd` or `cmd`) so readers can still run the example locally.
- **Free forever plan:** 100 sessions per month, 2 concurrent sandboxes, and 1 custom Dockerfile image with no credit card required ([kilnvm.dev/#pricing](https://kilnvm.dev/#pricing)).

## License

MIT ([LICENSE](https://github.com/kilnvm/sdks/blob/main/LICENSE))
