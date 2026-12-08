import { randomUUID } from 'node:crypto'
import { voucherPattern } from '@/collections/Vouchers'
import { appAuth } from '@/lib/app-auth'
import { storefrontProduct } from '@/lib/catalog'
import { checkoutContext } from '@/lib/commerce-access'
import { getPayloadClient } from '@/lib/payload'
import { readStoreInput, storeResponse } from '@/lib/store-http'
import type { Order } from '@/payload-types'
import { getColorways, getProductSizes, shippingPolicy } from '@/storefront/data'

type Line = { product: string; size: string; colorway: string; quantity: number }
const keyPattern = /^[a-zA-Z0-9_-]{1,100}$/
const checkoutKeyPattern = /^[0-9a-f-]{36}$/i

function parseLine(value: unknown): Line | null {
  if (!value || typeof value !== 'object') return null
  const { product, size, colorway, quantity } = value as Partial<Line>
  if (
    typeof product !== 'string' ||
    !keyPattern.test(product) ||
    typeof size !== 'string' ||
    size.length < 1 ||
    size.length > 40 ||
    typeof colorway !== 'string' ||
    !keyPattern.test(colorway) ||
    typeof quantity !== 'number' ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > 24
  )
    return null
  return { product, size, colorway, quantity }
}

const summary = (order: Order) => ({
  reference: order.reference,
  status: order.status,
  totalPHP: order.totalPHP,
  discountPHP: order.discountPHP,
  voucherCode: order.voucherCode,
  createdAt: order.createdAt,
})

export async function GET() {
  const user = await appAuth.currentUser()
  if (!user) return storeResponse({ error: 'Sign in to view order requests.' }, 401)
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'orders',
    user,
    overrideAccess: false,
    depth: 0,
    limit: 12,
    sort: '-createdAt',
    where: { customer: { equals: user.id } },
  })
  return storeResponse({ orders: docs.map(summary) })
}

export async function POST(request: Request) {
  try {
    return await checkout(request)
  } catch {
    return storeResponse(
      { error: 'Checkout is temporarily unavailable. Your bag is unchanged.' },
      503,
    )
  }
}

