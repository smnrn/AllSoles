import Image, { type ImageProps } from 'next/image'
import { getImageAsset } from './image-assets'

type Props = Omit<ImageProps, 'src' | 'alt'> & { src: string; alt?: string }

export default function ResponsiveImage({
  src,
  alt = '',
  sizes = '100vw',
  width,
  height,
  loading = 'lazy',
  decoding = 'async',
  ...props
}: Props) {
  const asset = getImageAsset(src)
  const fallback = asset?.variants.find((variant) => variant.width === 640) || asset?.variants[0]
  return (
    <Image
      {...props}
      src={fallback?.src || src}
      unoptimized={
        Boolean(fallback) ||
        /^\/(?:images|campaigns|brand|api\/media)\//.test(src) ||
        /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/api\/media\//.test(src)
      }
      sizes={sizes}
      alt={alt}
      width={width ?? asset?.sourceWidth ?? 960}
      height={height ?? asset?.sourceHeight ?? 960}
      loading={loading}
      decoding={decoding}
    />
  )
}
