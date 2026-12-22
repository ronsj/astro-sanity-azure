import { defineArrayMember, defineField, defineType } from 'sanity';
import { alt, slugValidation } from './fields';

const caption = defineField({ name: 'caption', type: 'string' });

export const story = defineType({
  name: 'story',
  title: 'Story',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title' },
      validation: slugValidation,
    }),
    defineField({
      name: 'place',
      type: 'string',
      description: 'Where the story happened, for example "Lisbon, Portugal".',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'startDate', type: 'date', validation: (rule) => rule.required() }),
    defineField({
      name: 'endDate',
      type: 'date',
      validation: (rule) =>
        rule.required().custom((endDate, context) => {
          const startDate = context.document?.startDate;
          // Dates are YYYY-MM-DD strings, so they sort as text.
          return endDate && typeof startDate === 'string' && endDate < startDate
            ? 'The end date cannot be before the start date.'
            : true;
        }),
    }),
    defineField({
      name: 'intro',
      type: 'text',
      rows: 3,
      description: 'Two sentences that set the scene. Shown on the homepage for the latest story.',
    }),
    defineField({
      name: 'coverImage',
      type: 'image',
      options: { hotspot: true },
      fields: [alt],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'body',
      type: 'array',
      description:
        'Put two images next to each other to show them side by side; a single image becomes a panorama.',
      of: [
        defineArrayMember({ type: 'block' }),
        defineArrayMember({ type: 'image', options: { hotspot: true }, fields: [alt, caption] }),
      ],
    }),
  ],
  orderings: [
    {
      name: 'startDateDesc',
      title: 'Newest first',
      by: [{ field: 'startDate', direction: 'desc' }],
    },
  ],
  preview: { select: { title: 'title', subtitle: 'place', media: 'coverImage' } },
});
