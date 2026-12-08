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
      title="Log out and return to customer storefront"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '7px 14px',
        fontSize: 12,
        fontWeight: 600,
        background: '#fdf3f1',
        color: '#9e4e3b',
        border: '1px solid #e8cfc9',
        borderRadius: 2,
        cursor: busy ? 'not-allowed' : 'pointer',
        whiteSpace: 'nowrap',
      }}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
      </svg>
      {busy ? 'Logging out…' : 'Log out'}
    </button>
  )
}
