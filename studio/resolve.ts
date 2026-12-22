import {
  defineDocuments,
  defineLocations,
  type PresentationPluginOptions,
} from 'sanity/presentation';

/** Tells the Presentation tool which URL shows each document, and which document each URL shows. */
export const resolve: PresentationPluginOptions['resolve'] = {
  locations: {
    story: defineLocations({
      select: { title: 'title', slug: 'slug.current' },
      resolve: (doc) => ({
        locations: doc?.slug
          ? [{ title: doc.title || 'Untitled', href: `/stories/${doc.slug}` }]
          : [],
      }),
    }),
    siteSettings: defineLocations({
      locations: [{ title: 'Home', href: '/' }],
    }),
    homePage: defineLocations({
      locations: [{ title: 'Home', href: '/' }],
    }),
    page: defineLocations({
      select: { title: 'title', slug: 'slug.current' },
      resolve: (doc) => ({
        locations: doc?.slug ? [{ title: doc.title || 'Untitled', href: `/${doc.slug}` }] : [],
      }),
    }),
  },
  mainDocuments: defineDocuments([
    { route: '/stories/:slug', filter: `_type == "story" && slug.current == $slug` },
    { route: '/', filter: `_type == "homePage"` },
    { route: '/:slug', filter: `_type == "page" && slug.current == $slug` },
  ]),
};
