'use client'

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  brands,
  brandName,
  money,
  shoeCategories,
  shippingPolicy,
  catalogNotice,
  matchesProduct,
  categoryDescription,
  getColorways,
  cartItemKey,
  addCartItem,
  filterProducts,
  productGenders,
  genderLabel,
  footwearCategoryLabel,
  getProductSizes,
  getSizeGroup,
  type CartItem,
  type Product,
  type ProductId,
  type ProductFilters,
  type ShoeSize,
} from './data'
import { BrandMark, Icon, Overlay } from './components'
import SneakerShowcase from './SneakerShowcase'
import ColorwayPicker from './ColorwayPicker'
import ResponsiveImage from './ResponsiveImage'
import { getHighResolutionImage } from './image-assets'
import ProductSpecs from './ProductSpecs'
import Logo from './Logo'
import BrandLogo from './BrandLogo'
import CollectionPoster from './CollectionPoster'
import SizeChart from './SizeChart'
import HomeHero from './HomeHero'
import BrandDirectory from './BrandDirectory'
import { CheckoutFlow, CustomerAccess, CustomerOrders, useCustomer } from './CustomerCommerce'

type Panel = 'search' | 'cart' | 'profile' | 'menu' | 'checkout' | 'info' | null
type Collection = ProductFilters & {
  title: string
}
type StorefrontView =
  | { kind: 'home' }
  | { kind: 'brands' }
  | { kind: 'collection'; collection: Collection; fromBrands: boolean }
