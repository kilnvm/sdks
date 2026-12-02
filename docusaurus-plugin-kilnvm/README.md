# docusaurus-plugin-kilnvm

Zero-config Docusaurus v2 and v3 plugin that injects [KilnVM](https://kilnvm.dev/) live Linux terminal embed support across your documentation pages.

## Install

```bash
npm install docusaurus-plugin-kilnvm
```

## Configure

```js
// docusaurus.config.js
export default {
  plugins: ["docusaurus-plugin-kilnvm"],
};
```

Then mount sandboxes anywhere in `.md` or `.mdx` files:

```mdx
<div
  data-kilnvm-project="proj_your_project_id"
  data-kilnvm-theme="auto"
  data-kilnvm-cmd="mycli --help"
/>
```

Docs: https://kilnvm.dev/integrations/docusaurus
