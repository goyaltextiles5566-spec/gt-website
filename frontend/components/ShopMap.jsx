import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../lib/i18n.jsx'

const mapTimeout = 8000

export function ShopMap({ store }) {
  const { t } = useI18n()
  const panel = useRef(null)
  const [map, setMap] = useState({ version: 0, status: 'loading' })
  const { version, status } = map
  const loaded = status === 'loaded'

  useEffect(() => {
    if (status !== 'loading') return

    let observer
    let timer
    function startTimer() {
      if (timer !== undefined) return
      observer?.disconnect()
      timer = window.setTimeout(() => {
        setMap((current) => current.version === version && current.status === 'loading'
          ? { ...current, status: 'slow' }
          : current)
      }, mapTimeout)
    }

    // The iframe is lazy-loaded. Give it the full timeout once the visitor approaches it.
    if ('IntersectionObserver' in window && panel.current) {
      observer = new window.IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) startTimer()
      }, { rootMargin: '120px' })
      observer.observe(panel.current)
    } else {
      startTimer()
    }

    return () => {
      observer?.disconnect()
      window.clearTimeout(timer)
    }
  }, [status, version])

  function retry() {
    panel.current?.focus({ preventScroll: true })
    setMap((current) => ({ version: current.version + 1, status: 'loading' }))
  }

  function updateMap(status) {
    setMap((current) => current.version === version ? { ...current, status } : current)
  }

  const title = t(`Google Maps location of ${store.name}`, `Google Maps पर ${store.name} का पता`)
  const message = status === 'loading' ? t('Loading the map…', 'नक्शा खुल रहा है…')
    : status === 'slow' ? t('The map is taking a while. Use Get directions above.', 'नक्शा खुलने में देर हो रही है। ऊपर “रास्ता देखें” दबाएँ।')
      : t('The map is unavailable. Use Get directions above.', 'नक्शा नहीं खुल रहा है। ऊपर “रास्ता देखें” दबाएँ।')

  return (
    <figure className="map-panel" ref={panel} tabIndex={-1} aria-label={title}>
      <div className="shop-map-frame">
        <iframe key={version} className="location-embed" data-loaded={loaded} src={store.mapEmbed}
          title={title} referrerPolicy="strict-origin-when-cross-origin"
          loading="lazy" allowFullScreen inert={!loaded ? '' : undefined}
          onLoad={() => updateMap('loaded')} onErrorCapture={() => updateMap('unavailable')} />
        {!loaded && (
          <div className="shop-map-status">
            <p role="status">{message}</p>
            {status !== 'loading' && (
              <button type="button" className="button button-outline button-small" onClick={retry}>
                {t('Try again', 'फिर कोशिश करें')}
              </button>
            )}
          </div>
        )}
      </div>
    </figure>
  )
}
