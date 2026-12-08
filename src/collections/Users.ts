import { APIError, type CollectionConfig } from 'payload'
import { deny, isStaff, signupAuthority } from '@/lib/commerce-access'

export const Users: CollectionConfig = {
  slug: 'users',
  versions: false,
  authorship: false,
  lockDocuments: false,
  labels: { singular: 'Customer', plural: 'Customers' },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7,
    maxLoginAttempts: 5,
    lockTime: 60 * 1000 * 5,
    useSessions: false,
  },
  access: {
    admin: deny,
    create: ({ req }) => !req.user && req.context.allsolesSignup === signupAuthority,
    read: ({ req }) =>
      isStaff(req.user) ||
      (req.user?.collection === 'users' ? { id: { equals: req.user.id } } : false),
    update: deny,
    delete: deny,
    unlock: deny,
  },
  admin: { useAsTitle: 'email', group: 'ALLSOLES Store' },
  hooks: {
    beforeOperation: [
      ({ operation }) => {
        if (operation === 'forgotPassword' || operation === 'resetPassword') {
          throw new APIError('Password reset is unavailable for this store.', 403)
        }
      },
    ],
  },
  fields: [{ name: 'name', type: 'text', required: true, minLength: 2, maxLength: 80 }],
}
