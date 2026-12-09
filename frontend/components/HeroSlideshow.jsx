import { useEffect, useRef, useState } from 'react'
import { Photo } from './Photo.jsx'
import { useI18n } from '../lib/i18n.jsx'

export function HeroSlideshow({ images }) {
  const { t } = useI18n()
  const [autoplay, setAutoplay] = useState(false)
  const [selected, setSelected] = useState(0)
  const [{ active, previous }, setFrame] = useState({ active: 0, previous: null })
  const slideImages = useRef([])

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    function updateAutoplay() {
      setAutoplay(!reducedMotion.matches)
    }

    updateAutoplay()
    reducedMotion.addEventListener('change', updateAutoplay)
    return () => reducedMotion.removeEventListener('change', updateAutoplay)
  }, [])

  useEffect(() => {
    if (!autoplay || images.length < 2 || selected !== active) return

    const timer = window.setInterval(() => {
      if (!document.hidden) setSelected((active + 1) % images.length)
    }, 5500)

    return () => window.clearInterval(timer)
  }, [autoplay, images.length, selected, active])

  useEffect(() => {
    const image = slideImages.current[selected]
    if (selected === active || !image) return

    // Decode the incoming photo before covering the current one.
    let cancelled = false
    image.decode().then(() => {
      if (!cancelled) setFrame({ active: selected, previous: active })
    }).catch(() => {
      if (!cancelled) setSelected(active)
    })

    return () => { cancelled = true }
  }, [selected, active])

  if (images.length < 2) return <Photo photo={images[0]} variant="hero" eager />

  return (
    <div className="hero-slideshow" role="group" aria-label={t('Homepage slideshow', 'होम पेज की तस्वीरें')} data-fading={previous !== null}>
      {images.map((photo, index) => (
        <img key={photo.url} src={photo.url} alt={photo.alt} className="hero-slide" data-fit={photo.fit}
          data-slide={index === active ? 'active' : index === previous ? 'previous' : undefined}
          aria-hidden={index !== active || undefined} fetchpriority={index === 0 ? 'high' : 'low'} decoding="async"
          ref={(image) => { slideImages.current[index] = image }} />
      ))}
    </div>
  )
}
