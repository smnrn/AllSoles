import React from 'react'
import type { Metadata } from 'next'
import './styles.css'

const title = 'ALLSOLES'
const description =
  'Shop shoes by category, brand, and sale, while store teams manage products, inventory, customers, orders, and transactions in one system.'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title,
  description,
  icons: { icon: '/brand/favicon.png' },
  openGraph: { title, description },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-zinc-950 antialiased">
        <div id="root" tabIndex={-1}>
          {children}
        </div>
      </body>
    </html>
  )
}
