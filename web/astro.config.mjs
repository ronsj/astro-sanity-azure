import { fileURLToPath } from 'node:url';
import node from '@astrojs/node';
import react from '@astrojs/react';
import sanity from '@sanity/astro';
import { defineConfig, envField, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

// One codebase, two builds:
//   pnpm build          -> static files for Azure Static Web Apps (public site)
//   pnpm build:preview  -> Node server for Azure App Service (click-to-edit)
const isPreview = process.env.PREVIEW === 'true';

const env = { ...loadEnv('', process.cwd(), ''), ...process.env };
const projectId = env.PUBLIC_SANITY_PROJECT_ID;
const dataset = env.PUBLIC_SANITY_DATASET;
const studioUrl = env.STUDIO_URL || 'http://localhost:3333';
if (!projectId || !dataset) {
  throw new Error('Set PUBLIC_SANITY_PROJECT_ID and PUBLIC_SANITY_DATASET (see .env.example).');
}

/** Adds the draft-mode endpoints to the preview build only. */
const draftModeRoutes = {
  name: 'draft-mode-routes',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      for (const action of ['enable', 'disable']) {
        injectRoute({
          pattern: `/api/draft-mode/${action}`,
          entrypoint: new URL(`./src/preview/${action}.ts`, import.meta.url),
        });
      }
    },
  },
};

export default defineConfig({
  output: isPreview ? 'server' : 'static',
  devToolbar: { enabled: false },
  adapter: isPreview ? node({ mode: 'standalone' }) : undefined,
  integrations: [
    sanity({
      projectId,
      dataset,
      apiVersion: '2026-03-01',
      useCdn: false, // builds run right after publishing, so never read a stale cache
      stega: { studioUrl },
    }),
    // React renders the visual-editing island, which is only part of the preview build.
    ...(isPreview ? [draftModeRoutes, react()] : []),
  ],
  // Lets the static build download images so visitors get them from Azure.
  image: { remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }] },
  // Google Fonts via Fontsource, downloaded at build time so visitors never contact Google.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Hedvig Letters Serif',
      cssVariable: '--font-hedvig-letters-serif',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Schibsted Grotesk',
      cssVariable: '--font-schibsted-grotesk',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Helvetica Neue', 'Arial', 'sans-serif'],
    },
  ],
  env: {
    schema: {
      // Read when the server runs, so it is never written into the build.
      SANITY_API_READ_TOKEN: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
      }),
    },
  },
  vite: {
    // Pre-bundle the overlays. Served raw, their CommonJS import of react/compiler-runtime
    // fails in dev: Presentation reports "Unable to connect to visual editing", and the
    // React island fails to hydrate with "does not provide an export named 'c'".
    optimizeDeps: {
      include: [
        '@sanity/astro > @sanity/visual-editing/enable-visual-editing',
        '@sanity/astro > @sanity/visual-editing/react',
      ],
    },
    define: {
      __PREVIEW__: JSON.stringify(isPreview),
      __STUDIO_ORIGIN__: JSON.stringify(new URL(studioUrl).origin),
    },
    // The preview swaps the integration's VisualEditing for the React island, which is
    // the only version that applies drag-to-reorder. The static build swaps it for a
    // stub, so no editor code reaches the public site. The exact-match regex leaves
    // the integration's own subpath imports alone.
    resolve: {
      alias: [
        {
          find: /^@sanity\/astro\/visual-editing$/,
          replacement: fileURLToPath(
            new URL(
              isPreview ? './src/preview/visual-editing.ts' : './src/preview/no-visual-editing.ts',
              import.meta.url,
            ),
          ),
        },
      ],
    },
    // Bundle dependencies so App Service only needs the dist folder.
    ssr:
      isPreview && process.argv.includes('build') ? { noExternal: true, external: ['sharp'] } : {},
    plugins: [tailwindcss()],
  },
});
