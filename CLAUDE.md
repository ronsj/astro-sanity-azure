# Project context

Astro site with Sanity as the CMS, hosted on Azure. Setup and deployment steps are in README.md.

## Fixed requirements

- Public site is static Astro on Azure Static Web Apps.
- Sanity is mandatory. Editors need click-to-edit (the Presentation tool).
- Everything we deploy must run on Azure.

## Decisions and why

- `web` has two builds from one codebase, switched by `PREVIEW=true` in `web/astro.config.mjs`. Click-to-edit needs server rendering, so the static build can't provide it.
- Preview runs on App Service with `@astrojs/node`, not Azure Functions. The only Astro adapter found for Static Web Apps was experimental and limited to `/api` routes.
- Studio is a static app, so it has its own Static Web App.
- Images are downloaded at build time so visitors never contact Sanity's CDN. The preview uses the CDN directly.
- The static build swaps `@sanity/astro/visual-editing` for an empty stub, so no editor code reaches the public site. The preview build swaps it for `web/src/preview/VisualEditing.astro`, a React island, because only the React version of the integration's component applies drag-to-reorder drops from Presentation.
- Publishing calls GitHub `repository_dispatch` from a Sanity webhook, which rebuilds the public site.
- The design (MyTravelBlog) lives as Tailwind tokens in `web/src/styles/global.css` (`@theme`: colours, type scale, spacing, measures). Components are split into `web/src/components/ui` (small reusable pieces) and `web/src/components/sections` (page regions). Fonts come from Google Fonts through Astro's Fontsource provider in `web/astro.config.mjs`, so they are bundled at build time and visitors never contact Google.
- Content types: `siteSettings` and `homePage` (singletons; the homepage is a `sections` array that editors reorder in Studio or by dragging in Presentation, rendered by `web/src/components/sections/HomeSections.astro`), `story` (served at `/stories/[slug]`, newest first on the homepage) and `page` (served at `/[slug]`). The static build fails if no Site settings document is published.

## Status

- Tested locally against a real Sanity project (December 2026): both `web` builds, draft-mode enable/disable, page rendering, and click-to-edit from the Presentation tool with `pnpm dev`. The Studio build, type checks and Bicep validation pass.
- The GitHub workflows run on push and their pnpm install and build steps pass. Their deploy steps have not run, because the Azure resources and the repository variables and secrets are not set up yet.
- Not tested: the Azure deployment itself.

## Open questions

- Is the code on GitHub or Azure DevOps? GitHub was assumed. For Azure DevOps, convert the workflows and the publish trigger.
- Has compliance accepted that content is stored on Google Cloud? Sanity's Content Lake can't be self-hosted.
- Will the dataset be public? The code assumes so. A private one needs a token in the static build.

## Checks

The repo is a pnpm workspace with `web` and `studio` as packages. Install with `pnpm install` at the root; never use npm or yarn.
Run `pnpm check`, `pnpm build` and `pnpm build:preview` at the root after changes. The static `web` build needs a reachable Sanity project; the other commands work with placeholder env values.
Also run `pnpm lint` and `pnpm format:check`; Lefthook runs them on commit. `pnpm test:e2e` runs the Playwright and axe-core tests in `web/tests` against a running dev server or a fresh static build.
Never put the Sanity read token in a `PUBLIC_` variable or commit a `.env` file.
