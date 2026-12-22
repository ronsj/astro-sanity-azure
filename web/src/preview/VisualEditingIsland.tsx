import { VisualEditingComponent } from '@sanity/astro/visual-editing/component';

/**
 * The React version of the integration's VisualEditing. Only this version
 * applies drag-to-reorder drops from Presentation to the document; the plain
 * Astro component shows the drag handles but never patches anything.
 */
export default function VisualEditingIsland() {
  return <VisualEditingComponent />;
}