async function checkout(request: Request) {
  const user = await appAuth.currentUser()
  if (!user) return storeResponse({ error: 'Sign in to review your bag.' }, 401)
  const body = await readStoreInput(request)
  if (
    !body ||
    (body.action !== 'quote' && body.action !== 'submit') ||
    !Array.isArray(body.lines) ||
    body.lines.length < 1 ||
    body.lines.length > 20
  ) {
    return storeResponse({ error: 'Your bag is empty or has too many selections.' }, 400)
  }
  const lines = body.lines.map(parseLine)
  if (lines.some((line) => !line))
    return storeResponse({ error: 'Check the sizes and quantities in your bag.' }, 400)
  const voucherCode = typeof body.voucher === 'string' ? body.voucher.trim().toUpperCase() : ''
  if (voucherCode && !voucherPattern.test(voucherCode))
    return storeResponse({ error: 'Enter a valid voucher code.' }, 400)
  const key =
    typeof body.requestKey === 'string' && checkoutKeyPattern.test(body.requestKey)
      ? `${user.id}:${body.requestKey}`
      : null
  if (body.action === 'submit' && !key)
    return storeResponse({ error: 'Refresh checkout and try again.' }, 400)

  const payload = await getPayloadClient()
  const scope = { user, overrideAccess: false as const, context: checkoutContext(), depth: 0 }
  const existingOrder = async () => {
    if (!key) return null
    const { docs } = await payload.find({
      ...scope,
      collection: 'orders',
      limit: 1,
      where: { and: [{ checkoutKey: { equals: key } }, { customer: { equals: user.id } }] },
    })
    return docs[0] ?? null
  }
  const existing = await existingOrder()
  if (existing) return storeResponse({ order: summary(existing) })

  const requests = lines as Line[]
  const { docs } = await payload.find({
    collection: 'products',
    user,
    overrideAccess: false,
    depth: 0,
    pagination: false,
    where: { id: { in: [...new Set(requests.map((line) => line.product))] } },
  })
  const byId = new Map(docs.map((doc) => [String(doc.id), storefrontProduct(doc)]))
  const quantities = new Map<string, number>()
  const sizeQuantities = new Map<string, number>()
  const orderLines: Array<{ product: number; name: string; color: string; size: string; quantity: number; unitPHP: number }> = []
  let eligibleSubtotal = 0
  let subtotal = 0
  for (const line of requests) {
    const product = byId.get(line.product)
    const colorway = product && getColorways(product).find((option) => option.id === line.colorway)
    if (
      !product ||
      !colorway ||
      !getProductSizes(product).some((size) => String(size) === line.size)
    ) {
      return storeResponse(
        { error: 'A style, color, or size in your bag is no longer available.' },
        409,
      )
    }
    const sizeKey = `${line.product}:${line.size}`
    const sizeQty = (sizeQuantities.get(sizeKey) ?? 0) + line.quantity
    const sizeAvailable = product.sizeStock?.[line.size]
    if (typeof sizeAvailable === 'number' && sizeQty > sizeAvailable) {
      return storeResponse(
        { error: `${product.shoe_name} (Size ${line.size}) only has ${sizeAvailable} pair(s) left.` },
        409,
      )
    }
    sizeQuantities.set(sizeKey, sizeQty)
    const quantity = (quantities.get(line.product) ?? 0) + line.quantity
    if (quantity > product.stock_quantity) {
      return storeResponse(
        { error: `${product.shoe_name} does not have enough stock for this request.` },
        409,
      )
    }
    quantities.set(line.product, quantity)
    const amount = Math.round(product.shoe_price * 100) * line.quantity
    subtotal += amount
    if (!product.voucherExcluded) eligibleSubtotal += amount
    orderLines.push({
      product: Number(product.catalogId) || (product.catalogId as unknown as number),
      name: product.shoe_name,
      color: colorway.name,
      size: line.size,
      quantity: line.quantity,
      unitPHP: product.shoe_price,
    })
  }
  const shipping = subtotal >= shippingPolicy.freeAbove * 100 ? 0 : shippingPolicy.standard * 100
  const voucher = voucherCode
    ? (
        await payload.find({
          ...scope,
          collection: 'vouchers',
          limit: 1,
          where: { and: [{ code: { equals: voucherCode } }, { active: { equals: true } }] },
        })
      ).docs[0]
    : null
  if (voucherCode && (!voucher || (voucher.endsAt && Date.parse(voucher.endsAt) <= Date.now()))) {
    return storeResponse({ error: 'That voucher is not active or has expired.' }, 409)
  }
  if (voucher && !eligibleSubtotal) {
    return storeResponse({ error: 'The items in your bag are excluded from vouchers.' }, 409)
  }
  const voucherCustomerKey = voucher ? `${voucher.id}:${user.id}` : undefined
  async function getVoucherUsage() {
    if (!voucher) return { used: 0, redeemed: false }
    const [total, customer] = await Promise.all([
      payload.count({ ...scope, collection: 'orders', where: { voucher: { equals: voucher.id } } }),
      payload.count({
        ...scope,
        collection: 'orders',
        where: { voucherCustomerKey: { equals: voucherCustomerKey } },
      }),
    ])
    return { used: total.totalDocs, redeemed: customer.totalDocs > 0 }
  }
  const discount = !voucher
    ? 0
    : Math.min(
        eligibleSubtotal,
        voucher.discountType === 'percent'
          ? Math.round((eligibleSubtotal * voucher.discountValue) / 100)
          : Math.round(voucher.discountValue * 100),
      )
  const quote = {
    subtotalPHP: subtotal / 100,
    shippingPHP: shipping / 100,
    discountPHP: discount / 100,
    totalPHP: (subtotal + shipping - discount) / 100,
    code: voucher?.code ?? '',
  }
  if (body.action === 'quote') {
    const { used, redeemed } = await getVoucherUsage()
    if (redeemed) return storeResponse({ error: 'You already used this voucher.' }, 409)
    if (voucher && used >= voucher.maxCustomers)
      return storeResponse({ error: 'That voucher has reached its customer limit.' }, 409)
    return storeResponse({ quote })
  }
  if (body.expectedTotal !== quote.totalPHP || body.expectedDiscount !== quote.discountPHP) {
    return storeResponse(
      { error: 'The total changed. Please review the updated price.', quote },
      409,
    )
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const { used, redeemed } = await getVoucherUsage()
    if (redeemed || (voucher && used >= voucher.maxCustomers)) {
      const completed = await existingOrder()
      if (completed) return storeResponse({ order: summary(completed) })
      return storeResponse(
        {
          error: redeemed
            ? 'You already used this voucher.'
            : 'That voucher has reached its customer limit.',
        },
        409,
      )
    }
    try {
      // Each order holds one unique voucher slot and one unique voucher/customer pair.
      const order = await payload.create({
        ...scope,
        collection: 'orders',
        data: {
          checkoutKey: key!,
          customer: user.id,
          reference: `AS-${randomUUID().slice(0, 12).toUpperCase()}`,
          status: 'requested',
          lines: orderLines,
          voucher: voucher?.id,
          voucherCode: voucher?.code,
          ...(voucher ? { voucherCustomerKey, voucherSlotKey: `${voucher.id}:${used + 1}` } : {}),
          subtotalPHP: quote.subtotalPHP,
          shippingPHP: quote.shippingPHP,
          discountPHP: quote.discountPHP,
          totalPHP: quote.totalPHP,
        },
      })

      // Deduct purchased quantities from each product's per-size inventory (and total stock).
      const byDocId = new Map(docs.map((doc) => [String(doc.id), doc]))
      const deductionsByProduct = new Map<string, Map<string, number>>()
      for (const line of requests) {
        const sizeMap = deductionsByProduct.get(line.product) ?? new Map<string, number>()
        sizeMap.set(line.size, (sizeMap.get(line.size) ?? 0) + line.quantity)
        deductionsByProduct.set(line.product, sizeMap)
      }
      await Promise.all(
        [...deductionsByProduct].map(([prodId, sizeMap]) => {
          const doc = byDocId.get(prodId)
          if (!doc) return Promise.resolve()
          const currentSizes = (Array.isArray(doc.sizeInventory) ? doc.sizeInventory : []) as Array<{ size: string; stock: number }>
          if (currentSizes.length > 0) {
            const nextSizes = currentSizes.map((row) => {
              const deduct = sizeMap.get(String(row.size)) ?? 0
              return {
                size: row.size,
                stock: Math.max(0, Number(row.stock ?? 0) - deduct),
              }
            })
            return payload.update({
              collection: 'products',
              id: doc.id,
              data: { sizeInventory: nextSizes },
              overrideAccess: true,
            })
          }
          const totalDeduct = [...sizeMap.values()].reduce((sum, q) => sum + q, 0)
          return payload.update({
            collection: 'products',
            id: doc.id,
            data: { stock: Math.max(0, Number(doc.stock ?? 0) - totalDeduct) },
            overrideAccess: true,
          })
        }),
      )

      return storeResponse({ order: summary(order) }, 201)
    } catch {
      const completed = await existingOrder()
      if (completed) return storeResponse({ order: summary(completed) })
      const next = await getVoucherUsage()
      if (!voucher || (next.used === used && !next.redeemed)) break
    }
  }
  return storeResponse(
    { error: 'Could not save the order request. Your bag is unchanged. Please try again.' },
    503,
  )
}
