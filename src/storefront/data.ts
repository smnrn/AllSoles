export type ProductId = number | string

export type Product = {
  product_id: ProductId
  catalogId: string
  voucherExcluded?: boolean
  brand_id: number
  shoe_name: string
  shoe_category: string
  shoe_size: number
  shoe_color: string
  shoe_gender: string
  shoe_price: number
  stock_quantity: number
  alert_threshold: number
  for_sale: boolean
  image: string
  imageAlt?: string
  imageWidth?: number
  imageHeight?: number
  catalogStyle?: string
  tag?: string
  old_price?: number
  ageGroup?: 'Older Kids' | 'Younger Kids'
  sizeOptions?: string[]
  sizeStock?: Record<string, number>
  styleCode?: string
  sourceUrl?: string
  sizeSystem?: string
  colorways?: Colorway[]
}

export type ShoeSize = number | string
export const getProductSizes = (product: Product): ShoeSize[] =>
  product.sizeOptions?.length
    ? product.sizeOptions
    : product.shoe_gender === 'Kids'
      ? [1, 2, 3, 4, 5, 6]
      : [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12]
export const getSizeGroup = (product: Product) =>
  product.ageGroup || product.sizeSystem || (product.shoe_gender === 'Kids' ? 'Junior' : 'Adult')

export type Colorway = {
  id: string
  name: string
  image: string
  showcaseImage?: string
  styleCode?: string
  sourceUrl?: string
}

export const brands = [
  { brand_id: 1, brand_name: 'New Balance' },
  { brand_id: 2, brand_name: 'adidas' },
  { brand_id: 3, brand_name: 'Nike' },
  { brand_id: 4, brand_name: 'ASICS' },
  { brand_id: 5, brand_name: 'Converse' },
  { brand_id: 6, brand_name: 'Puma' },
  { brand_id: 7, brand_name: 'Vans' },
  { brand_id: 8, brand_name: 'Reebok' },
  { brand_id: 9, brand_name: 'Skechers' },
  { brand_id: 10, brand_name: 'Crocs' },
  { brand_id: 11, brand_name: 'On' },
  { brand_id: 12, brand_name: 'Salomon' },
  { brand_id: 13, brand_name: 'Jordan' },
  { brand_id: 14, brand_name: 'Timberland' },
]

export const shoeCategories = [
  'Lifestyle',
  'Running',
  'Basketball',
  'Training',
  'Skateboarding',
  'Walking',
  'Slides & sandals',
  'Trail',
  'Boots',
]

export const productGenders = ['Men', 'Women', 'Kids', 'Unisex']
export const genderLabel = (gender: string) => {
  const labels: Record<string, string> = {
    Men: 'Men’s',
    Women: 'Women’s',
    Kids: 'Kids’',
    Unisex: 'Unisex',
  }
  return labels[gender] || gender
}
export const footwearCategoryLabel = (category: string) => {
  const labels: Record<string, string> = {
    Lifestyle: 'Lifestyle shoes',
    Running: 'Running shoes',
    Basketball: 'Basketball shoes',
    Training: 'Training shoes',
    Skateboarding: 'Skate shoes',
    Walking: 'Walking shoes',
    'Slides & sandals': 'Slides & sandals',
    Trail: 'Trail shoes',
    Boots: 'Boots',
  }
  return labels[category] || category
}

export const shippingPolicy = { freeAbove: 5000, standard: 150 }
export const catalogNotice =
  'Prices in Philippine pesos · Some catalog photography is illustrative.'

export const getColorways = (product: Product): Colorway[] => [
  {
    id: 'original',
    name: product.shoe_color,
    image: product.image,
    styleCode: product.styleCode,
    sourceUrl: product.sourceUrl,
  },
  ...(product.colorways || []),
]

export const brandName = (product: Product) =>
  brands.find((brand) => brand.brand_id === product.brand_id)?.brand_name || ''
const pesoFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
export const money = (value: number) => pesoFormatter.format(value)
export const matchesProduct = (product: Product, query: string) => {
  const text = `${brandName(product)} ${product.shoe_name} ${product.shoe_category} ${getColorways(
    product,
  )
    .map((colorway) => colorway.name)
    .join(
      ' ',
    )} ${product.shoe_gender} ${product.ageGroup || ''} ${product.styleCode || ''}`.toLowerCase()
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((term) => text.includes(term))
}
export type ProductFilters = {
  gender?: string
  womenOnly?: boolean
  category?: string
  brand?: number
  sale?: boolean
  search?: string
}
export const filterProducts = (products: Product[], filters: ProductFilters = {}) =>
  products.filter((product) => {
    const matchesGender =
      !filters.gender ||
      product.shoe_gender === filters.gender ||
      ((filters.gender === 'Men' || filters.gender === 'Women') && product.shoe_gender === 'Unisex')
    return (
      product.for_sale &&
      matchesGender &&
      (!filters.womenOnly || product.shoe_gender === 'Women') &&
      (!filters.category || product.shoe_category === filters.category) &&
      (!filters.brand || product.brand_id === filters.brand) &&
      (!filters.sale || Boolean(product.old_price)) &&
      (!filters.search || matchesProduct(product, filters.search))
    )
  })

export const categoryDescription = (category: string) => {
  const descriptions: Record<string, string> = {
    Lifestyle:
      'Everyday style, at your own pace. Explore a familiar silhouette for your next daily rotation.',
    Running:
      'Find your next running companion. Explore this performance-inspired silhouette and check brand-specific fit and specifications before purchasing.',
    Basketball:
      'Court-inspired style for your rotation. Check the manufacturer’s specifications before choosing a pair for competitive play.',
    Training:
      'A training-focused silhouette for your gym rotation. Confirm fit and activity-specific support with the brand before purchasing.',
    Skateboarding:
      'Skate-rooted style with an unmistakable silhouette. A classic starting point for your everyday rotation.',
    Walking:
      'Keep your everyday moving. Explore this walking-focused style and find the fit that feels right for you.',
    'Slides & sandals':
      'Easygoing style for slower moments. Slip into a relaxed silhouette for your off-duty rotation.',
    Trail:
      'A trail-inspired silhouette with an outdoor point of view. Check the manufacturer’s terrain and performance guidance before use.',
    Boots:
      'An enduring boot silhouette for a different kind of everyday. Check brand-specific materials, care, and fit guidance before purchasing.',
  }
  return descriptions[category] || descriptions.Lifestyle
}
export type CartItem = { product: Product; size: ShoeSize; colorway: Colorway; quantity: number }
export const cartItemKey = (item: Pick<CartItem, 'product' | 'size' | 'colorway'>) =>
  `${item.product.product_id}:${item.size}:${item.colorway.id}`
export const addCartItem = (cart: CartItem[], item: Omit<CartItem, 'quantity'>): CartItem[] => {
  const key = cartItemKey(item)
  return cart.some((line) => cartItemKey(line) === key)
    ? cart.map((line) =>
        cartItemKey(line) === key ? { ...line, quantity: line.quantity + 1 } : line,
      )
    : [...cart, { ...item, quantity: 1 }]
}
