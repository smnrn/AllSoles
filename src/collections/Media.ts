import type { CollectionConfig } from 'payload'

import { staffOnly } from '@/lib/commerce-access'
import { refreshCatalogAfterChange, refreshCatalogAfterDelete } from '@/lib/catalog-cache'

export const Media: CollectionConfig = {
  slug: 'media',
  versions: false,
  authorship: false,
  lockDocuments: false,
  access: {
    read: () => true,
    create: staffOnly,
    update: staffOnly,
    delete: staffOnly,
  },
  hooks: {
    afterChange: [refreshCatalogAfterChange],
    afterDelete: [refreshCatalogAfterDelete],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: {
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800')
      return headers
    },
  },
}
