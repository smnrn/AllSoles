import reference from './size-chart-data.json'
import { getProductSizes, type Product, type ShoeSize } from './data'

export type SizeAudience = 'Men' | 'Women' | 'Kids'
export type KidsSizeGroup = 'Older Kids' | 'Younger Kids'
export type SizeChartRow = {
  us: string
  pairedUs: string | null
  uk: string
  eu: string
  cmLabel: string
  footCm: number | null
  footInches: string
}

const isAudience = (value?: string): value is SizeAudience =>
  value === 'Men' || value === 'Women' || value === 'Kids'

export function getSizeChartAudiences(product?: Product, contextGender?: string): SizeAudience[] {
  if (product && isAudience(product.shoe_gender)) return [product.shoe_gender]
  if (product?.shoe_gender === 'Unisex') {
    if (contextGender === 'Men' || contextGender === 'Women') return [contextGender]
    return product.sizeSystem?.startsWith('Women') ? ['Women', 'Men'] : ['Men', 'Women']
  }
  if (contextGender === 'Unisex') return ['Men', 'Women']
  return isAudience(contextGender) ? [contextGender] : ['Men', 'Women', 'Kids']
}

export const chartAudienceLabel = (audience: SizeAudience) =>
  ({ Men: 'Men’s', Women: 'Women’s', Kids: 'Kids’' })[audience]

export function getChartUSSize(size: ShoeSize, audience: SizeAudience): string | null {
  const label = String(size)
    .trim()
    .replace(/^US\s*/i, '')
  if (audience === 'Kids') {
    if (/^\d+(?:\.\d+)?[CY]$/i.test(label)) return label.toUpperCase()
    return /^\d+(?:\.\d+)?$/.test(label) ? `${Number(label)}Y` : null
  }
  const paired = label.match(
    audience === 'Women' ? /\bW\s*(\d+(?:\.\d+)?)/i : /\bM\s*(\d+(?:\.\d+)?)/i,
  )
  if (paired) return String(Number(paired[1]))
  return /^\d+(?:\.\d+)?$/.test(label) ? String(Number(label)) : null
}

const usePairedReference = (audience: SizeAudience, product?: Product) =>
  audience === 'Women' &&
  product?.shoe_gender === 'Unisex' &&
  Boolean(
    product.sizeSystem &&
    product.sizeOptions?.some((size) => /\bW\s*\d/.test(size) && /\bM\s*\d/.test(size)),
  )

export function getSizeChartRows(
  audience: SizeAudience,
  product?: Product,
  kidsGroup: KidsSizeGroup = 'Older Kids',
): SizeChartRow[] {
  if (product && !getSizeChartAudiences(product).includes(audience)) return []
  let rows: SizeChartRow[]
  if (audience === 'Kids') {
    rows = reference.Kids[product?.ageGroup || kidsGroup]
  } else if (usePairedReference(audience, product)) {
    // Preserve the physical conversion of the shoe's published W/M pair, while
    // displaying only women's US labels in the women's chart.
    rows = reference.Men.filter((row) => row.pairedUs).map((row) => ({
      ...row,
      us: row.pairedUs || '',
      pairedUs: row.us,
    }))
  } else {
    rows = reference[audience]
  }
  if (!product) return rows
  const offered = new Set(
    getProductSizes(product)
      .map((size) => getChartUSSize(size, audience))
      .filter(Boolean),
  )
  return rows.filter((row) => offered.has(row.us))
}

export const getSizeChartSource = (audience: SizeAudience, product?: Product) =>
  reference.sources[usePairedReference(audience, product) ? 'Men' : audience]
