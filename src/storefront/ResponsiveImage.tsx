'use client'

import Image, { type ImageProps } from 'next/image'
import { useEffect, useState } from 'react'
import { getImageAsset } from './image-assets'

type Props = Omit<ImageProps, 'src' | 'alt'> & { src: string; alt?: string }

const FALLBACK_IMAGE = '/brand/product-placeholder.svg'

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
  const resolvedSrc = fallback?.src || src || FALLBACK_IMAGE
  const [imgSrc, setImgSrc] = useState(resolvedSrc)

  useEffect(() => {
    setImgSrc(resolvedSrc)
  }, [resolvedSrc])

  return (
    <Image
      {...props}
      src={imgSrc}
      unoptimized
      sizes={sizes}
      alt={alt}
      width={width ?? asset?.sourceWidth ?? 960}
      height={height ?? asset?.sourceHeight ?? 960}
      loading={loading}
      decoding={decoding}
      onError={() => {
        if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE)
      }}
    />
  )
}
