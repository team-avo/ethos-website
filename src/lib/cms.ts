import { getPayload } from 'payload';
import config from '@payload-config';

/** Payload's Local API (direct database access, no HTTP). Payload caches the instance. */
export const cms = () => getPayload({ config });
