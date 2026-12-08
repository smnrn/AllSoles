import { useEffect, useRef, useState } from 'react'
import BrandLogo from './BrandLogo'
import { Icon } from './components'
import { brands, filterProducts, type Product } from './data'
import './BrandDirectory.css'

const brandIndex = [...brands]
  .sort((a, b) => a.brand_name.localeCompare(b.brand_name, 'en'))
  .map((brand, index) => ({ brand, number: String(index + 1).padStart(2, '0') }))

export default function BrandDirectory({
  products,
  onHome,
  onShopAll,
  onBrowse,
}: {
  products: Product[]
  onHome: () => void
  onShopAll: () => void
  onBrowse: (brand: (typeof brands)[number]) => void
}) {
  const [query, setQuery] = useState('')
  const title = useRef<HTMLHeadingElement>(null)
  const search = useRef<HTMLInputElement>(null)
  useEffect(() => {
    title.current?.focus({ preventScroll: true })
  }, [])

  const term = query.trim().toLowerCase()
  const entries = brandIndex.filter(({ brand }) => brand.brand_name.toLowerCase().includes(term))
  const listings = filterProducts(products)
  const counts = new Map<number, number>()
  for (const product of listings) {
    counts.set(product.brand_id, (counts.get(product.brand_id) ?? 0) + 1)
  }
  const clear = () => {
    setQuery('')
    search.current?.focus()
  }

  return (
    <div className="brand-directory section-shell">
      <div className="brand-directory-shell">
        <nav className="breadcrumbs brand-directory-breadcrumbs" aria-label="Breadcrumb">
          <button type="button" onClick={onHome}>
            Home
          </button>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Brands</span>
        </nav>
        <div className="brand-directory-masthead">
          <div className="brand-directory-intro">
            <span className="eyebrow">ALLSOLES / BRAND DIRECTORY</span>
            <h1 ref={title} tabIndex={-1}>
              Shop by <span>brand.</span>
            </h1>
            <p>
              Find your favorites or try a new name. Browse every footwear brand in the ALLSOLES
              catalog.
            </p>
          </div>
          <div className="brand-directory-index" aria-hidden="true">
            <span>THE BRAND INDEX</span>
            <strong>A–Z</strong>
            <span>
              {brandIndex.length} BRANDS <span>01 — {brandIndex.length}</span>
            </span>
          </div>
        </div>
        <section className="brand-directory-listing" aria-labelledby="directory-list-title">
          <div className="brand-directory-toolbar">
            <div>
              <h2 id="directory-list-title">Browse brands</h2>
              <p role="status">
                {term
                  ? `${entries.length} of ${brandIndex.length} brands`
                  : `${brandIndex.length} brands · Listed A to Z`}
              </p>
            </div>
            <div className="brand-directory-search">
              <Icon name="search" size={18} />
              <label className="sr-only" htmlFor="directory-brand-search">
                Search brands
              </label>
              <input
                id="directory-brand-search"
                ref={search}
                type="search"
                value={query}
                placeholder="Search brands"
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <button type="button" onClick={clear} aria-label="Clear brand search">
                  <Icon name="close" size={16} />
                </button>
              )}
            </div>
          </div>
          {entries.length ? (
            <ul className="brand-directory-grid" role="list">
              {entries.map(({ brand, number }) => {
                const count = counts.get(brand.brand_id) ?? 0
                return (
                  <li key={brand.brand_id}>
                    <button
                      type="button"
                      className="brand-directory-card"
                      onClick={() => onBrowse(brand)}
                      aria-label={`Shop ${brand.brand_name}, ${count} ${count === 1 ? 'style' : 'styles'}`}
                    >
                      <span className="brand-directory-number" aria-hidden="true">
                        {number}
                      </span>
                      <span className="brand-directory-logo" aria-hidden="true">
                        <BrandLogo name={brand.brand_name} />
                      </span>
                      <span className="brand-directory-card-bottom">
                        <span>
                          <strong>{brand.brand_name}</strong>
                          <small>
                            {count} {count === 1 ? 'style' : 'styles'}
                          </small>
                        </span>
                        <span className="brand-directory-arrow">
                          <Icon name="arrow" size={17} />
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="brand-directory-empty">
              <h3>No matching brands.</h3>
              <p>Try a different name or clear your search to see all brands.</p>
              <button type="button" className="text-link" onClick={clear}>
                Clear search <Icon name="arrow" size={15} />
              </button>
            </div>
          )}
          <div className="brand-directory-all">
            <span>Want to compare styles across brands?</span>
            <button type="button" className="text-link" onClick={onShopAll}>
              Shop all shoes <Icon name="arrow" size={15} />
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
