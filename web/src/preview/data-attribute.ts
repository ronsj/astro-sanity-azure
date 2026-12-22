import { createDataAttribute } from '@sanity/visual-editing/create-data-attribute';
import { sanityClient } from 'sanity:client';

/**
 * The `data-sanity` attribute that lets Presentation overlay, click to edit and
 * drag to reorder an element. Only the preview build emits it.
 */
export function dataAttribute(id: string, type: string, path: string): string | undefined {
  if (!__PREVIEW__) return undefined;
  const { projectId, dataset } = sanityClient.config();
  return createDataAttribute({
    id,
    type,
    path,
    projectId,
    dataset,
    baseUrl: __STUDIO_ORIGIN__,
  }).toString();
}
