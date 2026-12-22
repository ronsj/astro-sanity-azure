/** @type {import("prettier").Config} */
export default {
  printWidth: 100,
  singleQuote: true,
  // The Tailwind plugin sorts class names and must stay last in this list.
  // It is pinned to an insiders build: the last tagged release (0.8.1) predates
  // prettier-plugin-astro v1 and silently skips .astro files. Move to the next
  // tagged release above 0.8.1 once one exists.
  plugins: ['prettier-plugin-astro', 'prettier-plugin-tailwindcss'],
  // Tailwind 4 is configured in CSS, so point the plugin at the stylesheet with @import 'tailwindcss'.
  tailwindStylesheet: './web/src/styles/global.css',
  overrides: [
    {
      files: '*.astro',
      options: { parser: 'astro' },
    },
  ],
};
