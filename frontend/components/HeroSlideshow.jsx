import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { Photo } from './Photo.jsx'

export function HeroSlideshow({ images }) {
  const [autoplay, setAutoplay] = useState(null)
  const [selected, setSelected] = useState(0)
  const [{ active, previous }, setFrame] = useState({ active: 0, previous: null })
  const slideImages = useRef([])

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    setAutoplay(!reducedMotion.matches)

    function stopForReducedMotion(event) {
      if (event.matches) setAutoplay(false)
    }

    reducedMotion.addEventListener('change', stopForReducedMotion)
    return () => reducedMotion.removeEventListener('change', stopForReducedMotion)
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
    <div className="hero-slideshow" role="group" aria-label="Homepage slideshow">
      <div className="hero-slideshow-stage" data-fading={previous !== null}>
        {images.map((photo, index) => (
          <img key={photo.url} src={photo.url} alt={photo.alt} className="hero-slide" data-fit={photo.fit}
            data-slide={index === active ? 'active' : index === previous ? 'previous' : undefined}
            aria-hidden={index !== active || undefined} fetchpriority={index === 0 ? 'high' : 'low'} decoding="async"
            ref={(image) => { slideImages.current[index] = image }} />
        ))}
      </div>
      <div className="hero-slideshow-controls">
        {autoplay !== null && (
          <>
            <button type="button" className="hero-slideshow-playback" aria-label={autoplay ? 'Pause slideshow' : 'Play slideshow'}
              onClick={() => setAutoplay(!autoplay)}>
              {autoplay ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>
            <div className="hero-slideshow-selectors" role="group" aria-label="Choose a photo">
              {images.map((photo, index) => (
                <button type="button" key={photo.url} className="hero-slide-selector" aria-label={`Show photo ${index + 1}`}
                  aria-current={index === active || undefined} onClick={() => { setAutoplay(false); setSelected(index) }} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
