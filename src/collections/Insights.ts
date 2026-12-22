import type { CollectionConfig } from 'payload'
import { publicationStaff, publishedOrStaff } from '../lib/publication-access'

export const Insights: CollectionConfig = {
  slug: 'insights',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', '_status', 'category', 'publishedDate'],
    description: 'Save Draft keeps revisions private. Publish makes this article public; Unpublish withdraws it. Review legal accuracy, byline and media before publication.',
  },
  access: {
    read: publishedOrStaff,
    create: publicationStaff,
    update: publicationStaff,
    delete: publicationStaff,
    readVersions: publicationStaff,
  },
  versions: { drafts: { validate: true }, maxPerDoc: 50 },
  fields: [
    { name: 'authorName', type: 'text', admin: { position: 'sidebar', description: 'Use the actual author. Leave blank to omit the public byline.' } },
    { name: 'readingTime', type: 'text', admin: { position: 'sidebar', description: 'Optional reading-time label, for example 8 min.' } },
    { name: 'legacyImageId', type: 'text', admin: { position: 'sidebar', description: 'Existing artwork identifier retained during import. An uploaded featured image takes precedence.' } },
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'content',
      type: 'richText',
    },
    {
      name: 'excerpt',
      type: 'textarea',
    },
    { name: 'relatedInsights', type: 'relationship', relationTo: 'insights', hasMany: true },
    { name: 'relatedPracticeAreas', type: 'relationship', relationTo: 'practice-areas', hasMany: true },
    {
      name: 'publishedDate',
      type: 'date',
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'For Foreign Investors', value: 'investor' },
        { label: 'For Expats & Individuals', value: 'expat' },
        { label: 'For Foreign Law Firms', value: 'lawfirm' },
        { label: 'Industry-Specific', value: 'industry' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'tags',
      type: 'array',
      fields: [
        {
          name: 'tag',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'practiceArea',
      type: 'relationship',
      relationTo: 'practice-areas',
    },
    {
      name: 'targetAudience',
      type: 'select',
      options: [
        { label: 'Foreign Investors', value: 'investor' },
        { label: 'Expats & Individuals', value: 'expat' },
        { label: 'Foreign Law Firms', value: 'lawfirm' },
        { label: 'Industry Professionals', value: 'industry' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
