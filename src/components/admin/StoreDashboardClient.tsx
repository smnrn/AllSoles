'use client'

import { useRouter } from 'next/navigation'
import { Fragment, useMemo, useState, type FormEvent } from 'react'
import styles from './StoreOverview.module.css'

export type SizeStockRow = {
  size: string
  stock: number
}

export type AdminProductRow = {
  id: string
  productId: string
  name: string
  brand: string
  brandLabel: string
  category: string
  audience: string
  color: string
  location: string
  pricePHP: number
  compareAtPHP: number | null
  stock: number
  lowStockAt: number
  stockStatus: 'in' | 'low' | 'out'
  listed: boolean
  imageUrl: string | null
  lastRestockedAt: string | null
  sizeInventory: SizeStockRow[]
}

export type AdminVoucherRow = {
  id: string
  code: string
  discountType: 'percent' | 'fixed'
  discountValue: number
  maxCustomers: number
  usedCount: number
  active: boolean
  endsAt: string | null
}

export type AdminOrderRow = {
  id: string
  reference: string
  customerLabel: string
  status: 'requested' | 'confirmed' | 'declined'
  totalPHP: number
  voucherCode: string | null
  itemCount: number
  createdAt: string
}

type Props = {
  initialProducts: AdminProductRow[]
  initialVouchers: AdminVoucherRow[]
  initialOrders: AdminOrderRow[]
  brandOptions: { value: string; label: string }[]
  categoryOptions: string[]
  audienceOptions: string[]
}

type TabKey = 'inventory' | 'post-item' | 'vouchers' | 'orders'

const formatPHP = (value: number) =>
  `₱${value.toLocaleString('en-PH', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`

