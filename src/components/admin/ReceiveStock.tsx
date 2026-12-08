'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function ReceiveStock() {
  const { id } = useDocumentInfo()
  const router = useRouter()
  const [quantity, setQuantity] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  if (!id) return null

  async function receive() {
    setBusy(true)
    setMessage('')
    const response = await fetch(`/api/products/${id}/receive-stock`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: Number(quantity) }),
    })
    const result = await response.json().catch(() => ({}))
    setBusy(false)
    if (!response.ok) {
      setMessage(result.error || 'Could not receive stock.')
      return
    }
    setQuantity('')
    setMessage(`Stock received. On hand: ${result.stock}`)
    router.refresh()
  }

  return (
    <div style={{ marginBottom: 24, padding: 16, border: '1px solid var(--theme-elevation-150)', borderRadius: 6 }}>
      <strong>Product stock received</strong>
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <input
          type="number"
          min={1}
          step={1}
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          placeholder="Units delivered"
          style={{ padding: 8, width: 180 }}
        />
        <button type="button" className="btn btn--style-primary btn--size-medium" disabled={busy || !quantity} onClick={receive}>
          Receive stock
        </button>
      </div>
      {message && <p style={{ marginTop: 8 }}>{message}</p>}
    </div>
  )
}
