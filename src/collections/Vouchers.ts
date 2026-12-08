import type { CollectionConfig } from 'payload'
import { deny, isCheckout, isStaff, staffOnly } from '@/lib/commerce-access'

export const voucherPattern = /^[A-Z0-9][A-Z0-9_-]{2,29}$/

export const Vouchers: CollectionConfig = {
  slug: 'vouchers',
  versions: false,
  authorship: false,
  lockDocuments: false,
  access: {
    create: staffOnly,
    read: ({ req }) => isStaff(req.user) || isCheckout(req),
    update: staffOnly,
    delete: deny,
  },
  admin: {
    group: 'ALLSOLES Store',
    useAsTitle: 'code',
    defaultColumns: ['code', 'discountType', 'discountValue', 'maxCustomers', 'active', 'endsAt'],
    description:
      'Share the code with customers. Each signed-in customer can use it once, up to the total limit.',
  },
  hooks: {
    beforeValidate: [
      ({ data }) =>
        data && typeof data.code === 'string'
          ? { ...data, code: data.code.trim().toUpperCase() }
          : data,
    ],
  },
  fields: [
    {
      name: 'code',
      type: 'text',
      required: true,
      unique: true,
      access: { update: deny },
      validate: (value: unknown) =>
        (typeof value === 'string' && voucherPattern.test(value)) ||
        'Use 3–30 letters, digits, hyphens, or underscores.',
    },
    {
      name: 'discountType',
      type: 'select',
      required: true,
      defaultValue: 'percent',
      options: [
        { label: 'Percentage off', value: 'percent' },
        { label: 'Fixed pesos off', value: 'fixed' },
      ],
    },
    {
      name: 'discountValue',
      type: 'number',
      required: true,
      min: 0.01,
      max: 1_000_000,
      validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
        (typeof value === 'number' &&
          (siblingData.discountType === 'percent'
            ? Number.isInteger(value) && value >= 1 && value <= 100
            : value >= 0.01 &&
              value <= 1_000_000 &&
              Math.abs(value * 100 - Math.round(value * 100)) < 0.00001)) ||
        'Use a whole percentage from 1–100 or a peso amount with up to two decimal places.',
    },
    {
      name: 'maxCustomers',
      label: 'Maximum customers',
      type: 'number',
      required: true,
      min: 1,
      max: 100_000,
      access: { update: deny },
      validate: (value: unknown) =>
        (typeof value === 'number' &&
          Number.isSafeInteger(value) &&
          value >= 1 &&
          value <= 100_000) ||
        'Enter a whole number from 1 to 100,000.',
      admin: { description: 'Set before saving. Issue a new code if you need a different limit.' },
    },
    { name: 'active', label: 'Active at checkout', type: 'checkbox', defaultValue: false },
    {
      name: 'endsAt',
      label: 'Expires at',
      type: 'date',
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
}
