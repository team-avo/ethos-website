import { createServerFeature } from '@payloadcms/richtext-lexical';

/** Triple-click selects one paragraph or heading, and typing replaces only that. */
export const TripleClickFeature = createServerFeature({
  key: 'tripleClick',
  feature: {
    ClientFeature: '@/cms/editor/tripleClick.client#TripleClickFeatureClient',
  },
});
