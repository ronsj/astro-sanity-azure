import { defineField, defineType } from 'sanity';
import { alt } from './fields';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: 'The site name shown in the header.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'authorName',
      type: 'string',
      description: 'Used in the footer: "Words and photos by …".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'about',
      type: 'text',
      rows: 3,
      description: 'One or two sentences about you, shown on the homepage.',
    }),
    defineField({ name: 'email', type: 'string', validation: (rule) => rule.email() }),
    defineField({ name: 'portrait', type: 'image', options: { hotspot: true }, fields: [alt] }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});
