import { defineLocations, type PresentationPluginOptions } from 'sanity/presentation';

/** Tells the Presentation tool which URL shows each document. */
export const resolve: PresentationPluginOptions['resolve'] = {
  locations: {
    page: defineLocations({
      select: { title: 'title', slug: 'slug.current' },
      resolve: (doc) => ({
        locations: doc?.slug
          ? [{ title: doc.title || 'Untitled', href: doc.slug === 'home' ? '/' : `/${doc.slug}` }]
          : [],
      }),
    }),
  },
};
