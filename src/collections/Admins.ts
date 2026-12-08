import type { Access, CollectionConfig } from 'payload'

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === 'admins'

export const Admins: CollectionConfig = {
  slug: 'admins',
  versions: false,
  authorship: false,
  lockDocuments: false,
  access: {
    create: isPayloadAdmin,
    delete: isPayloadAdmin,
    read: isPayloadAdmin,
    update: isPayloadAdmin,
  },
  admin: {
    useAsTitle: 'email',
  },
  auth: { useSessions: false },
  fields: [
    // Email added by default; the document ID serves as the User ID.
    { name: 'name', label: 'Name', type: 'text' },
  ],
}
