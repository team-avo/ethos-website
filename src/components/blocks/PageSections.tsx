import { Fragment, type CSSProperties, type ReactNode } from 'react';
import type { Page } from '@/payload-types';
import { videoEmbed } from '@/cms/video';
import { mediaImage } from '@/lib/images';
import { richTextToHTML } from '@/lib/richtext-html';
import { teamCards } from '@/lib/team';

/*
  How this site draws the sections defined in src/cms/blocks. Only this file is
  site-specific: it uses the classes of the live theme, so pages look the same as they
  did on WordPress.
*/

type Section = Page['sections'][number];
type Of<T extends Section['blockType']> = Extract<Section, { blockType: T }>;
type Button = NonNullable<Of<'buttons'>['buttons']>[number];

function Html({ data, className }: { data: unknown; className?: string }) {
  const html = richTextToHTML(data as never);
  return html ? <div className={className} dangerouslySetInnerHTML={{ __html: html }} /> : null;
}

function Photo({
  media,
  sizes,
  style,
}: {
  media: Of<'photo'>['photo'] | null | undefined;
  sizes: string;
  style?: CSSProperties;
}) {
  const image = mediaImage(media, { sizes, loading: 'lazy', ...(style ? { style } : {}) });
  return image && <img {...image} alt={image.alt ?? ''} />;
}

/**
 * Links to the lead magnets, as the live site tags them for Google Tag Manager
 * (the "lead_magnet_download" event in SiteDocument.tsx).
 */
const LEAD_MAGNETS: Record<string, string> = {
  '/sober-living-questions-checklist/': 'LM-1',
  '/ebook-about-addiction/': 'LM-2',
  '/independence-readiness-checklist/': 'LM-3',
};

const leadMagnet = (url: string) => {
  const id = LEAD_MAGNETS[url.replace(/^https:\/\/www\.ethosrecovery\.com/, '')];
  return id ? { 'data-lead-magnet': id, 'data-lm-method': 'page_link' } : {};
};

function Buttons({ buttons }: { buttons?: Button[] | null }) {
  if (!buttons?.length) return null;
  return (
    <div className="wp-block-buttons is-layout-flex wp-block-buttons-is-layout-flex mt-8 mb-8">
      {buttons.map((button) => (
        <div key={button.id} className="wp-block-button">
          <a
            href={button.url}
            className={`wp-block-button__link wp-element-button${button.style === 'filled' ? ' is-filled' : ''}`}
            {...leadMagnet(button.url)}
          >
            {button.label}
          </a>
        </div>
      ))}
    </div>
  );
}

/** Gallery photo shapes, cropped to fit like WordPress's "aspect ratio" setting. */
const SHAPES: Record<string, CSSProperties | undefined> = {
  original: undefined,
  square: { aspectRatio: '1', objectFit: 'cover' },
  landscape: { aspectRatio: '4/3', objectFit: 'cover' },
};

/** Click a gallery photo to see it large; Escape, a click or the button closes it. */
const LIGHTBOX = `(function(){if(window.__ethosLightbox)return;window.__ethosLightbox=1;
document.addEventListener('click',function(e){var img=e.target.closest&&e.target.closest('.page-gallery-zoom img');if(!img)return;
var box=document.createElement('div');box.className='page-lightbox';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',img.alt||'Photo');
var big=document.createElement('img');big.src=img.currentSrc||img.src;big.srcset=img.srcset;big.sizes='100vw';big.alt=img.alt;
var close=document.createElement('button');close.type='button';close.className='page-lightbox-close';close.setAttribute('aria-label','Close');close.textContent='\u00d7';
box.append(close,big);document.body.append(box);close.focus();
function shut(){box.remove();document.removeEventListener('keydown',key);img.focus&&img.focus();}
function key(k){if(k.key==='Escape')shut();}
box.addEventListener('click',shut);document.addEventListener('keydown',key);});})();`;

