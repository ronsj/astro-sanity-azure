import { defineArrayMember, defineField, defineType } from 'sanity';

export const featuredStory = defineType({
  name: 'featuredStory',
  title: 'Featured story',
  type: 'object',
  fields: [
    defineField({
      name: 'story',
      type: 'reference',
      to: [{ type: 'story' }],
      description: 'Leave empty to show the newest story.',
    }),
    defineField({
      name: 'linkLabel',
      type: 'string',
      description: 'Text of the link under the intro.',
      initialValue: 'Read the story',
    }),
  ],
  preview: {
    select: { storyTitle: 'story.title' },
    prepare: ({ storyTitle }) => ({
      title: 'Featured story',
      subtitle: storyTitle ?? 'Newest story',
    }),
  },
});

export const storyGrid = defineType({
  name: 'storyGrid',
  title: 'Story grid',
  type: 'object',
  fields: [
    defineField({
      name: 'heading',
      type: 'string',
      initialValue: 'Earlier stories',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'stories',
      type: 'array',
      description: 'Leave empty to show every story except the featured one, newest first.',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'story' }] })],
    }),
    defineField({
      name: 'limit',
      type: 'number',
      description: 'Most stories to show. Leave empty for no limit.',
      validation: (rule) => rule.integer().positive(),
    }),
  ],
  preview: {
    select: { heading: 'heading', stories: 'stories' },
    prepare: ({ heading, stories }) => ({
      title: heading ?? 'Story grid',
      subtitle: stories?.length ? `${stories.length} chosen` : 'All stories',
    }),
  },
});

export const about = defineType({
  name: 'about',
  title: 'About',
  type: 'object',
  description: 'The text, portrait and email come from Site settings.',
  fields: [
    defineField({
      name: 'heading',
      type: 'string',
      initialValue: 'About',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { prepare: () => ({ title: 'About' }) },
});

export const homePage = defineType({
  name: 'homePage',
  title: 'Home page',
  type: 'document',
  fields: [
    defineField({
      name: 'sections',
      type: 'array',
      description: 'Drag to reorder. Sections can also be dragged in the Presentation preview.',
      of: [
        defineArrayMember({ type: 'featuredStory' }),
        defineArrayMember({ type: 'storyGrid' }),
        defineArrayMember({ type: 'about' }),
      ],
    }),
  ],
  initialValue: {
    sections: [
      { _type: 'featuredStory', _key: 'featured', linkLabel: 'Read the story' },
      { _type: 'storyGrid', _key: 'grid', heading: 'Earlier stories' },
      { _type: 'about', _key: 'about', heading: 'About' },
    ],
  },
  preview: { prepare: () => ({ title: 'Home page' }) },
});
