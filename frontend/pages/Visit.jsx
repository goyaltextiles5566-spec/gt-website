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

const hindiWeekdays = {
  Monday: 'सोमवार', Tuesday: 'मंगलवार', Wednesday: 'बुधवार', Thursday: 'गुरुवार',
  Friday: 'शुक्रवार', Saturday: 'शनिवार', Sunday: 'रविवार',
}

function OpeningHours({ hours }) {
  const { language, t } = useI18n()
  if (!hours?.length) {
    return <p>{t('Contact us to confirm opening hours.', 'दुकान का समय जानने के लिए हमें फ़ोन करें।')}</p>
  }

  const timeFormat = new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC',
    ...(language === 'hi' ? { dayPeriod: 'long' } : {}),
  })

  function formatTime(time) {
    const [hour, minute] = time.split(':').map(Number)
    return timeFormat.format(Date.UTC(2000, 0, 1, hour, minute))
  }

  return (
    <ul>
      {hours.map(({ days, opens, closes }) => (
        <li key={`${days.join(',')}-${opens}-${closes}`}>
          <strong>{new Set(days).size === 7 ? t('Every day', 'हर दिन') : days.map((day) => t(day, hindiWeekdays[day])).join(', ')}</strong>
          {' · '}
          <time dateTime={opens}>{formatTime(opens)}</time>{t('–', ' बजे से ')}<time dateTime={closes}>{formatTime(closes)}</time>{t('', ' बजे तक')}
        </li>
      ))}
    </ul>
  )
}

export function Visit({ store }) {
  const { language, t } = useI18n()
  const shop = localizeStore(store, language)
  const address = shop.address || shop.locality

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
            {address && <address>{address}</address>}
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
            {store.mapUrl && <SiteLink className="button" href={store.mapUrl} target="_blank" rel="noopener noreferrer"><MapPin size={17} /> {t('Open in Google Maps', 'Google Maps में खोलें')}</SiteLink>}
            <WhatsApp store={store} className="button button-outline" message={t(
              `Hello ${store.name}, I’d like to ask about visiting the shop or placing a bulk enquiry.`,
              `नमस्ते ${store.name}, मुझे दुकान पर आने या थोक ऑर्डर के बारे में पूछना है।`,
            )} />
            {!store.mapUrl && !store.whatsapp && <SiteLink className="button button-outline" href="/catalogue/">{t('Browse catalogue', 'कैटलॉग देखें')}</SiteLink>}
          </div>
        </div>
        {(store.mapEmbed || store.mapUrl || address) && <ShopMap store={store} address={address} />}
      </section>
    </>
  )
}
