import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Icon } from './components'
import { brandName, money, getColorways, type Product, type ProductId } from './data'
import ColorwayPicker from './ColorwayPicker'
import ResponsiveImage from './ResponsiveImage'
import './SneakerShowcase.css'

const iconEdit = [
  {
    id: 93,
    image: 'nike-af1-lego-older',
    label: 'LEGO® COLLECTION / OLDER KIDS',
    tabLabel: 'NIKE × LEGO®',
  },
  { id: 97, image: 'nike-caitlin-1-ep', label: 'THE CAITLIN COURT EDIT', tabLabel: 'CAITLIN 1' },
  { id: 98, image: 'nike-kobe-9-protro', label: 'THE PROTRO EDIT', tabLabel: 'KOBE PROTRO' },
  { id: 1, image: 'new-balance-530', label: 'RETRO IN EVERY STEP', tabLabel: 'NEW BALANCE' },
  { id: 31, image: 'vans-old-skool', label: 'FOREVER OFF THE WALL', tabLabel: 'VANS' },
  { id: 4, image: 'asics-gel1130', label: 'A DIFFERENT KIND OF PACE', tabLabel: 'ASICS' },
]

type Props = {
  products: Product[]
  saved: ProductId[]
  onView: (product: Product, colorwayId?: string) => void
  onSave: (id: number) => void
  onBrowse: () => void
}

