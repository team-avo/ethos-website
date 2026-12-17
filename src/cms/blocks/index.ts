import type { Block, Field } from 'payload';
import {
  AlignFeature,
  BlockquoteFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  StrikethroughFeature,
  UnderlineFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical';
import { TripleClickFeature } from '../editor/tripleClick';
import { videoEmbed } from '../video';

/*
  The sections a page can be built from. These definitions say what an editor can fill
  in, not how it looks, so they can be copied to another site as they are. Each site
  draws them its own way in src/components/blocks/ (see docs/PAGES.md).
*/

/** Text tools for pages. Photos, videos and boxes are sections of their own. */
export const pageTextEditor = lexicalEditor({
  features: () => [
    FixedToolbarFeature(),
    ParagraphFeature(),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    BoldFeature(),
    ItalicFeature(),
    UnderlineFeature(),
    StrikethroughFeature(),
    LinkFeature({ enabledCollections: [] }),
    UnorderedListFeature(),
    OrderedListFeature(),
    BlockquoteFeature(),
    AlignFeature(),
    HorizontalRuleFeature(),
    TripleClickFeature(),
  ],
});

const text = (over: Partial<{ name: string; label: string; required: boolean }> = {}): Field => ({
  name: over.name ?? 'text',
  label: over.label ?? 'Text',
  type: 'richText',
  required: over.required ?? true,
  editor: pageTextEditor,
});

const photo = (required = true): Field => ({
  name: 'photo',
  type: 'upload',
  relationTo: 'media',
  required,
  filterOptions: { mimeType: { contains: 'image' } },
});

function validLink(value: unknown): true | string {
  return typeof value === 'string' && /^(\/(?!\/)|https?:\/\/|mailto:|tel:|#)/i.test(value.trim())
    ? true
    : 'Start with / for a page on this site, or with https:// for another site.';
}

const buttons: Field = {
  name: 'buttons',
  type: 'array',
  labels: { singular: 'Button', plural: 'Buttons' },
  maxRows: 4,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', required: true, label: 'Text on the button' },
        {
          name: 'url',
          type: 'text',
          required: true,
          label: 'Goes to',
          validate: validLink,
          admin: { placeholder: '/contact/' },
        },
        {
          name: 'style',
          type: 'select',
          defaultValue: 'outline',
          required: true,
          options: [
            { label: 'Outline', value: 'outline' },
            { label: 'Filled', value: 'filled' },
          ],
        },
      ],
    },
  ],
};

export const BannerBlock: Block = {
  slug: 'banner',
  interfaceName: 'BannerBlock',
  labels: { singular: 'Banner', plural: 'Banners' },
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
      admin: {
        description:
          'Large heading over a photo. As the first section, it replaces the page title at the top.',
      },
    },
    { name: 'text', type: 'textarea' },
    photo(),
    buttons,
  ],
};

export const TextBlock: Block = {
  slug: 'text',
  interfaceName: 'TextBlock',
  labels: { singular: 'Text', plural: 'Text' },
  fields: [text()],
};

export const PhotoTextBlock: Block = {
  slug: 'photoText',
  interfaceName: 'PhotoTextBlock',
  labels: { singular: 'Photo and text', plural: 'Photo and text' },
  fields: [
    photo(),
    {
      type: 'row',
      fields: [
        {
          name: 'photoSide',
          type: 'select',
          label: 'Photo on the',
          defaultValue: 'left',
          required: true,
          options: [
            { label: 'Left', value: 'left' },
            { label: 'Right', value: 'right' },
          ],
        },
        {
          name: 'width',
          type: 'select',
          defaultValue: 'normal',
          required: true,
          options: [
            { label: 'Same as the text', value: 'normal' },
            { label: 'Edge to edge', value: 'full' },
          ],
        },
        {
          name: 'photoSize',
          type: 'select',
          label: 'Photo size',
          defaultValue: 'half',
          required: true,
          options: [
            { label: 'Half', value: 'half' },
            { label: 'Medium (40%)', value: '40' },
            { label: 'Small (30%)', value: '30' },
          ],
        },
      ],
    },
    text(),
    buttons,
  ],
};

export const VideoBlock: Block = {
  slug: 'video',
  interfaceName: 'VideoBlock',
  labels: { singular: 'Video', plural: 'Videos' },
  fields: [
    {
      name: 'url',
      type: 'text',
      required: true,
      label: 'Video address',
      validate: (value: unknown) =>
        typeof value === 'string' && videoEmbed(value)
          ? true
          : 'Paste the address of a YouTube or Vimeo video.',
      admin: { description: 'YouTube or Vimeo, e.g. https://vimeo.com/914557375' },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'What the video is, for screen readers.' },
    },
    {
      name: 'size',
      type: 'select',
      defaultValue: 'large',
      required: true,
      options: [
        { label: 'Small', value: 'small' },
        { label: 'Large', value: 'large' },
      ],
    },
  ],
};

