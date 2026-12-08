import manifest from './image-manifest.json'

type ImageVariant = { src: string; width: number; height: number }
type ImageAsset = { sourceWidth: number; sourceHeight: number; variants: ImageVariant[] }
type ImageManifest = { widths?: number[]; images: Record<string, number[] | ImageAsset> }

const catalog: ImageManifest = manifest

export const getImageAsset = (source: string): ImageAsset | undefined => {
  if (!Object.prototype.hasOwnProperty.call(catalog.images, source)) return undefined
  const entry = catalog.images[source]
  if (!Array.isArray(entry)) return entry
  const [sourceWidth, sourceHeight] = entry
  const stem = source.replace(/^\/images\//, '/images/hd/').replace(/\.webp$/, '')
  return {
    sourceWidth,
    sourceHeight,
    variants: (catalog.widths || [320, 640, 1280, 1920, 3840]).map((width) => ({
      src: `${stem}-${width}.webp`,
      width,
      height: Math.max(1, Math.round((sourceHeight / sourceWidth) * width)),
    })),
  }
}

export const getImageSourceSet = (source: string) =>
  getImageAsset(source)
    ?.variants.map((variant) => `${variant.src} ${variant.width}w`)
    .join(', ')

export const getHighResolutionImage = (source: string) => {
  const variants = getImageAsset(source)?.variants
  return variants?.[variants.length - 1]?.src || source
}
