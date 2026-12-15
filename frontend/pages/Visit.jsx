import { Clock3, MapPin, Phone, Mail } from 'lucide-react'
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

function ContactItem({ icon: Icon, title, children }) {
  return <div className="contact-item"><Icon size={21} strokeWidth={1.6} aria-hidden="true" /><div><h3>{title}</h3>{children}</div></div>
}

export function Visit({ store }) {
  const { language, t } = useI18n()
  const shop = localizeStore(store, language)
  const address = shop.address || shop.locality
  const directions = directionsUrl(store)

  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">{t('Visit the shop', 'दुकान पर आएँ')}</span></Breadcrumb>
          <div className="visit-title">
            <h1>{t('Visit the shop', 'दुकान पर आएँ')}</h1>
            <ShopStatus hours={store.hours} />
          </div>
          <div className="visit-actions">
            {directions && <SiteLink className="button" href={directions} target="_blank" rel="noopener noreferrer">
              <MapPin size={18} aria-hidden="true" />{t('Get directions', 'रास्ता देखें')}
            </SiteLink>}
            {store.phone && <SiteLink className="button button-outline" href={`tel:${store.phone}`}>
              <Phone size={17} aria-hidden="true" />{t('Call the shop', 'फ़ोन करें')}
            </SiteLink>}
          </div>
        </div>
      </section>
      <section className="section container visit-layout" aria-labelledby="store-heading">
        <div className="contact-panel">
          <h2 id="store-heading">{store.name}</h2>
          {shop.owner && <p className="contact-owner">{t('Owner', 'मालिक')} · {shop.owner}</p>}
          <ContactItem icon={MapPin} title={t('Address', 'पता')}>
            {address && <address>{address}</address>}
            {shop.localDirections && <p>{shop.localDirections}</p>}
            {store.mapUrl && <SiteLink className="text-link" href={store.mapUrl} target="_blank" rel="noopener noreferrer">
              {t('Open in Google Maps', 'Google Maps में खोलें')}
            </SiteLink>}
            {!shop.address && store.phone && <p>{t('Call for the exact shop address.', 'दुकान का पूरा पता जानने के लिए फ़ोन करें।')}</p>}
          </ContactItem>
          <ContactItem icon={Clock3} title={t('Opening hours', 'दुकान का समय')}>
            <OpeningHours hours={store.hours} />
          </ContactItem>
          <ContactItem icon={Phone} title={t('Phone', 'फ़ोन')}>
            {store.phone ? <SiteLink href={`tel:${store.phone}`}>{displayPhone(store.phone)}</SiteLink> : <p>{t('Phone number coming soon.', 'फ़ोन नंबर जल्द उपलब्ध होगा।')}</p>}
          </ContactItem>
          {store.email && <ContactItem icon={Mail} title={t('Email', 'ईमेल')}><SiteLink href={`mailto:${store.email}`}>{store.email}</SiteLink></ContactItem>}
          <div className="button-row contact-buttons">
            <WhatsApp store={store} className="button button-outline" message={t(
              `Hello ${store.name}, which Metro station is closest to your shop? Could you share a nearby landmark and directions from there?`,
              `नमस्ते ${store.name}, आपकी दुकान के सबसे पास कौन सा मेट्रो स्टेशन है? कृपया पास की कोई निशानी और वहाँ से दुकान का रास्ता बता दें।`,
            )}>{t('Ask for directions on WhatsApp', 'WhatsApp पर रास्ता पूछें')}</WhatsApp>
            {!store.mapUrl && !store.whatsapp && <SiteLink className="button button-outline" href="/catalogue/">{t('Browse catalogue', 'कैटलॉग देखें')}</SiteLink>}
          </div>
        </div>
        {(store.mapEmbed || store.mapUrl || address) && <ShopMap store={store} address={address} />}
        <div className="visit-prep">
          <h2>{t('Before you visit', 'दुकान आने से पहले')}</h2>
          {shop.storefrontImage && <Photo photo={shop.storefrontImage} variant="story" />}
          <p>{t(
            'Matching a colour? Bring a small piece of the fabric so we can compare shades in daylight. You’re welcome to bring your tailor too.',
            'किसी कपड़े से रंग मिलाना है? उसका छोटा सा टुकड़ा साथ ले आएँ। हम दिन की रोशनी में रंग मिलाकर देखेंगे। आप अपने दर्ज़ी को भी साथ ला सकते हैं।',
          )}</p>
          <p>{t(
            'For a bulk order, tell us how many people you’re buying for and your budget. We’ll show you options and explain our wholesale rates.',
            'थोक में खरीदना हो तो बताइए कि कितने लोगों के लिए कपड़ा चाहिए और आपका बजट क्या है। हम उसी हिसाब से कपड़े दिखाएँगे और थोक भाव बताएँगे।',
          )}</p>
        </div>
      </section>
    </>
  )
}
