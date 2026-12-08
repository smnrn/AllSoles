import { ValidationError, type CollectionConfig, type Field } from 'payload'
import { deny, isStaff, staffOnly } from '@/lib/commerce-access'
import { refreshCatalogAfterChange, refreshCatalogAfterDelete } from '@/lib/catalog-cache'
import { brands, productGenders, shoeCategories } from '@/storefront/data'

const wholeNumber = (value: unknown) =>
  (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= 1_000_000) ||
  'Enter a whole number from 0 to 1,000,000.'
const price = (name: string, label: string, required = false): Field => ({
  name,
  label,
  type: 'number',
  required,
  min: 0.01,
  max: 1_000_000,
  validate: (value: unknown) =>
    (!required && value == null) ||
    (typeof value === 'number' &&
      value >= 0.01 &&
      value <= 1_000_000 &&
      Math.abs(Math.round(value * 100) - value * 100) < 0.00001) ||
    'Enter a valid peso amount with up to two decimal places.',
})
const sourceLink = (value: unknown) =>
  !value ||
  (typeof value === 'string' && /^https?:\/\/[^\s]+$/i.test(value)) ||
  'Use an http or https source link.'

export const Products: CollectionConfig = {
  slug: 'products',
  versions: false,
  authorship: false,
  lockDocuments: false,
  access: {
    create: staffOnly,
    read: ({ req }) => isStaff(req.user) || { listed: { equals: true } },
    update: staffOnly,
    delete: staffOnly,
  },
  admin: {
    group: 'ALLSOLES Store',
    useAsTitle: 'name',
    defaultColumns: ['productId', 'name', 'brand', 'audience', 'pricePHP', 'stock', 'stockStatus', 'location'],
    listSearchableFields: ['productId', 'name', 'color', 'styleCode', 'location'],
    description:
      'Publish styles, change Philippine peso prices, and manage on-hand stock from one place.',
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        const product = { ...originalDoc, ...data }
        if (product.listed && !product.image) {
          throw new ValidationError({
            errors: [{ path: 'image', message: 'Upload a product photo before publishing.' }],
          })
        }
        if (product.compareAtPHP != null && product.compareAtPHP <= product.pricePHP) {
          throw new ValidationError({
            errors: [
              {
                path: 'compareAtPHP',
                message:
                  'The previous price must be higher than the current price. Clear it when the sale ends.',
              },
            ],
          })
        }
        const keys = (product.colorways ?? []).map((color: { key: string }) => color.key)
        if (new Set(keys).size !== keys.length) {
          throw new ValidationError({
            errors: [{ path: 'colorways', message: 'Use a different key for each colorway.' }],
          })
        }
        const sizeRows = Array.isArray(product.sizeInventory)
          ? (product.sizeInventory as Array<{ size?: string; stock?: number }>)
          : []
        if (sizeRows.length > 0) {
          const normalized = sizeRows.map((row) => ({
            ...row,
            size: typeof row.size === 'string' ? row.size.trim() : '',
            stock: Number(row.stock ?? 0),
          }))
          const sizeLabels = normalized.map((row) => row.size)
          if (new Set(sizeLabels).size !== sizeLabels.length) {
            throw new ValidationError({
              errors: [{ path: 'sizeInventory', message: 'Use each size only once in Inventory per size.' }],
            })
          }
          const totalStock = normalized.reduce((sum, row) => sum + row.stock, 0)
          data.stock = totalStock
                    if (Array.isArray(data.sizeInventory)) {
            data.sizeInventory = normalized
          }
          product.stock = totalStock
        }
        const stock = Number(product.stock ?? 0)
        const reorder = Number(product.lowStockAt ?? 0)
        data.stockStatus = stock <= 0 ? 'out' : stock <= reorder ? 'low' : 'in'
        return data
      },
    ],
    afterChange: [refreshCatalogAfterChange],
    afterDelete: [refreshCatalogAfterDelete],
  },
  endpoints: [
    {
      // "Product stock received" action: adds delivered units (optionally to a specific size) and stamps the date.
      path: '/:id/receive-stock',
      method: 'post',
      handler: async (req) => {
        if (!isStaff(req.user)) return Response.json({ error: 'Forbidden' }, { status: 403 })
        const body = (await req.json?.().catch(() => null)) as {
          quantity?: unknown
          size?: unknown
        } | null
        const quantity = body?.quantity
        const size = typeof body?.size === 'string' ? body.size.trim() : ''
        if (typeof quantity !== 'number' || !Number.isSafeInteger(quantity) || quantity < 1) {
          return Response.json({ error: 'Quantity must be a whole number of 1 or more.' }, { status: 400 })
        }
        const id = req.routeParams?.id as string
        const product = await req.payload.findByID({
          collection: 'products',
          id,
          depth: 0,
          req,
          overrideAccess: false,
        })
        const currentSizes = (Array.isArray(product.sizeInventory) ? product.sizeInventory : []) as Array<{ size: string; stock: number }>
        let updateData: Record<string, unknown>
        if (size && currentSizes.length > 0) {
          const found = currentSizes.some((row) => row.size === size)
          const nextSizes = found
            ? currentSizes.map((row) =>
                row.size === size ? { ...row, stock: Number(row.stock ?? 0) + quantity } : row,
              )
            : [...currentSizes, { size, stock: quantity }]
          updateData = { sizeInventory: nextSizes, lastRestockedAt: new Date().toISOString() }
        } else {
          updateData = { stock: product.stock + quantity, lastRestockedAt: new Date().toISOString() }
        }
        const updated = await req.payload.update({
          collection: 'products',
          id,
          data: updateData,
          req,
          overrideAccess: false,
        })
        return Response.json({
          stock: updated.stock,
          stockStatus: updated.stockStatus,
          sizeInventory: updated.sizeInventory ?? [],
        })
      },
    },
  ],
  fields: [
    {
      name: 'productId',
      label: 'Product ID',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      maxLength: 40,
      validate: (value: unknown) =>
        (typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/.test(value.trim())) ||
        'Use 2–40 letters, digits, dots, hyphens, or underscores. Each Product ID must be unique.',
      admin: { position: 'sidebar' },
    },
    {
      name: 'stockStatus',
      label: 'Stock status',
      type: 'select',
      options: [
        { label: 'In stock', value: 'in' },
        { label: 'Low stock', value: 'low' },
        { label: 'Out of stock', value: 'out' },
      ],
      index: true,
      access: { create: deny, update: deny },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'receiveStock',
      type: 'ui',
      admin: { components: { Field: '/components/admin/ReceiveStock#ReceiveStock' } },
    },
    { name: 'name', type: 'text', required: true, minLength: 2, maxLength: 150 },
    {
      name: 'brand',
      type: 'select',
      required: true,
      options: brands.map((brand) => ({ value: String(brand.brand_id), label: brand.brand_name })),
    },
    { name: 'category', type: 'select', required: true, options: shoeCategories },
    { name: 'audience', type: 'select', required: true, options: productGenders },
    { name: 'color', type: 'text', required: true, maxLength: 120 },
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    price('pricePHP', 'Price (₱)', true),
    price('compareAtPHP', 'Previous price (₱)'),
    {
      name: 'stock',
      type: 'number',
      required: true,
      defaultValue: 0,
      min: 0,
      max: 1_000_000,
      validate: wholeNumber,
    },
    {
      name: 'lowStockAt',
      label: 'Low-stock alert at',
      type: 'number',
      required: true,
      defaultValue: 5,
      min: 0,
      max: 1_000_000,
      validate: wholeNumber,
    },
    {
      name: 'sizeInventory',
      label: 'Inventory per size',
      type: 'json',
      admin: {
        description:
          'JSON list of { size, stock } rows, e.g. [{"size":"9","stock":4}]. Total stock is calculated automatically. Easier to edit from the dashboard Sizes panel.',
      },
    },
    {
      name: 'location',
      label: 'Storage location',
      type: 'text',
      maxLength: 80,
      admin: { description: 'Shelf, bin, or branch, e.g. "Aisle 3 / Shelf B".' },
    },
    {
      name: 'lastRestockedAt',
      label: 'Date stock received',
      type: 'date',
      admin: { date: { pickerAppearance: 'dayOnly' } },
    },
    {
      name: 'listed',
      label: 'Published to storefront',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'voucherExcluded',
      label: 'Exclude from vouchers',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      type: 'collapsible',
      label: 'Sizing & reference details',
      fields: [
        { name: 'sizeSystem', type: 'text', maxLength: 70 },
        { name: 'ageGroup', type: 'select', options: ['Older Kids', 'Younger Kids'] },
        { name: 'styleCode', type: 'text', maxLength: 60 },
        { name: 'sourceURL', type: 'text', maxLength: 600, validate: sourceLink },
        { name: 'tag', label: 'Merchandising label', type: 'text', maxLength: 32 },
        {
          name: 'colorways',
          type: 'json',
          admin: {
            description:
              'JSON list of { key, name, image } where image is an image URL, e.g. /images/colorways/example.webp.',
          },
        },
      ],
    },
    {
      name: 'featuredOrder',
      type: 'number',
      index: true,
      access: { create: deny, update: deny },
      admin: { hidden: true },
    },
  ],
}
