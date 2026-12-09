import { useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { Photo } from './Photo.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { imageSizes } from '../lib/responsiveImages.js'
import { useIsoLayoutEffect } from '../lib/useIsoLayoutEffect.js'

export function HeroSlideshow({ images }) {
  const { t } = useI18n()
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [requestedPlayback, setRequestedPlayback] = useState(null)
  const [{ active, previous }, setFrame] = useState({ active: 0, previous: null })
  const slideImages = useRef([])
  const playing = requestedPlayback ?? !prefersReducedMotion

  useIsoLayoutEffect(() => {
    if (images.length < 2) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    function updatePreference() {
      setPrefersReducedMotion(reducedMotion.matches)
      if (reducedMotion.matches) setRequestedPlayback((requested) => requested === true ? null : requested)
    }

    updatePreference()
    reducedMotion.addEventListener('change', updatePreference)
    return () => reducedMotion.removeEventListener('change', updatePreference)
  }, [images.length])

  useIsoLayoutEffect(() => {
    if (!playing || images.length < 2) return undefined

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
  }, [active, images.length, playing])

  if (images.length < 2) return <Photo photo={images[0]} variant="hero" eager />

  return (
    <div className="hero-slideshow" role="group" aria-label={t('Homepage slideshow', 'होम पेज की तस्वीरें')} data-fading={previous !== null}>
      {images.map((photo, index) => (
        <img key={photo.url} alt={photo.alt} className="hero-slide" data-fit={photo.fit}
          data-slide={index === active ? 'active' : index === previous ? 'previous' : undefined}
          aria-hidden={index !== active || undefined} fetchpriority={index === 0 ? 'high' : 'low'} decoding="async"
          sizes={photo.srcSet ? imageSizes.hero : undefined} srcSet={photo.srcSet} src={photo.url}
          ref={(image) => { slideImages.current[index] = image }} />
      ))}
      <button type="button" className="button button-small hero-slide-control" onClick={() => setRequestedPlayback(!playing)}
        aria-label={playing ? t('Pause homepage slideshow', 'होम पेज की तस्वीरें रोकें') : t('Play homepage slideshow', 'होम पेज की तस्वीरें चलाएँ')}>
        {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
        {playing ? t('Pause', 'रोकें') : t('Play', 'चलाएँ')}
      </button>
    </div>
  )
}
