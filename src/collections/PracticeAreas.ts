import type { CollectionConfig, FieldAccess } from 'payload'

// The public site renders practice areas from src/data/practice-areas.ts. These
// CMS bodies are an older draft (abolished courts, unsourced figures), so only
// staff may read them; title and slug stay public for article relations.
const staffRead: FieldAccess = ({ req: { user } }) => user?.role === 'admin' || user?.role === 'editor'
const staffOnly = { read: staffRead }

export const PracticeAreas: CollectionConfig = {
  slug: 'practice-areas',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    read: () => true,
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
      name: 'description',
      type: 'richText',
      access: staffOnly,
    },
    {
      name: 'excerpt',
      type: 'textarea',
    },
    {
      name: 'icon',
      type: 'text',
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'keyServices',
      type: 'array',
      access: staffOnly,
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
        },
      ],
    },
    {
      name: 'faq',
      type: 'array',
      access: staffOnly,
      fields: [
        {
          name: 'question',
          type: 'text',
          required: true,
        },
        {
          name: 'answer',
          type: 'textarea',
          required: true,
        },
      ],
    },
    {
      name: 'relatedExperience',
      type: 'relationship',
      access: staffOnly,
      relationTo: 'experience',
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
