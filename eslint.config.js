import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import eslintPluginAstro from 'eslint-plugin-astro';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores([
    '**/dist/',
    '**/.astro/',
    '**/.sanity/',
    'web/playwright-report/',
    'web/test-results/',
  ]),

  // TypeScript and JavaScript in both packages.
  {
    files: ['**/*.{js,mjs,cjs,ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },

  // Astro components, with accessibility rules for their markup.
  eslintPluginAstro.configs.recommended,
  eslintPluginAstro.configs['jsx-a11y-recommended'],

  // Compile-time constants defined in web/astro.config.mjs.
  {
    files: ['web/src/**/*'],
    languageOptions: { globals: { __PREVIEW__: 'readonly', __STUDIO_ORIGIN__: 'readonly' } },
  },

  // Turns off formatting rules so Prettier owns formatting. Keep this last.
  eslintConfigPrettier,
);
