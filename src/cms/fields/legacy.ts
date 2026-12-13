import type { Field } from 'payload';

/*
  Fields that carry content imported from WordPress unchanged, so migrated items
  render pixel-identical to the live site. Editors don't need them: they sit in a
  collapsed "Imported from WordPress" group. New items leave them empty.
*/

/** The WordPress image exactly as the live site renders it (src, srcSet, sizes, alt...). */
export function legacyImageField(name: string, label: string): Field {
  return {
    name,
    type: 'json',
    label,
    admin: {
      description:
        'Image from the old WordPress site. Used only when no image is chosen above.',
    },
  };
}

/** Per-item CSS that WordPress printed for this content (block styles). */
export const legacyCssField: Field = {
  name: 'legacyCss',
  type: 'code',
  label: 'Imported CSS',
  admin: {
    language: 'css',
    description: 'Styles carried over from WordPress for this item. Leave as is.',
  },
};

export function legacyGroup(fields: Field[]): Field {
  return {
    type: 'collapsible',
    label: 'Imported from WordPress',
    admin: { initCollapsed: true },
    fields,
  };
}
