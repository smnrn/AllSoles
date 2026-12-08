'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Icon } from './components'
import { brandName, money, shippingPolicy, type CartItem } from './data'
import ResponsiveImage from './ResponsiveImage'

type Customer = { name: string; email: string }
type Order = {
  reference: string
  status: 'requested' | 'confirmed' | 'declined'
  totalPHP: number
  discountPHP: number
  voucherCode?: string | null
  createdAt: string
}
type Quote = {
  subtotalPHP: number
  shippingPHP: number
  discountPHP: number
  totalPHP: number
  code: string
}

async function post<T>(
  path: 'session' | 'checkout',
  body: object,
): Promise<T & { error?: string }> {
  const response = await fetch(`/store-api/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return await response.json()
}

export function useCustomer() {
  const [customer, setCustomer] = useState<Customer | null | undefined>(undefined)
  useEffect(() => {
    const controller = new AbortController()
    fetch('/store-api/session', { signal: controller.signal })
      .then((response) => response.json())
      .then((value: { customer?: Customer | null }) => setCustomer(value.customer ?? null))
      .catch(() => {
        if (!controller.signal.aborted) setCustomer(null)
      })
    return () => controller.abort()
  }, [])
  return [customer, setCustomer] as const
}

export function CustomerAccess({
  customer,
  onCustomer,
}: {
  customer: Customer | null | undefined
  onCustomer: (customer: Customer | null) => void
}) {
  const [signup, setSignup] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const result = await post<{ customer: Customer; role?: string; redirect?: string }>(
        'session',
        {
          action: signup ? 'signup' : 'login',
          email: data.get('email'),
          password: data.get('password'),
          ...(signup ? { name: data.get('name') } : {}),
        },
      )
      if (result.error) setError(result.error)
      else if (result.role === 'admin' && result.redirect) window.location.assign(result.redirect)
      else onCustomer(result.customer)
    } catch {
      setError('We could not reach the store. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (customer === undefined) return <p role="status">Checking your account…</p>
  if (customer)
    return (
      <div className="my-4 flex flex-wrap items-center justify-between gap-3 border border-[#e6e2dd] bg-[#f7f7f2] p-4">
        <div>
          <strong className="block">{customer.name}</strong>
          <span className="break-all text-xs">{customer.email}</span>
        </div>
        <button
          type="button"
          className="text-link"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            setError('')
            try {
              const result = await post<{ customer: null }>('session', { action: 'logout' })
              if (result.error) setError(result.error)
              else onCustomer(null)
            } catch {
              setError('We could not sign you out. Please try again.')
            } finally {
              setBusy(false)
            }
          }}
        >
          Sign out
        </button>
        {error && (
          <span role="alert" className="w-full text-xs text-[#9e4e3b]">
            {error}
          </span>
        )}
      </div>
    )
  return (
    <div className="my-5 border border-[#e6e2dd] bg-[#fdfbf9] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap gap-4" aria-label="Account options">
        <button
          type="button"
          aria-pressed={!signup}
          className={!signup ? 'text-link font-bold' : 'text-link'}
          onClick={() => {
            setSignup(false)
            setError('')
          }}
        >
          Sign in
        </button>
        <button
          type="button"
          aria-pressed={signup}
          className={signup ? 'text-link font-bold' : 'text-link'}
          onClick={() => {
            setSignup(true)
            setError('')
          }}
        >
          Create account
        </button>
      </div>
      <form className="checkout-form" onSubmit={submit}>
        {signup && (
          <label>
            Name
            <input name="name" autoComplete="name" required minLength={2} maxLength={80} />
          </label>
        )}
        <label>
          Email address
          <input name="email" type="email" required maxLength={254} autoComplete="email" />
        </label>
        <label>
          Password
          <span style={{ position: 'relative', display: 'block' }}>
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={signup ? 10 : undefined}
              maxLength={128}
              autoComplete={signup ? 'new-password' : 'current-password'}
              style={{ width: '100%', paddingRight: 64 }}
            />
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((value) => !value)}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: 12,
                textDecoration: 'underline',
                background: 'none',
                border: 0,
                cursor: 'pointer',
              }}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </span>
        </label>
        {signup && <small>Use at least 10 characters.</small>}
        {error && (
          <p role="alert" className="text-sm text-[#9e4e3b]">
            {error}
          </p>
        )}
        <button type="submit" className="button button-dark" disabled={busy}>
          {busy ? 'Please wait…' : signup ? 'Create customer account' : 'Sign in to ALLSOLES'}
          <Icon name="arrow" size={18} />
        </button>
      </form>
    </div>
  )
}

export function CheckoutFlow({
  customer,
  onCustomer,
  cart,
  onBackToBag,
  onComplete,
  onHome,
}: {
  customer: Customer | null | undefined
  onCustomer: (customer: Customer | null) => void
  cart: CartItem[]
  onBackToBag?: () => void
  onComplete: () => void
  onHome: () => void
}) {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [quote, setQuote] = useState<Quote | null>(null)
  const [order, setOrder] = useState<Order | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const requestKey = useRef<string | null>(null)

  const check = useCallback(
    async (action: 'quote' | 'submit', voucherOverride?: string) => {
      if (!cart.length) return
      setBusy(true)
      setError('')
      try {
        const result = await post<{ quote?: Quote; order?: Order }>('checkout', {
          action,
          voucher: voucherOverride !== undefined ? voucherOverride : code,
          lines: cart.map(({ product, size, colorway, quantity }) => ({
            product: product.catalogId,
            size: String(size),
            colorway: colorway.id,
            quantity,
          })),
          ...(action === 'submit'
            ? {
                requestKey: (requestKey.current ??= crypto.randomUUID()),
                expectedTotal: quote?.totalPHP,
                expectedDiscount: quote?.discountPHP,
              }
            : {}),
        })
        if (result.quote) setQuote(result.quote)
        else if (result.error) setQuote(null)
        if (result.order) {
          setOrder(result.order)
          onComplete()
          router.refresh()
        }
        if (result.error) setError(result.error)
      } catch {
        setError('We could not reach the store. Please try again.')
      } finally {
        setBusy(false)
      }
    },
    [cart, code, onComplete, quote?.discountPHP, quote?.totalPHP, router],
  )

  useEffect(() => {
    if (customer && cart.length > 0 && !order) {
      void check('quote', '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(customer), cart.length])

  if (order)
    return (
      <div className="empty-state">
        <div className="success-circle">
          <Icon name="check" size={30} />
        </div>
        <span className="eyebrow muted">{order.reference}</span>
        <h2>Order request received.</h2>
        <p>
          We saved your request for <strong>{money(order.totalPHP)}</strong>. No payment was taken.
          Our team will confirm stock and follow up shortly.
        </p>
        <button type="button" className="button button-dark" onClick={onHome}>
          Continue shopping <Icon name="arrow" size={18} />
        </button>
      </div>
    )

  const liveSubtotal = cart.reduce((sum, item) => sum + item.product.shoe_price * item.quantity, 0)
  const liveShipping = liveSubtotal >= shippingPolicy.freeAbove ? 0 : shippingPolicy.standard
  const displaySubtotal = quote ? quote.subtotalPHP : liveSubtotal
  const displayShipping = quote ? quote.shippingPHP : liveShipping
  const displayDiscount = quote ? quote.discountPHP : 0
  const displayTotal = quote ? quote.totalPHP : liveSubtotal + liveShipping

  return (
    <div className="checkout-grid">
      <div className="checkout-main">
        {onBackToBag && (
          <button
            type="button"
            className="text-link mb-3 inline-flex items-center gap-1 text-xs"
            onClick={onBackToBag}
          >
            &larr; Back to shopping bag
          </button>
        )}
        <span className="eyebrow muted">ALLSOLES / CHECKOUT</span>
        <h2>Complete your order.</h2>
        <p className="preview-banner">
          Online payment is not enabled. Submitting reserves your sizes as an unpaid order request,
          subject to stock confirmation.
        </p>

        {!customer ? (
          <CustomerAccess customer={customer} onCustomer={onCustomer} />
        ) : (
          <>
            <div className="checkout-account-card">
              <div>
                <span className="eyebrow muted">CUSTOMER ACCOUNT</span>
                <strong>{customer.name}</strong>
                <span className="block text-xs text-[#74756d]">{customer.email}</span>
              </div>
              <span className="checkout-badge">Verified</span>
            </div>

            <form
              className="checkout-form"
              onSubmit={(event) => {
                event.preventDefault()
                void check('quote')
              }}
            >
              <label>
                Promo / Voucher code
                <div className="checkout-voucher-row">
                  <input
                    value={code}
                    autoComplete="off"
                    maxLength={30}
                    placeholder="e.g. WELCOME10"
                    style={{ textTransform: 'uppercase' }}
                    onChange={(event) => {
                      setCode(event.target.value.toUpperCase())
                      setQuote(null)
                      setError('')
                    }}
                    disabled={busy}
                  />
                  <button
                    type="submit"
                    className="button button-outline"
                    disabled={busy || !code.trim()}
                    style={{ minHeight: 42, padding: '0 18px', gap: 8 }}
                  >
                    Apply
                  </button>
                </div>
              </label>
              {quote?.code && (
                <div className="checkout-voucher-applied">
                  <span>
                    Code <strong>{quote.code}</strong> applied (&minus;{money(quote.discountPHP)})
                  </span>
                  <button
                    type="button"
                    className="text-link text-xs"
                    onClick={() => {
                      setCode('')
                      void check('quote', '')
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
              {error && (
                <p role="alert" className="text-sm text-[#9e4e3b]">
                  {error}
                </p>
              )}
            </form>
          </>
        )}
      </div>

      <aside className="checkout-summary-card" aria-label="Order summary">
        <div className="checkout-summary-head">
          <span className="eyebrow muted">ORDER SUMMARY</span>
          <span>
            {cart.reduce((sum, i) => sum + i.quantity, 0)}{' '}
            {cart.reduce((sum, i) => sum + i.quantity, 0) === 1 ? 'pair' : 'pairs'}
          </span>
        </div>

        <div className="checkout-lines">
          {cart.map((item) => (
            <div
              className="checkout-line"
              key={`${item.product.product_id}:${item.size}:${item.colorway.id}`}
            >
              <ResponsiveImage
                src={item.colorway.image}
                alt={item.product.shoe_name}
                width={64}
                height={64}
                className="checkout-line-thumb"
              />
              <div className="checkout-line-info">
                <span className="eyebrow muted">{brandName(item.product)}</span>
                <strong>{item.product.shoe_name}</strong>
                <small>
                  {item.colorway.name} &middot; US {item.size} &middot; Qty {item.quantity}
                </small>
              </div>
              <strong className="checkout-line-price">
                {money(item.product.shoe_price * item.quantity)}
              </strong>
            </div>
          ))}
        </div>

        <div className="checkout-totals">
          <div>
            <span>Subtotal</span>
            <span>{money(displaySubtotal)}</span>
          </div>
          <div>
            <span>Shipping</span>
            <span>{displayShipping === 0 ? 'Free' : money(displayShipping)}</span>
          </div>
          {displayDiscount > 0 && (
            <div className="text-[#68735d]">
              <span>Voucher ({quote?.code})</span>
              <span>&minus;{money(displayDiscount)}</span>
            </div>
          )}
          <div className="checkout-total-row">
            <span>Total</span>
            <strong>{money(displayTotal)}</strong>
          </div>
        </div>

        {customer && (
          <button
            type="button"
            className="button button-dark"
            style={{ width: '100%', marginTop: 16 }}
            disabled={busy || !quote}
            onClick={() => void check('submit')}
          >
            {busy ? 'Submitting request…' : 'Place order request'}
            <Icon name="check" size={17} />
          </button>
        )}
        <small className="demo-note" style={{ display: 'block', textAlign: 'center', marginTop: 10 }}>
          Free shipping on orders ₱{shippingPolicy.freeAbove.toLocaleString()}+
        </small>
      </aside>
    </div>
  )
}

export function CustomerOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    fetch('/store-api/checkout', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw Error()
        return response.json()
      })
      .then((result: { orders: Order[] }) => setOrders(result.orders))
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
    return () => controller.abort()
  }, [])
  return (
    <section className="my-5 border-y border-[#e6e2dd] py-4" aria-label="Your order requests">
      <h3 className="mb-2 text-sm font-semibold">Recent order requests</h3>
      {error ? (
        <p role="status">Order requests are unavailable right now.</p>
      ) : !orders ? (
        <p role="status">Loading order requests…</p>
      ) : !orders.length ? (
        <p>You haven’t sent an order request yet.</p>
      ) : (
        <ul className="text-xs">
          {orders.map((order) => (
            <li
              key={order.reference}
              className="flex flex-wrap justify-between gap-2 border-t border-[#e6e2dd] py-2"
            >
              <strong>{order.reference}</strong>
              <span className="capitalize">{order.status}</span>
              <span>{money(order.totalPHP)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
