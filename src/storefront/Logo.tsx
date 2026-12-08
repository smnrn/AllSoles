import Image from 'next/image'

export default function Logo() {
  return (
    <Image
      unoptimized
      className="brand-logo"
      src="/brand/allsoles-logo.png"
      alt="ALLSOLES"
      width={339}
      height={220}
      decoding="async"
      draggable={false}
    />
  )
}