export const PhotoBlock: Block = {
  slug: 'photo',
  interfaceName: 'PhotoBlock',
  labels: { singular: 'Photo', plural: 'Photos' },
  fields: [
    photo(),
    {
      type: 'row',
      fields: [
        { name: 'caption', type: 'text' },
        {
          name: 'align',
          type: 'select',
          label: 'Position',
          defaultValue: 'center',
          required: true,
          admin: { description: 'A photo narrower than the page sits here.' },
          options: [
            { label: 'Centre', value: 'center' },
            { label: 'Left', value: 'left' },
          ],
        },
      ],
    },
  ],
};

export const GalleryBlock: Block = {
  slug: 'gallery',
  interfaceName: 'GalleryBlock',
  labels: { singular: 'Photo gallery', plural: 'Photo galleries' },
  fields: [
    {
      name: 'photos',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
      filterOptions: { mimeType: { contains: 'image' } },
    },
    {
      name: 'columns',
      type: 'number',
      label: 'Photos per row',
      defaultValue: 3,
      required: true,
      min: 2,
      max: 5,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'width',
          type: 'select',
          defaultValue: 'normal',
          required: true,
          options: [
            { label: 'Same as the text', value: 'normal' },
            { label: 'Edge to edge', value: 'full' },
          ],
        },
        {
          name: 'shape',
          type: 'select',
          label: 'Photo shape',
          defaultValue: 'original',
          required: true,
          options: [
            { label: 'As uploaded', value: 'original' },
            { label: 'Square', value: 'square' },
            { label: 'Landscape (4:3)', value: 'landscape' },
          ],
        },
      ],
    },
    {
      name: 'zoom',
      type: 'checkbox',
      label: 'Show a photo large when clicked',
      defaultValue: true,
    },
  ],
};

export const SpaceBlock: Block = {
  slug: 'space',
  interfaceName: 'SpaceBlock',
  labels: { singular: 'Blank space', plural: 'Blank spaces' },
  fields: [
    {
      name: 'height',
      type: 'select',
      defaultValue: '64',
      required: true,
      options: [
        { label: 'Small', value: '32' },
        { label: 'Medium', value: '64' },
        { label: 'Large', value: '100' },
      ],
    },
  ],
};

export const ColumnsBlock: Block = {
  slug: 'columns',
  interfaceName: 'ColumnsBlock',
  labels: { singular: 'Columns', plural: 'Columns' },
  fields: [
    {
      name: 'columns',
      type: 'array',
      labels: { singular: 'Column', plural: 'Columns' },
      minRows: 2,
      maxRows: 4,
      required: true,
      fields: [photo(false), text()],
    },
  ],
};

export const QuestionsBlock: Block = {
  slug: 'questions',
  interfaceName: 'QuestionsBlock',
  labels: { singular: 'Questions and answers', plural: 'Questions and answers' },
  fields: [
    {
      name: 'items',
      type: 'array',
      labels: { singular: 'Question', plural: 'Questions' },
      minRows: 1,
      required: true,
      fields: [
        { name: 'question', type: 'text', required: true },
        text({ name: 'answer', label: 'Answer' }),
      ],
    },
  ],
};

export const BoxBlock: Block = {
  slug: 'box',
  interfaceName: 'BoxBlock',
  labels: { singular: 'Highlighted box', plural: 'Highlighted boxes' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    text({ required: false }),
    buttons,
    {
      name: 'smallPrint',
      type: 'text',
      admin: { description: 'Small line at the bottom of the box.' },
    },
  ],
};

export const ButtonsBlock: Block = {
  slug: 'buttons',
  interfaceName: 'ButtonsBlock',
  labels: { singular: 'Buttons', plural: 'Buttons' },
  fields: [{ ...buttons, minRows: 1, required: true } as Field],
};

export const TeamListBlock: Block = {
  slug: 'teamList',
  interfaceName: 'TeamListBlock',
  labels: { singular: 'Team members list', plural: 'Team members lists' },
  fields: [
    {
      name: 'note',
      type: 'ui',
      admin: {
        components: { Field: '@/cms/admin/TeamListNote#TeamListNote' },
      },
    },
  ],
};

/** In the order editors see them when they add a section. */
export const pageBlocks: Block[] = [
  TextBlock,
  PhotoTextBlock,
  PhotoBlock,
  GalleryBlock,
  VideoBlock,
  ColumnsBlock,
  QuestionsBlock,
  BoxBlock,
  ButtonsBlock,
  BannerBlock,
  TeamListBlock,
  SpaceBlock,
];
