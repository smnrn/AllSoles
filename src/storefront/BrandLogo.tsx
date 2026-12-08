import Image from 'next/image'

const brandLogoFiles: Record<string, string> = {
  'New Balance': 'new-balance',
  adidas: 'adidas-lockup',
  Nike: 'nike',
  ASICS: 'asics',
  Converse: 'converse',
  Puma: 'puma-lockup',
  Vans: 'vans',
  Reebok: 'reebok',
  Skechers: 'skechers',
  Crocs: 'crocs',
  On: 'on',
  Salomon: 'salomon',
  Jordan: 'jordan',
  Timberland: 'timberland',
}

export default function BrandLogo({ name }: { name: string }) {
  const file = brandLogoFiles[name]
  if (!file) return <span className="partner-logo-fallback">{name}</span>
  return (
    <Image
      unoptimized
      className={`partner-logo partner-logo-${file}`}
      src={`/brand/partners/${file}.png`}
      alt={name}
      width={64}
      height={32}
      loading={file.endsWith('-lockup') ? 'eager' : undefined}
      decoding="async"
      draggable={false}
    />
  )
}