/** Every published team member, in their Order: the live site's team query loop. */
async function TeamList() {
  const team = await teamCards();
  return (
    <div className="wp-block-query is-layout-flow wp-block-query-is-layout-flow">
      <ul className="wp-block-post-template is-layout-flow wp-block-post-template-is-layout-flow">
        {team.map((member) => (
          <li key={member.slug} className="wp-block-post team_member type-team_member">
            {member.photo && (
              <figure className="wp-block-post-featured-image">
                <img
                  {...member.photo}
                  alt={member.photo.alt ?? member.name}
                  style={{ objectFit: 'cover' }}
                />
              </figure>
            )}
            <h2 className="wp-block-post-title">{member.name}</h2>
            {member.summary && (
              <div className="wp-block-post-excerpt">
                <p className="wp-block-post-excerpt__excerpt">{member.summary} </p>
              </div>
            )}
            <a className="wp-block-read-more" href={`/team/${member.slug}/`} target="_self">
              Read more<span className="screen-reader-text">: {member.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Goes edge to edge, above the page's own margins. */
export function Banner({ section }: { section: Of<'banner'> }) {
  const image = mediaImage(section.photo, { sizes: '100vw', fetchPriority: 'high' });
  return (
    <section className="page-banner bg-primary">
      {image && <img {...image} alt="" aria-hidden="true" />}
      <div className="page-banner-text max-w-container px-4 tablet:px-6 desktop:px-8 text-white">
        <h1 className="desktop:text-7xl text-5xl font-medium tracking-tight">{section.heading}</h1>
        {section.text && <p className="desktop:text-2xl mt-8 text-lg">{section.text}</p>}
        <Buttons buttons={section.buttons} />
      </div>
    </section>
  );
}

function PhotoText({ section }: { section: Of<'photoText'> }) {
  const right = section.photoSide === 'right';
  const full = section.width === 'full';
  // WordPress's own media width setting: the photo's column, the text takes the rest.
  const size = section.photoSize && section.photoSize !== 'half' ? `${section.photoSize}%` : null;
  const figure = (
    <figure className="wp-block-media-text__media">
      <Photo
        media={section.photo}
        sizes={`(max-width: 600px) 100vw, ${size ? section.photoSize : 50}vw`}
      />
    </figure>
  );
  return (
    <div
      className={`wp-block-media-text${full ? ' alignfull' : ' desktop:n-gap-56'}${right ? ' has-media-on-the-right' : ''} is-stacked-on-mobile`}
      style={size ? { gridTemplateColumns: right ? `auto ${size}` : `${size} auto` } : undefined}
    >
      {!right && figure}
      <div className="wp-block-media-text__content">
        <Html data={section.text} />
        <Buttons buttons={section.buttons} />
      </div>
      {right && figure}
    </div>
  );
}

function Video({ section }: { section: Of<'video'> }) {
  const src = videoEmbed(section.url);
  if (!src) return null;
  return (
    <figure className="wp-block-embed is-type-video">
      <div className={section.size === 'small' ? 'page-video page-video-small' : 'page-video'}>
        <iframe
          title={section.title}
          src={src}
          loading="lazy"
          allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </figure>
  );
}

function renderSection(section: Section): ReactNode {
  switch (section.blockType) {
    case 'text':
      return <Html data={section.text} />;
    case 'photoText':
      return <PhotoText section={section} />;
    case 'video':
      return <Video section={section} />;
    case 'photo':
      return (
        <figure
          className={`wp-block-image${section.align === 'left' ? '' : ' aligncenter'} size-large`}
        >
          <Photo media={section.photo} sizes="(max-width: 1280px) 100vw, 1280px" />
          {section.caption && (
            <figcaption className="wp-element-caption">{section.caption}</figcaption>
          )}
        </figure>
      );
    case 'gallery':
      // WordPress's own gallery markup, so the theme's gallery styles apply unchanged.
      return (
        <figure
          className={`wp-block-gallery${section.width === 'full' ? ' alignfull' : ''} has-nested-images columns-${section.columns} is-cropped is-layout-flex wp-block-gallery-is-layout-flex page-gallery${section.zoom ? ' page-gallery-zoom' : ''}`}
        >
          {section.photos.map((media) => (
            <figure
              key={typeof media === 'object' ? media.id : media}
              className="wp-block-image size-large"
            >
              <Photo
                media={media}
                sizes={`(max-width: 600px) 50vw, ${Math.round(100 / section.columns)}vw`}
                style={SHAPES[section.shape ?? 'original']}
              />
            </figure>
          ))}
          {section.zoom && <script dangerouslySetInnerHTML={{ __html: LIGHTBOX }} />}
        </figure>
      );
    case 'columns':
      return (
        <div className="wp-block-columns is-layout-flex wp-block-columns-is-layout-flex">
          {section.columns.map((column) => (
            <div key={column.id} className="wp-block-column">
              <Photo media={column.photo} sizes="(max-width: 781px) 100vw, 50vw" />
              <Html data={column.text} />
            </div>
          ))}
        </div>
      );
    case 'questions':
      return (
        <div className="wp-block-group tablet:n-mt-64 n-mt-48 is-layout-constrained wp-block-group-is-layout-constrained">
          {section.items.map((item) => (
            <details key={item.id} className="wp-block-details">
              <summary>{item.question}</summary>
              <Html
                data={item.answer}
                className="wp-block-group n-pl-20 is-layout-constrained wp-block-group-is-layout-constrained"
              />
            </details>
          ))}
        </div>
      );
    case 'box':
      // The live site's download box (lm-download), buttons included.
      return (
        <div className="wp-block-group lm-download bg-card rounded-lg p-6 border border-highlight is-layout-constrained wp-block-group-is-layout-constrained">
          <h2 className="wp-block-heading">{section.heading}</h2>
          <Html data={section.text} />
          {section.buttons?.length ? (
            <div className="flex flex-wrap gap-4 mt-4">
              {section.buttons.map((button) =>
                button.style === 'filled' ? (
                  <a
                    key={button.id}
                    href={button.url}
                    className="inline-block bg-highlight font-semibold rounded-lg px-6 py-3"
                    style={{ color: '#0d112b', textDecoration: 'none' }}
                    {...leadMagnet(button.url)}
                  >
                    {button.label}
                  </a>
                ) : (
                  <a
                    key={button.id}
                    href={button.url}
                    className="inline-block border border-highlight text-highlight font-semibold rounded-lg px-6 py-3"
                    style={{ textDecoration: 'none' }}
                    {...leadMagnet(button.url)}
                  >
                    {button.label}
                  </a>
                ),
              )}
            </div>
          ) : null}
          {section.smallPrint && <p className="text-sm text-muted">{section.smallPrint}</p>}
        </div>
      );
    case 'buttons':
      return <Buttons buttons={section.buttons} />;
    case 'banner':
      return <Banner section={section} />;
    case 'teamList':
      return <TeamList />;
    case 'space':
      return (
        <div
          style={{ height: `${section.height}px` }}
          aria-hidden="true"
          className="wp-block-spacer"
        />
      );
  }
}

export function PageSections({ sections }: { sections: Section[] }) {
  // No element around each: the theme's spacing depends on sections following each other.
  return sections.map((section) => <Fragment key={section.id}>{renderSection(section)}</Fragment>);
}
