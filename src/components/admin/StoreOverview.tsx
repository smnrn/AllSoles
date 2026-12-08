import type { WidgetServerProps } from 'payload'
import { isStaff } from '@/lib/commerce-access'
import { brands, productGenders, shoeCategories } from '@/storefront/data'
import {
  StoreDashboardClient,
  type AdminOrderRow,
  type AdminProductRow,
  type AdminVoucherRow,
} from './StoreDashboardClient'

const brandNames = new Map(brands.map((b) => [String(b.brand_id), b.brand_name]))

export async function StoreOverview({ req, user }: WidgetServerProps) {
  if (!isStaff(user)) return null
  const payload = req.payload
  const scope = { user, overrideAccess: false as const, req }

  const [productsRes, vouchersRes, ordersRes, voucherOrdersRes] = await Promise.all([
    payload.find({
      ...scope,
      collection: 'products',
      pagination: false,
      depth: 1,
      sort: 'stock',
      select: {
        productId: true,
        name: true,
        brand: true,
        category: true,
        audience: true,
        color: true,
        location: true,
        pricePHP: true,
        compareAtPHP: true,
        stock: true,
        lowStockAt: true,
        stockStatus: true,
        listed: true,
        image: true,
        lastRestockedAt: true,
        sizeInventory: true,
      },
    }),
    payload.find({
      ...scope,
      collection: 'vouchers',
      pagination: false,
      depth: 0,
      sort: '-createdAt',
    }),
    payload.find({
      ...scope,
      collection: 'orders',
      limit: 50,
      depth: 1,
      sort: '-createdAt',
      select: {
        reference: true,
        customer: true,
        status: true,
        totalPHP: true,
        voucherCode: true,
        lines: true,
        createdAt: true,
      },
    }),
    payload.find({
      ...scope,
      collection: 'orders',
      pagination: false,
      depth: 0,
      where: { voucher: { exists: true } },
      select: { voucher: true },
    }),
  ])

  const voucherUsage = new Map<string, number>()
  for (const order of voucherOrdersRes.docs) {
    const voucherId = order.voucher ? String(order.voucher) : null
    if (voucherId) {
      voucherUsage.set(voucherId, (voucherUsage.get(voucherId) ?? 0) + 1)
    }
  }

  const initialProducts: AdminProductRow[] = productsRes.docs.map((p) => {
    const imageUrl =
      typeof p.image === 'object' && p.image !== null && 'url' in p.image && p.image.url
        ? String(p.image.url)
        : null
    const stock = Number(p.stock ?? 0)
    const lowStockAt = Number(p.lowStockAt ?? 5)
    const stockStatus =
      p.stockStatus === 'in' || p.stockStatus === 'low' || p.stockStatus === 'out'
        ? p.stockStatus
        : stock <= 0
          ? 'out'
          : stock <= lowStockAt
            ? 'low'
            : 'in'

    const sizeInventory = Array.isArray(p.sizeInventory)
      ? (p.sizeInventory as Array<{ size?: string; stock?: number }>).map((row) => ({
          size: String(row.size ?? ''),
          stock: Number(row.stock ?? 0),
        }))
      : []

    return {
      id: String(p.id),
      productId: String(p.productId ?? p.id),
      name: String(p.name ?? ''),
      brand: String(p.brand ?? ''),
      brandLabel: brandNames.get(String(p.brand)) ?? String(p.brand ?? ''),
      category: String(p.category ?? ''),
      audience: String(p.audience ?? ''),
      color: String(p.color ?? ''),
      location: String(p.location ?? ''),
      pricePHP: Number(p.pricePHP ?? 0),
      compareAtPHP: p.compareAtPHP != null ? Number(p.compareAtPHP) : null,
      stock,
      lowStockAt,
      stockStatus,
      listed: Boolean(p.listed),
      imageUrl,
      lastRestockedAt: p.lastRestockedAt ? String(p.lastRestockedAt) : null,
      sizeInventory,
    }
  })

  const initialVouchers: AdminVoucherRow[] = vouchersRes.docs.map((v) => ({
    id: String(v.id),
    code: String(v.code),
    discountType: v.discountType === 'fixed' ? 'fixed' : 'percent',
    discountValue: Number(v.discountValue ?? 0),
    maxCustomers: Number(v.maxCustomers ?? 1),
    usedCount: voucherUsage.get(String(v.id)) ?? 0,
    active: Boolean(v.active),
    endsAt: v.endsAt ? String(v.endsAt) : null,
  }))

  const initialOrders: AdminOrderRow[] = ordersRes.docs.slice(0, 50).map((o) => {
    const customerLabel =
      typeof o.customer === 'object' && o.customer !== null
        ? String(o.customer.name || o.customer.email || o.customer.id)
        : String(o.customer ?? 'Customer')
    const itemCount = Array.isArray(o.lines)
      ? (o.lines as Array<{ quantity?: number }>).reduce((sum, line) => sum + Number(line.quantity ?? 0), 0)
      : 0

    return {
      id: String(o.id),
      reference: String(o.reference ?? o.id),
      customerLabel,
      status:
        o.status === 'confirmed' || o.status === 'declined' ? o.status : 'requested',
      totalPHP: Number(o.totalPHP ?? 0),
      voucherCode: o.voucherCode ? String(o.voucherCode) : null,
      itemCount,
      createdAt: String(o.createdAt ?? new Date().toISOString()),
    }
  })

  return (
    <StoreDashboardClient
      initialProducts={initialProducts}
      initialVouchers={initialVouchers}
      initialOrders={initialOrders}
      brandOptions={brands.map((b) => ({ value: String(b.brand_id), label: b.brand_name }))}
      categoryOptions={shoeCategories}
      audienceOptions={productGenders}
    />
  )
}
