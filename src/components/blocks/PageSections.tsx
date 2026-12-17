import { Fragment, type CSSProperties, type ReactNode } from 'react';
import type { Page } from '@/payload-types';
import { videoEmbed } from '@/cms/video';
import { mediaImage } from '@/lib/images';
import { richTextToHTML } from '@/lib/richtext-html';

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
}: {
  media: Of<'photo'>['photo'] | null | undefined;
  sizes: string;
}) {
  const image = mediaImage(media, { sizes, loading: 'lazy' });
  return image && <img {...image} alt={image.alt ?? ''} />;
}

function Buttons({ buttons }: { buttons?: Button[] | null }) {
  if (!buttons?.length) return null;
  return (
    <div className="wp-block-buttons is-layout-flex wp-block-buttons-is-layout-flex mt-8 mb-8">
      {buttons.map((button) => (
        <div key={button.id} className="wp-block-button">
          <a
            href={button.url}
            className={`wp-block-button__link wp-element-button${button.style === 'filled' ? ' is-filled' : ''}`}
          >
            {button.label}
          </a>
        </div>
      ))}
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
        <figure className="wp-block-image size-large">
          <Photo media={section.photo} sizes="(max-width: 1280px) 100vw, 1280px" />
          {section.caption && (
            <figcaption className="wp-element-caption">{section.caption}</figcaption>
          )}
        </figure>
      );
    case 'gallery':
      return (
        <figure
          className="page-gallery"
          style={{ '--gallery-columns': section.columns } as CSSProperties}
        >
          {section.photos.map((media) => (
            <Photo
              key={typeof media === 'object' ? media.id : media}
              media={media}
              sizes={`(max-width: 600px) 50vw, ${Math.round(100 / section.columns)}vw`}
            />
          ))}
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
        <div className="page-questions">
          {section.items.map((item) => (
            <details key={item.id} className="wp-block-details">
              <summary>{item.question}</summary>
              <Html data={item.answer} className="n-pl-20" />
            </details>
          ))}
        </div>
      );
    case 'box':
      return (
        <div className="page-box bg-card rounded-lg p-6 border border-highlight">
          <h2 className="wp-block-heading">{section.heading}</h2>
          <Html data={section.text} />
          <Buttons buttons={section.buttons} />
          {section.smallPrint && <p className="text-sm text-muted">{section.smallPrint}</p>}
        </div>
      );
    case 'buttons':
      return <Buttons buttons={section.buttons} />;
    case 'banner':
      return <Banner section={section} />;
  }
}

export function PageSections({ sections }: { sections: Section[] }) {
  // No element around each: the theme's spacing depends on sections following each other.
  return sections.map((section) => <Fragment key={section.id}>{renderSection(section)}</Fragment>);
}
