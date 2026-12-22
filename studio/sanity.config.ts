import { defineConfig } from 'sanity';
import { presentationTool } from 'sanity/presentation';
import { structureTool } from 'sanity/structure';
import { resolve } from './resolve';
import { schemaTypes } from './schemaTypes';
import { structure } from './structure';

// Sanity replaces these at build time, so write each name out in full.
const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET;
if (!projectId || !dataset) {
  throw new Error('Set SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET (see .env.example).');
}

export default defineConfig({
  name: 'default',
  title: 'Website',
  projectId,
  dataset,
  plugins: [
    presentationTool({
      resolve,
      previewUrl: {
        initial: process.env.SANITY_STUDIO_PREVIEW_URL || 'http://localhost:4321',
        previewMode: { enable: '/api/draft-mode/enable' },
      },
    }),
    structureTool({ structure }),
  ],
  schema: { types: schemaTypes },
  document: {
    // Site settings is a singleton: it can't be created again, removed or copied.
    newDocumentOptions: (options, { creationContext }) =>
      creationContext.type === 'global'
        ? options.filter((option) => option.templateId !== 'siteSettings')
        : options,
    actions: (actions, { schemaType }) =>
      schemaType === 'siteSettings'
        ? actions.filter(
            ({ action }) => !['unpublish', 'delete', 'duplicate'].includes(action ?? ''),
          )
        : actions,
  },
});
