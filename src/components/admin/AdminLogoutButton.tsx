'use client'

import { useState } from 'react'

export function AdminLogoutButton() {
  const [busy, setBusy] = useState(false)

  async function signOut() {
    setBusy(true)
    try {
      await fetch('/api/admins/logout', { method: 'POST', credentials: 'include' })
    } finally {
      window.location.assign('/')
    }
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={busy}
      style={{
        padding: '6px 12px',
        fontSize: 12,
        fontWeight: 600,
        background: '#f7f7f2',
        color: '#232420',
        border: '1px solid #e6e2dd',
        cursor: busy ? 'not-allowed' : 'pointer',
        whiteSpace: 'nowrap',
      }}
    >
      {busy ? 'Signing out…' : 'Sign out'}
    </button>
  )
}
