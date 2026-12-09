import { Clock3, MapPin, Phone, Mail } from 'lucide-react'
import { SiteLink } from '../components/SiteLink.jsx'
import { WhatsApp } from '../components/WhatsApp.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { ShopMap } from '../components/ShopMap.jsx'
import { displayPhone } from '../lib/format.jsx'
import { localizeStore } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

function ContactItem({ icon: Icon, title, children }) {
  return <div className="contact-item"><Icon size={21} strokeWidth={1.6} aria-hidden="true" /><div><h3>{title}</h3>{children}</div></div>
}

export function Visit({ store }) {
  const { language, t } = useI18n()
  const shop = localizeStore(store, language)

  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">{t('Visit the shop', 'दुकान पर आएँ')}</span></Breadcrumb>
          <h1>{t('Visit the shop', 'दुकान पर आएँ')}</h1>
          <p>{t('Browse fabrics in person, compare colours and ask us about wholesale rates or bulk orders.', 'दुकान पर कपड़े और रंग खुद देखें। थोक भाव या बड़े ऑर्डर के बारे में हमसे पूछें।')}</p>
        </div>
      </section>
      <section className="section container visit-layout" aria-labelledby="store-heading">
        <div className="contact-panel">
          <h2 id="store-heading">{store.name}</h2>
          {shop.owner && <p className="contact-owner">{t('Owner', 'मालिक')} · {shop.owner}</p>}
          <ContactItem icon={MapPin} title={t('Address', 'पता')}>
            {shop.address ? <address>{shop.address}</address> : shop.locality && <address>{shop.locality}</address>}
            {!shop.address && store.phone && <p>{t('Call for the exact shop address.', 'दुकान का पूरा पता जानने के लिए फ़ोन करें।')}</p>}
          </ContactItem>
          <ContactItem icon={Clock3} title={t('Opening hours', 'दुकान का समय')}>
            {shop.hours.length ? <ul>{shop.hours.map((line, index) => <li key={index}>{line}</li>)}</ul> : <p>{t('Contact us to confirm opening hours.', 'दुकान का समय पक्का करने के लिए हमसे संपर्क करें।')}</p>}
          </ContactItem>
          <ContactItem icon={Phone} title={t('Phone', 'फ़ोन')}>
            {store.phone ? <SiteLink href={`tel:${store.phone}`}>{displayPhone(store.phone)}</SiteLink> : <p>{t('Phone number coming soon.', 'फ़ोन नंबर जल्द उपलब्ध होगा।')}</p>}
          </ContactItem>
          {store.email && <ContactItem icon={Mail} title={t('Email', 'ईमेल')}><SiteLink href={`mailto:${store.email}`}>{store.email}</SiteLink></ContactItem>}
          <div className="button-row contact-buttons">
            {store.mapUrl && <SiteLink className="button" href={store.mapUrl} target="_blank" rel="noopener noreferrer"><MapPin size={17} /> {t('Open in Google Maps', 'Google Maps में खोलें')}</SiteLink>}
            <WhatsApp store={store} className="button button-outline" message={t(
              `Hello ${store.name}, I’d like to ask about visiting the shop or placing a bulk enquiry.`,
              `नमस्ते ${store.name}, मुझे दुकान पर आने या थोक ऑर्डर के बारे में पूछना है।`,
            )} />
            {!store.mapUrl && !store.whatsapp && <SiteLink className="button button-outline" href="/catalogue/">{t('Browse catalogue', 'कैटलॉग देखें')}</SiteLink>}
          </div>
        </div>
        {store.mapEmbed && <ShopMap store={store} />}
      </section>
    </>
  )
}
