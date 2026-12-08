import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

export const catalogTag = 'allsoles-catalog'

async function invalidate() {
  try {
    const { revalidateTag } = await import('next/cache')
    revalidateTag(catalogTag, { expire: 0 })
  } catch (error) {
    // Payload CLI writes run outside the Next request store.
    if (!(error instanceof Error) || !error.message.includes('static generation store missing')) {
      throw error
    }
  }
}

export const refreshCatalogAfterChange: CollectionAfterChangeHook = async ({ doc }) => {
  await invalidate()
  return doc
}
export const refreshCatalogAfterDelete: CollectionAfterDeleteHook = async ({ doc }) => {
  await invalidate()
  return doc
}
