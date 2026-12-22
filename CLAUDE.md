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
- The static build swaps `@sanity/astro/visual-editing` for an empty stub, so no editor code reaches the public site.
- Publishing calls GitHub `repository_dispatch` from a Sanity webhook, which rebuilds the public site.

## Status
- Tested against a mock Sanity API: both `web` builds, draft-mode enable/disable, page rendering. The Studio build, type checks and Bicep validation pass.
- Not tested: a real Sanity project, clicking to edit in a live Studio, the Azure deployment, the GitHub workflows.

## Open questions
- Is the code on GitHub or Azure DevOps? GitHub was assumed. For Azure DevOps, convert the workflows and the publish trigger.
- Has compliance accepted that content is stored on Google Cloud? Sanity's Content Lake can't be self-hosted.
- Will the dataset be public? The code assumes so. A private one needs a token in the static build.

## Checks
The repo is a pnpm workspace with `web` and `studio` as packages. Install with `pnpm install` at the root; never use npm or yarn.
Run `pnpm check`, `pnpm build` and `pnpm build:preview` at the root after changes. The static `web` build needs a reachable Sanity project; the other commands work with placeholder env values.
Never put the Sanity read token in a `PUBLIC_` variable or commit a `.env` file.
