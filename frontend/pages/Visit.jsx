import { MapPin, Phone } from 'lucide-react'
import { SiteLink } from '../components/SiteLink.jsx'
import { WhatsApp } from '../components/WhatsApp.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { ShopMap } from '../components/ShopMap.jsx'
import { Photo } from '../components/Photo.jsx'
import { OpeningHours, ShopStatus } from '../components/OpeningHours.jsx'
import { directionsUrl } from '../lib/contact.js'
import { displayPhone } from '../lib/format.jsx'
import { localizeStore } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

export function Visit({ store }) {
  const { language, t } = useI18n()
  const shop = localizeStore(store, language)
  const address = shop.address || shop.locality
  const directions = directionsUrl(store)
  const phone = store.phone && displayPhone(store.phone)
  const call = t('Call', 'फ़ोन करें')
  const title = t('Visit the shop', 'दुकान पर आएँ')

  return (
    <>
      <section className="page-intro visit-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">{title}</span></Breadcrumb>
          <div className="visit-title">
            <h1>{title}</h1>
            <ShopStatus hours={store.hours} />
          </div>
          {/* Directions stay available even when a blocked iframe fires a load event. */}
          <div className="visit-actions">
            {directions && <SiteLink className="button" href={directions} target="_blank" rel="noopener noreferrer">
              <MapPin size={18} aria-hidden="true" />{t('Get directions', 'रास्ता देखें')}
            </SiteLink>}
            {phone && <SiteLink className="button button-outline" href={`tel:${store.phone}`}>
              <Phone size={17} aria-hidden="true" />
              <span className="visit-call-label">{call}</span>
              <bdi className="visit-call-number"><span className="visually-hidden">{call} </span>{phone}</bdi>
            </SiteLink>}
          </div>
        </div>
      </section>
      <section className="section container visit-layout" aria-labelledby="store-heading">
        {store.mapEmbed && <ShopMap store={store} />}
        <div className="contact-panel">
          <h2 id="store-heading">{store.name}</h2>
          {address && <address>{address}</address>}
          {shop.localDirections && <p>{shop.localDirections}</p>}
          <div className="visit-hours">
            <h3>{t('Opening hours', 'दुकान का समय')}</h3>
            <OpeningHours hours={store.hours} />
          </div>
          {phone && <p className="visit-phone-note">{t('Call us for any information.', 'किसी भी जानकारी के लिए फ़ोन करें।')} <bdi>{phone}</bdi></p>}
          <div className="visit-links">
            <WhatsApp store={store} className="text-link" message={t(
              `Hello ${store.name}, could you tell me how to get to the shop from the nearest Metro station?`,
              `नमस्ते ${store.name}, आपकी दुकान के सबसे पास कौन सा मेट्रो स्टेशन है? वहाँ से दुकान कैसे पहुँचूँ?`,
            )}>{t('Ask on WhatsApp', 'WhatsApp पर पूछें')}</WhatsApp>
            {store.email && <SiteLink className="text-link" href={`mailto:${store.email}`}>{store.email}</SiteLink>}
          </div>
        </div>
        {shop.storefrontImage && <Photo photo={shop.storefrontImage} variant="story" sizes="(max-width: 865px) 91vw, min(86vw, 72rem)" />}
      </section>
    </>
  )
}
