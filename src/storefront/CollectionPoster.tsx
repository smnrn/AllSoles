import { useId } from 'react'
import { Icon } from './components'
import { footwearCategoryLabel } from './data'
import ResponsiveImage from './ResponsiveImage'
import './CollectionPoster.css'

const campaigns = {
  Men: {
    image: 'men',
    number: '01',
    eyebrow: 'THE MEN’S EDIT',
    title: 'FIND YOUR NEXT GEAR.',
    description: 'Everyday icons. Fresh perspectives. Your next rotation starts here.',
    action: 'Shop men',
    categories: ['Lifestyle', 'Running', 'Basketball'],
    alt: 'A silver and ivory running sneaker floating in a dramatic red and orange studio.',
  },
  Women: {
    image: 'women',
    number: '02',
    eyebrow: 'THE WOMEN’S EDIT',
    title: 'YOUR PACE. YOUR POWER.',
    description: 'From your daily stride to your next big move. Find the pair that feels like you.',
    action: 'Shop women',
    categories: ['Lifestyle', 'Running', 'Walking'],
    alt: 'Three women running, jumping, and training in black sportswear and white sneakers.',
  },
  Kids: {
    image: 'kids',
    number: '03',
    eyebrow: 'THE LITTLE SOLES EDIT',
    title: 'SMALL FEET. BIG WORLDS.',
    description: 'For every playground, daydream, and little adventure in between.',
    action: 'Shop kids',
    categories: ['Lifestyle', 'Basketball', 'Slides & sandals'],
    alt: 'Colorful junior sneakers floating among tiny toy astronauts and planets in a starry sky.',
  },
}

export default function CollectionPoster({
  gender,
  context = 'collection',
  onShop,
  onCategory,
}: {
  gender: string
  context?: 'collection' | 'section'
  onShop: () => void
  onCategory?: (category: string) => void
}) {
  const id = useId()
  const campaign = Object.prototype.hasOwnProperty.call(campaigns, gender)
    ? campaigns[gender as keyof typeof campaigns]
    : null
  if (!campaign) return null
  const Heading = context === 'collection' ? 'h1' : 'h3'
  const sizes = context === 'collection' ? '100vw' : '(min-width: 1600px) 1440px, 90vw'
  const desktopSources = [640, 1280, 1920, 3840]
    .map((width) => `/campaigns/${campaign.image}-${width}.webp ${width}w`)
    .join(', ')
  const mobileSources = [640, 960]
    .map((width) => `/campaigns/${campaign.image}-mobile-${width}.webp ${width}w`)
    .join(', ')

  return (
    <div
      className={`collection-poster collection-poster-${campaign.image} ${context === 'section' ? 'poster-in-section' : ''}`}
    >
      {context === 'collection' && (
        <div className="poster-collection-nav section-shell">
          <span className="poster-collection-name">{gender}</span>
          <nav aria-label={`${gender} collection shortcuts`}>
            <button type="button" onClick={onShop}>
              All shoes
            </button>
            {onCategory &&
              campaign.categories.map((category) => (
                <button type="button" key={category} onClick={() => onCategory(category)}>
                  {footwearCategoryLabel(category)}
                </button>
              ))}
          </nav>
          <span className="poster-nav-caption">CURATED FOR THE WAY YOU MOVE.</span>
        </div>
      )}
      <section className="collection-poster-frame" aria-labelledby={`${id}-title`}>
        <picture className="collection-poster-picture">
          <source media="(max-width: 760px)" srcSet={mobileSources} sizes={sizes} />
          <source srcSet={desktopSources} sizes={sizes} />
          <ResponsiveImage
            className="collection-poster-image"
            src={`/campaigns/${campaign.image}-1280.webp`}
            sizes={sizes}
            alt={campaign.alt}
            width={1792}
            height={768}
            loading={context === 'collection' ? 'eager' : 'lazy'}
            fetchPriority={context === 'collection' ? 'high' : 'auto'}
            draggable={false}
          />
        </picture>
        <div className="collection-poster-shade" />
        <div className="collection-poster-copy">
          <span className="eyebrow">ALLSOLES / {campaign.eyebrow}</span>
          <Heading id={`${id}-title`}>{campaign.title}</Heading>
          <p>{campaign.description}</p>
          <button className="poster-shop" type="button" onClick={onShop}>
            {campaign.action}
            <Icon name="arrow" size={15} />
          </button>
        </div>
        <div className="collection-poster-meta" aria-hidden="true">
          <span>GOOD SOLES. GREAT PLACES.</span>
          <span>
            {campaign.number} / {gender.toUpperCase()}
          </span>
        </div>
      </section>
    </div>
  )
}
