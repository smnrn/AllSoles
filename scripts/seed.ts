import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'
import type { Product } from '../src/payload-types'
import config from '../src/payload.config'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)
const rootDir = path.resolve(dirname, '..')

type SeedColorway = {
  key: string
  name: string
  imageRelPath: string
}

type SeedProduct = {
  productId: string
  name: string
  brand: Product['brand']
  category:
    | 'Lifestyle'
    | 'Running'
    | 'Basketball'
    | 'Training'
    | 'Skateboarding'
    | 'Walking'
    | 'Slides & sandals'
    | 'Trail'
    | 'Boots'
  audience: 'Men' | 'Women' | 'Kids' | 'Unisex'
  color: string
  pricePHP: number
  compareAtPHP?: number
  stock: number
  lowStockAt: number
  location: string
  imageRelPath: string
  listed: boolean
  tag?: string
  ageGroup?: 'Older Kids' | 'Younger Kids'
  featuredOrder?: number
  colorways?: SeedColorway[]
}

const seedProducts: SeedProduct[] = [
  // --- THE ICON WALL (featuredOrder: 93, 97, 98, 1, 31, 4) ---
  {
    productId: 'NK-AF1-K01',
    name: 'Air Force 1 Low LV8 x LEGO® Collection',
    brand: '3',
    category: 'Lifestyle',
    audience: 'Kids',
    color: 'Sail / Tour Yellow / Cobalt Blaze / Rush Red',
    pricePHP: 6295,
    stock: 10,
    lowStockAt: 4,
    location: 'Kids / Shelf A',
    imageRelPath: 'public/images/kids/nike-af1-lego-older.webp',
    listed: true,
    ageGroup: 'Older Kids',
    featuredOrder: 93,
  },
  {
    productId: 'NK-CT1-097',
    name: 'Caitlin 1 EP',
    brand: '3',
    category: 'Basketball',
    audience: 'Unisex',
    color: 'Hot Punch / Neo Pink',
    pricePHP: 7995,
    stock: 15,
    lowStockAt: 5,
    location: 'Vault / Rack 2',
    imageRelPath: 'public/images/nike-caitlin-1-ep.webp',
    listed: true,
    tag: 'Icon Wall',
    featuredOrder: 97,
    colorways: [
      { key: 'cave-stone', name: 'Cave Stone', imageRelPath: 'public/images/colorways/nike-caitlin-1-ep-cave-stone.webp' },
      { key: 'ice-cold', name: 'Ice Cold', imageRelPath: 'public/images/colorways/nike-caitlin-1-ep-ice-cold.webp' },
      { key: 'racer-blue', name: 'Racer Blue', imageRelPath: 'public/images/colorways/nike-caitlin-1-ep-racer-blue.webp' },
      { key: 'yellow-zest', name: 'Yellow Zest', imageRelPath: 'public/images/colorways/nike-caitlin-1-ep-yellow-zest.webp' },
    ],
  },
  {
    productId: 'NK-KB9-098',
    name: 'Kobe 9 EM Low Protro',
    brand: '3',
    category: 'Basketball',
    audience: 'Men',
    color: 'Laser Crimson / Obsidian',
    pricePHP: 10895,
    stock: 7,
    lowStockAt: 3,
    location: 'Vault / Rack 3',
    imageRelPath: 'public/images/showcase/nike-kobe-9-protro.webp',
    listed: true,
    tag: 'Protro Edit',
    featuredOrder: 98,
  },
  {
    productId: 'NB-530-001',
    name: '530',
    brand: '1',
    category: 'Running',
    audience: 'Unisex',
    color: 'White / Silver Metallic',
    pricePHP: 6295,
    stock: 20,
    lowStockAt: 5,
    location: 'Aisle 2 / Shelf D',
    imageRelPath: 'public/images/new-balance-530.webp',
    listed: true,
    tag: 'Trending',
    featuredOrder: 1,
    colorways: [
      { key: 'black', name: 'Black / Silver', imageRelPath: 'public/images/colorways/new-balance-530-black.webp' },
      { key: 'navy', name: 'White / Navy', imageRelPath: 'public/images/colorways/new-balance-530-navy.webp' },
      { key: 'pink', name: 'Pink / Silver', imageRelPath: 'public/images/colorways/new-balance-530-pink.webp' },
    ],
  },
  {
    productId: 'VN-OSK-031',
    name: 'Old Skool',
    brand: '7',
    category: 'Skateboarding',
    audience: 'Unisex',
    color: 'Black / White',
    pricePHP: 4498,
    stock: 19,
    lowStockAt: 5,
    location: 'Aisle 4 / Shelf B',
    imageRelPath: 'public/images/vans-old-skool.webp',
    listed: true,
    tag: 'Classic',
    featuredOrder: 31,
    colorways: [
      { key: 'burgundy', name: 'Burgundy / White', imageRelPath: 'public/images/colorways/vans-old-skool-burgundy.webp' },
      { key: 'navy', name: 'Navy / White', imageRelPath: 'public/images/colorways/vans-old-skool-navy.webp' },
      { key: 'white', name: 'True White', imageRelPath: 'public/images/colorways/vans-old-skool-white.webp' },
    ],
  },
  {
    productId: 'AS-1130-04',
    name: 'GEL-1130',
    brand: '4',
    category: 'Running',
    audience: 'Unisex',
    color: 'Cream / Pure Silver',
    pricePHP: 5990,
    stock: 14,
    lowStockAt: 4,
    location: 'Aisle 2 / Shelf E',
    imageRelPath: 'public/images/asics-gel1130.webp',
    listed: true,
    featuredOrder: 4,
    colorways: [
      { key: 'navy', name: 'White / Midnight', imageRelPath: 'public/images/colorways/asics-gel1130-navy.webp' },
      { key: 'rose', name: 'Cream / Clay Canyon', imageRelPath: 'public/images/colorways/asics-gel1130-rose.webp' },
      { key: 'black', name: 'Black / Pure Silver', imageRelPath: 'public/images/colorways/asics-gel1130-black.webp' },
    ],
  },

  // --- ADDITIONAL CATALOG & INVENTORY ITEMS ---
  {
    productId: 'NK-AF1-001',
    name: "Nike Air Force 1 '07",
    brand: '3',
    category: 'Lifestyle',
    audience: 'Unisex',
    color: 'Triple White',
    pricePHP: 5495,
    stock: 24,
    lowStockAt: 5,
    location: 'Aisle 1 / Shelf A',
    imageRelPath: 'public/images/nike-air-force-1.webp',
    listed: true,
    tag: 'Bestseller',
    featuredOrder: 2,
  },
  {
    productId: 'NK-PEG-041',
    name: 'Nike Pegasus 41',
    brand: '3',
    category: 'Running',
    audience: 'Men',
    color: 'Volt / Anthracite',
    pricePHP: 7395,
    compareAtPHP: 7895,
    stock: 14,
    lowStockAt: 5,
    location: 'Aisle 2 / Shelf C',
    imageRelPath: 'public/images/nike-pegasus-41.webp',
    listed: true,
    tag: 'Sale',
    featuredOrder: 3,
  },
  {
    productId: 'NK-DNK-002',
    name: 'Nike Dunk Low Retro',
    brand: '3',
    category: 'Lifestyle',
    audience: 'Unisex',
    color: 'Panda Black / White',
    pricePHP: 5895,
    stock: 3,
    lowStockAt: 5,
    location: 'Aisle 1 / Shelf B',
    imageRelPath: 'public/images/nike-dunk-low.webp',
    listed: true,
    tag: 'Low stock',
    featuredOrder: 5,
  },
  {
    productId: 'AD-SMB-001',
    name: 'adidas Samba OG',
    brand: '2',
    category: 'Lifestyle',
    audience: 'Unisex',
    color: 'Cloud White / Core Black',
    pricePHP: 5800,
    stock: 18,
    lowStockAt: 6,
    location: 'Aisle 1 / Shelf D',
    imageRelPath: 'public/images/adidas-samba.webp',
    listed: true,
    tag: 'Classic',
    featuredOrder: 6,
  },
  {
    productId: 'AD-UBT-008',
    name: 'adidas Ultraboost Light',
    brand: '2',
    category: 'Running',
    audience: 'Men',
    color: 'Core Black / Solar Red',
    pricePHP: 8500,
    compareAtPHP: 9500,
    stock: 9,
    lowStockAt: 4,
    location: 'Aisle 2 / Shelf A',
    imageRelPath: 'public/images/adidas-ultraboost-light.webp',
    listed: true,
    tag: 'Sale',
    featuredOrder: 7,
  },
  {
    productId: 'AD-HSP-003',
    name: 'adidas Handball Spezial',
    brand: '2',
    category: 'Lifestyle',
    audience: 'Women',
    color: 'Earth Strata / Gum',
    pricePHP: 5500,
    stock: 11,
    lowStockAt: 4,
    location: 'Aisle 3 / Shelf B',
    imageRelPath: 'public/images/women/adidas-handball-spezial.webp',
    listed: true,
    featuredOrder: 8,
  },
  {
    productId: 'NB-906-002',
    name: 'New Balance 9060',
    brand: '1',
    category: 'Lifestyle',
    audience: 'Men',
    color: 'Sea Salt / Castlerock',
    pricePHP: 8995,
    stock: 4,
    lowStockAt: 5,
    location: 'Aisle 3 / Shelf A',
    imageRelPath: 'public/images/new-balance-9060.webp',
    listed: true,
    featuredOrder: 9,
  },
  {
    productId: 'AS-KY14-01',
    name: 'ASICS GEL-KAYANO 14',
    brand: '4',
    category: 'Running',
    audience: 'Unisex',
    color: 'Cream / Pure Silver',
    pricePHP: 8790,
    stock: 0,
    lowStockAt: 4,
    location: 'Aisle 2 / Shelf B',
    imageRelPath: 'public/images/asics-gel-kayano-14.webp',
    listed: true,
    featuredOrder: 10,
  },
  {
    productId: 'AS-NMB-026',
    name: 'ASICS GEL-NIMBUS 26',
    brand: '4',
    category: 'Running',
    audience: 'Women',
    color: 'Mist / White',
    pricePHP: 8990,
    compareAtPHP: 9990,
    stock: 12,
    lowStockAt: 4,
    location: 'Aisle 3 / Shelf C',
    imageRelPath: 'public/images/women/asics-gel-nimbus-26.webp',
    listed: true,
    tag: 'Sale',
    featuredOrder: 11,
  },
  {
    productId: 'JD-AJ1-001',
    name: 'Air Jordan 1 Retro High OG',
    brand: '13',
    category: 'Basketball',
    audience: 'Men',
    color: 'Chicago / Black / White',
    pricePHP: 9895,
    stock: 6,
    lowStockAt: 3,
    location: 'Vault / Rack 1',
    imageRelPath: 'public/images/jordan-1-high.webp',
    listed: true,
    tag: 'Limited',
    featuredOrder: 12,
  },
  {
    productId: 'ON-CL5-001',
    name: 'On Cloud 5',
    brand: '11',
    category: 'Walking',
    audience: 'Unisex',
    color: 'All Black',
    pricePHP: 8590,
    stock: 16,
    lowStockAt: 5,
    location: 'Aisle 4 / Shelf A',
    imageRelPath: 'public/images/on-cloud-5.webp',
    listed: true,
    featuredOrder: 13,
  },
  {
    productId: 'CV-CHK-070',
    name: 'Converse Chuck 70 Hi',
    brand: '5',
    category: 'Lifestyle',
    audience: 'Unisex',
    color: 'Parchment / Egret',
    pricePHP: 4590,
    stock: 22,
    lowStockAt: 6,
    location: 'Aisle 4 / Shelf C',
    imageRelPath: 'public/images/converse-chuck-70.webp',
    listed: true,
    featuredOrder: 14,
  },
  // --- 32 MORE PAIRS TO REACH 50 TOTAL ---
  {
    productId: 'NK-AM90-01',
    name: 'Nike Air Max 90',
    brand: '3',
    category: 'Lifestyle',
    audience: 'Men',
    color: 'White / Particle Grey',
    pricePHP: 7395,
    stock: 13,
    lowStockAt: 4,
    location: 'Aisle 1 / Shelf C',
    imageRelPath: 'public/images/nike-air-max-90.webp',
    listed: true,
  },
  {
    productId: 'NK-MTC-009',
    name: 'Nike Metcon 9',
    brand: '3',
    category: 'Training',
    audience: 'Men',
    color: 'Black / Smoke Grey',
    pricePHP: 7895,
    stock: 11,
    lowStockAt: 4,
    location: 'Aisle 5 / Shelf A',
    imageRelPath: 'public/images/nike-metcon-9.webp',
    listed: true,
  },
  {
    productId: 'NK-P6000-1',
    name: 'Nike P-6000',
    brand: '3',
    category: 'Running',
    audience: 'Unisex',
    color: 'Metallic Silver / Sail',
    pricePHP: 6195,
    stock: 16,
    lowStockAt: 5,
    location: 'Aisle 2 / Shelf F',
    imageRelPath: 'public/images/nike-p6000.webp',
    listed: true,
  },
  {
    productId: 'NK-CLM-001',
    name: 'Nike Calm Slide',
    brand: '3',
    category: 'Slides & sandals',
    audience: 'Unisex',
    color: 'Sesame',
    pricePHP: 2595,
    stock: 28,
    lowStockAt: 8,
    location: 'Aisle 6 / Bin A',
    imageRelPath: 'public/images/nike-calm-slide.webp',
    listed: true,
  },
  {
    productId: 'AD-CMP-001',
    name: 'adidas Campus 00s',
    brand: '2',
    category: 'Skateboarding',
    audience: 'Unisex',
    color: 'Core Black / Footwear White',
    pricePHP: 5800,
    stock: 15,
    lowStockAt: 5,
    location: 'Aisle 1 / Shelf E',
    imageRelPath: 'public/images/adidas-campus-00s.webp',
    listed: true,
  },
  {
    productId: 'AD-GZL-001',
    name: 'adidas Gazelle Indoor',
    brand: '2',
    category: 'Lifestyle',
    audience: 'Unisex',
    color: 'Collegiate Green / Gum',
    pricePHP: 6500,
    stock: 8,
    lowStockAt: 4,
    location: 'Aisle 1 / Shelf F',
    imageRelPath: 'public/images/adidas-gazelle.webp',
    listed: true,
  },
  {
    productId: 'AD-HRD-008',
    name: 'adidas Harden Vol. 8',
    brand: '2',
    category: 'Basketball',
    audience: 'Men',
    color: 'Luxury Red / Core Black',
    pricePHP: 8800,
    compareAtPHP: 9500,
    stock: 5,
    lowStockAt: 3,
    location: 'Vault / Rack 4',
    imageRelPath: 'public/images/adidas-harden-8.webp',
    listed: true,
    tag: 'Sale',
  },
  {
    productId: 'AD-STS-001',
    name: 'adidas Stan Smith',
    brand: '2',
    category: 'Lifestyle',
    audience: 'Unisex',
    color: 'Cloud White / Fairway',
    pricePHP: 5300,
    stock: 21,
    lowStockAt: 6,
    location: 'Aisle 1 / Shelf G',
    imageRelPath: 'public/images/adidas-stan-smith.webp',
    listed: true,
  },
  {
    productId: 'AD-ADL-001',
    name: 'adidas Adilette Aqua',
    brand: '2',
    category: 'Slides & sandals',
    audience: 'Unisex',
    color: 'Core Black / White',
    pricePHP: 1600,
    stock: 30,
    lowStockAt: 8,
    location: 'Aisle 6 / Bin B',
    imageRelPath: 'public/images/adidas-adilette-aqua.webp',
    listed: true,
  },
  {
    productId: 'NB-550-001',
    name: 'New Balance 550',
    brand: '1',
    category: 'Basketball',
    audience: 'Unisex',
    color: 'White / Green',
    pricePHP: 6795,
    stock: 12,
    lowStockAt: 4,
    location: 'Aisle 3 / Shelf D',
    imageRelPath: 'public/images/new-balance-550.webp',
    listed: true,
  },
  {
    productId: 'NB-990-V6',
    name: 'New Balance Made in USA 990v6',
    brand: '1',
    category: 'Running',
    audience: 'Men',
    color: 'Castlerock / Grey',
    pricePHP: 12995,
    stock: 4,
    lowStockAt: 3,
    location: 'Vault / Rack 5',
    imageRelPath: 'public/images/new-balance-990v6.webp',
    listed: true,
  },
  {
    productId: 'AS-NVB-004',
    name: 'ASICS NOVABLAST 4',
    brand: '4',
    category: 'Running',
    audience: 'Men',
    color: 'Midnight / Electric Lime',
    pricePHP: 8290,
    stock: 10,
    lowStockAt: 4,
    location: 'Aisle 2 / Shelf G',
    imageRelPath: 'public/images/asics-novablast-4.webp',
    listed: true,
  },
  {
    productId: 'PM-PLM-001',
    name: 'Puma Palermo Leather',
    brand: '6',
    category: 'Lifestyle',
    audience: 'Unisex',
    color: 'White / Vapor Gray',
    pricePHP: 5200,
    stock: 14,
    lowStockAt: 5,
    location: 'Aisle 4 / Shelf D',
    imageRelPath: 'public/images/puma-palermo.webp',
    listed: true,
  },
  {
    productId: 'PM-SD-001',
    name: 'Puma Suede Classic XXI',
    brand: '6',
    category: 'Lifestyle',
    audience: 'Unisex',
    color: 'Puma Black / White',
    pricePHP: 4400,
    compareAtPHP: 4900,
    stock: 17,
    lowStockAt: 5,
    location: 'Aisle 4 / Shelf E',
    imageRelPath: 'public/images/puma-suede-classic.webp',
    listed: true,
    tag: 'Sale',
  },
  {
    productId: 'PM-DN3-001',
    name: 'Puma Deviate NITRO 3',
    brand: '6',
    category: 'Running',
    audience: 'Men',
    color: 'Sun Stream / Sunset Glow',
    pricePHP: 8900,
    stock: 7,
    lowStockAt: 3,
    location: 'Aisle 2 / Shelf H',
    imageRelPath: 'public/images/puma-deviate-nitro-3.webp',
    listed: true,
  },
  {
    productId: 'RB-CLC-085',
    name: 'Reebok Club C 85 Vintage',
    brand: '8',
    category: 'Lifestyle',
    audience: 'Unisex',
    color: 'Chalk / Glen Green',
    pricePHP: 4995,
    stock: 19,
    lowStockAt: 5,
    location: 'Aisle 4 / Shelf F',
    imageRelPath: 'public/images/reebok-club-c-85.webp',
    listed: true,
  },
  {
    productId: 'RB-NX4-001',
    name: 'Reebok Nano X4',
    brand: '8',
    category: 'Training',
    audience: 'Men',
    color: 'Core Black / Gum',
    pricePHP: 7495,
    stock: 9,
    lowStockAt: 4,
    location: 'Aisle 5 / Shelf B',
    imageRelPath: 'public/images/reebok-nano-x4.webp',
    listed: true,
  },
  {
    productId: 'SL-XT6-001',
    name: 'Salomon XT-6',
    brand: '12',
    category: 'Trail',
    audience: 'Unisex',
    color: 'Black / Phantom',
    pricePHP: 11490,
    stock: 6,
    lowStockAt: 3,
    location: 'Aisle 5 / Shelf C',
    imageRelPath: 'public/images/salomon-xt-6.webp',
    listed: true,
  },
  {
    productId: 'SK-DLT-001',
    name: "Skechers D'Lites Fresh Start",
    brand: '9',
    category: 'Walking',
    audience: 'Women',
    color: 'White / Silver',
    pricePHP: 4695,
    stock: 15,
    lowStockAt: 5,
    location: 'Aisle 3 / Shelf D',
    imageRelPath: 'public/images/skechers-dlites.webp',
    listed: true,
  },
  {
    productId: 'SK-GW7-001',
    name: 'Skechers GO WALK 7',
    brand: '9',
    category: 'Walking',
    audience: 'Men',
    color: 'Navy / White',
    pricePHP: 4495,
    stock: 12,
    lowStockAt: 4,
    location: 'Aisle 5 / Shelf D',
    imageRelPath: 'public/images/skechers-go-walk-7.webp',
    listed: true,
  },
  {
    productId: 'CR-CLG-001',
    name: 'Crocs Classic Clog',
    brand: '10',
    category: 'Slides & sandals',
    audience: 'Unisex',
    color: 'Bone',
    pricePHP: 3295,
    stock: 32,
    lowStockAt: 8,
    location: 'Aisle 6 / Bin C',
    imageRelPath: 'public/images/crocs-classic-clog.webp',
    listed: true,
  },
  {
    productId: 'ON-CM2-001',
    name: 'On Cloudmonster 2',
    brand: '11',
    category: 'Running',
    audience: 'Men',
    color: 'Undyed / Frost',
    pricePHP: 10290,
    stock: 8,
    lowStockAt: 3,
    location: 'Aisle 4 / Shelf B',
    imageRelPath: 'public/images/on-cloudmonster-2.webp',
    listed: true,
  },
  {
    productId: 'TB-6IN-001',
    name: 'Timberland 6-Inch Premium Waterproof Boot',
    brand: '14',
    category: 'Boots',
    audience: 'Men',
    color: 'Wheat Nubuck',
    pricePHP: 11990,
    stock: 5,
    lowStockAt: 3,
    location: 'Aisle 5 / Shelf E',
    imageRelPath: 'public/images/timberland-6-inch.webp',
    listed: true,
  },
  {
    productId: 'VN-SK8-001',
    name: 'Vans Sk8-Hi',
    brand: '7',
    category: 'Skateboarding',
    audience: 'Unisex',
    color: 'Black / White',
    pricePHP: 4798,
    stock: 11,
    lowStockAt: 4,
    location: 'Aisle 4 / Shelf G',
    imageRelPath: 'public/images/vans-sk8-hi.webp',
    listed: true,
  },
  // --- WOMEN & KIDS ADDITIONS ---
  {
    productId: 'NK-AF1-W01',
    name: 'Nike Air Force 1 Shadow',
    brand: '3',
    category: 'Lifestyle',
    audience: 'Women',
    color: 'Sail / Barely Rose',
    pricePHP: 6895,
    stock: 14,
    lowStockAt: 4,
    location: 'Aisle 3 / Shelf E',
    imageRelPath: 'public/images/women/nike-air-force-1-shadow.webp',
    listed: true,
  },
  {
    productId: 'NK-VMR-W05',
    name: 'Nike Zoom Vomero 5',
    brand: '3',
    category: 'Running',
    audience: 'Women',
    color: 'Photon Dust / Metallic Silver',
    pricePHP: 8895,
    stock: 9,
    lowStockAt: 4,
    location: 'Aisle 3 / Shelf F',
    imageRelPath: 'public/images/women/nike-vomero-5.webp',
    listed: true,
  },
  {
    productId: 'NK-SBR-W04',
    name: 'Nike Sabrina 4 EP',
    brand: '3',
    category: 'Basketball',
    audience: 'Women',
    color: 'Glacier Blue / Metallic Silver',
    pricePHP: 7395,
    stock: 8,
    lowStockAt: 3,
    location: 'Vault / Rack 6',
    imageRelPath: 'public/images/women/nike-sabrina-4-ep.webp',
    listed: true,
  },
  {
    productId: 'JD-AJ1-W01',
    name: 'Air Jordan 1 Low (Women)',
    brand: '13',
    category: 'Lifestyle',
    audience: 'Women',
    color: 'Wolf Grey / White',
    pricePHP: 6195,
    stock: 10,
    lowStockAt: 4,
    location: 'Aisle 3 / Shelf G',
    imageRelPath: 'public/images/women/jordan-1-low.webp',
    listed: true,
  },
  {
    productId: 'NB-327-W01',
    name: 'New Balance 327',
    brand: '1',
    category: 'Lifestyle',
    audience: 'Women',
    color: 'Sea Salt / Sandstone',
    pricePHP: 5795,
    compareAtPHP: 6295,
    stock: 13,
    lowStockAt: 4,
    location: 'Aisle 3 / Shelf H',
    imageRelPath: 'public/images/women/new-balance-327.webp',
    listed: true,
    tag: 'Sale',
  },
  {
    productId: 'PM-SPD-W01',
    name: 'Puma Speedcat OG',
    brand: '6',
    category: 'Lifestyle',
    audience: 'Women',
    color: 'For All Time Red / White',
    pricePHP: 6200,
    stock: 3,
    lowStockAt: 4,
    location: 'Aisle 3 / Shelf J',
    imageRelPath: 'public/images/women/puma-speedcat-og.webp',
    listed: true,
    tag: 'Low stock',
  },
  {
    productId: 'NK-DYN-K02',
    name: 'Nike Dynamite LEGO (Older Kids)',
    brand: '3',
    category: 'Running',
    audience: 'Kids',
    color: 'Bright Crimson / Tour Yellow',
    pricePHP: 3895,
    stock: 12,
    lowStockAt: 4,
    location: 'Kids / Shelf B',
    imageRelPath: 'public/images/kids/nike-dynamite-lego-older.webp',
    listed: true,
    ageGroup: 'Older Kids',
  },
  {
    productId: 'NK-FC1-K03',
    name: 'Nike Force 1 LEGO (Younger Kids)',
    brand: '3',
    category: 'Lifestyle',
    audience: 'Kids',
    color: 'White / Blue Jay',
    pricePHP: 3295,
    stock: 15,
    lowStockAt: 4,
    location: 'Kids / Shelf C',
    imageRelPath: 'public/images/kids/nike-force1-lego-younger.webp',
    listed: true,
    ageGroup: 'Younger Kids',
  },
]

