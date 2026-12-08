import React from 'react'

export function AdminLogo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <img
        src="/brand/allsoles-logo.png"
        alt="ALLSOLES"
        style={{ height: 34, width: 'auto', objectFit: 'contain' }}
      />
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          padding: '3px 7px',
          background: '#f7f7f2',
          color: '#30362a',
          border: '1px solid #e6e2dd',
        }}
      >
        Admin
      </span>
    </div>
  )
}

export function AdminIcon() {
  return (
    <img
      src="/brand/favicon.png"
      alt="ALLSOLES"
      style={{ width: 22, height: 22, objectFit: 'contain', borderRadius: 2 }}
    />
  )
}
