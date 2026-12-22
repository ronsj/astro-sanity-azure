# Astro + Sanity on Azure

| Folder                       | What it is                                    | Runs on               |
| ---------------------------- | --------------------------------------------- | --------------------- |
| `web` (`pnpm build`)         | Public static site                            | Azure Static Web Apps |
| `web` (`pnpm build:preview`) | Same site, server-rendered, for click-to-edit | Azure App Service     |
| `studio`                     | Sanity Studio                                 | Azure Static Web Apps |

Content is stored in Sanity's cloud (Google Cloud), not on Azure.

The repository is a pnpm workspace. `web` and `studio` are its two packages and share one lockfile. There is no shared code yet; the workspace is there so that generated Sanity types can live in a package both sides import later.

## Run it locally

You need Node 22.23.4 or newer and pnpm. The `.nvmrc` pins Node 24, the version CI and App Service use, so `nvm use` picks it for you. Then run `pnpm --version`. If it prints a version you are done: pnpm switches to the version pinned in `package.json` on its own. If pnpm is missing, install it with `npm install -g pnpm` or the standalone script from <https://pnpm.io/installation>.

1. Create a project at <https://sanity.io/manage> with a **public** `production` dataset.
2. Under **API > Tokens**, create a token with the **Viewer** role.
3. Under **API > CORS origins**, add `http://localhost:3333` and `http://localhost:4321`, both with credentials allowed.
4. Copy `.env.example` to `.env` in `web` and in `studio`, and fill them in.
5. Run `pnpm install` in the repository root, then `pnpm dev` there to start both apps. Or run `pnpm dev` inside `web` or `studio` for one of them.
6. Open <http://localhost:3333>, fill in and publish **Site settings** and **Home page**, and create and publish at least one **Story**. Then open **Presentation** and click some text.

`pnpm dev` in `web` runs in preview mode. The static build fails on purpose if no Site settings document is published, so a mistake in Studio can't blank the live homepage.

## Code quality

Prettier, ESLint and Lefthook are set up at the repository root and cover both `web` and `studio`. Playwright lives in `web` only.

| Command                             | What it does                                                                                  |
| ----------------------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm format` / `pnpm format:check` | Formats, or checks, every file with Prettier (including `.astro`) and sorts Tailwind classes. |
| `pnpm lint`                         | Runs ESLint with the Astro, TypeScript and accessibility rule sets.                           |
| `pnpm test:e2e`                     | Runs the Playwright tests in `web/tests`, including an axe-core accessibility scan.           |

Git hooks are installed by `pnpm install` through Lefthook. The pre-commit hook fixes and formats staged files, and the pre-push hook runs `pnpm check`. Skip them once with `LEFTHOOK=0 git commit`.

The Playwright tests need a browser the first time: `pnpm --filter web exec playwright install chromium`. They run against a dev server already listening on port 4321 if there is one; otherwise they build the public site and serve it, which needs the Sanity variables from `web/.env`.

## Deploy to Azure

### 1. Create the resources

```sh
az group create --name my-site-rg --location westeurope
az deployment group create --resource-group my-site-rg \
  --template-file infra/main.bicep --parameters name=my-site \
  --query properties.outputs
```

It asks for the Viewer token. Note the four outputs. The App Service plan (B1) is billed while it exists.

### 2. Let GitHub deploy the preview server

```sh
APP_ID=$(az ad app create --display-name my-site-github --query appId -o tsv)
az ad sp create --id $APP_ID
az role assignment create --assignee $APP_ID --role "Website Contributor" \
  --scope $(az group show --name my-site-rg --query id -o tsv)
az ad app federated-credential create --id $APP_ID --parameters '{
  "name": "github-main",
  "issuer": "https://token.actions.githubusercontent.com",
  "subject": "repo:YOUR_ORG/YOUR_REPO:ref:refs/heads/main",
  "audiences": ["api://AzureADTokenExchange"]
}'
```

### 3. Add GitHub settings

Under **Settings > Secrets and variables > Actions**.

| Variable                                   | Value                                |
| ------------------------------------------ | ------------------------------------ |
| `SANITY_PROJECT_ID`, `SANITY_DATASET`      | From Sanity                          |
| `STUDIO_URL`, `PREVIEW_URL`                | Outputs `studioUrl` and `previewUrl` |
| `PREVIEW_APP_NAME`                         | Output `previewAppName`              |
| `AZURE_CLIENT_ID`                          | `$APP_ID` from step 2                |
| `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID` | From `az account show`               |

| Secret                | Value                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------- |
| `SITE_DEPLOY_TOKEN`   | `az staticwebapp secrets list --name my-site-site --query properties.apiKey -o tsv`   |
| `STUDIO_DEPLOY_TOKEN` | `az staticwebapp secrets list --name my-site-studio --query properties.apiKey -o tsv` |

### 4. Allow the Azure addresses in Sanity

Add `studioUrl` and `previewUrl` as CORS origins with credentials allowed.

### 5. Push to `main`

All three workflows run. Open `studioUrl` and try **Presentation**.

### 6. Rebuild when someone publishes

Create a fine-grained GitHub token for this repository only, with **Contents: read and write**. Then add a webhook in Sanity under **API > Webhooks**:

| Field      | Value                                                                        |
| ---------- | ---------------------------------------------------------------------------- |
| URL        | `https://api.github.com/repos/YOUR_ORG/YOUR_REPO/dispatches`                 |
| Trigger on | Create, Update, Delete                                                       |
| Filter     | `_type in ["story", "page", "siteSettings", "homePage"]`                     |
| Projection | `{"event_type": "sanity-publish"}`                                           |
| Method     | POST                                                                         |
| Headers    | `Authorization: Bearer YOUR_TOKEN` and `Accept: application/vnd.github+json` |

Leave drafts off. The GitHub token expires, so set a reminder to renew it.

## Good to know

- **Custom domains:** if Studio or the preview gets one, update `STUDIO_URL` or `PREVIEW_URL` and the CORS origins, then rerun the Studio and preview workflows.
- **Preview access:** without a valid Studio session, the preview address shows published content only. Drafts need a short-lived secret that Studio creates. The resulting cookie is signed with a key derived from the read token and lasts 12 hours, so rotating the token signs everyone out of draft mode.
- **Embedding Studio:** the Studio sends `frame-ancestors 'self' https://www.sanity.io`, so it can be shown inside the Sanity dashboard but not framed by other sites. Add origins in `studio/staticwebapp.config.json` if you embed it elsewhere.
- **New content types:** add the schema in `studio/schemaTypes`, a query in `web/src/sanity/queries.ts`, a location in `studio/resolve.ts`, and the type to the webhook filter.
- **Click-to-edit text:** in draft mode, strings carry invisible characters. Use `stegaClean()` before comparing them or using them in attributes.
- **Switching perspective in Studio:** the preview uses the perspective that was active when it opened. Reopen Presentation after changing it.
