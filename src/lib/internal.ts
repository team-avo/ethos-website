import { timingSafeEqual } from 'crypto';

/**
 * True for requests the server makes to itself (deploy/server.mjs): it starts the
 * website with a random INTERNAL_TOKEN that never leaves the container. Where that
 * isn't set (development, Vercel), nothing matches.
 */
export function isInternalRequest(headers: Headers): boolean {
  const expected = process.env.INTERNAL_TOKEN;
  const given = headers.get('x-internal-token');
  if (!expected || !given || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}
