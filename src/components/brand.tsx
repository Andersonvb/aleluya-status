import Image from 'next/image'
import Link from 'next/link'

/**
 * Logo oficial de Aleluya (wordmark). SVG tomado del repo de frontend
 * (nominapp_react/.github/resources) y copiado a /public.
 * `variant="white"` para fondos oscuros.
 */
export function AleluyaLogo({
  className,
  variant = 'black',
}: {
  className?: string
  variant?: 'black' | 'white'
}) {
  const src = variant === 'white' ? '/aleluya-logo-white.svg' : '/aleluya-logo.svg'
  return (
    <Image
      src={src}
      alt="Aleluya"
      width={124}
      height={56}
      priority
      className={className ?? 'h-8 w-auto'}
    />
  )
}

/** Header público con branding + link al producto. */
export function PublicHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
        <Link href="/status" className="flex items-center gap-2">
          <AleluyaLogo />
          <span className="h6 hidden text-gray-400 tablet:inline">· Estado</span>
        </Link>
        <a
          href="https://aleluya.com"
          target="_blank"
          rel="noreferrer"
          className="body2 text-primary-600 hover:underline"
        >
          Ir a Aleluya →
        </a>
      </div>
    </header>
  )
}
