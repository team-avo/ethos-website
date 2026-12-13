import type { Field } from 'payload';

/** "Finding a Therapist: What Families…" -> "finding-a-therapist-what-families" */
export function toSlug(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * URL slug, filled from `from` when left empty. It becomes part of the public URL,
 * so changing it on a published item breaks old links unless a redirect is added.
 */
export function slugField(from = 'title'): Field {
  return {
    name: 'slug',
    type: 'text',
    required: true,
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description:
        'Part of the page address. Changing it on a published item breaks existing links.',
    },
    hooks: {
      beforeValidate: [
        ({ value, data }) => {
          const source = typeof value === 'string' && value.trim() ? value : data?.[from];
          return typeof source === 'string' ? toSlug(source) : value;
        },
      ],
    },
  };
}
