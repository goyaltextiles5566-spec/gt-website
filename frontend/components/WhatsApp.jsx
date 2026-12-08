import { MessageCircle, Phone } from 'lucide-react'
import { SiteLink } from './SiteLink.jsx'

export function WhatsApp({ store, message, children = 'Ask on WhatsApp', className = 'button' }) {
  if (!store.whatsapp) return null
  const href = `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`
  return <SiteLink className={className} href={href} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />{children}</SiteLink>
}

export function WhatsAppShortcut({ store }) {
  if (!store.whatsapp) return null
  return (
    <SiteLink className="whatsapp-shortcut" href={`https://wa.me/${store.whatsapp}`} target="_blank"
      rel="noopener noreferrer" aria-label={`Chat with ${store.name} on WhatsApp`} title="Chat on WhatsApp">
      <MessageCircle size={30} strokeWidth={1.65} aria-hidden="true" />
      <Phone className="whatsapp-handset" size={13} strokeWidth={1.9} aria-hidden="true" />
    </SiteLink>
  )
}
