import { MessageCircle, Navigation, Phone } from 'lucide-react'
import { directionsUrl } from '../lib/contact.js'
import { SiteLink } from './SiteLink.jsx'
import { useI18n } from '../lib/i18n.jsx'

export function WhatsApp({ store, message, children, className = 'button' }) {
  const { t } = useI18n()
  if (!store.whatsapp) return null
  const href = `https://wa.me/${store.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ''}`
  return <SiteLink className={className} href={href} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true" />{children ?? t('Ask on WhatsApp', 'WhatsApp पर पूछें')}</SiteLink>
}

export function ContactBar({ store, message, mobileOnly = false }) {
  const { t } = useI18n()
  const directions = directionsUrl(store)
  return (
    <nav className="contact-bar" data-mobile-only={mobileOnly || undefined} aria-label={t('Contact the shop', 'दुकान से संपर्क करें')}>
      {store.phone && <a href={`tel:${store.phone}`}><Phone size={18} aria-hidden="true" />{t('Call', 'फ़ोन करें')}</a>}
      <WhatsApp store={store} message={message} className="contact-chat"><span>WhatsApp</span></WhatsApp>
      {directions && <a href={directions} target="_blank" rel="noopener noreferrer"><Navigation size={18} aria-hidden="true" />{t('Directions', 'रास्ता देखें')}</a>}
    </nav>
  )
}
