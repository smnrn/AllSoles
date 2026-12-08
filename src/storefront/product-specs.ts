import {
  footwearCategoryLabel,
  genderLabel,
  getSizeGroup,
  type Colorway,
  type Product,
  type ShoeSize,
} from './data'

type StyleProfile = {
  headline: string
  advantage: string
  traction: string
  underfoot: string
  build: string
  upper: string
  fastening: string
}

// Visual/category-based demo notes, not manufacturer-verified performance ratings.
const categoryProfiles: Record<string, StyleProfile> = {
  Lifestyle: {
    headline: 'Everyday icons. Considered details.',
    advantage: 'Everyday versatility',
    traction: 'Street-style tread',
    underfoot: 'Classic sole profile',
    build: 'Low-top silhouette',
    upper: 'Varies by model',
    fastening: 'Lace-up',
  },
  Running: {
    headline: 'Find the details behind your next run.',
    advantage: 'Running rotation',
    traction: 'Road-style tread',
    underfoot: 'Cushioned profile',
    build: 'Runner silhouette',
    upper: 'Mesh-style panels',
    fastening: 'Lace-up',
  },
  Basketball: {
    headline: 'Details for your next court rotation.',
    advantage: 'Court-inspired style',
    traction: 'Court-style tread',
    underfoot: 'Cushioned profile',
    build: 'Basketball silhouette',
    upper: 'Layered panels',
    fastening: 'Lace-up',
  },
  Training: {
    headline: 'Get to know your next training pair.',
    advantage: 'Training rotation',
    traction: 'Training-style tread',
    underfoot: 'Broad sole profile',
    build: 'Low-top silhouette',
    upper: 'Mesh-style panels & overlays',
    fastening: 'Lace-up',
  },
  Skateboarding: {
    headline: 'A skate-rooted classic, down to the details.',
    advantage: 'Skate-inspired style',
    traction: 'Patterned sole',
    underfoot: 'Flat sole profile',
    build: 'Skate silhouette',
    upper: 'Canvas & suede-style panels',
    fastening: 'Lace-up',
  },
  Walking: {
    headline: 'A closer look at your everyday pair.',
    advantage: 'Daily walking rotation',
    traction: 'Everyday tread',
    underfoot: 'Cushioned profile',
    build: 'Low-top silhouette',
    upper: 'Varies by model',
    fastening: 'Varies by model',
  },
  'Slides & sandals': {
    headline: 'Easygoing style, in the details.',
    advantage: 'Off-duty rotation',
    traction: 'Textured sole',
    underfoot: 'Moulded profile',
    build: 'Open, easy-on design',
    upper: 'Moulded-style construction',
    fastening: 'Slip-on',
  },
  Trail: {
    headline: 'Outdoor-inspired. Detail by detail.',
    advantage: 'Trail-inspired style',
    traction: 'Lug-style tread',
    underfoot: 'Layered sole profile',
    build: 'Outdoor silhouette',
    upper: 'Mesh-style panels & overlays',
    fastening: 'Check model details',
  },
  Boots: {
    headline: 'An enduring silhouette. A closer look.',
    advantage: 'Outdoor-inspired style',
    traction: 'Lug-style tread',
    underfoot: 'Substantial sole',
    build: 'Ankle-height silhouette',
    upper: 'Leather-style panels',
    fastening: 'Lace-up',
  },
}

