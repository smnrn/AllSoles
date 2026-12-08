'use client'

import { useDocumentInfo, useField } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function OrderDecision() {
  const { id } = useDocumentInfo()
  const { value: status, setValue } = useField<string>({ path: 'status' })
  const router = useRouter()
  const [busy, setBusy] = useState<'confirmed' | 'declined' | null>(null)
  const [message, setMessage] = useState('')

  if (!id) return null

  const currentStatus = status || 'requested'

  async function decide(nextStatus: 'confirmed' | 'declined') {
    setBusy(nextStatus)
    setMessage('')
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(String(id))}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      const json = await response.json().catch(() => ({}))
      if (!response.ok) {
        setMessage(json?.errors?.[0]?.message || json?.message || 'Could not update order status.')
        return
      }
      setValue(nextStatus)
      setMessage(
        nextStatus === 'confirmed'
          ? 'Order confirmed.'
          : 'Order declined and stock restored to inventory.',
      )
      router.refresh()
    } finally {
      setBusy(null)
    }
  }

  return (
    <div
      style={{
        marginTop: 24,
        padding: 18,
        background: '#fdfbf9',
        border: '1px solid #e6e2dd',
        borderRadius: 2,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <strong style={{ display: 'block', fontSize: 14, color: '#232420' }}>
            Order decision
          </strong>
          <span style={{ fontSize: 12, color: '#74756d' }}>
            Current status:{' '}
            <strong style={{ color: '#232420', textTransform: 'capitalize' }}>
              {currentStatus}
            </strong>
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={busy !== null || currentStatus === 'confirmed'}
            onClick={() => void decide('confirmed')}
            style={{
              padding: '10px 18px',
              fontSize: 13,
              fontWeight: 600,
              background: currentStatus === 'confirmed' ? '#e2e6d8' : '#232420',
              color: currentStatus === 'confirmed' ? '#30362a' : '#ffffff',
              border: '1px solid #232420',
              cursor: busy !== null || currentStatus === 'confirmed' ? 'not-allowed' : 'pointer',
              opacity: busy !== null ? 0.6 : 1,
            }}
          >
            {busy === 'confirmed'
              ? 'Confirming…'
              : currentStatus === 'confirmed'
                ? 'Confirmed'
                : 'Confirm order'}
          </button>
          <button
            type="button"
            disabled={busy !== null || currentStatus === 'declined'}
            onClick={() => void decide('declined')}
            style={{
              padding: '10px 18px',
              fontSize: 13,
              fontWeight: 600,
              background: currentStatus === 'declined' ? '#9e4e3b' : '#fdf3f1',
              color: currentStatus === 'declined' ? '#ffffff' : '#9e4e3b',
              border: '1px solid #e8cfc9',
              cursor: busy !== null || currentStatus === 'declined' ? 'not-allowed' : 'pointer',
              opacity: busy !== null ? 0.6 : 1,
            }}
          >
            {busy === 'declined'
              ? 'Declining…'
              : currentStatus === 'declined'
                ? 'Declined'
                : 'Decline order'}
          </button>
        </div>
      </div>
      {message && (
        <p style={{ marginTop: 10, marginBottom: 0, fontSize: 12, color: '#30362a' }}>{message}</p>
      )}
    </div>
  )
}
