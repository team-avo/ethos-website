/**
 * Moves pages from src/content/pages.json into the CMS.
 *
 *   npm run cms:import-pages                   import the pages listed in MOVED below
 *   CHECK=1 npm run cms:import-pages          for every page: what can't be moved yet
 *
 * Only adds pages the CMS doesn't have, so it never overwrites an editor's work.
 */
import { readFileSync } from 'fs';
import path from 'path';
import { getPayload } from 'payload';
import { editorConfigFactory } from '@payloadcms/richtext-lexical';
import type { RichTextField } from 'payload';
import config from '@payload-config';
import { htmlToSections } from '../../src/cms/import/htmlToSections';

/** Pages that live in the CMS now. Their route in app/(frontend) is gone. */
const MOVED = [
  'the-ethos-difference',
  'interventions',
  'pulse-tms',
  'lifestyle-interventions',
  'substance-abuse-support',
  'mental-health-support',
  'ethos-flagship-program',
  'privacy-policy',
  'terms-and-conditions',
];

/** WordPress had only "Image" as the description of these photos. */
const ALT: Record<string, string> = {
  'image-opt.webp': 'Eight men posing with baseball bats in front of a chain-link fence',
  'image-1-opt.webp': 'A large group of men in front of a lake and snowy mountains',
  'image-15.webp': 'People sitting close together in a circle, talking with their hands',
  'image-16.png':
    'Possible reasons to hold an intervention: excessive alcohol use, prescription drug misuse, illicit drug use, compulsive eating and compulsive gambling',
  'image-18.png':
    'The three main types of intervention: the Johnson Intervention, Invitational Intervention and Family Systemic Intervention',
  'image-19.png': 'Quote: "If you choose to pursue an intervention, thorough preparation is key."',
  'image-21.png':
    'Quote: An intervention is most effective when held in a safe, supportive environment.',
};

const read = (file: string) => JSON.parse(readFileSync(`src/content/${file}`, 'utf8'));
const pages = read('pages.json') as Record<string, { title: string; html: string }>;
const heads = read('heads.json') as Record<string, { title: string; description?: string }>;

const payload = await getPayload({ config });
const sectionsField = payload.collections.pages.config.fields.find(
  (f) => 'name' in f && f.name === 'sections',
);
if (sectionsField?.type !== 'blocks') throw new Error('Pages has no sections.');
const textField = sectionsField.blocks.find((b) => b.slug === 'text')!.fields[0] as RichTextField;
const editor = editorConfigFactory.fromField({ field: textField });

if (process.env.CHECK) {
  for (const [address, page] of Object.entries(pages)) {
    const { sections, unknown } = await htmlToSections(page.html, editor, async () => 0);
    const counts = new Map<string, number>();
    for (const u of unknown) counts.set(u, (counts.get(u) ?? 0) + 1);
    console.log(`\n${address}: ${sections.length} sections${unknown.length ? ', not yet:' : ''}`);
    for (const [u, n] of counts) console.log(`   ${n} x ${u.slice(0, 110)}`);
  }
  process.exit(0);
}

const MIME: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
};

const uploaded = new Map<string, number>();

async function photo(src: string): Promise<number> {
  if (uploaded.has(src)) return uploaded.get(src)!;
  const filename = path.basename(src);
  const ext = path.extname(filename).toLowerCase();
  // Uploads are saved as WebP. image-3.png and image-3.jpeg are different photos, so a
  // converted one keeps its old type in the name: image-3-png.webp.
  const name = ext === '.webp' ? filename : `${path.basename(filename, ext)}-${ext.slice(1)}${ext}`;
  const saved = name.replace(/\.\w+$/, '.webp');
  const { docs } = await payload.find({
    collection: 'media',
    where: { filename: { equals: saved } },
    limit: 1,
    depth: 0,
  });
  if (docs[0]) return docs[0].id;
  const data = readFileSync(path.resolve('public', src.replace(/^\//, '')));
  const doc = await payload.create({
    collection: 'media',
    data: { alt: ALT[filename] ?? '' },
    file: { data, name, mimetype: MIME[ext], size: data.length },
  });
  uploaded.set(src, doc.id);
  return doc.id;
}

for (const address of MOVED) {
  const { totalDocs } = await payload.count({
    collection: 'pages',
    where: { slug: { equals: address } },
  });
  if (totalDocs) {
    console.log(`${address}: already in the CMS`);
    continue;
  }
  const { sections, unknown } = await htmlToSections(pages[address].html, editor, photo);
  if (unknown.length) throw new Error(`${address} can't be moved yet: ${unknown.join(', ')}`);
  const { title, description, ...legacyHead } = heads[`/${address}/`];
  await payload.create({
    collection: 'pages',
    data: {
      title: pages[address].title,
      slug: address,
      sections,
      meta: { title, description },
      legacyHead,
      _status: 'published',
    },
  });
  console.log(`${address}: imported, ${sections.length} sections`);
}
process.exit(0);
