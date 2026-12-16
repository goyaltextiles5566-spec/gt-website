import { SiteLink } from './SiteLink.jsx'
import { Brand } from './Brand.jsx'
import { WhatsApp } from './WhatsApp.jsx'
import { displayPhone } from '../lib/format.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { localizeStore } from '../catalogue.js'

export function Footer({ store, productPage = false }) {
  const { language, t } = useI18n()
  const { address, locality } = localizeStore(store, language)
  return (
    <footer className="footer">
      <div className="container footer-grid" data-reveal>
        <div><Brand store={store} stacked /><p>{t(`Wholesale and retail fabrics and gift boxes${locality ? ` in ${locality}` : ''}.`, `${locality ? `${locality} में ` : ''}कपड़े और गिफ्ट बॉक्स थोक और खुदरा में मिलते हैं।`)}</p></div>
        <div className="footer-links">
          <h2>{t('Explore', 'और देखें')}</h2>
          <SiteLink href="/catalogue/">{t('Fabric catalogue', 'कपड़ों का कैटलॉग')}</SiteLink>
          <SiteLink href="/festivals/">{t('Festival collection', 'त्योहारों का कलेक्शन')}</SiteLink>
          <SiteLink href="/our-story/">{t('Our story', 'हमारी कहानी')}</SiteLink>
          <SiteLink href="/visit/">{t('Visit the shop', 'दुकान पर आएँ')}</SiteLink>
          <SiteLink href="/privacy-and-terms/">{t('Privacy & terms', 'गोपनीयता और शर्तें')}</SiteLink>
        </div>
        <div className="footer-contact">
          <h2>{productPage ? t('Shop details', 'दुकान की जानकारी') : t('Call us for any information', 'किसी भी जानकारी के लिए फ़ोन करें')}</h2>
          {(address || locality) && <address>{address || locality}</address>}
          {store.phone && <SiteLink href={`tel:${store.phone}`}>{displayPhone(store.phone)}</SiteLink>}
          {store.email && <SiteLink href={`mailto:${store.email}`}>{store.email}</SiteLink>}
          {!productPage && (
            <WhatsApp store={store} className="footer-whatsapp" message={t(
              `Hello ${store.name}, I’d like to ask about your fabrics.`,
              `नमस्ते ${store.name}, मुझे आपके कपड़ों के बारे में जानकारी चाहिए।`,
            )} />
          )}
          {!address && !store.phone && !store.email && !store.whatsapp && <SiteLink href="/visit/">{t('Store information', 'दुकान की जानकारी')}</SiteLink>}
        </div>
      </div>
    </footer>
  )
}
