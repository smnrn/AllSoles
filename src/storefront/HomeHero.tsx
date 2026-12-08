import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Icon } from './components'
import ResponsiveImage from './ResponsiveImage'
import { getImageSourceSet } from './image-assets'
import { HOME_CAMPAIGNS, type HomeCampaign } from './home-campaigns'
import './HomeHero.css'

const CAMPAIGN_DURATION = 8000
const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const mobileQuery = '(max-width: 760px)'
const matchesMedia = (query: string) =>
  typeof window !== 'undefined' && window.matchMedia(query).matches

function MotionPosterVideo({
  src,
  poster,
  playing,
}: {
  src: string
  poster: string
  playing: boolean
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)
  const [blocked, setBlocked] = useState(false)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (playing) {
      void video.play().catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setBlocked(true)
      })
    } else video.pause()
    return () => video.pause()
  }, [playing, src])
  return (
    <video
      ref={ref}
      className={`motion-hero-video ${ready && !blocked ? 'is-ready' : ''}`}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      tabIndex={-1}
      onLoadedData={() => setReady(true)}
      onPlaying={() => {
        setReady(true)
        setBlocked(false)
      }}
      onError={() => setBlocked(true)}
    />
  )
}

export default function HomeHero({
  onBrowse,
  paused = false,
}: {
  onBrowse: (collection: HomeCampaign['collection']) => void
  paused?: boolean
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [previousIndex, setPreviousIndex] = useState<number | null>(null)
  const [autoplay, setAutoplay] = useState(true)
  const [hovered, setHovered] = useState(false)
  const [inView, setInView] = useState(false)
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  )
  const [reducedMotion, setReducedMotion] = useState(() => matchesMedia(reducedMotionQuery))
  const [mobile, setMobile] = useState(() => matchesMedia(mobileQuery))
  const root = useRef<HTMLElement>(null)
  const playButton = useRef<HTMLButtonElement>(null)
  const elapsed = useRef(0)
  const active = HOME_CAMPAIGNS[activeIndex]
  const saveData =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)
  const moving = autoplay && !reducedMotion && inView && pageVisible && !paused
  const rotating = moving && !hovered
  const videoAllowed = !reducedMotion && !mobile && !saveData && inView

  useEffect(() => {
    const reduce = window.matchMedia(reducedMotionQuery)
    const phone = window.matchMedia(mobileQuery)
    const update = () => {
      setReducedMotion(reduce.matches)
      setMobile(phone.matches)
    }
    update()
    reduce.addEventListener('change', update)
    phone.addEventListener('change', update)
    return () => {
      reduce.removeEventListener('change', update)
      phone.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    const change = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])

  useEffect(() => {
    const element = root.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= 0.25),
      { threshold: [0, 0.25, 1] },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!rotating) return
    let frame = 0
    let previousTime: number | null = null
    const tick = (time: number) => {
      if (previousTime !== null) elapsed.current += time - previousTime
      previousTime = time
      root.current?.style.setProperty(
        '--campaign-progress',
        String(Math.min(1, elapsed.current / CAMPAIGN_DURATION)),
      )
      if (elapsed.current >= CAMPAIGN_DURATION) {
        elapsed.current = 0
        root.current?.style.setProperty('--campaign-progress', '0')
        setPreviousIndex(activeIndex)
        setActiveIndex((activeIndex + 1) % HOME_CAMPAIGNS.length)
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [activeIndex, rotating])

  const choose = (index: number) => {
    const next = (index + HOME_CAMPAIGNS.length) % HOME_CAMPAIGNS.length
    elapsed.current = 0
    root.current?.style.setProperty('--campaign-progress', '0')
    setAutoplay(false)
    if (next === activeIndex) return
    setPreviousIndex(activeIndex)
    setActiveIndex(next)
  }

  return (
    <section
      ref={root}
      className={`hero motion-hero motion-theme-${active.id}`}
      role="region"
      aria-roledescription="carousel"
      aria-label="ALLSOLES campaign collection"
      data-moving={moving}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (event.target !== playButton.current) setAutoplay(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          choose(activeIndex + (event.key === 'ArrowRight' ? 1 : -1))
        }
      }}
    >
      <div className="motion-hero-media" aria-hidden="true">
        {HOME_CAMPAIGNS.map((campaign, index) => {
          const selected = index === activeIndex
          const style = {
            '--poster-position': campaign.position || 'center',
            '--poster-mobile-position': campaign.mobilePosition || 'center top',
            '--camera-state': moving && selected ? 'running' : 'paused',
          } as CSSProperties
          return (
            <div
              className={`motion-hero-layer ${selected ? 'is-active' : ''}`}
              key={campaign.id}
              style={style}
            >
              <picture>
                {campaign.mobileSrcSet && (
                  <source media={mobileQuery} srcSet={campaign.mobileSrcSet} sizes="100vw" />
                )}
                <source
                  srcSet={campaign.imageSrcSet || getImageSourceSet(campaign.image)}
                  sizes="100vw"
                />
                <ResponsiveImage
                  className="hero-image motion-hero-image"
                  src={campaign.image}
                  sizes="100vw"
                  alt=""
                  loading={index === 0 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  draggable={false}
                />
              </picture>
              {campaign.video && videoAllowed && (selected || previousIndex === index) && (
                <MotionPosterVideo
                  src={campaign.video}
                  poster={campaign.image}
                  playing={moving && selected}
                />
              )}
            </div>
          )
        })}
      </div>
      <div className="hero-shade" />
      <div className="motion-hero-badge">
        <i /> {reducedMotion ? 'THE CAMPAIGN EDIT' : 'THE MOTION EDIT'}
      </div>
      <div className="hero-content motion-hero-copy" key={active.id}>
        <span className="eyebrow">{active.eyebrow}</span>
        <h1 aria-label={active.title.join(' ')}>
          {active.title.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p>{active.description}</p>
        <button
          className="button button-white"
          type="button"
          onClick={() => onBrowse(active.collection)}
        >
          {active.action}
          <Icon name="arrow" size={18} />
        </button>
      </div>
      <div className="motion-hero-arrows" aria-label="Campaign navigation">
        <button
          type="button"
          className="motion-hero-arrow is-previous"
          aria-label="Previous campaign"
          onClick={() => choose(activeIndex - 1)}
        >
          <Icon name="arrow" size={19} />
        </button>
        <button
          type="button"
          className="motion-hero-arrow"
          aria-label="Next campaign"
          onClick={() => choose(activeIndex + 1)}
        >
          <Icon name="arrow" size={19} />
        </button>
      </div>
      <div className="motion-hero-footer">
        <span className="motion-hero-tagline">CURATED FOR THE WAY YOU MOVE.</span>
        <div className="motion-hero-controls">
          <button
            ref={playButton}
            type="button"
            className="motion-hero-play"
            disabled={reducedMotion}
            aria-label={
              reducedMotion
                ? 'Motion disabled by reduced-motion preferences'
                : autoplay
                  ? 'Pause campaign motion'
                  : 'Play campaign motion'
            }
            aria-pressed={!autoplay || reducedMotion}
            title={
              reducedMotion
                ? 'Reduced motion is enabled. You can still change campaigns manually.'
                : autoplay
                  ? 'Pause motion and slideshow'
                  : 'Play motion and slideshow'
            }
            onClick={() => setAutoplay((current) => !current)}
          >
            <Icon name={autoplay && !reducedMotion ? 'pause' : 'play'} size={14} />
          </button>
          <div className="motion-hero-pages" role="group" aria-label="Choose a campaign">
            {HOME_CAMPAIGNS.map((campaign, index) => (
              <button
                type="button"
                key={campaign.id}
                className={index === activeIndex ? 'selected' : ''}
                aria-label={`Show ${campaign.name} campaign`}
                aria-pressed={index === activeIndex}
                title={campaign.name}
                onClick={() => choose(index)}
              >
                <span>
                  <i />
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="motion-hero-counter">
          <span>{active.caption}</span>
          <strong>
            {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(HOME_CAMPAIGNS.length).padStart(2, '0')}
          </strong>
        </div>
      </div>
      <span className="sr-only" aria-live={rotating ? 'off' : 'polite'} aria-atomic="true">
        {active.name}. Campaign {activeIndex + 1} of {HOME_CAMPAIGNS.length}. {active.alt}
      </span>
    </section>
  )
}
