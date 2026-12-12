import type { Media } from '@/payload-types';
import type { LiveImage } from '@/lib/pages';

/**
 * An image chosen in the CMS, as <img> attributes with a responsive srcset built from
 * the sizes Payload generates (see src/cms/collections/Media.ts).
 */
export function mediaImage(
  media: Media | number | null | undefined,
  attrs: Partial<LiveImage> = {},
): LiveImage | null {
  if (!media || typeof media === 'number' || !media.url) return null;
  const variants = [
    ...Object.values(media.sizes ?? {}).filter((s) => s?.url && s.width),
    { url: media.url, width: media.width },
  ] as { url: string; width: number }[];
  const srcSet = [...new Map(variants.map((v) => [v.width, v])).values()]
    .sort((a, b) => a.width - b.width)
    .map((v) => `${v.url} ${v.width}w`)
    .join(', ');
  return {
    src: media.url,
    width: media.width ?? undefined,
    height: media.height ?? undefined,
    alt: media.alt,
    srcSet,
    decoding: 'async',
    ...attrs,
  };
}

/** A WordPress image kept in an "Imported" JSON field, or null. */
export function legacyImage(value: unknown): LiveImage | null {
  return value && typeof value === 'object' && 'src' in value ? (value as LiveImage) : null;
}
