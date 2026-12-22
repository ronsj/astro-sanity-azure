import type { PortableTextBlock } from '@portabletext/types';
import type { SanityImageSource } from '@sanity/image-url';
import { defineQuery } from 'groq';

export type ImageValue = SanityImageSource & { alt?: string };
export type CaptionedImage = ImageValue & { caption?: string };

export interface SiteSettings {
  title: string;
  authorName: string;
  about?: string;
  email?: string;
  portrait?: ImageValue;
}

export interface StorySummary {
  title: string;
  slug: string;
  place: string;
  startDate: string;
  endDate: string;
  intro?: string;
  coverImage: ImageValue;
}

export interface Story extends StorySummary {
  body?: PortableTextBlock[];
  /** The story before this one, by start date. */
  next: StorySummary | null;
}

/** A section of the homepage, from the `homePage` document's sections array. */
export interface FeaturedStoryBlock {
  _key: string;
  _type: 'featuredStory';
  linkLabel?: string;
  /** The chosen story, or null to show the newest one. */
  story: StorySummary | null;
}

export interface StoryGridBlock {
  _key: string;
  _type: 'storyGrid';
  heading?: string;
  limit?: number;
  /** Hand-picked stories, or null to show every story except the featured one. */
  stories: StorySummary[] | null;
}

export interface AboutBlock {
  _key: string;
  _type: 'about';
  heading?: string;
}

export type HomeSection = FeaturedStoryBlock | StoryGridBlock | AboutBlock;

export interface HomePage {
  _id: string;
  _type: 'homePage';
  sections: HomeSection[] | null;
}

export interface Page {
  title: string;
  slug: string;
  heading?: string;
  intro?: string;
  heroImage?: ImageValue;
  body?: PortableTextBlock[];
}

export const siteSettingsQuery = defineQuery(`*[_type == "siteSettings"][0]{
  title, authorName, about, email, portrait
}`);

export const homePageQuery = defineQuery(`*[_type == "homePage"][0]{
  _id, _type,
  sections[]{
    _key, _type, linkLabel, heading, limit,
    story->{ title, "slug": slug.current, place, startDate, endDate, intro, coverImage },
    stories[]->{ title, "slug": slug.current, place, startDate, endDate, intro, coverImage }
  }
}`);

/** Newest first. The first result is the featured story on the homepage. */
export const storiesQuery = defineQuery(`*[_type == "story" && defined(slug.current)]
  | order(startDate desc){
  title, "slug": slug.current, place, startDate, endDate, intro, coverImage
}`);

export const storyQuery = defineQuery(`*[_type == "story" && slug.current == $slug][0]{
  title, "slug": slug.current, place, startDate, endDate, intro, coverImage, body,
  "next": *[_type == "story" && defined(slug.current) && startDate < ^.startDate]
    | order(startDate desc)[0]{
    title, "slug": slug.current, place, startDate, endDate, intro, coverImage
  }
}`);

export const storySlugsQuery = defineQuery(
  `*[_type == "story" && defined(slug.current)].slug.current`,
);

export const pageQuery = defineQuery(`*[_type == "page" && slug.current == $slug][0]{
  title, "slug": slug.current, heading, intro, heroImage, body
}`);

export const pageSlugsQuery = defineQuery(
  `*[_type == "page" && defined(slug.current)].slug.current`,
);
