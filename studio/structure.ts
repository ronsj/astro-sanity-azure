import type { StructureResolver } from 'sanity/structure';

/** Singletons (Site settings, Home page) open one fixed document instead of a list. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Site settings')
        .id('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
      S.listItem()
        .title('Home page')
        .id('homePage')
        .child(S.document().schemaType('homePage').documentId('homePage')),
      S.divider(),
      S.documentTypeListItem('story').title('Stories'),
      S.documentTypeListItem('page').title('Pages'),
    ]);
