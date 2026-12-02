# kilnvm-react

SSR-safe React components for embedding [KilnVM](https://kilnvm.dev/) live Linux terminal sandboxes in Nextra, Fumadocs, Docusaurus, and Next.js documentation.

## Install

```bash
npm install kilnvm-react
```

## Usage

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

Docs: https://kilnvm.dev/docs
