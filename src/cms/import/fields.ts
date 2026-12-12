import type { Field, RichTextField, SanitizedConfig } from 'payload';
import { editorConfigFactory } from '@payloadcms/richtext-lexical';

function findField(fields: Field[], name: string): Field | undefined {
  for (const f of fields) {
    if ('name' in f && f.name === name) return f;
    const nested =
      'fields' in f ? f.fields : 'tabs' in f ? f.tabs.flatMap((t) => t.fields) : undefined;
    const hit = nested ? findField(nested as Field[], name) : undefined;
    if (hit) return hit;
  }
}

/** The exact editor config of a collection's rich-text field (for HTML -> rich text). */
export function editorConfigFor(config: SanitizedConfig, collection: string, field: string) {
  const coll = config.collections.find((c) => c.slug === collection);
  const f = coll && findField(coll.fields, field);
  if (!f || f.type !== 'richText') throw new Error(`No rich text field ${collection}.${field}`);
  return editorConfigFactory.fromField({ field: f as RichTextField });
}
