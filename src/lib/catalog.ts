import 'server-only'
import { unstable_cache } from 'next/cache'
import type { Product as ProductRecord, Media } from '@/payload-types'
import type { Product } from '@/storefront/data'
import { catalogTag } from './catalog-cache'
import { getPayloadClient } from './payload'

const photo = (media: string | number | Media | null | undefined) => {
  if (!media || typeof media !== 'object' || !media.url) return null
  // Keep media URLs relative so images load cleanly on localhost, LAN IPs, and production hosts.
  return media.url.replace(/^https?:\/\/[^/]+/i, '')
}

export function storefrontProduct(doc: ProductRecord): Product {
  const media = typeof doc.image === 'object' ? doc.image : null
  const sizeRows = (Array.isArray(doc.sizeInventory) ? doc.sizeInventory : []) as Array<{ size: string; stock: number }>
  const sizeStock =
    sizeRows.length > 0
      ? Object.fromEntries(sizeRows.map((row) => [String(row.size), Number(row.stock ?? 0)]))
      : undefined
  return {
    catalogId: String(doc.id),
    product_id: doc.featuredOrder ?? doc.id,
    brand_id: Number(doc.brand),
    shoe_name: doc.name,
    shoe_category: doc.category,
    shoe_size: doc.audience === 'Kids' ? 4 : 9,
    shoe_color: doc.color,
    shoe_gender: doc.audience,
    shoe_price: doc.pricePHP,
    stock_quantity: doc.stock,
    alert_threshold: doc.lowStockAt,
    for_sale: doc.listed === true,
    image: photo(doc.image) ?? '/brand/product-placeholder.svg',
    imageAlt: media?.alt,
    imageWidth: media?.width ?? undefined,
    imageHeight: media?.height ?? undefined,
    catalogStyle: doc.featuredOrder
      ? media?.filename?.match(/^(.+)-[0-9a-f]{8}\.webp$/)?.[1]
      : undefined,
    tag: doc.tag ?? undefined,
    old_price: doc.compareAtPHP ?? undefined,
    ageGroup: doc.ageGroup ?? undefined,
    sizeOptions:
      sizeRows.length > 0 ? sizeRows.map((row) => String(row.size)) : undefined,
    sizeStock,
    styleCode: doc.styleCode ?? undefined,
    sourceUrl: doc.sourceURL ?? undefined,
    sizeSystem: doc.sizeSystem ?? undefined,
    voucherExcluded: doc.voucherExcluded ?? false,
    colorways: Array.isArray(doc.colorways)
      ? (doc.colorways as Array<{ key: string; name: string; image?: string }>).map((option) => ({
          id: option.key,
          name: option.name,
          image: option.image || photo(doc.image) || '/brand/product-placeholder.svg',
        }))
      : undefined,
  }
}

async function loadCatalog() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'products',
    depth: 1,
    pagination: false,
    overrideAccess: false,
    sort: ['featuredOrder', '-createdAt'],
    where: { listed: { equals: true } },
  })
  return docs.map(storefrontProduct)
}

export const readCatalog = unstable_cache(loadCatalog, [catalogTag], {
  tags: [catalogTag],
  revalidate: 60,
})
