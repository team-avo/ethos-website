import type { Media } from '@/payload-types';
import type { LiveImage } from '@/lib/pages';

/** What queries must load of an image. Without `filename`, Payload leaves `url` empty. */
export const mediaFields = {
  url: true,
  filename: true,
  alt: true,
  width: true,
  height: true,
  sizes: true,
} as const;

/** Payload adds a trailing slash to file URLs, which costs visitors a redirect per image. */
export const mediaURL = (url: string): string => url.replace(/\/$/, '');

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
    .map((v) => `${mediaURL(v.url)} ${v.width}w`)
    .join(', ');
  return {
    src: mediaURL(media.url),
    width: media.width ?? undefined,
    height: media.height ?? undefined,
    alt: media.alt,
    srcSet,
    decoding: 'async',
    ...attrs,
  };
}

/** The address of a CMS image for a small card: the medium size if there is one. */
export function cardImage(media: Media | number): string | undefined {
  if (typeof media === 'number') return undefined;
  const url = media.sizes?.medium?.url ?? media.url;
  return url ? mediaURL(url) : undefined;
}

/** A WordPress image kept in an "Imported" JSON field, or null. */
export function legacyImage(value: unknown): LiveImage | null {
  return value && typeof value === 'object' && 'src' in value ? (value as LiveImage) : null;
}
