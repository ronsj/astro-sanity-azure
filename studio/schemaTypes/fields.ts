import { defineField, type SlugRule } from 'sanity';

export const alt = defineField({ name: 'alt', title: 'Alternative text', type: 'string' });

export const slugValidation = (rule: SlugRule) =>
  rule
    .required()
    .custom((slug) =>
      !slug?.current || /^[a-z0-9-]+$/.test(slug.current)
        ? true
        : 'Use only lowercase letters, numbers and hyphens.',
    );
