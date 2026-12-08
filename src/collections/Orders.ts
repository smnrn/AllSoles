import type { CollectionConfig, Field } from 'payload'
import { deny, isCheckout, isStaff, staffOnly } from '@/lib/commerce-access'

const workflowKey = (name: string, required = false): Field => ({
  name,
  type: 'text',
  unique: true,
  required,
  admin: { hidden: true },
  access: {
    create: ({ req }) => isCheckout(req),
    update: deny,
    read: ({ req }) => isCheckout(req),
  },
})

export const Orders: CollectionConfig = {
  slug: 'orders',
  versions: false,
  authorship: false,
  lockDocuments: false,
  access: {
    create: ({ req }) => isCheckout(req),
    read: ({ req }) =>
      isStaff(req.user) ||
      isCheckout(req) ||
      (req.user?.collection === 'users' ? { customer: { equals: req.user.id } } : false),
    update: staffOnly,
    delete: deny,
  },
  admin: {
    group: 'ALLSOLES Store',
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'status', 'totalPHP', 'voucherCode', 'createdAt'],
    description:
      'Unpaid checkout requests. Confirm availability before arranging payment or fulfilment.',
  },
  fields: [
    { name: 'reference', type: 'text', required: true, unique: true },
    { name: 'customer', type: 'relationship', relationTo: 'users', index: true, required: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'requested',
      options: ['requested', 'confirmed', 'declined'],
    },
    { name: 'voucher', type: 'relationship', relationTo: 'vouchers', index: true },
    { name: 'voucherCode', type: 'text' },
    { name: 'subtotalPHP', type: 'number', required: true, min: 0 },
    { name: 'shippingPHP', type: 'number', required: true, min: 0 },
    { name: 'discountPHP', type: 'number', required: true, min: 0 },
    { name: 'totalPHP', type: 'number', required: true, min: 0 },
    {
      name: 'lines',
      type: 'json',
      required: true,
      admin: {
        description:
          'JSON list of { product, name, color, size, quantity, unitPHP } for each pair ordered.',
      },
    },
    workflowKey('checkoutKey', true),
    workflowKey('voucherCustomerKey'),
    workflowKey('voucherSlotKey'),
    {
      name: 'orderDecision',
      type: 'ui',
      admin: { components: { Field: '/components/admin/OrderDecision#OrderDecision' } },
    },
  ].map((field) =>
    'name' in field &&
    !['status', 'checkoutKey', 'voucherCustomerKey', 'voucherSlotKey'].includes(field.name)
      ? ({ ...field, access: { update: deny } } as Field)
      : field,
  ) as Field[],
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        if (operation === 'create' && isCheckout(req)) {
          return { ...data, customer: req.user!.id, status: 'requested' }
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (operation !== 'update' || !previousDoc || doc.status === previousDoc.status) return doc
        const wasDeclined = previousDoc.status === 'declined'
        const isDeclined = doc.status === 'declined'
        if (wasDeclined === isDeclined) return doc

        // Restore stock when an order is declined; re-deduct if moved out of declined.
        const direction = isDeclined ? 1 : -1
        const lines = (Array.isArray(doc.lines) ? doc.lines : []) as Array<{ product?: number | string | { id: number | string }; size?: string; quantity?: number }>
        const byProduct = new Map<number | string, Map<string, number>>()
        for (const line of lines) {
          const prodId =
            typeof line.product === 'object' && line.product !== null
              ? line.product.id
              : line.product
          if (!prodId) continue
          const sizeMap = byProduct.get(prodId) ?? new Map<string, number>()
          const sizeKey = String(line.size ?? '')
          sizeMap.set(sizeKey, (sizeMap.get(sizeKey) ?? 0) + Number(line.quantity ?? 0))
          byProduct.set(prodId, sizeMap)
        }

        for (const [prodId, sizeMap] of byProduct) {
          const product = await req.payload
            .findByID({ collection: 'products', id: prodId, depth: 0, overrideAccess: true })
            .catch(() => null)
          if (!product) continue
          const currentSizes = (Array.isArray(product.sizeInventory) ? product.sizeInventory : []) as Array<{ size: string; stock: number }>
          if (currentSizes.length > 0) {
            const nextSizes = currentSizes.map((row) => {
              const delta = (sizeMap.get(String(row.size)) ?? 0) * direction
              return { size: row.size, stock: Math.max(0, Number(row.stock ?? 0) + delta) }
            })
            await req.payload.update({
              collection: 'products',
              id: product.id,
              data: { sizeInventory: nextSizes },
              overrideAccess: true,
            })
          } else {
            const totalDelta = [...sizeMap.values()].reduce((s, q) => s + q, 0) * direction
            await req.payload.update({
              collection: 'products',
              id: product.id,
              data: { stock: Math.max(0, Number(product.stock ?? 0) + totalDelta) },
              overrideAccess: true,
            })
          }
        }
        return doc
      },
    ],
  },
}