export default function SneakerShowcase({ products, saved, onView, onSave, onBrowse }: Props) {
  const [selectedId, setSelectedId] = useState(iconEdit[0].id)
  const [colorwaySelections, setColorwaySelections] = useState<Record<number, string>>({})
  const pointerStart = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  const items = iconEdit.flatMap((entry) => {
    const product = products.find((pair) => pair.product_id === entry.id && pair.for_sale)
    if (!product) return []
    const colorways = getColorways(product)
    const colorway =
      colorways.find((option) => option.id === colorwaySelections[entry.id]) || colorways[0]
    return [{ ...entry, product, colorways, colorway }]
  })
  const activeIndex = Math.max(
    0,
    items.findIndex((entry) => entry.id === selectedId),
  )
  const active = items[activeIndex]

  if (!active) return null

  const navigate = (direction: number) => {
    setSelectedId(items[(activeIndex + direction + items.length) % items.length].id)
  }
  const resetTilt = (element: HTMLElement) => {
    element.style.setProperty('--wall-tilt-x', '0deg')
    element.style.setProperty('--wall-tilt-y', '0deg')
  }
  const movePointer = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty(
      '--wall-tilt-y',
      `${((event.clientX - bounds.left) / bounds.width - 0.5) * 12}deg`,
    )
    event.currentTarget.style.setProperty(
      '--wall-tilt-x',
      `${((event.clientY - bounds.top) / bounds.height - 0.5) * -7}deg`,
    )
  }

  return (
    <section className="sneaker-wall" aria-labelledby="icon-wall-title">
      <div className="wall-masthead section-shell">
        <span className="eyebrow">
          <i /> THE ICON WALL
        </span>
        <span>A FEW GOOD PAIRS. A WHOLE LOT OF PERSONALITY.</span>
        <button className="text-link" onClick={onBrowse}>
          Explore the collection <Icon name="arrowUp" size={14} />
        </button>
      </div>

      <div className="wall-product-heading section-shell">
        <div className="wall-title" key={active.id}>
          <span className="eyebrow muted">
            {brandName(active.product)} / {active.label}
          </span>
          <h2 id="icon-wall-title">{active.product.shoe_name}</h2>
        </div>
        <div className="wall-product-price">
          <div>
            <strong>{money(active.product.shoe_price)}</strong>
            <span>{active.product.sourceUrl ? 'Reference price · PHP' : 'Sample price · PHP'}</span>
          </div>
          <button
            className={`outline-icon ${saved.includes(active.id) ? 'is-saved' : ''}`}
            aria-label={`${saved.includes(active.id) ? 'Unsave' : 'Save'} ${brandName(active.product)} ${active.product.shoe_name}`}
            aria-pressed={saved.includes(active.id)}
            onClick={() => onSave(active.id)}
          >
            <Icon name="heart" size={19} />
          </button>
        </div>
      </div>

      <div
        className="wall-stage"
        role="group"
        aria-roledescription="carousel"
        aria-label="Featured sneakers. Swipe, or use the left and right arrow keys, to explore."
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault()
            navigate(event.key === 'ArrowLeft' ? -1 : 1)
          }
          if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault()
            setSelectedId(items[event.key === 'Home' ? 0 : items.length - 1].id)
          }
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return
          pointerStart.current = { x: event.clientX, y: event.clientY }
          swiped.current = false
        }}
        onPointerMove={movePointer}
        onPointerUp={(event) => {
          if (!pointerStart.current) return
          const dx = event.clientX - pointerStart.current.x
          const dy = event.clientY - pointerStart.current.y
          pointerStart.current = null
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            swiped.current = true
            navigate(dx < 0 ? 1 : -1)
          }
        }}
        onPointerCancel={(event) => {
          pointerStart.current = null
          resetTilt(event.currentTarget)
        }}
        onPointerLeave={(event) => {
          pointerStart.current = null
          resetTilt(event.currentTarget)
        }}
        onClickCapture={(event) => {
          if (swiped.current) {
            event.preventDefault()
            event.stopPropagation()
            swiped.current = false
          }
        }}
      >
        <div className="wall-floor" aria-hidden="true" />
        {items.map((entry, index) => {
          let offset = (index - activeIndex + items.length) % items.length
          if (offset > items.length / 2) offset -= items.length
          const isActive = index === activeIndex
          const isVisible = Math.abs(offset) <= 1
          const position: CSSProperties = {
            left: `${50 + offset * 43}%`,
            '--wall-scale': isActive ? 1 : 0.7,
            opacity: isVisible ? (isActive ? 1 : 0.58) : 0,
            zIndex: isActive ? 3 : 1,
            pointerEvents: isVisible ? 'auto' : 'none',
          } as CSSProperties
          return (
            <button
              key={entry.id}
              className={`wall-pair ${isActive ? 'wall-pair-active' : ''}`}
              style={position}
              tabIndex={isVisible ? 0 : -1}
              aria-hidden={!isVisible}
              aria-label={
                isActive
                  ? `View ${brandName(entry.product)} ${entry.product.shoe_name}`
                  : `Show ${brandName(entry.product)} ${entry.product.shoe_name}`
              }
              onClick={() =>
                isActive ? onView(entry.product, entry.colorway.id) : setSelectedId(entry.id)
              }
            >
              <span className="wall-product-visual">
                <ResponsiveImage
                  key={entry.colorway.id}
                  src={
                    entry.colorway.id === 'original'
                      ? `/images/showcase/${entry.image}.webp`
                      : `/images/colorways/showcase/${entry.image}-${entry.colorway.id}.webp`
                  }
                  alt={`${brandName(entry.product)} ${entry.product.shoe_name} in ${entry.colorway.name}`}
                  className="wall-cutout"
                  sizes="(max-width: 760px) 74vw, (min-width: 1600px) 740px, 47vw"
                  draggable={false}
                  loading="lazy"
                  width={512}
                  height={340}
                />
              </span>
              <span className="wall-plinth" aria-hidden="true">
                <i />
                <i />
              </span>
              <span className="wall-pair-label">
                {brandName(entry.product)} / {entry.product.shoe_name}
              </span>
            </button>
          )
        })}
        <span className="wall-stage-hint">
          <Icon name="arrow" size={14} /> DRAG TO DISCOVER
        </span>
      </div>

      <div className="wall-controls section-shell">
        <div className="wall-color">
          <ColorwayPicker
            colorways={active.colorways}
            selectedId={active.colorway.id}
            onChange={(colorway) =>
              setColorwaySelections((current) => ({ ...current, [active.id]: colorway.id }))
            }
            compact
          />
        </div>
        <div className="wall-navigation">
          <button
            className="wall-arrow wall-arrow-previous"
            onClick={() => navigate(-1)}
            disabled={items.length < 2}
            aria-label="Previous featured sneaker"
          >
            <Icon name="arrow" size={18} />
          </button>
          <span>
            <strong>{String(activeIndex + 1).padStart(2, '0')}</strong> /{' '}
            {String(items.length).padStart(2, '0')}
          </span>
          <button
            className="wall-arrow"
            onClick={() => navigate(1)}
            disabled={items.length < 2}
            aria-label="Next featured sneaker"
          >
            <Icon name="arrow" size={18} />
          </button>
        </div>
        <button
          className="wall-shop-button button"
          onClick={() => onView(active.product, active.colorway.id)}
        >
          Make it your next pair <Icon name="arrow" size={18} />
        </button>
      </div>

      <div className="wall-bottom section-shell">
        <div className="wall-selectors" aria-label="Choose a featured sneaker">
          {items.map((entry, index) => (
            <button
              key={entry.id}
              className={active.id === entry.id ? 'selected' : ''}
              onClick={() => setSelectedId(entry.id)}
              aria-pressed={active.id === entry.id}
              aria-label={`Show ${brandName(entry.product)} ${entry.product.shoe_name}`}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
              <span>{entry.tabLabel}</span>
            </button>
          ))}
        </div>
        <small>Curated styles. Reference imagery.</small>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {brandName(active.product)} {active.product.shoe_name}. {money(active.product.shoe_price)}.
        {active.colorway.name}. Pair {activeIndex + 1} of {items.length}.
      </p>
    </section>
  )
}
