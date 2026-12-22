import type { CollectionConfig } from 'payload'
import { publicationStaff, publishedOrStaff } from '../lib/publication-access'

export const LegalGuides: CollectionConfig = {
  slug: 'legal-guides',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', '_status', 'order'],
    description: 'Save Draft keeps revisions private. Publish makes this guide public; Unpublish withdraws it. Review source accuracy and media before publication.',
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
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'relatedGuides',
      type: 'relationship',
      relationTo: 'legal-guides',
      hasMany: true,
    },
    {
      name: 'order',
      type: 'number',
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
