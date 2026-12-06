# KilnVM Embed SDKs

Client helpers, React components, and documentation framework plugins for running live [KilnVM](https://kilnvm.dev/) Linux terminals directly inside developer documentation.

Instead of asking readers to install binaries or Docker locally just to try your quickstart, KilnVM renders a compact terminal card inside your docs page. Clicking **Launch Terminal** (click-to-run by default so pages stay fast and crawlers never consume quota) boots a disposable, non-root (`uid=1000`) `linux/amd64` container from your Dockerfile or public OCI image, mounts starter files into `/workspace`, and lets visitors click tutorial buttons to execute commands in the live session. If all slots or quotas are full, the embed falls back cleanly to a copyable CLI snippet instead of breaking the layout.

## Try Live Demos (No Signup Required)

- Live Docusaurus embed preview: https://kilnvm.dev/integrations/docusaurus
- Live Nextra embed preview: https://kilnvm.dev/integrations/nextra
- Standalone interactive CLI lab (`trivy`): https://kilnvm.dev/lab/trivy-iac-audit
- Full example gallery and theme customizer: https://kilnvm.dev/examples

## Which Package Should I Use?

| Package / Option | Best For | Install / Setup | Docs & Starter |
| :--- | :--- | :--- | :--- |
| [`docusaurus-plugin-kilnvm`](./docusaurus-plugin-kilnvm) ([npm](https://www.npmjs.com/package/docusaurus-plugin-kilnvm)) | Docusaurus v2 & v3 sites using `.md`/`.mdx` | `npm install docusaurus-plugin-kilnvm` | [Docusaurus Guide](https://kilnvm.dev/integrations/docusaurus) / [`docusaurus-starter`](https://github.com/kilnvm/docusaurus-starter) |
| [`kilnvm-react`](./kilnvm-react) ([npm](https://www.npmjs.com/package/kilnvm-react)) | Nextra, Fumadocs, Next.js, Astro React islands | `npm install kilnvm-react` | [Nextra Guide](https://kilnvm.dev/integrations/nextra) / [`nextra-starter`](https://github.com/kilnvm/nextra-starter) |
| [`kilnvm-embed`](./kilnvm-embed) ([npm](https://www.npmjs.com/package/kilnvm-embed)) | Programmatic DOM control & `/embed` iframe URL builders | `npm install kilnvm-embed` | [Embed API Docs](https://kilnvm.dev/docs) |
| Plain 2-line `<script>` embed | Mintlify, VitePress, MkDocs Material, Starlight, ReadMe | `<script src="https://kilnvm.dev/kilnvm-embed.js" defer></script>` | [Framework Guides](https://kilnvm.dev/integrations) |

## Quick Examples

### 1. Zero-install HTML embed (Mintlify, VitePress, MkDocs, Starlight, plain HTML)

```html
<div
  data-kilnvm-project="demo"
  data-kilnvm-theme="auto"
  data-kilnvm-cmd="uname -a && ls -la"
></div>
<script src="https://kilnvm.dev/kilnvm-embed.js" defer></script>
```

### 2. Docusaurus v2 & v3 plugin

Add `plugins: ["docusaurus-plugin-kilnvm"]` in `docusaurus.config.js`, then embed sandboxes anywhere in `.md` or `.mdx` (client-side route changes are handled automatically):

```mdx
<button
  type="button"
  data-kilnvm-run="cat config.yaml && mycli validate config.yaml"
  data-kilnvm-target="quickstart"
>
  Validate Config
</button>

<div
  data-kilnvm-id="quickstart"
  data-kilnvm-project="proj_your_project_id"
  data-kilnvm-theme="auto"
  data-kilnvm-files={JSON.stringify({ "config.yaml": "mode: strict\n" })}
/>
```

See the full guide in [`docusaurus-plugin-kilnvm`](./docusaurus-plugin-kilnvm).

### 3. React, Nextra & Fumadocs (`kilnvm-react`)

```tsx
import { KilnRunButton, KilnSandbox } from "kilnvm-react";

export function QuickstartDemo() {
  return (
    <>
      <KilnRunButton command="mycli validate config.yaml" target="quickstart">
        Run Validation
      </KilnRunButton>

      <KilnSandbox
        id="quickstart"
        project="proj_your_project_id"
        theme="auto"
        cmd="mycli --version"
        files={{ "config.yaml": "mode: strict\n" }}
      />
    </>
  );
}
```

See all component props in [`kilnvm-react`](./kilnvm-react) or programmatic DOM/iframe helpers in [`kilnvm-embed`](./kilnvm-embed).

## Sync Labs & Container Images from CI

For declarative `kiln.yaml` step-by-step interactive labs and automatic image rebuilds on release tags, see [`kilnvm/sync-action`](https://github.com/kilnvm/sync-action) and zero-config PR previews via [`kilnvm/pr-sandbox-action`](https://github.com/kilnvm/pr-sandbox-action).

## Hosted MCP Server (`dev.kilnvm/devsecops-sandbox`)

KilnVM exposes a Streamable-HTTP MCP server at `https://api.kilnvm.dev/mcp` ([`server.json`](./server.json)):

- `list_toolkits` (free unauthenticated discovery of 30+ preloaded offline CLI toolkits)
- `run_cli_sandbox` (requires `Authorization: Bearer kvm_live_...` key)
- `lint_or_audit_spec` (requires `Authorization: Bearer kvm_live_...` key)

See https://kilnvm.dev/mcp for MCP client configs and API key setup.

## Free Tier & Isolation

- Every session boots in an isolated non-root (`uid=1000`) `linux/amd64` microVM with outbound egress disabled by default (HTTPS allowlists available on Pro up to 2 hostnames and Scale up to 20 hostnames).
- KilnVM's Free forever tier gives solo developers and open-source projects 100 sessions per month, 2 concurrent sandboxes, and 1 custom Dockerfile environment with no credit card required ([kilnvm.dev/#pricing](https://kilnvm.dev/#pricing)).

## License

MIT ([./LICENSE](./LICENSE))