const modelProfiles: Record<string, Partial<StyleProfile>> = {
  'nike-caitlin-1-ep': {
    upper: 'Textured mesh-style panels',
    build: 'Low-cut court silhouette',
    fastening: 'Classic laces',
    underfoot: 'Sculpted sole profile',
  },
  'nike-kobe-9-protro': {
    upper: 'Patterned mesh-style upper',
    build: 'Low-cut court silhouette',
    fastening: 'Classic laces',
    underfoot: 'Drop-in sole profile',
  },
  'nike-af1-lego-older': {
    upper: 'Space-themed layered panels',
    build: 'Low-top silhouette',
    fastening: 'Classic laces',
  },
  'nike-force1-lego-younger': {
    upper: 'Space-themed layered panels',
    build: 'Low-top silhouette',
    fastening: 'Classic laces',
  },
  'nike-dynamite-lego-older': {
    upper: 'Space-themed panels',
    build: 'Low-cut basketball silhouette',
    fastening: 'Classic laces',
  },
  'nike-dynamite-lego-younger': {
    upper: 'Space-themed panels',
    build: 'Low-cut basketball silhouette',
    fastening: 'Strap-style closure',
  },
  'nike-cortez-leather': { upper: 'Leather-style panels', build: 'Low-profile retro runner' },
  'nike-sb-air-force-1': { upper: 'Suede-style panels', build: 'Low-top silhouette' },
  'nike-air-max-dolce': {
    upper: 'Textured panel upper',
    build: 'Slip-on silhouette',
    fastening: 'Slip-on',
    underfoot: 'Sculpted heel profile',
  },
  'nike-air-max-muse': {
    upper: 'Mesh-style panels & overlays',
    underfoot: 'Sculpted heel profile',
  },
  'nike-air-max-90-check': { upper: 'Layered panels with patterned accents' },
  'nike-air-force-1-shadow': {
    upper: 'Layered leather-style panels',
    underfoot: 'Stacked sole profile',
  },
  'nike-moon-shoe': { upper: 'Nylon & suede-style panels', build: 'Slim retro runner' },
  'nike-vomero-5': { upper: 'Mesh-style panels & cage overlays', build: 'Retro runner' },
  'converse-run-star-hike': {
    upper: 'Canvas-style upper',
    build: 'High-top platform',
    underfoot: 'Lug-style platform sole',
  },
  'converse-all-star-lift': { upper: 'Canvas-style upper', build: 'High-top platform' },
  'vans-old-skool-stackform': { upper: 'Canvas & suede-style panels', build: 'Low-top platform' },
  'vans-knu-skool': { upper: 'Suede-style panels', build: 'Padded skate silhouette' },
  'crocs-brooklyn-low-wedge': {
    upper: 'Moulded-style straps',
    build: 'Wedge sandal',
    fastening: 'Slip-on with heel strap',
  },
  'crocs-classic-platform-clog': { build: 'Platform clog', fastening: 'Slip-on with heel strap' },
  'salomon-speedcross-6': { fastening: 'Quick-lace-style system', build: 'Trail runner' },
  'salomon-acs-pro': {
    upper: 'Mesh-style panels & cage overlays',
    fastening: 'Quick-lace-style system',
  },
  'timberland-stone-street': { upper: 'Nubuck-style upper', build: 'Platform ankle boot' },
  'timberland-greyfield': { upper: 'Leather-style panels', build: 'Ankle boot' },
  'jordan-1-elevate-low': { upper: 'Leather-style panels', build: 'Low-top platform' },
  'jordan-1-low': { upper: 'Leather-style panels', build: 'Low-top silhouette' },
  'puma-mayze': { upper: 'Leather-style panels', build: 'Low-top platform' },
  'reebok-club-c-extra': { upper: 'Leather-style panels', build: 'Low-top platform' },
  'new-balance-530': { build: 'Retro runner', upper: 'Mesh-style base & layered overlays' },
  'new-balance-550': { build: 'Low-top silhouette', upper: 'Leather-style panels' },
  'new-balance-9060': {
    build: 'Sculpted runner',
    upper: 'Mesh & suede-style panels',
    underfoot: 'Sculpted sole profile',
  },
  'new-balance-990v6': { upper: 'Mesh & suede-style panels' },
  'adidas-samba': {
    upper: 'Leather-style panels & suede-style toe',
    underfoot: 'Low-profile sole',
  },
  'adidas-gazelle': { upper: 'Suede-style panels' },
  'adidas-campus-00s': { upper: 'Suede-style panels' },
  'adidas-stan-smith': { upper: 'Leather-style panels' },
  'adidas-ultraboost-light': { upper: 'Knit-style upper' },
  'nike-air-force-1': { upper: 'Leather-style panels' },
  'nike-dunk-low': { upper: 'Leather-style panels', build: 'Low-top silhouette' },
  'nike-p6000': { upper: 'Mesh-style base & layered overlays', build: 'Retro runner' },
  'asics-gel1130': { upper: 'Mesh-style base & layered overlays', build: 'Retro runner' },
  'jordan-1-high': { upper: 'Leather-style panels', build: 'High-top silhouette' },
  'converse-all-star': {
    upper: 'Canvas-style upper & rubber-style toe',
    build: 'High-top silhouette',
  },
  'converse-chuck-70': {
    upper: 'Canvas-style upper & rubber-style toe',
    build: 'High-top silhouette',
  },
  'puma-palermo': { upper: 'Suede-style panels' },
  'puma-suede-classic': { upper: 'Suede-style panels' },
  'vans-old-skool': { upper: 'Canvas & suede-style panels', build: 'Low-top silhouette' },
  'vans-authentic': { upper: 'Canvas-style upper', build: 'Low-top silhouette' },
  'vans-sk8-hi': { upper: 'Canvas & suede-style panels', build: 'High-top silhouette' },
  'reebok-club-c-85': { upper: 'Leather-style panels' },
  'skechers-go-walk-7': { upper: 'Mesh-style upper', fastening: 'Slip-on' },
  'skechers-dlites': { upper: 'Layered panels', fastening: 'Lace-up' },
  'on-cloud-5': {
    upper: 'Mesh-style upper',
    fastening: 'Lace-up',
    underfoot: 'Pod-style sole profile',
  },
  'on-cloudmonster-2': { upper: 'Mesh-style upper', underfoot: 'Pod-style sole profile' },
  'crocs-classic-clog': { build: 'Clog silhouette', fastening: 'Slip-on with heel strap' },
  'salomon-xt-6': { fastening: 'Quick-lace-style system' },
  'timberland-6-inch': { build: '6-inch boot silhouette', upper: 'Nubuck-style upper' },
}