export function StoreDashboardClient({
  initialProducts,
  initialVouchers,
  initialOrders,
  brandOptions,
  categoryOptions,
  audienceOptions,
}: Props) {
  const router = useRouter()
  const [tab, setTab] = useState<TabKey>('inventory')
  const [products, setProducts] = useState<AdminProductRow[]>(initialProducts)
  const [vouchers, setVouchers] = useState<AdminVoucherRow[]>(initialVouchers)
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders)

  const [notice, setNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [showGuide, setShowGuide] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await fetch('/api/admins/logout', { method: 'POST', credentials: 'include' })
    } finally {
      window.location.assign('/')
    }
  }

  // Inventory filters & inline edits
  const [search, setSearch] = useState('')
  const [stockFilter, setStockFilter] = useState<'all' | 'in' | 'low' | 'out'>('all')
  const [brandFilter, setBrandFilter] = useState('all')
  const [sortBy, setSortBy] = useState<'name' | 'stock-asc' | 'price-asc' | 'price-desc'>('stock-asc')
  const [priceDrafts, setPriceDrafts] = useState<Record<string, { price: string; compareAt: string }>>({})
  const [receiveDrafts, setReceiveDrafts] = useState<Record<string, { qty: string; size: string }>>({})
  const [expandedSizesId, setExpandedSizesId] = useState<string | null>(null)
  const [sizeDrafts, setSizeDrafts] = useState<Record<string, SizeStockRow[]>>({})
  const [newSizeLabel, setNewSizeLabel] = useState<Record<string, string>>({})

  // Post new item form state
  const [itemBusy, setItemBusy] = useState(false)
  const [itemFile, setItemFile] = useState<File | null>(null)

  // Post voucher form state
  const [voucherBusy, setVoucherBusy] = useState(false)
  const [voucherType, setVoucherType] = useState<'percent' | 'fixed'>('percent')

  const brandMap = useMemo(
    () => new Map(brandOptions.map((option) => [option.value, option.label])),
    [brandOptions],
  )

  // KPI metrics
  const kpis = useMemo(() => {
    const published = products.filter((p) => p.listed).length
    const totalUnits = products.reduce((sum, p) => sum + p.stock, 0)
    const lowOrOut = products.filter((p) => p.stockStatus !== 'in').length
    const now = Date.now()
    const activeVouchers = vouchers.filter(
      (v) => v.active && (!v.endsAt || new Date(v.endsAt).getTime() > now),
    ).length
    const openOrders = orders.filter((o) => o.status === 'requested').length
    return { published, totalUnits, lowOrOut, activeVouchers, openOrders }
  }, [products, vouchers, orders])

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = products.filter((p) => {
      if (stockFilter !== 'all' && p.stockStatus !== stockFilter) return false
      if (brandFilter !== 'all' && p.brand !== brandFilter) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.productId.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.brandLabel.toLowerCase().includes(q)
      )
    })
    return [...list].sort((a, b) => {
      if (sortBy === 'stock-asc') return a.stock - b.stock
      if (sortBy === 'price-asc') return a.pricePHP - b.pricePHP
      if (sortBy === 'price-desc') return b.pricePHP - a.pricePHP
      return a.name.localeCompare(b.name)
    })
  }, [products, search, stockFilter, brandFilter, sortBy])

  async function savePrice(product: AdminProductRow) {
    const draft = priceDrafts[product.id]
    const nextPrice = Number(draft?.price ?? product.pricePHP)
    const rawCompare = (draft?.compareAt ?? (product.compareAtPHP ?? '')).toString().trim()
    const nextCompare = rawCompare === '' ? null : Number(rawCompare)

    if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
      setNotice({ kind: 'error', text: 'Price must be greater than ₱0.' })
      return
    }
    if (nextCompare !== null && (!Number.isFinite(nextCompare) || nextCompare <= nextPrice)) {
      setNotice({
        kind: 'error',
        text: 'Previous price must be higher than the current price (or leave blank).',
      })
      return
    }

    setBusyId(product.id)
    setNotice(null)
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(product.id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pricePHP: nextPrice, compareAtPHP: nextCompare }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setNotice({
          kind: 'error',
          text: json?.errors?.[0]?.message || json?.message || 'Could not update price.',
        })
        return
      }
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, pricePHP: nextPrice, compareAtPHP: nextCompare } : p,
        ),
      )
      setPriceDrafts((prev) => {
        const copy = { ...prev }
        delete copy[product.id]
        return copy
      })
      setNotice({ kind: 'success', text: `Updated price for ${product.name} to ${formatPHP(nextPrice)}.` })
      router.refresh()
    } finally {
      setBusyId(null)
    }
  }

  async function receiveStock(product: AdminProductRow) {
    const draft = receiveDrafts[product.id]
    const quantity = Number(draft?.qty || 0)
    const targetSize = draft?.size || product.sizeInventory[0]?.size || ''
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      setNotice({ kind: 'error', text: 'Enter a whole number of 1 or more units to receive.' })
      return
    }
    setBusyId(product.id)
    setNotice(null)
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(product.id)}/receive-stock`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quantity,
          ...(targetSize ? { size: targetSize } : {}),
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setNotice({ kind: 'error', text: json.error || 'Could not receive stock.' })
        return
      }
      const nextSizeInventory: SizeStockRow[] = Array.isArray(json.sizeInventory)
        ? json.sizeInventory.map((r: { size?: string; stock?: number }) => ({
            size: String(r.size ?? ''),
            stock: Number(r.stock ?? 0),
          }))
        : product.sizeInventory
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id
            ? {
                ...p,
                stock: json.stock,
                stockStatus: json.stockStatus,
                sizeInventory: nextSizeInventory,
                lastRestockedAt: new Date().toISOString(),
              }
            : p,
        ),
      )
      setSizeDrafts((prev) => {
        const copy = { ...prev }
        delete copy[product.id]
        return copy
      })
      setReceiveDrafts((prev) => ({ ...prev, [product.id]: { qty: '', size: targetSize } }))
      setNotice({
        kind: 'success',
        text: `Received +${quantity} units${targetSize ? ` (Size ${targetSize})` : ''} for ${product.name}. On hand: ${json.stock}.`,
      })
      router.refresh()
    } finally {
      setBusyId(null)
    }
  }

  async function saveSizeInventory(product: AdminProductRow) {
    const rows = sizeDrafts[product.id] ?? product.sizeInventory
    setBusyId(product.id)
    setNotice(null)
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(product.id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sizeInventory: rows }),
      })
      const json = await res.json().catch(() => ({}))
      const updated = json?.doc ?? json
      if (!res.ok) {
        setNotice({
          kind: 'error',
          text: json?.errors?.[0]?.message || json?.message || 'Could not update size inventory.',
        })
        return
      }
      const nextStock = Number(updated?.stock ?? rows.reduce((s, r) => s + r.stock, 0))
      const nextStatus =
        updated?.stockStatus ||
        (nextStock <= 0 ? 'out' : nextStock <= product.lowStockAt ? 'low' : 'in')
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id
            ? { ...p, stock: nextStock, stockStatus: nextStatus, sizeInventory: rows }
            : p,
        ),
      )
      setSizeDrafts((prev) => {
        const copy = { ...prev }
        delete copy[product.id]
        return copy
      })
      setNotice({
        kind: 'success',
        text: `Saved per-size inventory for ${product.name} (Total: ${nextStock} pairs).`,
      })
      router.refresh()
    } finally {
      setBusyId(null)
    }
  }

  async function toggleListed(product: AdminProductRow) {
    setBusyId(product.id)
    setNotice(null)
    try {
      const nextListed = !product.listed
      const res = await fetch(`/api/products/${encodeURIComponent(product.id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listed: nextListed }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setNotice({
          kind: 'error',
          text: json?.errors?.[0]?.message || json?.message || 'Could not update listing status.',
        })
        return
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, listed: nextListed } : p)),
      )
      setNotice({
        kind: 'success',
        text: `${product.name} is now ${nextListed ? 'published to storefront' : 'unlisted (draft)'}.`,
      })
      router.refresh()
    } finally {
      setBusyId(null)
    }
  }

  async function deleteProduct(product: AdminProductRow) {
    if (!window.confirm(`Delete "${product.name}" (${product.productId})? This cannot be undone.`)) {
      return
    }
    setBusyId(product.id)
    setNotice(null)
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(product.id)}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (!res.ok) {
        setNotice({ kind: 'error', text: 'Could not delete product.' })
        return
      }
      setProducts((prev) => prev.filter((p) => p.id !== product.id))
      setNotice({ kind: 'success', text: `Deleted ${product.name}.` })
      router.refresh()
    } finally {
      setBusyId(null)
    }
  }

  async function handleCreateProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    if (!itemFile) {
      setNotice({ kind: 'error', text: 'Please select a product photo to upload.' })
      return
    }

    const name = String(data.get('name') || '').trim()
    const productId = String(data.get('productId') || '').trim()
    const brand = String(data.get('brand') || '')
    const category = String(data.get('category') || '')
    const audience = String(data.get('audience') || '')
    const color = String(data.get('color') || '').trim()
    const location = String(data.get('location') || '').trim()
    const pricePHP = Number(data.get('pricePHP'))
    const rawCompare = String(data.get('compareAtPHP') || '').trim()
    const compareAtPHP = rawCompare === '' ? undefined : Number(rawCompare)
    const stock = Number(data.get('stock'))
    const lowStockAt = Number(data.get('lowStockAt'))
    const rawSizes = String(data.get('sizeOptions') || '').trim()
    const sizeLabels = rawSizes
      ? rawSizes
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : audience === 'Kids'
        ? ['1', '2', '3', '4', '5', '6']
        : ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12']
    const perSizeStock = Math.max(0, Math.floor(stock))
    const sizeInventory: SizeStockRow[] = sizeLabels.map((size) => ({
      size,
      stock: perSizeStock,
    }))
    const listed = data.get('listed') === 'on'

    setItemBusy(true)
    setNotice(null)
    try {
      // 1. Upload image to Media collection
      const mediaForm = new FormData()
      mediaForm.append('file', itemFile)
      mediaForm.append('_payload', JSON.stringify({ alt: `${name} — ${color}` }))
      const mediaRes = await fetch('/api/media', {
        method: 'POST',
        credentials: 'include',
        body: mediaForm,
      })
      const mediaJson = await mediaRes.json().catch(() => ({}))
      const mediaDoc = mediaJson?.doc ?? mediaJson
      if (!mediaRes.ok || !mediaDoc?.id) {
        setNotice({
          kind: 'error',
          text: mediaJson?.errors?.[0]?.message || mediaJson?.message || 'Failed to upload product photo.',
        })
        return
      }

      // 2. Create Product
      const productRes = await fetch('/api/products', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          name,
          brand,
          category,
          audience,
          color,
          location: location || undefined,
          image: mediaDoc.id,
          pricePHP,
          compareAtPHP,
          stock: sizeInventory.reduce((s, r) => s + r.stock, 0),
          lowStockAt,
          sizeInventory,
          listed,
          lastRestockedAt: new Date().toISOString(),
        }),
      })
      const productJson = await productRes.json().catch(() => ({}))
      const created = productJson?.doc ?? productJson
      if (!productRes.ok || !created?.id) {
        setNotice({
          kind: 'error',
          text:
            productJson?.errors?.[0]?.message ||
            productJson?.message ||
            'Could not create product. Check that Product ID is unique.',
        })
        return
      }

      const newRow: AdminProductRow = {
        id: String(created.id),
        productId: created.productId,
        name: created.name,
        brand: created.brand,
        brandLabel: brandMap.get(String(created.brand)) ?? String(created.brand),
        category: created.category,
        audience: created.audience,
        color: created.color,
        location: created.location || '',
        pricePHP: created.pricePHP,
        compareAtPHP: created.compareAtPHP ?? null,
        stock: created.stock,
        lowStockAt: created.lowStockAt,
        stockStatus: created.stockStatus || (stock <= 0 ? 'out' : stock <= lowStockAt ? 'low' : 'in'),
        listed: Boolean(created.listed),
        imageUrl: mediaDoc.url || null,
        lastRestockedAt: created.lastRestockedAt || null,
        sizeInventory: Array.isArray(created.sizeInventory)
          ? created.sizeInventory.map((r: { size?: string; stock?: number }) => ({
              size: String(r.size ?? ''),
              stock: Number(r.stock ?? 0),
            }))
          : sizeInventory,
      }
      setProducts((prev) => [newRow, ...prev])
      form.reset()
      setItemFile(null)
      setNotice({ kind: 'success', text: `Posted "${name}" (${productId}) to inventory.` })
      setTab('inventory')
      router.refresh()
    } finally {
      setItemBusy(false)
    }
  }

  async function handleCreateVoucher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const code = String(data.get('code') || '')
      .trim()
      .toUpperCase()
    const discountType = String(data.get('discountType') || 'percent') as 'percent' | 'fixed'
    const discountValue = Number(data.get('discountValue'))
    const maxCustomers = Number(data.get('maxCustomers'))
    const rawEndsAt = String(data.get('endsAt') || '').trim()
    const endsAt = rawEndsAt ? new Date(rawEndsAt).toISOString() : undefined
    const active = data.get('active') === 'on'

    setVoucherBusy(true)
    setNotice(null)
    try {
      const res = await fetch('/api/vouchers', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          discountType,
          discountValue,
          maxCustomers,
          endsAt,
          active,
        }),
      })
      const json = await res.json().catch(() => ({}))
      const created = json?.doc ?? json
      if (!res.ok || !created?.id) {
        setNotice({
          kind: 'error',
          text: json?.errors?.[0]?.message || json?.message || 'Could not create voucher.',
        })
        return
      }
      setVouchers((prev) => [
        {
          id: String(created.id),
          code: created.code,
          discountType: created.discountType,
          discountValue: created.discountValue,
          maxCustomers: created.maxCustomers,
          usedCount: 0,
          active: Boolean(created.active),
          endsAt: created.endsAt ?? null,
        },
        ...prev,
      ])
      form.reset()
      setNotice({
        kind: 'success',
        text: `Voucher ${created.code} created (limit: ${created.maxCustomers} customers).`,
      })
      router.refresh()
    } finally {
      setVoucherBusy(false)
    }
  }

  async function toggleVoucherActive(voucher: AdminVoucherRow) {
    setBusyId(voucher.id)
    setNotice(null)
    try {
      const nextActive = !voucher.active
      const res = await fetch(`/api/vouchers/${encodeURIComponent(voucher.id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: nextActive }),
      })
      if (!res.ok) {
        setNotice({ kind: 'error', text: 'Could not update voucher status.' })
        return
      }
      setVouchers((prev) =>
        prev.map((v) => (v.id === voucher.id ? { ...v, active: nextActive } : v)),
      )
      setNotice({
        kind: 'success',
        text: `Voucher ${voucher.code} is now ${nextActive ? 'active' : 'paused'}.`,
      })
      router.refresh()
    } finally {
      setBusyId(null)
    }
  }

  async function updateOrderStatus(
    order: AdminOrderRow,
    status: 'requested' | 'confirmed' | 'declined',
  ) {
    setBusyId(order.id)
    setNotice(null)
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) {
        setNotice({ kind: 'error', text: 'Could not update order status.' })
        return
      }
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)))
      setNotice({ kind: 'success', text: `Order ${order.reference} marked as ${status}.` })
      router.refresh()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className={styles.workspace} aria-labelledby="allsoles-admin-title">
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>ALLSOLES / STORE OPERATIONS</p>
          <h1 id="allsoles-admin-title" className={styles.title}>
            Inventory, Pricing &amp; Promotions
          </h1>
          <p className={styles.subtitle}>
            Post new footwear, adjust peso prices, manage stock levels, and control voucher usage limits.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.btnSmall}
            onClick={() => setShowGuide((v) => !v)}
          >
            {showGuide ? 'Hide quick guide' : 'Show quick guide'}
          </button>
          <a className={styles.btnSecondary} href="/" target="_blank" rel="noreferrer">
            View storefront ↗
          </a>
          <button type="button" className={styles.btnSecondary} onClick={() => setTab('vouchers')}>
            + Post voucher
          </button>
          <button type="button" className={styles.btnPrimary} onClick={() => setTab('post-item')}>
            + Post new item
          </button>
          <button
            type="button"
            className={styles.btnDanger}
            style={{ padding: '9px 14px', fontSize: 12 }}
            disabled={loggingOut}
            onClick={() => void handleLogout()}
          >
            {loggingOut ? 'Logging out…' : 'Log out'}
          </button>
        </div>
      </div>

      {showGuide && (
        <div className={styles.guideBox} aria-label="Quick start guide">
          <div className={styles.guideHeader}>
            <strong>New to ALLSOLES Admin? Click any step below to get started:</strong>
            <button type="button" className={styles.btnSmall} onClick={() => setShowGuide(false)}>
              Got it
            </button>
          </div>
          <div className={styles.guideGrid}>
            <button type="button" className={styles.guideCard} onClick={() => setTab('post-item')}>
              <span className={styles.guideStep}>Step 1 · Catalog</span>
              <strong>Post a new shoe</strong>
              <span>Upload a photo, set the peso price, and initialize stock per US size.</span>
            </button>
            <button type="button" className={styles.guideCard} onClick={() => setTab('inventory')}>
              <span className={styles.guideStep}>Step 2 · Inventory</span>
              <strong>Adjust prices &amp; sizes</strong>
              <span>Edit prices inline, click Sizes to edit stock per size, or use + Receive.</span>
            </button>
            <button type="button" className={styles.guideCard} onClick={() => setTab('vouchers')}>
              <span className={styles.guideStep}>Step 3 · Promotions</span>
              <strong>Post a voucher</strong>
              <span>Create a % or ₱ discount code and cap how many customers can use it.</span>
            </button>
            <button type="button" className={styles.guideCard} onClick={() => setTab('orders')}>
              <span className={styles.guideStep}>Step 4 · Fulfillment</span>
              <strong>Confirm or decline orders</strong>
              <span>Review customer requests. Declining automatically restores size stock.</span>
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Published Styles</span>
          <strong className={styles.kpiValue}>{kpis.published}</strong>
          <span className={styles.kpiHint}>of {products.length} total items</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Total Inventory</span>
          <strong className={styles.kpiValue}>{kpis.totalUnits.toLocaleString()}</strong>
          <span className={styles.kpiHint}>pairs on hand</span>
        </div>
        <div className={`${styles.kpiCard} ${kpis.lowOrOut > 0 ? styles.kpiCardAlert : ''}`}>
          <span className={styles.kpiLabel}>Stock Alerts</span>
          <strong className={styles.kpiValue}>{kpis.lowOrOut}</strong>
          <span className={styles.kpiHint}>low or out of stock</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Active Vouchers</span>
          <strong className={styles.kpiValue}>{kpis.activeVouchers}</strong>
          <span className={styles.kpiHint}>of {vouchers.length} created</span>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Open Orders</span>
          <strong className={styles.kpiValue}>{kpis.openOrders}</strong>
          <span className={styles.kpiHint}>awaiting confirmation</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className={styles.tabs} role="tablist" aria-label="Admin workspace sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'inventory'}
          className={`${styles.tab} ${tab === 'inventory' ? styles.tabActive : ''}`}
          onClick={() => setTab('inventory')}
        >
          Inventory &amp; Pricing ({products.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'post-item'}
          className={`${styles.tab} ${tab === 'post-item' ? styles.tabActive : ''}`}
          onClick={() => setTab('post-item')}
        >
          Post New Item
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'vouchers'}
          className={`${styles.tab} ${tab === 'vouchers' ? styles.tabActive : ''}`}
          onClick={() => setTab('vouchers')}
        >
          Vouchers &amp; Usage ({vouchers.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'orders'}
          className={`${styles.tab} ${tab === 'orders' ? styles.tabActive : ''}`}
          onClick={() => setTab('orders')}
        >
          Order Requests ({orders.length})
        </button>
      </div>

      {notice && (
        <div
          role={notice.kind === 'error' ? 'alert' : 'status'}
          className={notice.kind === 'error' ? styles.bannerError : styles.bannerSuccess}
        >
          <span>{notice.text}</span>
          <button type="button" className={styles.btnSmall} onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: INVENTORY & PRICING */}
      {tab === 'inventory' && (
        <div>
          <div className={styles.toolbar}>
            <input
              type="search"
              className={styles.searchInput}
              placeholder="Search by Product ID, name, color, brand, or location…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className={styles.selectInput}
              aria-label="Filter by stock status"
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as typeof stockFilter)}
            >
              <option value="all">All stock statuses</option>
              <option value="in">In stock</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </select>
            <select
              className={styles.selectInput}
              aria-label="Filter by brand"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
            >
              <option value="all">All brands</option>
              {brandOptions.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
            <select
              className={styles.selectInput}
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            >
              <option value="stock-asc">Sort: Lowest stock first</option>
              <option value="name">Sort: Name (A–Z)</option>
              <option value="price-asc">Sort: Price (Low–High)</option>
              <option value="price-desc">Sort: Price (High–Low)</option>
            </select>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price &amp; Compare-at (₱)</th>
                  <th>Stock &amp; Receive</th>
                  <th>Storefront</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: '#74756d' }}>
                      No matching products found. Click <strong>Post New Item</strong> to add one.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const draft = priceDrafts[product.id]
                    const priceVal = draft?.price ?? String(product.pricePHP)
                    const compareVal = draft?.compareAt ?? (product.compareAtPHP ? String(product.compareAtPHP) : '')
                    const priceDirty =
                      draft !== undefined &&
                      (draft.price !== String(product.pricePHP) ||
                        draft.compareAt !== (product.compareAtPHP ? String(product.compareAtPHP) : ''))

                    const isExpanded = expandedSizesId === product.id
                    const currentSizeRows = sizeDrafts[product.id] ?? product.sizeInventory
                    const receiveDraft = receiveDrafts[product.id]

                    return (
                      <Fragment key={product.id}>
                        <tr>
                          <td>
                            <div className={styles.productCell}>
                              <img
                                src={product.imageUrl || '/brand/product-placeholder.svg'}
                                alt={product.name}
                                className={styles.thumb}
                              />
                              <div>
                                <span className={styles.productName}>{product.name}</span>
                                <span className={styles.productMeta}>
                                  ID: {product.productId} &middot; {product.color}
                                  {product.location ? ` · ${product.location}` : ''}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontWeight: 600, display: 'block' }}>{product.brandLabel}</span>
                            <span className={styles.productMeta}>
                              {product.audience} · {product.category}
                            </span>
                          </td>
                          <td>
                            <div className={styles.inlineGroup}>
                              <input
                                type="number"
                                min={0.01}
                                step="0.01"
                                aria-label={`Price for ${product.name}`}
                                className={styles.numInput}
                                value={priceVal}
                                onChange={(e) =>
                                  setPriceDrafts((prev) => ({
                                    ...prev,
                                    [product.id]: {
                                      price: e.target.value,
                                      compareAt: prev[product.id]?.compareAt ?? compareVal,
                                    },
                                  }))
                                }
                              />
                              <input
                                type="number"
                                min={0.01}
                                step="0.01"
                                placeholder="Was"
                                title="Previous price (optional)"
                                aria-label={`Previous price for ${product.name}`}
                                className={styles.numInput}
                                value={compareVal}
                                onChange={(e) =>
                                  setPriceDrafts((prev) => ({
                                    ...prev,
                                    [product.id]: {
                                      price: prev[product.id]?.price ?? priceVal,
                                      compareAt: e.target.value,
                                    },
                                  }))
                                }
                              />
                              <button
                                type="button"
                                className={priceDirty ? styles.btnSmallDark : styles.btnSmall}
                                disabled={busyId === product.id}
                                onClick={() => savePrice(product)}
                              >
                                Save
                              </button>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              <div className={styles.inlineGroup}>
                                <span
                                  className={
                                    product.stockStatus === 'out'
                                      ? styles.badgeOut
                                      : product.stockStatus === 'low'
                                        ? styles.badgeLow
                                        : styles.badgeIn
                                  }
                                >
                                  {product.stockStatus === 'out'
                                    ? 'Out of stock'
                                    : product.stockStatus === 'low'
                                      ? `Low (${product.stock})`
                                      : `In stock (${product.stock})`}
                                </span>
                                <button
                                  type="button"
                                  className={isExpanded ? styles.btnSmallDark : styles.btnSmall}
                                  onClick={() =>
                                    setExpandedSizesId(isExpanded ? null : product.id)
                                  }
                                >
                                  {isExpanded
                                    ? 'Hide sizes'
                                    : `Sizes (${product.sizeInventory.length})`}
                                </button>
                              </div>
                              <div className={styles.inlineGroup}>
                                {product.sizeInventory.length > 0 && (
                                  <select
                                    className={styles.selectInput}
                                    style={{ padding: '5px 6px', fontSize: 11 }}
                                    aria-label={`Size to receive for ${product.name}`}
                                    value={receiveDraft?.size ?? product.sizeInventory[0].size}
                                    onChange={(e) =>
                                      setReceiveDrafts((prev) => ({
                                        ...prev,
                                        [product.id]: {
                                          qty: prev[product.id]?.qty ?? '',
                                          size: e.target.value,
                                        },
                                      }))
                                    }
                                  >
                                    {product.sizeInventory.map((row) => (
                                      <option key={row.size} value={row.size}>
                                        US {row.size} ({row.stock})
                                      </option>
                                    ))}
                                  </select>
                                )}
                                <input
                                  type="number"
                                  min={1}
                                  step={1}
                                  placeholder="+Qty"
                                  aria-label={`Receive stock quantity for ${product.name}`}
                                  className={styles.numInputSmall}
                                  value={receiveDraft?.qty ?? ''}
                                  onChange={(e) =>
                                    setReceiveDrafts((prev) => ({
                                      ...prev,
                                      [product.id]: {
                                        qty: e.target.value,
                                        size:
                                          prev[product.id]?.size ??
                                          product.sizeInventory[0]?.size ??
                                          '',
                                      },
                                    }))
                                  }
                                />
                                <button
                                  type="button"
                                  className={styles.btnSmall}
                                  disabled={busyId === product.id || !receiveDraft?.qty}
                                  onClick={() => receiveStock(product)}
                                >
                                  + Receive
                                </button>
                              </div>
                            </div>
                          </td>
                          <td>
                            <button
                              type="button"
                              className={product.listed ? styles.badgeIn : styles.btnSmall}
                              style={{ border: '1px solid #d8dbc9', cursor: 'pointer' }}
                              disabled={busyId === product.id}
                              onClick={() => toggleListed(product)}
                            >
                              {product.listed ? 'Published' : 'Draft'}
                            </button>
                          </td>
                          <td>
                            <div className={styles.inlineGroup}>
                              <a
                                className={styles.btnSmall}
                                href={`/admin/collections/products/${encodeURIComponent(product.id)}`}
                              >
                                Details
                              </a>
                              <button
                                type="button"
                                className={styles.btnDanger}
                                disabled={busyId === product.id}
                                onClick={() => deleteProduct(product)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr>
                            <td colSpan={6} className={styles.sizeDrawer}>
                              <div className={styles.sizeDrawerHeader}>
                                <div>
                                  <strong>Inventory per size — {product.name}</strong>
                                  <span className={styles.productMeta}>
                                    Adjust individual size counts below. Total stock updates automatically (Alert ≤ {product.lowStockAt}).
                                  </span>
                                </div>
                                <div className={styles.inlineGroup}>
                                  <input
                                    type="text"
                                    placeholder="Add size (e.g. 11.5)"
                                    className={styles.numInput}
                                    style={{ width: 130 }}
                                    value={newSizeLabel[product.id] ?? ''}
                                    onChange={(e) =>
                                      setNewSizeLabel((prev) => ({
                                        ...prev,
                                        [product.id]: e.target.value,
                                      }))
                                    }
                                  />
                                  <button
                                    type="button"
                                    className={styles.btnSmall}
                                    onClick={() => {
                                      const label = (newSizeLabel[product.id] ?? '').trim()
                                      if (!label) return
                                      if (currentSizeRows.some((r) => r.size === label)) return
                                      setSizeDrafts((prev) => ({
                                        ...prev,
                                        [product.id]: [...currentSizeRows, { size: label, stock: 0 }],
                                      }))
                                      setNewSizeLabel((prev) => ({ ...prev, [product.id]: '' }))
                                    }}
                                  >
                                    + Add size
                                  </button>
                                  <button
                                    type="button"
                                    className={styles.btnSmallDark}
                                    disabled={busyId === product.id}
                                    onClick={() => saveSizeInventory(product)}
                                  >
                                    Save sizes
                                  </button>
                                </div>
                              </div>
                              <div className={styles.sizeGridEditor}>
                                {currentSizeRows.map((row) => (
                                  <label
                                    key={row.size}
                                    className={`${styles.sizeBox} ${row.stock === 0 ? styles.sizeBoxOut : ''}`}
                                  >
                                    <span>US {row.size}</span>
                                    <input
                                      type="number"
                                      min={0}
                                      step={1}
                                      value={row.stock}
                                      onChange={(e) => {
                                        const val = Math.max(0, Math.floor(Number(e.target.value) || 0))
                                        setSizeDrafts((prev) => ({
                                          ...prev,
                                          [product.id]: currentSizeRows.map((r) =>
                                            r.size === row.size ? { ...r, stock: val } : r,
                                          ),
                                        }))
                                      }}
                                    />
                                  </label>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: POST NEW ITEM */}
      {tab === 'post-item' && (
        <form className={styles.panelCard} onSubmit={handleCreateProduct}>
          <h2 className={styles.sectionTitle}>Post a New Shoe Item</h2>
          <p className={styles.sectionDesc}>
            Uploads the product photo and creates the catalog &amp; inventory record in one step.
          </p>
          <div className={styles.formGrid}>
            <label className={styles.field}>
              Product ID *
              <input name="productId" required placeholder="e.g. NK-AF1-001" maxLength={40} />
              <span className={styles.fieldHint}>Unique code (letters, numbers, ., -, _).</span>
            </label>
            <label className={styles.field}>
              Shoe Name *
              <input name="name" required minLength={2} maxLength={150} placeholder="e.g. Nike Air Force 1 '07" />
            </label>
            <label className={styles.field}>
              Brand *
              <select name="brand" required defaultValue={brandOptions[0]?.value}>
                {brandOptions.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              Category *
              <select name="category" required defaultValue={categoryOptions[0]}>
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              Audience *
              <select name="audience" required defaultValue={audienceOptions[0]}>
                {audienceOptions.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              Color *
              <input name="color" required maxLength={120} placeholder="e.g. Triple White" />
            </label>
            <label className={styles.field}>
              Price (₱) *
              <input name="pricePHP" type="number" required min={0.01} step="0.01" placeholder="5495" />
            </label>
            <label className={styles.field}>
              Previous Price (₱)
              <input name="compareAtPHP" type="number" min={0.01} step="0.01" placeholder="Optional sale compare-at" />
            </label>
            <label className={styles.field}>
              Initial Stock *
              <input name="stock" type="number" required min={0} step={1} defaultValue={10} />
            </label>
            <label className={styles.field}>
              Reorder Alert Level *
              <input name="lowStockAt" type="number" required min={0} step={1} defaultValue={5} />
            </label>
            <label className={styles.field}>
              Storage Location
              <input name="location" maxLength={80} placeholder="e.g. Aisle 2 / Rack B" />
            </label>
            <label className={styles.field}>
              Sizes (comma-separated)
              <input name="sizeOptions" placeholder="e.g. 7, 8, 8.5, 9, 10" />
              <span className={styles.fieldHint}>Leave blank for standard size run.</span>
            </label>
            <label className={styles.field}>
              Product Photo *
              <input
                type="file"
                accept="image/*"
                required
                onChange={(e) => setItemFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
          <label className={styles.checkboxRow}>
            <input type="checkbox" name="listed" defaultChecked />
            Publish to storefront immediately
          </label>
          <div className={styles.formFooter}>
            <button type="submit" className={styles.btnPrimary} disabled={itemBusy}>
              {itemBusy ? 'Posting item…' : 'Post item to inventory'}
            </button>
            <button type="button" className={styles.btnSecondary} onClick={() => setTab('inventory')}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: VOUCHERS & USAGE */}
      {tab === 'vouchers' && (
        <div className={styles.splitGrid}>
          <form className={styles.panelCard} onSubmit={handleCreateVoucher}>
            <h2 className={styles.sectionTitle}>Post a Voucher</h2>
            <p className={styles.sectionDesc}>
              Set the discount and how many customers can redeem it. Each signed-in customer can use a code once.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label className={styles.field}>
                Voucher Code *
                <input
                  name="code"
                  required
                  minLength={3}
                  maxLength={30}
                  placeholder="e.g. RUNNERS15"
                  style={{ textTransform: 'uppercase' }}
                />
              </label>
              <label className={styles.field}>
                Discount Type *
                <select
                  name="discountType"
                  value={voucherType}
                  onChange={(e) => setVoucherType(e.target.value as 'percent' | 'fixed')}
                >
                  <option value="percent">Percentage off (%)</option>
                  <option value="fixed">Fixed pesos off (₱)</option>
                </select>
              </label>
              <label className={styles.field}>
                {voucherType === 'percent' ? 'Discount Percentage (1–100) *' : 'Discount Amount (₱) *'}
                <input
                  name="discountValue"
                  type="number"
                  required
                  min={voucherType === 'percent' ? 1 : 0.01}
                  max={voucherType === 'percent' ? 100 : 1000000}
                  step={voucherType === 'percent' ? 1 : '0.01'}
                  placeholder={voucherType === 'percent' ? '15' : '500'}
                />
              </label>
              <label className={styles.field}>
                Maximum Customers (Usage Limit) *
                <input
                  name="maxCustomers"
                  type="number"
                  required
                  min={1}
                  max={100000}
                  step={1}
                  defaultValue={100}
                />
                <span className={styles.fieldHint}>How many users can redeem this voucher.</span>
              </label>
              <label className={styles.field}>
                Expiration Date (Optional)
                <input name="endsAt" type="datetime-local" />
              </label>
            </div>
            <label className={styles.checkboxRow}>
              <input type="checkbox" name="active" defaultChecked />
              Active at checkout immediately
            </label>
            <div className={styles.formFooter}>
              <button type="submit" className={styles.btnPrimary} disabled={voucherBusy}>
                {voucherBusy ? 'Posting voucher…' : 'Post voucher'}
              </button>
            </div>
          </form>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Usage Limit</th>
                  <th>Expires</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vouchers.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: '#74756d' }}>
                      No vouchers posted yet. Create one on the left.
                    </td>
                  </tr>
                ) : (
                  vouchers.map((v) => {
                    const pct = Math.min(100, Math.round((v.usedCount / Math.max(1, v.maxCustomers)) * 100))
                    const remaining = Math.max(0, v.maxCustomers - v.usedCount)
                    return (
                      <tr key={v.id}>
                        <td>
                          <strong>{v.code}</strong>
                        </td>
                        <td>
                          {v.discountType === 'percent'
                            ? `${v.discountValue}% off`
                            : `${formatPHP(v.discountValue)} off`}
                        </td>
                        <td>
                          <div style={{ fontSize: 12, fontWeight: 600 }}>
                            {v.usedCount} / {v.maxCustomers} used ({remaining} left)
                          </div>
                          <div className={styles.progressTrack}>
                            <div className={styles.progressFill} style={{ width: `${pct}%` }} />
                          </div>
                        </td>
                        <td>
                          {v.endsAt ? new Date(v.endsAt).toLocaleDateString('en-PH') : 'No expiry'}
                        </td>
                        <td>
                          <span className={v.active ? styles.badgeIn : styles.badgeOut}>
                            {v.active ? 'Active' : 'Paused'}
                          </span>
                        </td>
                        <td>
                          <div className={styles.inlineGroup}>
                            <button
                              type="button"
                              className={styles.btnSmall}
                              disabled={busyId === v.id}
                              onClick={() => toggleVoucherActive(v)}
                            >
                              {v.active ? 'Pause' : 'Activate'}
                            </button>
                            <a
                              className={styles.btnSmall}
                              href={`/admin/collections/vouchers/${encodeURIComponent(v.id)}`}
                            >
                              Edit
                            </a>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: ORDERS */}
      {tab === 'orders' && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Voucher</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 28, color: '#74756d' }}>
                    No customer order requests yet.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <a
                        href={`/admin/collections/orders/${encodeURIComponent(order.id)}`}
                        style={{ fontWeight: 600, color: '#232420' }}
                      >
                        {order.reference}
                      </a>
                      <span className={styles.productMeta}>
                        {new Date(order.createdAt).toLocaleDateString('en-PH')}
                      </span>
                    </td>
                    <td>{order.customerLabel}</td>
                    <td>{order.itemCount} pair(s)</td>
                    <td>{order.voucherCode || '—'}</td>
                    <td>
                      <strong>{formatPHP(order.totalPHP)}</strong>
                    </td>
                    <td>
                      <span
                        className={
                          order.status === 'confirmed'
                            ? styles.badgeIn
                            : order.status === 'declined'
                              ? styles.badgeOut
                              : styles.badgeLow
                        }
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <div className={styles.inlineGroup}>
                        {order.status !== 'confirmed' && (
                          <button
                            type="button"
                            className={styles.btnSmallDark}
                            disabled={busyId === order.id}
                            onClick={() => updateOrderStatus(order, 'confirmed')}
                          >
                            Confirm
                          </button>
                        )}
                        {order.status !== 'declined' && (
                          <button
                            type="button"
                            className={styles.btnDanger}
                            disabled={busyId === order.id}
                            onClick={() => updateOrderStatus(order, 'declined')}
                          >
                            Decline
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