const genderEdits = [
  {
    gender: 'Men',
    title: 'Men’s shoes.',
    eyebrow: 'THE MEN’S ROTATION',
    description: 'Everyday icons. Court classics. Pairs that go the distance.',
  },
  {
    gender: 'Women',
    title: 'Women’s shoes.',
    eyebrow: 'THE WOMEN’S ROTATION',
    description: 'From your daily rotation to your next personal best.',
  },
  {
    gender: 'Kids',
    title: 'Kids’ shoes.',
    eyebrow: 'THE LITTLE SOLES ROTATION',
    description: 'Small shoes. Big plans. Made for their everyday adventures.',
  },
]
const womenFeaturedIds = [56, 49, 59, 57, 61, 63, 65, 69]
const kidsFeaturedIds = [93, 94, 95, 96]
const CATALOG_PAGE_SIZE = 12
function getCatalogPages(total: number, current: number): (number | 'ellipsis')[] {
  const pages: (number | 'ellipsis')[] = []
  let previous = 0
  for (let page = 1; page <= total; page++) {
    if (
      total > 7 &&
      page !== 1 &&
      page !== total &&
      Math.abs(page - current) > 1 &&
      !(current <= 3 && page <= 4) &&
      !(current >= total - 2 && page >= total - 3)
    )
      continue
    if (previous && page - previous === 2) pages.push(previous + 1)
    else if (previous && page - previous > 2) pages.push('ellipsis')
    pages.push(page)
    previous = page
  }
  return pages
}
function App({ products }: { products: Product[] }) {
  const [customer, setCustomer] = useCustomer()
  const [panel, setPanel] = useState<Panel>(null)
  const [detail, setDetail] = useState<Product | null>(null)
  const [selectedColorwayId, setSelectedColorwayId] = useState('original')
  const [selectedSize, setSelectedSize] = useState<ShoeSize | null>(null)
  const [sizeError, setSizeError] = useState(false)
  const [cart, setCart] = useState<CartItem[]>([])
  const [saved, setSaved] = useState<ProductId[]>([])
  const [view, setView] = useState<StorefrontView>({ kind: 'home' })
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')
  const [currentPage, setCurrentPage] = useState(1)
  const [toast, setToast] = useState('')
  const [newsletter, setNewsletter] = useState(false)
  const [info, setInfo] = useState({ title: '', content: '' })
  const [sizeChartRequest, setSizeChartRequest] = useState<{
    product?: Product
    contextGender?: string
  } | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const catalogGridRef = useRef<HTMLDivElement>(null)
  const catalogTitleRef = useRef<HTMLDivElement>(null)
  const collection = view.kind === 'collection' ? view.collection : null
  const brandCatalog = view.kind === 'collection' && view.fromBrands
  useEffect(() => {
    if (brandCatalog) catalogTitleRef.current?.focus({ preventScroll: true })
  }, [brandCatalog])
  const womenListings = filterProducts(products, { gender: 'Women', womenOnly: true })
  const womenBrandCount = brands.filter((brand) =>
    womenListings.some((product) => product.brand_id === brand.brand_id),
  ).length
  const detailColorways = detail ? getColorways(detail) : []
  const selectedColorway =
    detailColorways.find((colorway) => colorway.id === selectedColorwayId) || detailColorways[0]
  const detailSourceUrl = selectedColorway?.sourceUrl || detail?.sourceUrl
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = cart.reduce((sum, item) => sum + item.product.shoe_price * item.quantity, 0)
  const shipping = subtotal >= shippingPolicy.freeAbove || !subtotal ? 0 : shippingPolicy.standard
  const close = () => {
    setSizeChartRequest(null)
    setPanel(null)
    setDetail(null)
  }
  const notify = (message: string) => {
    setToast(message)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 3500)
  }
  const goHome = () => {
    setView({ kind: 'home' })
    setPanel(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const goToBrands = () => {
    setView({ kind: 'brands' })
    setPanel(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const browse = (next: Collection, fromBrands = false) => {
    setView({
      kind: 'collection',
      collection: {
        ...next,
        womenOnly: next.gender === 'Women' ? (next.womenOnly ?? true) : false,
      },
      fromBrands,
    })
    setSort('featured')
    setCurrentPage(1)
    setPanel(null)
    setQuery('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const updateCollection = (update: (current: Collection) => Collection) => {
    setView((current) =>
      current.kind === 'collection'
        ? { ...current, collection: update(current.collection) }
        : current,
    )
    setCurrentPage(1)
  }
  const filterCatalog = (field: 'brand' | 'category' | 'gender', value: string) => {
    updateCollection((current) => ({
      ...current,
      [field]: value ? (field === 'brand' ? Number(value) : value) : undefined,
      ...(field === 'gender' ? { womenOnly: value === 'Women' } : {}),
      title: current.search || current.sale ? current.title : 'All shoes',
    }))
  }
  const scrollToCatalog = () => {
    catalogTitleRef.current?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    })
  }
  const openProduct = (product: Product, colorwayId = 'original') => {
    setPanel(null)
    setDetail(product)
    setSelectedColorwayId(colorwayId)
    setSelectedSize(null)
    setSizeError(false)
  }
  const openSizeChart = (product?: Product) => {
    setSizeChartRequest({ product, contextGender: collection?.gender })
  }
  const toggleSave = (id: ProductId) =>
    setSaved((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  const addToBag = () => {
    if (
      !detail ||
      !selectedSize ||
      !selectedColorway ||
      !getProductSizes(detail).includes(selectedSize)
    ) {
      setSizeError(true)
      return
    }
    const existingQuantity = cart
      .filter((item) => item.product.product_id === detail.product_id)
      .reduce((sum, item) => sum + item.quantity, 0)
    if (existingQuantity >= detail.stock_quantity) {
      notify('You’ve reached the available stock for this pair.')
      return
    }
    setCart((current) =>
      addCartItem(current, { product: detail, size: selectedSize, colorway: selectedColorway }),
    )
    setDetail(null)
    setPanel('cart')
  }
  const changeQuantity = (key: string, delta: number) => {
    const product = cart.find((item) => cartItemKey(item) === key)?.product
    if (!product) return
    const total = cart
      .filter((item) => item.product.product_id === product.product_id)
      .reduce((sum, item) => sum + item.quantity, 0)
    if (delta > 0 && product && total >= product.stock_quantity) {
      notify('All available pairs are already in your bag.')
      return
    }
    setCart((current) =>
      current
        .map((item) =>
          cartItemKey(item) === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }
  const showInfo = (title: string, content: string) => {
    setInfo({ title, content })
    setPanel('info')
  }
  const catalog = useMemo(() => {
    let result = filterProducts(products, collection || {})
    if (sort === 'featured' && (collection?.gender === 'Women' || collection?.gender === 'Kids')) {
      const featuredIds = collection.gender === 'Kids' ? kidsFeaturedIds : womenFeaturedIds
      result = [...result].sort((a, b) => {
        const first = typeof a.product_id === 'number' ? featuredIds.indexOf(a.product_id) : -1
        const second = typeof b.product_id === 'number' ? featuredIds.indexOf(b.product_id) : -1
        return (
          (first < 0 ? 99 : first) - (second < 0 ? 99 : second) ||
          Number(typeof b.product_id === 'number' && b.product_id >= 49) -
            Number(typeof a.product_id === 'number' && a.product_id >= 49)
        )
      })
    }
    if (sort === 'price-low') result = [...result].sort((a, b) => a.shoe_price - b.shoe_price)
    if (sort === 'price-high') result = [...result].sort((a, b) => b.shoe_price - a.shoe_price)
    return result
  }, [products, collection, sort])
  const pageCount = Math.max(1, Math.ceil(catalog.length / CATALOG_PAGE_SIZE))
  const page = Math.min(currentPage, pageCount)
  const pageStart = (page - 1) * CATALOG_PAGE_SIZE
  const pageEnd = Math.min(pageStart + CATALOG_PAGE_SIZE, catalog.length)
  const goToPage = (next: number) => {
    const target = Math.max(1, Math.min(next, pageCount))
    if (target === page) return
    setCurrentPage(target)
    catalogGridRef.current?.focus({ preventScroll: true })
    catalogGridRef.current?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    })
  }
  const categoryPool = filterProducts(products, { ...collection, category: undefined })
  const catalogHeading = collection?.search
    ? collection.title
    : collection?.gender
      ? `${genderLabel(collection.gender)} ${collection.category ? footwearCategoryLabel(collection.category).toLowerCase() : 'shoes'}${collection.sale ? ' on sale' : ''}`
      : collection?.category
        ? `${footwearCategoryLabel(collection.category)}${collection.sale ? ' on sale' : ''}`
        : collection?.brand
          ? brands.find((brand) => brand.brand_id === collection.brand)?.brand_name ||
            collection.title
          : collection?.title || 'All shoes'
  const searchResults = products.filter((p) => p.for_sale && matchesProduct(p, query))
  const showCollectionPoster = Boolean(
    collection?.gender && ['Men', 'Women', 'Kids'].includes(collection.gender),
  )

  const productCard = (product: Product) => (
    <article className="product-card" key={product.product_id}>
      <div className="product-image-wrap">
        <button
          className="product-image-button"
          onClick={() => openProduct(product)}
          aria-label={`View ${brandName(product)} ${product.shoe_name}${product.ageGroup ? `, ${product.ageGroup}` : ''}`}
        >
          <ResponsiveImage
            src={product.image}
            alt={
              product.imageAlt ||
              `${brandName(product)} ${product.shoe_name}${product.ageGroup ? ` for ${product.ageGroup}` : ''} in ${product.shoe_color}`
            }
            width={product.imageWidth}
            height={product.imageHeight}
            sizes="(max-width: 760px) 44vw, (min-width: 1600px) 345px, 22vw"
            loading="lazy"
          />
        </button>
        {product.tag && (
          <span className={`product-tag ${product.tag === 'SALE' ? 'sale-tag' : ''}`}>
            {product.tag}
          </span>
        )}
        <button
          className={`save-button icon-button ${saved.includes(product.product_id) ? 'is-saved' : ''}`}
          aria-label={`${saved.includes(product.product_id) ? 'Unsave' : 'Save'} ${product.shoe_name}`}
          aria-pressed={saved.includes(product.product_id)}
          onClick={() => toggleSave(product.product_id)}
        >
          <Icon name="heart" size={19} />
        </button>
        <button className="quick-add" onClick={() => openProduct(product)}>
          Choose your size <Icon name="plus" size={16} />
        </button>
      </div>
      <button className="product-description" onClick={() => openProduct(product)}>
        <span className="product-brand">{brandName(product)}</span>
        <span className="product-name-row">
          <span>{product.shoe_name}</span>
          <span>{money(product.shoe_price)}</span>
        </span>
        <span className="product-taxonomy">
          <span
            className="product-gender"
            title={product.shoe_gender === 'Unisex' ? 'For men and women' : undefined}
          >
            {product.ageGroup || genderLabel(product.shoe_gender)}
          </span>
          <span>{footwearCategoryLabel(product.shoe_category)}</span>
        </span>
        <span className="product-color">
          {product.shoe_color}
          {product.old_price && <del>{money(product.old_price)}</del>}
        </span>
        {getColorways(product).length > 1 && (
          <span className="product-colorway-count">
            {getColorways(product).length} colorways available
          </span>
        )}
      </button>
    </article>
  )

  return (
    <>
      <div className="announcement">
        <span>Good soles. Better days.</span>
        <span>
          Free shipping on orders {money(shippingPolicy.freeAbove)}+ <Icon name="arrow" size={13} />
        </span>
        <span>Thoughtfully curated. Always authentic.</span>
      </div>
      <header className="site-header">
        <button
          className="icon-button mobile-menu"
          aria-label="Open navigation"
          onClick={() => setPanel('menu')}
        >
          <Icon name="menu" />
        </button>
        <button
          type="button"
          className="brand-home"
          onClick={goHome}
          aria-label="ALLSOLES home"
          aria-current={view.kind === 'home' ? 'page' : undefined}
        >
          <Logo />
        </button>
        <nav className="main-nav" aria-label="Main navigation">
          <button
            className={
              collection?.title === 'All shoes' &&
              !collection.gender &&
              !collection.category &&
              !collection.brand
                ? 'nav-active'
                : ''
            }
            onClick={() => browse({ title: 'All shoes' })}
          >
            All shoes
          </button>
          {['Men', 'Women', 'Kids'].map((gender) => (
            <button
              className={collection?.gender === gender ? 'nav-active' : ''}
              key={gender}
              onClick={() => browse({ title: `${gender}’s collection`, gender })}
            >
              {gender}
            </button>
          ))}
          <button
            className={view.kind === 'brands' ? 'nav-active' : ''}
            aria-current={view.kind === 'brands' ? 'page' : undefined}
            onClick={goToBrands}
          >
            Brands
          </button>
          <button
            className="sale-link"
            onClick={() => browse({ title: 'Good finds. Better prices.', sale: true })}
          >
            Sale
          </button>
        </nav>
        <div className="header-actions">
          <button
            className="icon-button"
            aria-label="Search products"
            onClick={() => {
              setQuery('')
              setPanel('search')
            }}
          >
            <Icon name="search" />
          </button>
          <button
            className="icon-button profile-button"
            aria-label="Your profile and saved pairs"
            onClick={() => setPanel('profile')}
          >
            <Icon name="user" />
          </button>
          {customer && (
            <button
              type="button"
              className="text-link"
              style={{ fontSize: 12, whiteSpace: 'nowrap' }}
              onClick={async () => {
                await fetch('/store-api/session', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action: 'logout' }),
                }).catch(() => null)
                setCustomer(null)
              }}
            >
              Sign out
            </button>
          )}
          <button
            className="icon-button bag-button"
            aria-label={`Shopping bag, ${count} items`}
            onClick={() => setPanel('cart')}
          >
            <Icon name="bag" />
            <span className="bag-count">{count}</span>
          </button>
        </div>
      </header>

      <main>
        {view.kind === 'brands' ? (
          <BrandDirectory
            products={products}
            onHome={goHome}
            onShopAll={() => browse({ title: 'All shoes' })}
            onBrowse={(brand) => browse({ title: brand.brand_name, brand: brand.brand_id }, true)}
          />
        ) : !collection ? (
          <>
            <HomeHero onBrowse={browse} paused={Boolean(panel || detail || sizeChartRequest)} />

            <section className="brands-section section-shell" id="brands">
              <span className="eyebrow">THE NAMES YOU KNOW. THE PAIRS YOU LOVE.</span>
              <div className="brand-grid">
                {[brands[2], brands[1], brands[0], brands[4], brands[3], brands[5]].map((brand) => (
                  <button
                    key={brand.brand_id}
                    onClick={() => browse({ title: brand.brand_name, brand: brand.brand_id })}
                    aria-label={`Shop ${brand.brand_name}`}
                  >
                    <BrandMark name={brand.brand_name} />
                  </button>
                ))}
              </div>
              <button className="all-brands-link" onClick={goToBrands}>
                Discover all {brands.length} brands <Icon name="arrow" size={13} />
              </button>
            </section>

            <section className="arrivals-section section-shell">
              <div className="section-heading">
                <div>
                  <span className="eyebrow muted">FRESH ON THE SCENE</span>
                  <h2>Meet your next pair.</h2>
                </div>
                <button className="text-link" onClick={() => browse({ title: 'New arrivals' })}>
                  Shop new arrivals <Icon name="arrow" size={17} />
                </button>
              </div>
              <div className="product-grid">
                {products
                  .filter((p) => p.for_sale)
                  .slice(0, 4)
                  .map(productCard)}
              </div>
              <div className="section-bottom-note">
                <span>New arrivals. Endless possibilities.</span>
                <button onClick={() => browse({ title: 'All shoes' })}>
                  Explore all {products.filter((p) => p.for_sale).length} styles{' '}
                  <Icon name="arrow" size={13} />
                </button>
              </div>
            </section>

            <SneakerShowcase
              products={products}
              saved={saved}
              onView={openProduct}
              onSave={toggleSave}
              onBrowse={() => browse({ title: 'All shoes' })}
            />

            <section className="category-section section-shell" aria-label="Shop by collection">
              <button
                className="category-card"
                onClick={() => browse({ title: 'Made for your everyday', gender: 'Men' })}
              >
                <ResponsiveImage
                  src="/images/men.webp"
                  alt="Cream sneakers and dark relaxed trousers on a city sidewalk"
                  sizes="(min-width: 1600px) 710px, 44vw"
                  loading="lazy"
                />
                <div className="category-gradient" />
                <div className="category-copy">
                  <span className="eyebrow">THE MEN’S EDIT</span>
                  <h2>
                    Made for
                    <br />
                    your everyday.
                  </h2>
                  <span className="category-link">
                    Shop men <Icon name="arrow" size={18} />
                  </span>
                </div>
                <span className="category-number">01 / MEN</span>
              </button>
              <button
                className="category-card"
                onClick={() => browse({ title: 'A step ahead', gender: 'Women' })}
              >
                <ResponsiveImage
                  src="/images/women.webp"
                  alt="Silver and cream sneakers paired with flowing ivory trousers"
                  sizes="(min-width: 1600px) 710px, 44vw"
                  loading="lazy"
                />
                <div className="category-gradient" />
                <div className="category-copy">
                  <span className="eyebrow">THE WOMEN’S EDIT</span>
                  <h2>
                    A step
                    <br />
                    ahead.
                  </h2>
                  <span className="category-link">
                    Shop women <Icon name="arrow" size={18} />
                  </span>
                </div>
                <span className="category-number">02 / WOMEN</span>
              </button>
            </section>

            <div className="gender-edits section-shell">
              {genderEdits.map((edit) => {
                const eligible = filterProducts(products, {
                  gender: edit.gender,
                  womenOnly: edit.gender === 'Women',
                }).sort(
                  (a, b) =>
                    Number(b.shoe_gender === edit.gender) - Number(a.shoe_gender === edit.gender),
                )
                const editCategories =
                  edit.gender === 'Kids'
                    ? shoeCategories.filter((category) =>
                        eligible.some((product) => product.shoe_category === category),
                      )
                    : ['Lifestyle', 'Basketball', 'Running', 'Training']
                const featured = (
                  edit.gender === 'Women'
                    ? womenFeaturedIds.map((id) =>
                        eligible.find((product) => product.product_id === id),
                      )
                    : edit.gender === 'Kids'
                      ? kidsFeaturedIds.map((id) =>
                          eligible.find((product) => product.product_id === id),
                        )
                      : editCategories.map((category) =>
                          eligible.find((product) => product.shoe_category === category),
                        )
                ).filter((product): product is Product => Boolean(product))
                const highlights = [
                  ...featured,
                  ...eligible.filter(
                    (product) => !featured.some((pair) => pair.product_id === product.product_id),
                  ),
                ].slice(0, edit.gender === 'Women' ? 8 : 4)
                return (
                  <section
                    className="gender-edit"
                    id={`shop-${edit.gender.toLowerCase()}`}
                    key={edit.gender}
                    aria-labelledby={`shop-${edit.gender.toLowerCase()}-title`}
                  >
                    <CollectionPoster
                      gender={edit.gender}
                      context="section"
                      onShop={() =>
                        browse({ title: `${genderLabel(edit.gender)} shoes`, gender: edit.gender })
                      }
                    />
                    <div className="section-heading">
                      <div>
                        <span className="eyebrow muted">{edit.eyebrow}</span>
                        <h2 id={`shop-${edit.gender.toLowerCase()}-title`}>{edit.title}</h2>
                      </div>
                      <button
                        className="text-link"
                        onClick={() =>
                          browse({
                            title: `${genderLabel(edit.gender)} shoes`,
                            gender: edit.gender,
                          })
                        }
                      >
                        Shop all {edit.gender.toLowerCase()} <Icon name="arrow" size={17} />
                      </button>
                    </div>
                    <p className="gender-edit-description">{edit.description}</p>
                    {edit.gender === 'Women' && (
                      <p className="women-edit-count">
                        {eligible.length} women’s listings · {womenBrandCount} brands · Prices in
                        PHP
                      </p>
                    )}
                    <div
                      className="gender-edit-categories"
                      aria-label={`${genderLabel(edit.gender)} footwear categories`}
                    >
                      {editCategories.map((category) => (
                        <button
                          key={category}
                          onClick={() =>
                            browse({
                              title: `${genderLabel(edit.gender)} ${footwearCategoryLabel(category).toLowerCase()}`,
                              gender: edit.gender,
                              category,
                              ...(edit.gender === 'Women' && category === 'Basketball'
                                ? { womenOnly: false }
                                : {}),
                            })
                          }
                        >
                          {footwearCategoryLabel(category)} <Icon name="arrowUp" size={12} />
                        </button>
                      ))}
                    </div>
                    {highlights.length ? (
                      <div className="product-grid">{highlights.map(productCard)}</div>
                    ) : (
                      <p className="gender-edit-description">
                        This rotation is being refreshed. Explore the full collection for more
                        pairs.
                      </p>
                    )}
                    {edit.gender === 'Women' && (
                      <div className="women-brand-edit">
                        <span className="eyebrow muted">HER EDIT. EVERY BRAND.</span>
                        <div>
                          {brands.map((brand) => (
                            <button
                              key={brand.brand_id}
                              onClick={() =>
                                browse({
                                  title: `${brand.brand_name} women’s shoes`,
                                  gender: 'Women',
                                  brand: brand.brand_id,
                                  womenOnly: true,
                                })
                              }
                            >
                              {brand.brand_name}
                              <small>
                                {
                                  eligible.filter((product) => product.brand_id === brand.brand_id)
                                    .length
                                }
                              </small>
                              <Icon name="arrowUp" size={11} />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <p className="gender-edit-note">
                      {edit.gender === 'Women'
                        ? 'Women’s catalog listings only. Court edits can include unisex pairs, always labeled; use the collection toggle to choose.'
                        : edit.gender === 'Kids'
                          ? 'Junior sizing for smaller feet. Open each pair for sizes and details.'
                          : 'Unisex styles are included and labeled for men and women.'}
                    </p>
                  </section>
                )
              })}
            </div>

            <section className="catalog-discovery section-shell">
              <div className="section-heading">
                <div>
                  <span className="eyebrow muted">MORE WAYS TO FIND YOUR PAIR</span>
                  <h2>Find your kind of sole.</h2>
                </div>
                <button className="text-link" onClick={() => browse({ title: 'All shoes' })}>
                  Shop all shoes <Icon name="arrow" size={17} />
                </button>
              </div>
              <p>
                {products.filter((p) => p.for_sale).length} catalog listings. {brands.length}{' '}
                brands. Every price in Philippine pesos.
              </p>
              <div className="category-links">
                {shoeCategories.map((category) => (
                  <button
                    key={category}
                    onClick={() => browse({ title: footwearCategoryLabel(category), category })}
                  >
                    <span>{footwearCategoryLabel(category)}</span>
                    <small>
                      {products.filter((p) => p.for_sale && p.shoe_category === category).length}
                    </small>
                    <Icon name="arrowUp" size={17} />
                  </button>
                ))}
              </div>
              <small className="catalog-notice">{catalogNotice}</small>
            </section>

            <section className="story-section section-shell">
              <span className="eyebrow muted">MORE THAN A SHOE STORE</span>
              <h2>
                For all walks.
                <br />
                For all soles.
              </h2>
              <p>
                We believe a great pair of shoes can take you places.
                <br className="desktop-break" /> So we bring together the icons, the new
                discoveries, and the everyday
                <br className="desktop-break" /> essentials — all in one place. Find the pair that
                feels like you.
              </p>
              <button
                className="text-link"
                onClick={() =>
                  showInfo(
                    'A place for all soles.',
                    'ALLSOLES is built around a simple idea: good shoes belong in everyday life. Our edit brings together familiar icons, modern running silhouettes, and new discoveries. Whatever your style, whatever your pace, there’s a pair for your next chapter. This is an interactive storefront preview; products, imagery, availability, and store policies are illustrative.',
                  )
                }
              >
                Our story <Icon name="arrow" size={17} />
              </button>
            </section>

            <section className="service-strip section-shell">
              <div>
                <Icon name="truck" size={26} />
                <span>
                  <strong>On the house.</strong>
                  <small>Free shipping on orders {money(shippingPolicy.freeAbove)}+</small>
                </span>
              </div>
              <div>
                <Icon name="return" size={25} />
                <span>
                  <strong>No second thoughts.</strong>
                  <small>Easy returns within 30 days</small>
                </span>
              </div>
              <div>
                <Icon name="shield" size={27} />
                <span>
                  <strong>The real deal. Always.</strong>
                  <small>100% authentic. No exceptions.</small>
                </span>
              </div>
            </section>
          </>
        ) : (
          <>
            {showCollectionPoster && (
              <CollectionPoster
                key={collection.gender}
                gender={collection.gender || ''}
                onShop={scrollToCatalog}
                onCategory={(category) => {
                  filterCatalog('category', category)
                  scrollToCatalog()
                }}
              />
            )}
            <section className="catalog-page section-shell">
              <div className="breadcrumbs">
                <button onClick={goHome}>Home</button>
                <span>/</span>
                {brandCatalog && (
                  <>
                    <button onClick={goToBrands}>Brands</button>
                    <span>/</span>
                  </>
                )}
                <span>{catalogHeading}</span>
              </div>
              <div
                className="catalog-title"
                ref={catalogTitleRef}
                tabIndex={brandCatalog ? -1 : undefined}
              >
                <span className="eyebrow muted">FIND YOUR EVERYDAY</span>
                {showCollectionPoster ? <h2>{catalogHeading}</h2> : <h1>{catalogHeading}</h1>}
                <p>Considered styles. Iconic silhouettes. Your next favorite pair is right here.</p>
                <small className="catalog-notice">{catalogNotice}</small>
              </div>
              <div className="catalog-facets">
                <div className="catalog-facet-row">
                  <span className="catalog-facet-label">SHOP FOR</span>
                  <div
                    className="catalog-gender-options"
                    role="group"
                    aria-label="Filter shoes by gender"
                  >
                    <button
                      className={!collection.gender ? 'selected' : ''}
                      aria-pressed={!collection.gender}
                      onClick={() => filterCatalog('gender', '')}
                    >
                      ALL
                    </button>
                    {productGenders.map((gender) => (
                      <button
                        key={gender}
                        className={collection.gender === gender ? 'selected' : ''}
                        aria-pressed={collection.gender === gender}
                        onClick={() => filterCatalog('gender', gender)}
                      >
                        {genderLabel(gender)}
                      </button>
                    ))}
                  </div>
                </div>
                {collection.gender === 'Women' && (
                  <div className="women-unisex-toggle">
                    <label>
                      <input
                        type="checkbox"
                        checked={!collection.womenOnly}
                        onChange={(event) => {
                          const include = event.target.checked
                          updateCollection((current) => ({ ...current, womenOnly: !include }))
                        }}
                      />
                      <span>
                        Include unisex pairs{' '}
                        <small>
                          {collection.womenOnly
                            ? 'Showing women’s listings only'
                            : 'Showing women’s and unisex listings'}
                        </small>
                      </span>
                    </label>
                    <span>
                      {womenListings.length} women’s listings across {womenBrandCount} brands
                    </span>
                  </div>
                )}
                <div className="catalog-facet-row">
                  <span className="catalog-facet-label">FOOTWEAR</span>
                  <div
                    className="catalog-category-options"
                    role="group"
                    aria-label="Filter footwear category"
                  >
                    <button
                      className={!collection.category ? 'selected' : ''}
                      aria-pressed={!collection.category}
                      onClick={() => filterCatalog('category', '')}
                    >
                      All footwear <small>{categoryPool.length}</small>
                    </button>
                    {shoeCategories.map((category) => (
                      <button
                        key={category}
                        className={collection.category === category ? 'selected' : ''}
                        aria-pressed={collection.category === category}
                        onClick={() => filterCatalog('category', category)}
                      >
                        {footwearCategoryLabel(category)}{' '}
                        <small>
                          {
                            categoryPool.filter((product) => product.shoe_category === category)
                              .length
                          }
                        </small>
                      </button>
                    ))}
                  </div>
                </div>
                <p className="catalog-gender-note">
                  {collection.gender === 'Women'
                    ? 'Women’s listings are shown by default. Turn on “Include unisex pairs” for the wider edit. These labels describe our demo catalog allocation, not brand-wide exclusivity.'
                    : 'Unisex shoes appear in the Men’s collection and can be included in Women’s using the collection toggle. Each pair keeps its classification.'}
                </p>
              </div>
              <div className="catalog-brand-links" aria-label="Browse brands">
                <button
                  className={!collection.brand ? 'selected' : ''}
                  aria-label="All brands"
                  aria-pressed={!collection.brand}
                  onClick={() => filterCatalog('brand', '')}
                >
                  All brands
                  {collection.gender === 'Women' && (
                    <small>
                      {filterProducts(products, { ...collection, brand: undefined }).length}
                    </small>
                  )}
                </button>
                {brands.map((brand) => (
                  <button
                    key={brand.brand_id}
                    className={collection.brand === brand.brand_id ? 'selected' : ''}
                    aria-label={`Filter by ${brand.brand_name}`}
                    aria-pressed={collection.brand === brand.brand_id}
                    title={brand.brand_name}
                    onClick={() => filterCatalog('brand', String(brand.brand_id))}
                  >
                    <BrandLogo name={brand.brand_name} />
                    {collection.gender === 'Women' && (
                      <small>
                        {filterProducts(products, { ...collection, brand: brand.brand_id }).length}
                      </small>
                    )}
                  </button>
                ))}
              </div>
              {(collection.gender ||
                collection.category ||
                collection.brand ||
                collection.womenOnly ||
                collection.sale ||
                collection.search) && (
                <div className="active-catalog-filters">
                  <span>YOUR EDIT</span>
                  {collection.gender && (
                    <button
                      onClick={() => filterCatalog('gender', '')}
                      aria-label={`Remove ${genderLabel(collection.gender)} filter`}
                    >
                      {genderLabel(collection.gender)} <Icon name="close" size={11} />
                    </button>
                  )}
                  {collection.womenOnly && (
                    <button
                      aria-label="Include unisex styles in the women’s edit"
                      onClick={() => {
                        updateCollection((current) => ({ ...current, womenOnly: false }))
                      }}
                    >
                      Women’s listings only <Icon name="close" size={11} />
                    </button>
                  )}
                  {collection.category && (
                    <button
                      onClick={() => filterCatalog('category', '')}
                      aria-label={`Remove ${footwearCategoryLabel(collection.category)} filter`}
                    >
                      {footwearCategoryLabel(collection.category)} <Icon name="close" size={11} />
                    </button>
                  )}
                  {collection.brand && (
                    <button
                      onClick={() => filterCatalog('brand', '')}
                      aria-label="Remove brand filter"
                    >
                      {brands.find((brand) => brand.brand_id === collection.brand)?.brand_name}{' '}
                      <Icon name="close" size={11} />
                    </button>
                  )}
                  {collection.sale && <span className="catalog-context-label">Sale edit</span>}
                  {collection.search && (
                    <span className="catalog-context-label">Search: “{collection.search}”</span>
                  )}
                  <button
                    className="clear-catalog-filters"
                    onClick={() => browse({ title: 'All shoes' })}
                  >
                    Clear all
                  </button>
                </div>
              )}
              <div className="catalog-toolbar">
                <div className="catalog-results-summary">
                  <span>
                    {catalog.length} {catalog.length === 1 ? 'pair' : 'pairs'} to make your own
                  </span>
                  <button
                    type="button"
                    className="size-chart-trigger"
                    onClick={() => openSizeChart()}
                  >
                    <Icon name="ruler" size={15} /> Size chart
                  </button>
                </div>
                <div>
                  <label>
                    <span className="sr-only">Filter by brand</span>
                    <select
                      value={collection.brand || ''}
                      onChange={(e) => filterCatalog('brand', e.target.value)}
                    >
                      <option value="">All brands</option>
                      {brands.map((b) => (
                        <option value={b.brand_id} key={b.brand_id}>
                          {b.brand_name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="sr-only">Filter by footwear category</span>
                    <select
                      value={collection.category || ''}
                      onChange={(e) => filterCatalog('category', e.target.value)}
                    >
                      <option value="">All footwear</option>
                      {shoeCategories.map((category) => (
                        <option value={category} key={category}>
                          {footwearCategoryLabel(category)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="sr-only">Sort products</span>
                    <select
                      value={sort}
                      onChange={(e) => {
                        setSort(e.target.value)
                        setCurrentPage(1)
                      }}
                    >
                      <option value="featured">Featured</option>
                      <option value="price-low">Price: low to high</option>
                      <option value="price-high">Price: high to low</option>
                    </select>
                  </label>
                </div>
              </div>
              {catalog.length ? (
                <>
                  <div
                    className="product-grid catalog-grid"
                    ref={catalogGridRef}
                    tabIndex={-1}
                    role="group"
                    aria-label="Shoe results"
                  >
                    {catalog.slice(pageStart, pageEnd).map(productCard)}
                  </div>
                  <div className="catalog-pagination">
                    <span role="status" aria-live="polite" aria-atomic="true">
                      Showing {pageStart + 1}–{pageEnd} of {catalog.length} styles · Page {page} of{' '}
                      {pageCount}
                    </span>
                    {pageCount > 1 && (
                      <nav className="catalog-page-controls" aria-label="Product pages">
                        <button
                          type="button"
                          className="pagination-direction pagination-previous"
                          aria-label="Previous page"
                          disabled={page === 1}
                          onClick={() => goToPage(page - 1)}
                        >
                          <Icon name="arrow" size={15} />
                          <span>Previous</span>
                        </button>
                        <div className="catalog-page-numbers">
                          {getCatalogPages(pageCount, page).map((number, index) =>
                            number === 'ellipsis' ? (
                              <span
                                className="pagination-ellipsis"
                                aria-hidden="true"
                                key={`gap-${index}`}
                              >
                                …
                              </span>
                            ) : (
                              <button
                                type="button"
                                className={`pagination-number ${number === page ? 'is-current' : ''}`}
                                key={number}
                                aria-label={`Page ${number}`}
                                aria-current={number === page ? 'page' : undefined}
                                onClick={() => goToPage(number)}
                              >
                                {number}
                              </button>
                            ),
                          )}
                        </div>
                        <button
                          type="button"
                          className="pagination-direction"
                          aria-label="Next page"
                          disabled={page === pageCount}
                          onClick={() => goToPage(page + 1)}
                        >
                          <span>Next</span>
                          <Icon name="arrow" size={15} />
                        </button>
                      </nav>
                    )}
                  </div>
                </>
              ) : (
                <div className="empty-state">
                  <Icon name="search" size={38} />
                  <h3>No pairs in this combination.</h3>
                  <p>
                    Try another gender, footwear category, or brand. Clear the filters to explore
                    every pair.
                  </p>
                  <button
                    className="button button-dark"
                    onClick={() => browse({ title: 'All shoes' })}
                  >
                    Clear filters & explore all <Icon name="arrow" size={17} />
                  </button>
                </div>
              )}
              <button className="text-link back-home" onClick={goHome}>
                Back to the good stuff <Icon name="arrow" size={17} />
              </button>
            </section>
          </>
        )}
      </main>

      <footer>
        <section className="newsletter section-shell">
          <div>
            <span className="eyebrow muted">A LITTLE SOLE IN YOUR INBOX</span>
            <h2>Be first. Stay a step ahead.</h2>
            <p>New drops, fresh inspiration, and good things. Just for you.</p>
          </div>
          <form
            className="newsletter-form"
            onSubmit={(e) => {
              e.preventDefault()
              setNewsletter(true)
            }}
          >
            {newsletter ? (
              <div className="newsletter-success" role="status">
                <Icon name="check" />
                <span>
                  You’re on the preview list.
                  <small>Live email signup will launch when the store connects.</small>
                </span>
              </div>
            ) : (
              <>
                <div className="newsletter-input">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Your email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    placeholder="Your email address"
                    required
                  />
                  <button type="submit" aria-label="Join the newsletter">
                    <Icon name="arrow" />
                  </button>
                </div>
                <small>
                  By signing up, you agree to our{' '}
                  <button
                    type="button"
                    onClick={() =>
                      showInfo(
                        'Privacy, with care.',
                        'This preview does not send or store your email on a server. Your cart, saved pairs, and product edits exist only in the current page session. Live account, newsletter, order, and payment services will be added when the store connects to its backend.',
                      )
                    }
                  >
                    Privacy Policy.
                  </button>
                </small>
              </>
            )}
          </form>
        </section>
        <div className="footer-main section-shell">
          <div className="footer-intro">
            <button
              type="button"
              className="brand-home"
              onClick={goHome}
              aria-label="ALLSOLES home"
            >
              <Logo />
            </button>
            <p>
              Good shoes. Real connections.
              <br />
              Every step of the way.
            </p>
            <button
              className="social-link"
              onClick={() =>
                showInfo(
                  'Find your people.',
                  'The ALLSOLES community is coming soon. Once the store launches, this space will connect you to new releases, real-life styling, and the people wearing them.',
                )
              }
              aria-label="ALLSOLES community"
            >
              <Icon name="instagram" size={20} />
            </button>
          </div>
          <div className="footer-links">
            <h3>THE COLLECTION</h3>
            <button onClick={() => browse({ title: 'All shoes' })}>All shoes</button>
            <button onClick={() => browse({ title: 'Men’s collection', gender: 'Men' })}>
              Men
            </button>
            <button onClick={() => browse({ title: 'Women’s collection', gender: 'Women' })}>
              Women
            </button>
            <button onClick={() => browse({ title: 'Kids’ collection', gender: 'Kids' })}>
              Kids
            </button>
            <button onClick={goToBrands}>Brands</button>
            <button onClick={() => browse({ title: 'New arrivals' })}>New arrivals</button>
            <button onClick={() => browse({ title: 'The sale edit', sale: true })}>Sale</button>
          </div>
          <div className="footer-links">
            <h3>HERE TO HELP</h3>
            <button
              onClick={() =>
                showInfo(
                  'Shipping & returns',
                  `Illustrative Philippines store policy: standard shipping is ${money(shippingPolicy.standard)}, or free for orders of ${money(shippingPolicy.freeAbove)} or more. Unworn pairs in their original packaging can be returned within 30 days. This preview does not process shipments or returns; final delivery regions and policies will be published when the store launches.`,
                )
              }
            >
              Shipping & returns
            </button>
            <button onClick={() => openSizeChart()}>Size guide</button>
            <button
              onClick={() =>
                showInfo(
                  'A little help for your next step.',
                  'How do I choose a size? Select a pair and choose your US size before adding it to your bag. Can I save a pair? Tap the heart on any product. Can I place an order? Not yet — this is a frontend preview, so checkout does not charge you or save an order. Your bag and saved pairs reset when the page reloads.',
                )
              }
            >
              FAQs
            </button>
            <button
              onClick={() =>
                showInfo(
                  'Let’s talk shoes.',
                  'Our customer care channels and store locations will be announced when ALLSOLES launches. For now, explore the collection, find your fit, and build your perfect bag. This is a demo storefront, not a live retail service.',
                )
              }
            >
              Contact us
            </button>
          </div>
          <div className="footer-links">
            <h3>ALL ABOUT ALLSOLES</h3>
            <button
              onClick={() =>
                showInfo(
                  'For all walks. For all soles.',
                  'We’re a shoe store for the everyday explorer. A home for iconic sneakers and fresh perspectives, curated with care. Our belief is simple: the right shoes don’t just look good — they make you feel like yourself.',
                )
              }
            >
              Our story
            </button>
            <button onClick={() => setPanel('profile')}>Your space</button>
            <a className="text-xs hover:underline" href="/admin">
              Staff dashboard
            </a>
            <span className="footer-location">Made for wherever you’re going.</span>
          </div>
        </div>
        <div className="footer-bottom section-shell">
          <span>© {new Date().getFullYear()} ALLSOLES. All rights reserved.</span>
          <div>
            <button
              onClick={() =>
                showInfo(
                  'Privacy policy',
                  'This frontend preview does not send personal information to a backend. All shopping interactions are temporary and reset on reload. Live privacy terms will be published before account, newsletter, and order services become available.',
                )
              }
            >
              Privacy policy
            </button>
            <button
              onClick={() =>
                showInfo(
                  'Terms of use',
                  'ALLSOLES is an interactive storefront concept. Product listings, prices, images, and policies are for demonstration only. No purchases are processed, no payments are collected, and no orders are fulfilled through this preview.',
                )
              }
            >
              Terms of use
            </button>
            <span>Philippines · PHP ₱</span>
          </div>
        </div>
      </footer>

      {detail && selectedColorway && (
        <Overlay
          title={`${brandName(detail)} ${detail.shoe_name}${detail.ageGroup ? `, ${detail.ageGroup}` : ''}`}
          onClose={close}
          wide
        >
          <div className="product-detail">
            <div className="detail-image">
              <ResponsiveImage
                className="detail-colorway-image"
                key={selectedColorway.id}
                src={selectedColorway.image}
                alt={`${brandName(detail)} ${detail.shoe_name} in ${selectedColorway.name}`}
                sizes="(max-width: 760px) 90vw, 480px"
                loading="eager"
              />
              <a
                className="detail-hd-link"
                href={getHighResolutionImage(selectedColorway.image)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open the full image of ${detail.shoe_name} in ${selectedColorway.name} in a new tab`}
              >
                <Icon name="search" size={13} /> View full image <Icon name="arrowUp" size={11} />
              </a>
              {detail.tag && <span className="product-tag">{detail.tag}</span>}
              <span className="detail-image-caption">
                <span>
                  {String(
                    detailColorways.findIndex((colorway) => colorway.id === selectedColorway.id) +
                      1,
                  ).padStart(2, '0')}{' '}
                  / {String(detailColorways.length).padStart(2, '0')}
                </span>
                <span>{selectedColorway.name}</span>
              </span>
            </div>
            <div className="detail-copy">
              <span className="eyebrow muted">
                {brandName(detail)} / {detail.ageGroup || detail.shoe_gender}
              </span>
              <h2>{detail.shoe_name}</h2>
              <div className="detail-classification">
                <span>
                  {detail.shoe_gender === 'Unisex'
                    ? 'Unisex · Men & Women'
                    : `${detail.ageGroup || genderLabel(detail.shoe_gender)} collection`}
                </span>
                <span>{footwearCategoryLabel(detail.shoe_category)}</span>
              </div>
              <p className="detail-price">
                {money(detail.shoe_price)}{' '}
                {detail.old_price && <del>{money(detail.old_price)}</del>}
              </p>
              <small className="detail-price-note">
                {detail.tag === 'EST. PHP'
                  ? 'Estimated PHP price converted from a retailer listing'
                  : detail.sourceUrl
                    ? 'Reference PHP price · Check the source for current pricing'
                    : 'Sample PHP price · Illustrative product image'}
              </small>
              {detailSourceUrl && (
                <a
                  className="detail-source-link"
                  href={detailSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View source listing <Icon name="arrowUp" size={11} />
                </a>
              )}
              <p className="detail-description">{categoryDescription(detail.shoe_category)}</p>
              <div className="detail-colorways">
                <ColorwayPicker
                  colorways={detailColorways}
                  selectedId={selectedColorway.id}
                  onChange={(colorway) => setSelectedColorwayId(colorway.id)}
                />
              </div>
              <div className="size-heading">
                <label>
                  Select size{' '}
                  <span>— {detail.ageGroup ? 'US sizing' : `US ${getSizeGroup(detail)}`}</span>
                </label>
                <button
                  type="button"
                  className="size-chart-trigger"
                  onClick={() => openSizeChart(detail)}
                >
                  <Icon name="ruler" size={14} /> Size chart
                </button>
              </div>
              <div className={`size-grid ${detail.sizeSystem ? 'size-grid-paired' : ''}`}>
                {getProductSizes(detail).map((size) => {
                  const sizeStockCount = detail.sizeStock?.[String(size)]
                  const isOut = typeof sizeStockCount === 'number' && sizeStockCount <= 0
                  return (
                    <button
                      key={size}
                      disabled={isOut}
                      className={selectedSize === size ? 'selected' : ''}
                      aria-pressed={selectedSize === size}
                      title={
                        typeof sizeStockCount === 'number'
                          ? isOut
                            ? `Size ${size}: Out of stock`
                            : `Size ${size}: ${sizeStockCount} left`
                          : undefined
                      }
                      style={isOut ? { opacity: 0.35, textDecoration: 'line-through' } : undefined}
                      onClick={() => {
                        setSelectedSize(size)
                        setSizeError(false)
                      }}
                    >
                      {size}
                    </button>
                  )
                })}
              </div>
              {selectedSize != null && typeof detail.sizeStock?.[String(selectedSize)] === 'number' && (
                <p className="detail-size-note">
                  Size {selectedSize}:{' '}
                  <strong>
                    {detail.sizeStock[String(selectedSize)] > 0
                      ? `${detail.sizeStock[String(selectedSize)]} pair(s) in stock`
                      : 'Out of stock'}
                  </strong>
                </p>
              )}
              {detail.ageGroup && (
                <p className="detail-size-note">
                  C = children’s sizing · Y = youth sizing. These are reference size options, not
                  live stock availability.
                </p>
              )}
              {detail.sizeSystem && (
                <p className="detail-size-note">
                  US W = women’s sizing · M = men’s sizing. Paired labels are reference options, not
                  live stock availability.
                </p>
              )}
              {sizeError && (
                <p className="form-error" role="alert">
                  Choose your size to add this pair to your bag.
                </p>
              )}
              <div className="detail-add">
                <button
                  className="button button-dark"
                  onClick={addToBag}
                  disabled={!detail.stock_quantity}
                >
                  {detail.stock_quantity ? 'Add to bag' : 'Sold out'} <Icon name="bag" size={19} />
                </button>
                <button
                  className={`outline-icon ${saved.includes(detail.product_id) ? 'is-saved' : ''}`}
                  onClick={() => toggleSave(detail.product_id)}
                  aria-label="Save this pair"
                  aria-pressed={saved.includes(detail.product_id)}
                >
                  <Icon name="heart" />
                </button>
              </div>
              <div className="detail-benefits">
                <span>
                  <Icon name="truck" size={18} /> Free shipping on orders{' '}
                  {money(shippingPolicy.freeAbove)}+
                </span>
                <span>
                  <Icon name="return" size={17} /> Easy 30-day returns
                </span>
              </div>
            </div>
          </div>
          <ProductSpecs product={detail} colorway={selectedColorway} size={selectedSize} />
        </Overlay>
      )}

      {panel === 'search' && (
        <Overlay title="Search ALLSOLES" onClose={close} wide>
          <div className="search-panel">
            <span className="eyebrow muted">LET’S FIND YOUR NEXT PAIR</span>
            <h2>What moves you?</h2>
            <div className="search-input">
              <Icon name="search" />
              <input
                aria-label="Search shoes"
                placeholder="Try “Samba” or “New Balance”"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              {query && (
                <button
                  className="icon-button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <Icon name="close" size={18} />
                </button>
              )}
            </div>
            {!query && (
              <div className="search-suggestions">
                <span>Popular searches</span>
                {['New Balance', 'Samba', 'Nike', 'Cream'].map((term) => (
                  <button onClick={() => setQuery(term)} key={term}>
                    {term}
                    <Icon name="arrowUp" size={13} />
                  </button>
                ))}
              </div>
            )}
            <div className="search-results">
              <span className="eyebrow muted">
                {query ? `${searchResults.length} RESULTS` : 'A FEW GOOD PLACES TO START'}
              </span>
              {searchResults.length ? (
                searchResults.slice(0, query ? 8 : 3).map((product) => (
                  <button
                    className="search-result"
                    key={product.product_id}
                    onClick={() => openProduct(product)}
                  >
                    <ResponsiveImage
                      src={product.image}
                      sizes="(max-width: 760px) 63px, 86px"
                      alt=""
                    />
                    <span>
                      <small>{brandName(product)}</small>
                      <strong>{product.shoe_name}</strong>
                      <small>
                        {product.ageGroup ? `${product.ageGroup} · ` : ''}
                        {product.shoe_color}
                      </small>
                    </span>
                    <span>{money(product.shoe_price)}</span>
                    <Icon name="arrow" size={18} />
                  </button>
                ))
              ) : (
                <p className="empty-search">
                  No pairs found. Try a brand, style, or color instead.
                </p>
              )}
              {query.trim() && searchResults.length > 0 && (
                <button
                  className="button button-dark search-view-all"
                  onClick={() =>
                    browse({ title: `Results for “${query.trim()}”`, search: query.trim() })
                  }
                >
                  View all {searchResults.length} results <Icon name="arrow" size={17} />
                </button>
              )}
            </div>
          </div>
        </Overlay>
      )}

      {panel === 'cart' && (
        <Overlay title="Your shopping bag" drawer onClose={close}>
          <div className="drawer-heading">
            <span className="eyebrow muted">GOOD CHOICES IN HERE</span>
            <h2>
              Your bag <span>({count})</span>
            </h2>
          </div>
          {cart.length ? (
            <>
              <div className="shipping-progress">
                <p>
                  {subtotal >= shippingPolicy.freeAbove ? (
                    'Good news — shipping is on us.'
                  ) : (
                    <>
                      You’re <strong>{money(shippingPolicy.freeAbove - subtotal)}</strong> away from
                      free shipping.
                    </>
                  )}
                </p>
                <div>
                  <span
                    style={{
                      width: `${Math.min(100, (subtotal / shippingPolicy.freeAbove) * 100)}%`,
                    }}
                  />
                </div>
              </div>
              <div className="cart-items">
                {cart.map((item) => (
                  <div className="cart-item" key={cartItemKey(item)}>
                    <button onClick={() => openProduct(item.product, item.colorway.id)}>
                      <ResponsiveImage
                        src={item.colorway.image}
                        alt={`${item.product.shoe_name} in ${item.colorway.name}`}
                        sizes="(max-width: 760px) 90px, 106px"
                      />
                    </button>
                    <div>
                      <span className="eyebrow muted">{brandName(item.product)}</span>
                      <h3>{item.product.shoe_name}</h3>
                      <small>{item.colorway.name}</small>
                      <small>
                        US {item.size} · {item.product.ageGroup || item.product.shoe_gender}
                      </small>
                      <div className="cart-item-bottom">
                        <div className="quantity-control">
                          <button
                            aria-label={`Decrease ${item.product.shoe_name} ${item.colorway.name} US ${item.size} quantity`}
                            onClick={() => changeQuantity(cartItemKey(item), -1)}
                          >
                            <Icon name="minus" size={12} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            aria-label={`Increase ${item.product.shoe_name} ${item.colorway.name} US ${item.size} quantity`}
                            onClick={() => changeQuantity(cartItemKey(item), 1)}
                          >
                            <Icon name="plus" size={12} />
                          </button>
                        </div>
                        <strong>{money(item.quantity * item.product.shoe_price)}</strong>
                      </div>
                    </div>
                    <button
                      className="remove-item icon-button"
                      aria-label={`Remove ${item.product.shoe_name} ${item.colorway.name} US ${item.size}`}
                      onClick={() =>
                        setCart((current) =>
                          current.filter((i) => cartItemKey(i) !== cartItemKey(item)),
                        )
                      }
                    >
                      <Icon name="close" size={15} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="cart-summary">
                <div>
                  <span>Subtotal</span>
                  <strong>{money(subtotal)}</strong>
                </div>
                <p>
                  Shipping calculated at the next step. Taxes, if applicable, are not included in
                  this demo.
                </p>
                <button
                  className="button button-dark"
                  onClick={() => {
                    setPanel('checkout')
                  }}
                >
                  Proceed to checkout <Icon name="arrow" size={18} />
                </button>
                <button className="continue-shopping" onClick={close}>
                  A little more exploring
                </button>
                <small className="demo-note">Order requests only · No online payment</small>
              </div>
            </>
          ) : (
            <div className="empty-state cart-empty">
              <Icon name="bag" size={44} />
              <h3>Room for a good pair.</h3>
              <p>Your bag’s empty. Your next favorite isn’t far away.</p>
              <button className="button button-dark" onClick={() => browse({ title: 'All shoes' })}>
                Find your pair <Icon name="arrow" size={17} />
              </button>
            </div>
          )}
        </Overlay>
      )}

      {panel === 'checkout' && (
        <Overlay title="Review your order" wide onClose={close}>
          <div className="checkout-panel">
            <CheckoutFlow
              customer={customer}
              onCustomer={setCustomer}
              cart={cart}
              onBackToBag={() => setPanel('cart')}
              onComplete={() => setCart([])}
              onHome={() => {
                close()
                goHome()
              }}
            />
          </div>
        </Overlay>
      )}

      {panel === 'profile' && (
        <Overlay title="Your ALLSOLES space" onClose={close}>
          <div className="profile-panel">
            <span className="eyebrow muted">A SPACE THAT’S ALL YOU</span>
            <h2>Your good sole club.</h2>
            <p>Sign in to see your order requests or start an account to check out.</p>
            <CustomerAccess customer={customer} onCustomer={setCustomer} />
            {customer && <CustomerOrders />}
            <div className="profile-tabs">
              <h3>
                Saved pairs <span>({saved.length})</span>
              </h3>
              <Icon name="heart" size={18} />
            </div>
            {saved.length ? (
              <div className="saved-list">
                {products
                  .filter((p) => saved.includes(p.product_id))
                  .map((p) => (
                    <div className="saved-row" key={p.product_id}>
                      <button className="search-result" onClick={() => openProduct(p)}>
                        <ResponsiveImage src={p.image} sizes="75px" alt="" />
                        <span>
                          <small>{brandName(p)}</small>
                          <strong>{p.shoe_name}</strong>
                          <small>
                            {p.ageGroup ? `${p.ageGroup} · ` : ''}
                            {money(p.shoe_price)}
                          </small>
                        </span>
                        <Icon name="arrow" size={17} />
                      </button>
                      <button
                        className="icon-button"
                        aria-label={`Unsave ${p.shoe_name}`}
                        onClick={() => toggleSave(p.product_id)}
                      >
                        <Icon name="close" size={16} />
                      </button>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="empty-saved">
                <Icon name="heart" size={30} />
                <p>
                  Something catch your eye?
                  <br />
                  Tap the heart on a pair to save it here.
                </p>
              </div>
            )}
            <button
              className="button button-dark"
              onClick={() => browse({ title: 'Find your favorites' })}
            >
              Discover your next pair <Icon name="arrow" size={18} />
            </button>
            <small className="demo-note">Saved for this session. No account required.</small>
          </div>
        </Overlay>
      )}

      {panel === 'menu' && (
        <Overlay title="Explore ALLSOLES" onClose={close} drawer>
          <div className="mobile-nav-panel">
            <button
              type="button"
              className="brand-home"
              onClick={goHome}
              aria-label="ALLSOLES home"
            >
              <Logo />
            </button>
            <nav>
              {['Men', 'Women', 'Kids'].map((gender) => (
                <button
                  key={gender}
                  onClick={() => browse({ title: `${gender}’s collection`, gender })}
                >
                  {gender}
                  <Icon name="arrow" />
                </button>
              ))}
              <button onClick={() => browse({ title: 'All shoes' })}>
                All shoes
                <Icon name="arrow" />
              </button>
              <button
                onClick={goToBrands}
                aria-current={view.kind === 'brands' ? 'page' : undefined}
              >
                Brands
                <Icon name="arrow" />
              </button>
              <button
                className="sale-link"
                onClick={() => browse({ title: 'The sale edit', sale: true })}
              >
                Sale
                <Icon name="arrow" />
              </button>
            </nav>
            <label className="mobile-footwear-select">
              <span className="eyebrow muted">SHOP BY FOOTWEAR</span>
              <select
                defaultValue=""
                onChange={(event) => {
                  if (event.target.value)
                    browse({
                      title: footwearCategoryLabel(event.target.value),
                      category: event.target.value,
                    })
                }}
              >
                <option value="" disabled>
                  Choose a footwear category
                </option>
                {shoeCategories.map((category) => (
                  <option value={category} key={category}>
                    {footwearCategoryLabel(category)}
                  </option>
                ))}
              </select>
            </label>
            <div className="mobile-nav-brands">
              <span className="eyebrow muted">YOUR FAVORITE NAMES</span>
              {brands.map((b) => (
                <button
                  key={b.brand_id}
                  onClick={() => browse({ title: b.brand_name, brand: b.brand_id })}
                >
                  {b.brand_name}
                </button>
              ))}
            </div>
            <button className="text-link" onClick={() => setPanel('profile')}>
              Your space
              <Icon name="user" size={18} />
            </button>
          </div>
        </Overlay>
      )}

      {panel === 'info' && (
        <Overlay title={info.title} onClose={close}>
          <div className="info-panel">
            <span className="eyebrow muted">ALLSOLES / GOOD TO KNOW</span>
            <h2>{info.title}</h2>
            <p>{info.content}</p>
            <button className="button button-dark" onClick={close}>
              Got it <Icon name="check" size={17} />
            </button>
          </div>
        </Overlay>
      )}

      <div className={`toast ${toast ? 'toast-visible' : ''}`} role="status">
        {toast && (
          <>
            <Icon name="check" size={17} />
            {toast}
          </>
        )}
      </div>
      {sizeChartRequest && (
        <SizeChart
          product={sizeChartRequest.product}
          contextGender={sizeChartRequest.contextGender}
          selectedSize={
            sizeChartRequest.product?.product_id === detail?.product_id ? selectedSize : null
          }
          onClose={() => setSizeChartRequest(null)}
        />
      )}
    </>
  )
}

export default App
