import { MessageCircle, Phone } from 'lucide-react'
import { SiteLink } from './SiteLink.jsx'
import { useI18n } from '../lib/i18n.jsx'

export function WhatsApp({ store, message, children, className = 'button' }) {
  const { t } = useI18n()
  if (!store.whatsapp) return null
  const href = `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`
  return <SiteLink className={className} href={href} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />{children ?? t('Ask on WhatsApp', 'WhatsApp पर पूछें')}</SiteLink>
}

export function WhatsAppShortcut({ store }) {
  const { t } = useI18n()
  if (!store.whatsapp) return null
  return (
    <SiteLink className="whatsapp-shortcut" href={`https://wa.me/${store.whatsapp}`} target="_blank"
      rel="noopener noreferrer" aria-label={t(`Chat with ${store.name} on WhatsApp`, `WhatsApp पर ${store.name} से बात करें`)} title={t('Chat on WhatsApp', 'WhatsApp पर बात करें')}>
      <MessageCircle size={30} strokeWidth={1.65} aria-hidden="true" />
      <Phone className="whatsapp-handset" size={13} strokeWidth={1.9} aria-hidden="true" />
    </SiteLink>
  )
}
