import { useEffect, useRef, type ReactNode } from 'react'
import BrandLogo from './BrandLogo'

const overlayStack: HTMLDivElement[] = []
let bodyOverflowBeforeOverlays = ''

export function Icon({
  name,
  size = 22,
  ...props
}: {
  name: string
  size?: number
  className?: string
}) {
  const paths: Record<string, ReactNode> = {
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M4.5 21v-2.5a7.5 7.5 0 0 1 15 0V21" />
      </>
    ),
    bag: (
      <>
        <path d="M5 7.5h14l1 14H4l1-14Z" />
        <path d="M8.5 9V6a3.5 3.5 0 0 1 7 0v3" />
      </>
    ),
    arrow: <path d="M3 12h17M14 6l6 6-6 6" />,
    play: <path d="m8 4 12 8-12 8V4Z" />,
    pause: <path d="M8 4v16M16 4v16" />,
    arrowUp: <path d="M5 19 19 5M5 5h14v14" />,
    chevron: <path d="m9 5 7 7-7 7" />,
    down: <path d="m6 9 6 6 6-6" />,
    close: <path d="m5 5 14 14M19 5 5 19" />,
    heart: (
      <path d="M20.8 4.7a5.4 5.4 0 0 0-7.6 0L12 5.9l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.7a5.4 5.4 0 0 0 0-7.6Z" />
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v6M12 7h.01" />
      </>
    ),
    ruler: (
      <>
        <path d="m3 16 13-13 5 5L8 21l-5-5Z" />
        <path d="m7 12 2 2m2-6 2 2m2-6 2 2" />
      </>
    ),
    speed: (
      <>
        <path d="M3 5h18L3 12h18L3 19h18M6 2 3 5l3 3M18 16l3 3-3 3" />
      </>
    ),
    traction: (
      <>
        <path d="M3 3h18v18H3zM3 9l6-6M3 16 16 3M5 21 21 5M12 21l9-9M19 21l2-2" />
      </>
    ),
    cushion: (
      <>
        <path d="m3 7 9-4 9 4-9 4-9-4ZM3 12l9 4 9-4M3 17l9 4 9-4" />
      </>
    ),
    feather: (
      <>
        <path d="M20.2 3.8a6 6 0 0 1 0 8.5L11 21H3v-8l9-9.2a6 6 0 0 1 8.2 0ZM2 22 16 8M8 16h8" />
      </>
    ),
    truck: (
      <>
        <path d="M2 5h12v12H2zM14 9h4l4 4v4h-8" />
        <circle cx="6" cy="18" r="2" />
        <circle cx="18" cy="18" r="2" />
      </>
    ),
    return: <path d="m5 4-4 4 4 4M2 8h12a7 7 0 1 1 0 14h-3" />,
    check: <path d="m5 12 4 4L20 5" />,
    shield: (
      <>
        <path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    menu: <path d="M3 6h18M3 12h18M3 18h18" />,
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5h.01" />
      </>
    ),
    edit: <path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14l-1 7Z" />,
    trash: <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />,
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name] || paths.arrow}
    </svg>
  )
}

export function Overlay({
  children,
  title,
  onClose,
  drawer = false,
  wide = false,
}: {
  children: ReactNode
  title: string
  onClose: () => void
  drawer?: boolean
  wide?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const current = ref.current
    if (!current) return
    const previous = document.activeElement as HTMLElement | null
    const underneath = overlayStack[overlayStack.length - 1]
    if (!overlayStack.length) bodyOverflowBeforeOverlays = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    overlayStack.push(current)
    current.focus()
    underneath?.setAttribute('inert', '')
    underneath?.setAttribute('aria-hidden', 'true')
    const handleKey = (e: KeyboardEvent) => {
      if (overlayStack[overlayStack.length - 1] !== current) return
      if (e.key === 'Escape') {
        e.preventDefault()
        closeRef.current()
      }
      if (e.key === 'Tab') {
        const elements = Array.from(
          current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex="0"]',
          ),
        ).filter(
          (element) => element.getClientRects().length > 0 && !element.closest('[hidden], [inert]'),
        )
        if (!elements.length) {
          e.preventDefault()
          current.focus()
          return
        }
        const first = elements[0],
          last = elements[elements.length - 1]
        const outside = !current.contains(document.activeElement)
        if (
          e.shiftKey &&
          (document.activeElement === first || document.activeElement === current || outside)
        ) {
          e.preventDefault()
          last.focus()
        } else if (
          !e.shiftKey &&
          (document.activeElement === last || document.activeElement === current || outside)
        ) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('keydown', handleKey)
      const index = overlayStack.indexOf(current)
      const wasTop = index >= 0 && index === overlayStack.length - 1
      if (index >= 0) overlayStack.splice(index, 1)
      if (wasTop) {
        const top = overlayStack[overlayStack.length - 1]
        top?.removeAttribute('inert')
        top?.removeAttribute('aria-hidden')
      }
      if (!overlayStack.length) document.body.style.overflow = bodyOverflowBeforeOverlays
      if (wasTop && previous?.isConnected && !previous.closest('[inert]'))
        previous.focus({ preventScroll: true })
    }
  }, [])
  return (
    <div
      className={`overlay ${drawer ? 'is-drawer' : ''}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className={`dialog ${drawer ? 'drawer' : ''} ${wide ? 'dialog-wide' : ''}`}
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <button className="icon-button dialog-close" onClick={onClose} aria-label="Close dialog">
          <Icon name="close" />
        </button>
        {children}
      </div>
    </div>
  )
}

export function BrandMark({ name }: { name: string }) {
  if (name === 'Nike')
    return (
      <svg className="brand-nike" viewBox="0 0 120 46" aria-label="Nike">
        <path d="M8 24c-8 17 1 24 18 17L115 4 31 28C16 33 13 26 17 15L8 24Z" fill="currentColor" />
      </svg>
    )
  if (name === 'adidas') return <BrandLogo name={name} />
  if (name === 'New Balance')
    return (
      <span className="brand-nb">
        <b>NB</b>
        <small>new balance</small>
      </span>
    )
  if (name === 'Converse')
    return (
      <span className="brand-converse">
        CONVERSE<span>★ ❯</span>
      </span>
    )
  if (name === 'Puma') return <BrandLogo name={name} />
  return <span className="brand-asics">asics</span>
}
