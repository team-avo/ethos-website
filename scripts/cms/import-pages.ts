/**
 * Moves pages from src/content/pages.json into the CMS.
 *
 *   npm run cms:import-pages                   import the pages listed in MOVED below
 *   CHECK=1 npm run cms:import-pages          for every page: what can't be moved yet
 *
 * Only adds pages the CMS doesn't have, so it never overwrites an editor's work.
 */
import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';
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
  'a-parents-guide-to-addiction',
  'long-term-recovery-guide',
  'sober-living-guide',
  'ethos-independent-living',
  'ethos-recovery-apartments',
  'meet-our-team',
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
  // Long-Term Recovery Guide
  'image-14.png':
    'Illustration of a person with a tangled line inside their head, holding a pill bottle',
  'image-13.webp':
    'Pie chart, reasons for not receiving substance use treatment in 2019: not ready to stop using 39.9%, not knowing where to go 23.8%, no health care coverage or unable to afford it 20.9%, others 15.4%',
  '65de030054006e450b0c755a_Rectangle-123-18.png':
    'Quote: By one year, most people feel confident that they can achieve their goals without substance use.',
  'image-11-1024x619.png':
    'Long-term recovery timeline. One day: withdrawal symptoms, intense cravings, self-doubt. One month: working through a treatment program, possible PAWS, removing relationships with negative people. One year: feelings of confidence, continuing with support groups, transitioning out of sober living facilities.',
  'image-10.png':
    'Quote: Focusing on healthy habits and constructive programs can encourage long-term sobriety while helping to avoid relapse.',
  'image-9.png':
    'Quote: Anyone wanting to get sober and stay sober needs to have the drive to do it and have a long-term addiction recovery plan.',
  'image-8-1024x433.png':
    'Contact us to achieve a healthy, productive lifestyle as a contributing member of society.',
  // Sober Living Guide
  'image-4.png':
    '60.1% of individuals ages 12 and older use at least one substance (like tobacco, alcohol, or an illicit drug). Source: National Survey on Drug Use and Health',
  'image-5.png': 'Quote: An average stay at a sober living house is 166 to 254 days.',
  'image-3.png':
    'Quote: Sober living houses can foster peer encouragement, camaraderie, character development, and accountability in residents.',
  'image-2.png':
    'Relapse rates: less than 1 year abstinent, relapse two-thirds of the time; 1 year abstinent, less than 50% of the time; 5 years abstinent, 15% of the time. Source: Psychology Today',
  'image-6.png':
    'Quote: Being away from the environment that initially drove an addiction can help individuals avoid relapse.',
  // Ethos Independent Living
  '6844a266d33a94867656103e_GradHouse_Finals-04.avif':
    'Kitchen with a large island, bar stools and stainless steel appliances',
  '6844a266ea8632b4d9c6930e_GradHouse_Finals-02-1024x1024.avif':
    'Bedroom with a made bed, wooden dresser and hardwood floor',
  '6844a266d33a94867656103e_GradHouse_Finals-04-1024x1024.avif':
    'Kitchen with a large island, bar stools and stainless steel appliances',
  '6844a266f2d2d0490779e442_IMG_7959-1024x1024.avif':
    'Front of a white stucco house with a wooden door',
  '6844a266cc2a422b96186cab_GradHouse_Finals-07-1024x1024.avif':
    'Living room with sofas, a brick fireplace and a wall-mounted TV',
  // Ethos Recovery Apartments
  'image.jpeg': 'Bathroom with a glass shower and marble tiles',
  'image-1.jpeg': 'Kitchen with grey cabinets, a gas stove and stainless steel appliances',
  'image-4.jpeg': 'Living room with a dark sofa and a wooden coffee table',
  'image-3.jpeg': 'Living room with a green accent wall, a TV and a dining table',
  'image-2.jpeg': 'Lounge with a sectional sofa, a green accent wall and a wall-mounted TV',
  // Meet Our Team gallery
  '65bce1a4266d60cb795c8e20_IMG_3926-1024x683.jpg': 'Bedroom with bunk beds and a wooden wardrobe',
  'sober-living-images-1.webp':
    'A man in ski goggles and a face mask giving a peace sign on the slopes',
  'sober-living-images-7.webp': 'A group of men relaxing in a natural hot spring at sunset',
  '65bce1a4545f1cca48020358_IMG_3923-1024x683.jpg':
    'Home gym with a squat rack and surfboards on the wall',
  '65ca71b8ebbc2a47e4896396_IMG_9683-1024x683.jpeg': 'Two men hugging and smiling outdoors',
  '65bce1a3a3f16c783578af10_House-1-1-1024x682-1.jpg': 'A large two-story house with a tiled roof',
  'sober-living-images-8.webp': 'Bathroom with double sinks and a bathtub',
  'sober-living-images-3.webp': 'Surfers in the ocean at sunset',
  '6596e01a5d4ba04c73aa36a8_The-Ethos-Difference-side-image.png':
    'Two men walking on the beach, one carrying a surfboard',
};

const read = (file: string) => JSON.parse(readFileSync(`src/content/${file}`, 'utf8'));
const pages = read('pages.json') as Record<
  string,
  { title: string; html: string; thumb: { src?: string; alt?: string } | null }
>;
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
  '.avif': 'image/avif',
};

const uploaded = new Map<string, number>();

/** WordPress's description, unless it's filler like "Image" or "65bce1a4... IMG". */
function usefulAlt(alt?: string | null): string {
  const text = alt?.trim() ?? '';
  return !text || /^image$/i.test(text) || /[0-9a-f]{16}/i.test(text) ? '' : text;
}

async function photo(src: string, wordpressAlt?: string | null): Promise<number> {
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
    data: { alt: ALT[filename] ?? usefulAlt(wordpressAlt) },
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
  const { thumb } = pages[address];
  await payload.create({
    collection: 'pages',
    data: {
      title: pages[address].title,
      slug: address,
      sections,
      featuredPhoto: thumb ? await photo(thumb.src as string, thumb.alt) : undefined,
      meta: { title, description },
      legacyHead,
      _status: 'published',
    },
  });
  console.log(`${address}: imported, ${sections.length} sections`);
}

// The short introductions WordPress showed under each name on Meet Our Team. Only fills
// a summary that's still empty, so an editor's own is never replaced.
if (MOVED.includes('meet-our-team')) {
  const list = new JSDOM(pages['meet-our-team'].html).window.document;
  for (const item of Array.from(list.querySelectorAll('.team_member'))) {
    const slug = item.querySelector('a.wp-block-read-more')?.getAttribute('href')?.split('/')[2];
    const summary = item.querySelector('.wp-block-post-excerpt__excerpt')?.textContent?.trim();
    if (!slug || !summary) continue;
    const { docs } = await payload.find({
      collection: 'team',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    });
    const member = docs[0];
    if (!member || member.summary) continue;
    await payload.update({ collection: 'team', id: member.id, data: { summary } });
    console.log(`team/${slug}: summary added`);
  }
}
process.exit(0);
