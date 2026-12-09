import { useEffect, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import { useI18n } from '../lib/i18n.jsx'

const mapTimeout = 8000

export function ShopMap({ store, address }) {
  const { t } = useI18n()
  const panel = useRef(null)
  const [preview, setPreview] = useState(true)
  const [map, setMap] = useState({ version: 0, status: 'loading' })
  const hasEmbed = Boolean(store.mapEmbed)
  const { version } = map
  const status = hasEmbed ? map.status : 'unavailable'
  const loaded = status === 'loaded'
  const showIllustration = preview && loaded
  const directionsUrl = store.address
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${store.name}, ${store.address}`)}`
    : store.mapUrl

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

  function restartMap() {
    setMap((current) => ({ version: current.version + 1, status: 'loading' }))
  }

  function updateMap(status) {
    setMap((current) => current.version === version ? { ...current, status } : current)
  }

  function changeView(showPreview) {
    if (showPreview === preview) return
    if (showPreview) {
      // Reset the interactive map before putting the illustration back over the pin.
      restartMap()
    }
    setPreview(showPreview)
  }

  function retry() {
    panel.current?.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true })
    restartMap()
  }

  const statusMessage = status === 'loading' ? t('Loading the map…', 'नक्शा खुल रहा है…')
    : status === 'slow' ? t('The map is taking longer than usual to load.', 'नक्शा खुलने में ज़्यादा समय लग रहा है।')
      : t('The embedded map is unavailable.', 'इस पेज पर नक्शा नहीं खुल पा रहा है।')

  return (
    <figure className="map-panel" ref={panel}>
      <figcaption className="shop-map-toolbar">
        <strong>{t('Shop location', 'दुकान की जगह')}</strong>
        {hasEmbed && <div className="shop-map-views" role="group" aria-label={t('Shop map view', 'नक्शा देखने के विकल्प')}>
          <button type="button" aria-pressed={preview} onClick={() => changeView(true)}>{t('3D shop', 'दुकान का 3D मॉडल')}</button>
          <button type="button" aria-pressed={!preview} onClick={() => changeView(false)}>{t('Explore map', 'नक्शा देखें')}</button>
        </div>}
      </figcaption>
      <div className="shop-map-frame relative">
        {hasEmbed && <iframe key={version} className="location-embed" data-loaded={loaded} src={store.mapEmbed}
          title={t(`Google Maps location of ${store.name}`, `Google Maps पर ${store.name} का पता`)} referrerPolicy="strict-origin-when-cross-origin"
          loading="lazy" allowFullScreen inert={preview || !loaded ? '' : undefined}
          onLoad={() => updateMap('loaded')} onErrorCapture={() => updateMap('unavailable')} />}
        {!loaded && (
          <div className="shop-map-status">
            <MapPin size={28} strokeWidth={1.4} aria-hidden="true" />
            <p role="status">{statusMessage}</p>
            {hasEmbed && status !== 'loading' && (
              <button type="button" className="button button-outline button-small" onClick={retry}>
                {t('Try the map again', 'नक्शा फिर खोलें')}
              </button>
            )}
          </div>
        )}
        <div className="shop-map-illustration pointer-events-none absolute inset-0" data-visible={showIllustration}
          role="img" aria-hidden={!showIllustration} aria-label={t(`3D illustration of ${store.name} at the map pin`, `नक्शे पर ${store.name} की दुकान का 3D मॉडल`)}>
          <span className="shop-map-stem" />
          <div className="shop-model-stage">
            <div className="shop-model">
              <div className="shop-model-base" />
              <div className="shop-model-roof" />
              <div className="shop-model-side shop-model-side--left" />
              <div className="shop-model-side shop-model-side--right" />
              <div className="shop-model-front">
                <span className="shop-model-awning" />
                <span className="shop-model-windows"><span /><span /><span /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* A cross-origin iframe may fire load even when its content is blocked. Keep directions available either way. */}
      {(address || directionsUrl) && (
        <div className="shop-map-directions">
          {address && <address>{address}</address>}
          {directionsUrl && <a className="text-link" href={directionsUrl} target="_blank" rel="noopener noreferrer">{t('Get directions', 'दुकान का रास्ता देखें')}</a>}
        </div>
      )}
    </figure>
  )
}
