'use client'

import { useEffect, useRef, useState } from 'react'
import { BRAND_LOGOS, type BrandLogo, type BrandLogoColorMode } from '@/lib/portfolio-data'

type Tone = 'on-dark' | 'on-light'

const colorModeClasses: Record<BrandLogoColorMode, string> = {
  mono: 'is-mono',
  color: 'is-color',
  'light-only': 'is-light-only',
  'dark-only': 'is-dark-only',
}

const fallbackToneClasses: Record<Tone, string> = {
  'on-dark': 'text-paper/75 hover:text-gold',
  'on-light': 'text-ink/70 hover:text-ink',
}

export function LogoMark({ logo, tone }: { logo: BrandLogo; tone: Tone }) {
  const [failed, setFailed] = useState(!logo.src)
  const imgRef = useRef<HTMLImageElement>(null)
  const label = `${logo.displayName.toUpperCase()}${logo.isSpec ? '*' : ''}`
  const mode = logo.colorMode ?? 'mono'

  useEffect(() => {
    setFailed(!logo.src)
  }, [logo.src])

  // A missing /logos/* file can fail before hydration attaches onError, so
  // also catch already-broken images once the client mounts.
  useEffect(() => {
    if (!logo.src) return
    const image = imgRef.current
    if (image && image.complete && image.naturalWidth === 0) setFailed(true)
  }, [logo.src])

  return (
    <span className="brand-logo" title={logo.isSpec ? `${logo.name} — spec commercial` : logo.name}>
      {failed || !logo.src ? (
        <span
          className={`brand-logo-fallback h-7 md:h-9 text-[0.95rem] transition-colors duration-300 ${fallbackToneClasses[tone]}`}
        >
          {label}
        </span>
      ) : (
        <img
          ref={imgRef}
          src={logo.src}
          alt={logo.isSpec ? `${logo.name} — spec commercial` : logo.name}
          width={156}
          height={36}
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`h-7 md:h-9 w-auto max-w-[156px] object-contain ${colorModeClasses[mode]} is-${tone}`}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  )
}

type BrandLogoWallProps = {
  tone?: Tone
  layout?: 'marquee' | 'grid'
  label?: string
  className?: string
}

const CAPTION = '[BRANDS & PRODUCTION COLLABS · INCLUDES SPEC COMMERCIALS]'

export function BrandLogoWall({ tone = 'on-light', layout = 'grid', label, className = '' }: BrandLogoWallProps) {
  if (layout === 'marquee') {
    return (
      <div className={`brand-wall brand-wall-marquee ${className}`}>
        {label && (
          <div className="brand-wall-label font-mono">
            <span>{label}</span>
            <small>*Spec Commercials</small>
          </div>
        )}
        <div className="brand-marquee" role="group" aria-label="Selected brand partners">
          <div className="brand-marquee-track">
            {[0, 1].map((copy) => (
              <div className="brand-marquee-group" key={copy} aria-hidden={copy === 1 ? 'true' : undefined}>
                {BRAND_LOGOS.map((logo) => <LogoMark key={`${copy}-${logo.name}`} logo={logo} tone={tone} />)}
              </div>
            ))}
          </div>
        </div>
        <p className="brand-wall-caption font-mono">{CAPTION}</p>
      </div>
    )
  }

  return (
    <div className={`brand-wall brand-wall-grid ${className}`}>
      {label && (
        <div className="brand-wall-head font-mono">
          <span>{label}</span>
          <small>*Spec Commercials</small>
        </div>
      )}
      <ul className="brand-grid" aria-label="Brands and studios">
        {BRAND_LOGOS.map((logo) => (
          <li key={logo.name}><LogoMark logo={logo} tone={tone} /></li>
        ))}
      </ul>
      <p className="brand-wall-caption font-mono">{CAPTION}</p>
    </div>
  )
}