function buildSizeInventory(item: SeedProduct) {
  const sizes =
    item.audience === 'Kids'
      ? ['1', '2', '3', '4', '5', '6']
      : ['6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12']
  const total = Math.max(0, item.stock)
  const counts = sizes.map(() => 0)
  for (let i = 0; i < total; i += 1) {
    // Concentrate stock in core sizes while leaving occasional outer sizes at 0
    const slot = (i + (total > 6 ? 2 : 3)) % sizes.length
    counts[slot] += 1
  }
  return sizes.map((size, index) => ({ size, stock: counts[index] }))
}

async function seed() {
  const payload = await getPayload({ config })

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@allsoles.local'
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe-12345'

  const existingAdmin = await payload.find({
    collection: 'admins',
    where: { email: { equals: adminEmail } },
    limit: 1,
    overrideAccess: true,
  })
  if (existingAdmin.totalDocs === 0) {
    await payload.create({
      collection: 'admins',
      data: { name: 'ALLSOLES Store Admin', email: adminEmail, password: adminPassword },
      overrideAccess: true,
    })
    payload.logger.info(`Created admin ${adminEmail}`)
  }

  let customerId: number
  const existingCustomer = await payload.find({
    collection: 'users',
    where: { email: { equals: 'customer@allsoles.local' } },
    limit: 1,
    overrideAccess: true,
  })
  if (existingCustomer.totalDocs === 0) {
    const customer = await payload.create({
      collection: 'users',
      data: {
        name: 'Alex Rivera',
        email: 'customer@allsoles.local',
        password: 'Customer12345!',
      },
      overrideAccess: true,
    })
    customerId = Number(customer.id)
    payload.logger.info('Created sample customer customer@allsoles.local')
  } else {
    customerId = Number(existingCustomer.docs[0].id)
  }

  const seededProducts: Array<{ id: number; name: string; color: string; pricePHP: number }> = []
  for (const item of seedProducts) {
    const existing = await payload.find({
      collection: 'products',
      where: { productId: { equals: item.productId } },
      limit: 1,
      overrideAccess: true,
    })

    if (existing.totalDocs > 0) {
      const doc = existing.docs[0]
      const hasSizes = Array.isArray(doc.sizeInventory) && doc.sizeInventory.length > 0
      const colorwaysUpdate = item.colorways?.map((cw) => ({ key: cw.key, name: cw.name, image: '/' + cw.imageRelPath.replace(/^public\//, '') }))
      const updated = await payload.update({
        collection: 'products',
        id: doc.id,
        data: {
          name: item.name,
          color: item.color,
          pricePHP: item.pricePHP,
          featuredOrder: item.featuredOrder ?? null,
          ...(!hasSizes ? { sizeInventory: buildSizeInventory(item) } : {}),
          ...(colorwaysUpdate ? { colorways: colorwaysUpdate } : {}),
        },
        overrideAccess: true,
      })
      seededProducts.push({
        id: Number(updated.id),
        name: updated.name,
        color: updated.color,
        pricePHP: updated.pricePHP,
      })
      continue
    }

    const media = await payload.create({
      collection: 'media',
      data: { alt: `${item.name} — ${item.color}` },
      filePath: path.join(rootDir, item.imageRelPath),
      overrideAccess: true,
    })

    const colorwaysData = item.colorways?.map((cw) => ({
      key: cw.key,
      name: cw.name,
      image: '/' + cw.imageRelPath.replace(/^public\//, ''),
    }))

    const product = await payload.create({
      collection: 'products',
      data: {
        productId: item.productId,
        name: item.name,
        brand: item.brand,
        category: item.category,
        audience: item.audience,
        color: item.color,
        pricePHP: item.pricePHP,
        compareAtPHP: item.compareAtPHP,
        stock: item.stock,
        lowStockAt: item.lowStockAt,
        sizeInventory: buildSizeInventory(item),
        location: item.location,
        image: media.id,
        listed: item.listed,
        tag: item.tag,
        ageGroup: item.ageGroup,
        featuredOrder: item.featuredOrder,
        colorways: colorwaysData,
        lastRestockedAt: new Date().toISOString(),
      },
      overrideAccess: true,
    })
    seededProducts.push({
      id: Number(product.id),
      name: product.name,
      color: product.color,
      pricePHP: product.pricePHP,
    })
  }
  payload.logger.info(`Synced ${seededProducts.length} products (including Icon Wall)`)

  const voucherDefs = [
    { code: 'WELCOME10', discountType: 'percent' as const, discountValue: 10, maxCustomers: 500, active: true },
    { code: 'ALLSOLES500', discountType: 'fixed' as const, discountValue: 500, maxCustomers: 100, active: true },
    { code: 'VIP20', discountType: 'percent' as const, discountValue: 20, maxCustomers: 50, active: false },
  ]
  let welcomeVoucherId: number | undefined
  for (const v of voucherDefs) {
    const existingV = await payload.find({
      collection: 'vouchers',
      where: { code: { equals: v.code } },
      limit: 1,
      overrideAccess: true,
    })
    if (existingV.totalDocs > 0) {
      if (v.code === 'WELCOME10') welcomeVoucherId = Number(existingV.docs[0].id)
      continue
    }
    const created = await payload.create({
      collection: 'vouchers',
      data: v,
      overrideAccess: true,
    })
    if (v.code === 'WELCOME10') welcomeVoucherId = Number(created.id)
  }

  const existingOrders = await payload.count({ collection: 'orders', overrideAccess: true })
  if (existingOrders.totalDocs === 0 && seededProducts.length >= 2) {
    const first = seededProducts[0]
    const second = seededProducts[1]
    await payload.create({
      collection: 'orders',
      data: {
        reference: 'AS-2026-0001',
        customer: customerId,
        status: 'requested',
        voucher: welcomeVoucherId,
        voucherCode: 'WELCOME10',
        subtotalPHP: first.pricePHP,
        shippingPHP: 0,
        discountPHP: Math.round(first.pricePHP * 0.1),
        totalPHP: Math.round(first.pricePHP * 0.9),
        lines: [
          {
            product: first.id,
            name: first.name,
            color: first.color,
            size: '9',
            quantity: 1,
            unitPHP: first.pricePHP,
          },
        ],
        checkoutKey: 'seed-order-1',
        voucherCustomerKey: `${welcomeVoucherId ?? 'v'}:${customerId}`,
        voucherSlotKey: `${welcomeVoucherId ?? 'v'}:1`,
      },
      overrideAccess: true,
    })
    await payload.create({
      collection: 'orders',
      data: {
        reference: 'AS-2026-0002',
        customer: customerId,
        status: 'confirmed',
        subtotalPHP: second.pricePHP,
        shippingPHP: 0,
        discountPHP: 0,
        totalPHP: second.pricePHP,
        lines: [
          {
            product: second.id,
            name: second.name,
            color: second.color,
            size: '9.5',
            quantity: 1,
            unitPHP: second.pricePHP,
          },
        ],
        checkoutKey: 'seed-order-2',
      },
      overrideAccess: true,
    })
    payload.logger.info('Seeded 2 sample orders')
  }

  process.exit(0)
}

await seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
