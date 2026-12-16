import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Pause, Play } from 'lucide-react'
import { SiteLink } from './SiteLink.jsx'
import { Photo } from './Photo.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { imageSizes } from '../lib/responsiveImages.js'
import { useIsoLayoutEffect } from '../lib/useIsoLayoutEffect.js'

export function HeroSlideshow({ images }) {
  const { t } = useI18n()
  const [desktop, setDesktop] = useState(false)
  const [loadSlides, setLoadSlides] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [requestedPlayback, setRequestedPlayback] = useState(null)
  const [readingLink, setReadingLink] = useState(false)
  const [{ active, previous }, setFrame] = useState({ active: 0, previous: null })
  const slideImages = useRef([])
  const playing = desktop && (requestedPlayback ?? !prefersReducedMotion)

  useIsoLayoutEffect(() => {
    if (images.length < 2) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const wide = window.matchMedia('(min-width: 866px)')
    function updatePreference() {
      setDesktop(wide.matches)
      if (!wide.matches) {
        setFrame({ active: 0, previous: null })
        setReadingLink(false)
        setLoadSlides(false)
      }
      setPrefersReducedMotion(reducedMotion.matches)
      if (reducedMotion.matches) setRequestedPlayback((requested) => requested === true ? null : requested)
    }

    updatePreference()
    reducedMotion.addEventListener('change', updatePreference)
    wide.addEventListener('change', updatePreference)
    return () => {
      reducedMotion.removeEventListener('change', updatePreference)
      wide.removeEventListener('change', updatePreference)
    }
  }, [images.length])

  // Keep subsequent slides out of the prerendered HTML and off phones entirely.
  useEffect(() => {
    if (!playing || loadSlides) return
    const timer = window.setTimeout(() => setLoadSlides(true), 1500)
    return () => window.clearTimeout(timer)
  }, [playing, loadSlides])

  useIsoLayoutEffect(() => {
    if (!playing || readingLink || images.length < 2) return undefined

    let timer
    let cycle = 0

    async function advance(scheduledCycle) {
      // Keep the current photo in view until another image has decoded.
      for (let offset = 1; offset < images.length && scheduledCycle === cycle; offset += 1) {
        const next = (active + offset) % images.length
        const image = slideImages.current[next]
        if (!image) continue

        try {
          await image.decode()
        } catch {
          continue
        }

        if (scheduledCycle === cycle) setFrame({ active: next, previous: active })
        return
      }

      if (scheduledCycle === cycle) schedule()
    }

    function schedule() {
      window.clearTimeout(timer)
      const scheduledCycle = ++cycle
      if (document.hidden) return
      timer = window.setTimeout(() => advance(scheduledCycle), 5500)
    }

    schedule()
    document.addEventListener('visibilitychange', schedule)
    return () => {
      cycle += 1
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [active, images.length, playing, readingLink])

  if (images.length < 2) return <Photo photo={images[0]} variant="hero" eager />
  const current = images[active]

  return (
    <div className="hero-slideshow" role={desktop ? 'group' : undefined}
      aria-label={desktop ? t('Homepage slideshow', 'होम पेज की तस्वीरें') : undefined} data-fading={previous !== null}>
      {(loadSlides ? images : images.slice(0, 1)).map((photo, index) => (
        <picture key={photo.url}>
          {photo.avifSrcSet && <source type="image/avif" sizes={imageSizes.hero} srcSet={photo.avifSrcSet} />}
          <img alt={photo.alt} className="hero-slide" data-fit={photo.fit}
            data-slide={index === active ? 'active' : index === previous ? 'previous' : undefined}
            aria-hidden={index !== active || undefined} fetchpriority={index === 0 ? 'high' : 'low'}
            loading={index === 0 ? 'eager' : 'lazy'} decoding="async"
            sizes={photo.srcSet ? imageSizes.hero : undefined} srcSet={photo.srcSet} src={photo.url}
            ref={(image) => { slideImages.current[index] = image }} />
        </picture>
      ))}
      {desktop && <div className="hero-controls">
        <button type="button" className="button button-light hero-slide-control" onClick={() => setRequestedPlayback(!playing)}
          title={playing ? t('Pause slideshow', 'तस्वीरें रोकें') : t('Play slideshow', 'तस्वीरें चलाएँ')}
          aria-label={playing ? t('Pause homepage slideshow', 'होम पेज की तस्वीरें रोकें') : t('Play homepage slideshow', 'होम पेज की तस्वीरें चलाएँ')}>
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
        {current.href && (
          <SiteLink className="slide-link" href={current.href}
            onFocus={() => setReadingLink(true)} onBlur={() => setReadingLink(false)}
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') setReadingLink(true) }}
            onPointerLeave={(event) => { if (!event.currentTarget.matches(':focus-visible')) setReadingLink(false) }}>
            {t(current.label, current.labelHi)} <ArrowRight size={16} aria-hidden="true" />
          </SiteLink>
        )}
      </div>}
    </div>
  )
}