export function getProductSpecs(product: Product, colorway: Colorway, size: ShoeSize | null) {
  const style = product.catalogStyle ?? ''
  const profile = {
    ...(categoryProfiles[product.shoe_category] || categoryProfiles.Lifestyle),
    ...modelProfiles[style],
  }
  const junior = product.shoe_gender === 'Kids'
  return {
    headline: profile.headline,
    features: [
      {
        id: 'advantage',
        label: 'Advantage',
        value: profile.advantage,
        icon: 'speed',
        explanation:
          'This describes the style’s catalog category, not a measured performance advantage.',
      },
      {
        id: 'traction',
        label: 'Traction',
        value: profile.traction,
        icon: 'traction',
        explanation:
          'Tread descriptions are illustrative. Check the manufacturer’s surface guidance and traction specifications before sport or outdoor use.',
      },
      {
        id: 'underfoot',
        label: product.shoe_category === 'Basketball' ? 'Court feel' : 'Underfoot',
        value: profile.underfoot,
        icon: 'cushion',
        explanation:
          'A visual sole-profile description, not a cushioning test. Foam technologies, support, and ride characteristics require manufacturer confirmation.',
      },
      {
        id: 'build',
        label: 'Build',
        value: profile.build,
        icon: 'feather',
        explanation:
          'Silhouette and construction notes describe the demo imagery. They do not verify material composition, breathability, weight, or protective properties.',
      },
    ],
    rows: [
      { label: 'Footwear category', value: footwearCategoryLabel(product.shoe_category) },
      {
        label: 'Collection',
        value:
          product.shoe_gender === 'Unisex'
            ? 'Unisex · Men & Women'
            : genderLabel(product.shoe_gender),
      },
      ...(product.ageGroup ? [{ label: 'Age group', value: product.ageGroup }] : []),
      ...(colorway.styleCode || product.styleCode
        ? [{ label: 'Style code', value: colorway.styleCode || product.styleCode || '' }]
        : []),
      ...(product.sizeSystem ? [{ label: 'Size system', value: `US ${product.sizeSystem}` }] : []),
      { label: 'Upper style', value: profile.upper, illustrative: true },
      { label: 'Fastening', value: profile.fastening, illustrative: true },
      { label: 'Colorway', value: colorway.name },
      {
        label: size === null ? 'Size options' : 'Selected size',
        value:
          size === null
            ? product.sizeOptions
              ? `US ${product.sizeOptions.join(', ')}`
              : `US ${junior ? 'junior 1–6' : 'adult 6–12'} · choose above`
            : `US ${size} · ${getSizeGroup(product)}`,
      },
      { label: 'Shoe weight', value: 'Not provided', missing: true },
      { label: 'Heel-to-toe drop', value: 'Not provided', missing: true },
      { label: 'Fit', value: 'Brand-specific · check the manufacturer’s size chart' },
    ],
  }
}
