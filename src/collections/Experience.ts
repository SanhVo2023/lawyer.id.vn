import type { CollectionConfig } from 'payload'
import { publicationStaff } from '../lib/publication-access'

export const Experience: CollectionConfig = {
  slug: 'experience',
  admin: {
    useAsTitle: 'title',
  },
  // Staff only since 18/11/2026: the case studies are unsourced and withdrawn
  // from the public site (review audit, standing check S8).
  access: {
    read: publicationStaff,
  },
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
      name: 'practiceArea',
      type: 'relationship',
      relationTo: 'practice-areas',
    },
    {
      name: 'country',
      type: 'text',
      admin: {
        description: 'Client country of origin (e.g., Australia, Korea, USA)',
      },
    },
    {
      name: 'challenge',
      type: 'richText',
    },
    {
      name: 'approach',
      type: 'richText',
    },
    {
      name: 'outcome',
      type: 'richText',
    },
    {
      name: 'year',
      type: 'number',
    },
    {
      name: 'matterValue',
      type: 'text',
      admin: {
        description: 'Approximate matter value range (e.g., "$500K - $1M")',
      },
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
