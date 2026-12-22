import type { PortableTextBlock } from '@portabletext/types';
import type { SanityImageSource } from '@sanity/image-url';
import { defineQuery } from 'groq';

export type ImageValue = SanityImageSource & { alt?: string };

export interface Page {
  title: string;
  slug: string;
  heading?: string;
  intro?: string;
  heroImage?: ImageValue;
  body?: PortableTextBlock[];
}

/** The page with this slug is served at "/". */
export const HOME_SLUG = 'home';

export const pageQuery = defineQuery(`*[_type == "page" && slug.current == $slug][0]{
  title, "slug": slug.current, heading, intro, heroImage, body
}`);

export const pageSlugsQuery = defineQuery(
  `*[_type == "page" && defined(slug.current) && slug.current != $home].slug.current`,
);
