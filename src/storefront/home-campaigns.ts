import type { ProductFilters } from './data'

export type HomeCampaign = {
  id: string
  name: string
  eyebrow: string
  title: string[]
  description: string
  image: string
  imageSrcSet?: string
  mobileSrcSet?: string
  alt: string
  position?: string
  mobilePosition?: string
  video?: string
  action: string
  caption: string
  collection: ProductFilters & { title: string }
}

const desktopSources = (name: string) =>
  [640, 1280, 1920, 3840].map((width) => `/campaigns/${name}-${width}.webp ${width}w`).join(', ')
const mobileSources = (name: string) =>
  [640, 960].map((width) => `/campaigns/${name}-mobile-${width}.webp ${width}w`).join(', ')

export const HOME_CAMPAIGNS: HomeCampaign[] = [
  {
    id: 'everyday',
    name: 'New arrivals',
    eyebrow: 'THE NEW-SEASON EDIT',
    title: ['Every step.', 'A new story.'],
    description: 'Fresh arrivals. Timeless icons. Find your next everyday pair.',
    image: '/images/hero.webp',
    alt: 'Off-white sneakers and relaxed charcoal denim on sunlit limestone steps.',
    position: 'center 57%',
    mobilePosition: '68% center',
    video: '/campaigns/motion/everyday.mp4',
    action: 'Shop new arrivals',
    caption: 'GOOD SHOES. GREAT PLACES.',
    collection: { title: 'New arrivals' },
  },
  {
    id: 'men',
    name: 'Men',
    eyebrow: 'THE MEN’S MOTION EDIT',
    title: ['Made to move.', 'Ready for more.'],
    description: 'From familiar icons to your next daily rotation. Find your own pace.',
    image: '/campaigns/men-1280.webp',
    imageSrcSet: desktopSources('men'),
    mobileSrcSet: mobileSources('men'),
    alt: 'A silver and ivory sneaker floating against dramatic red and orange studio light.',
    position: 'center 28%',
    action: 'Shop men',
    caption: 'YOUR EVERYDAY, ELEVATED.',
    collection: { title: 'Men’s shoes', gender: 'Men' },
  },
  {
    id: 'women',
    name: 'Women',
    eyebrow: 'THE WOMEN’S EDIT',
    title: ['Your pace.', 'Your power.'],
    description: 'For every move, every mood, and every version of you.',
    image: '/campaigns/women-1280.webp',
    imageSrcSet: desktopSources('women'),
    mobileSrcSet: mobileSources('women'),
    alt: 'Women running, jumping, and training in black sportswear and white sneakers.',
    position: 'center 70%',
    action: 'Shop women',
    caption: 'STYLE THAT MOVES WITH YOU.',
    collection: { title: 'Women’s shoes', gender: 'Women' },
  },
  {
    id: 'kids',
    name: 'Kids',
    eyebrow: 'LITTLE SOLES. LIMITLESS IDEAS.',
    title: ['Small feet.', 'Big worlds.'],
    description: 'Playground-ready pairs for their next great adventure.',
    image: '/campaigns/kids-1280.webp',
    imageSrcSet: desktopSources('kids'),
    mobileSrcSet: mobileSources('kids'),
    alt: 'Colorful junior sneakers and tiny astronauts floating in a blue star-filled sky.',
    position: 'center 30%',
    action: 'Explore kids',
    caption: 'MADE FOR BIG LITTLE ADVENTURES.',
    collection: { title: 'Kids’ shoes', gender: 'Kids' },
  },
  {
    id: 'court',
    name: 'The court edit',
    eyebrow: 'FOR THE LOVE OF THE GAME',
    title: ['After hours.', 'On the court.'],
    description: 'The lights stay on. Discover the pairs for your next court rotation.',
    image: '/campaigns/home/court-1280.webp',
    imageSrcSet: desktopSources('home/court'),
    mobileSrcSet: mobileSources('home/court'),
    alt: 'White basketball sneakers stepping across a midnight-blue court under warm amber lights.',
    position: '72% center',
    video: '/campaigns/motion/court.mp4',
    action: 'Shop the court edit',
    caption: 'ONE MORE GAME. ONE MORE STORY.',
    collection: { title: 'The court edit', category: 'Basketball' },
  },
]
