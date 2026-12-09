import { useState } from 'react'
import { useI18n } from '../lib/i18n.jsx'

export function ShopMap({ store }) {
  const { t } = useI18n()
  const [preview, setPreview] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [mapVersion, setMapVersion] = useState(0)
  const showIllustration = preview && loaded

  function changeView(showPreview) {
    if (showPreview === preview) return
    if (showPreview) {
      // Reset the interactive map before putting the illustration back over the pin.
      setLoaded(false)
      setMapVersion((version) => version + 1)
    }
    setPreview(showPreview)
  }

  return (
    <figure className="map-panel">
      <figcaption className="shop-map-toolbar">
        <strong>{t('Shop location', 'नक्शे पर दुकान')}</strong>
        <div className="shop-map-views" role="group" aria-label={t('Shop map view', 'दुकान का नक्शा देखने के विकल्प')}>
          <button type="button" aria-pressed={preview} onClick={() => changeView(true)}>{t('3D shop', 'दुकान का 3D मॉडल')}</button>
          <button type="button" aria-pressed={!preview} onClick={() => changeView(false)}>{t('Explore map', 'नक्शा देखें')}</button>
        </div>
      </figcaption>
      <div className="shop-map-frame relative">
        <iframe key={mapVersion} className="location-embed" data-loaded={loaded} src={store.mapEmbed}
          title={t(`Google Maps location of ${store.name}`, `Google Maps पर ${store.name} का पता`)} referrerPolicy="strict-origin-when-cross-origin"
          loading="lazy" allowFullScreen inert={preview ? '' : undefined} onLoad={() => setLoaded(true)} />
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
    </figure>
  )
}
