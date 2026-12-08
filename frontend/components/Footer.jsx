import { SiteLink } from './SiteLink.jsx'
import { Brand } from './Brand.jsx'
import { WhatsApp } from './WhatsApp.jsx'
import { displayPhone } from '../lib/format.jsx'

export function Footer({ store }) {
  return (
    <footer className="footer">
      <div className="container footer-grid" data-reveal>
        <div><Brand store={store} stacked /><p>Wholesale fabrics and gifting boxes{store.locality ? ` in ${store.locality}` : ''}.</p></div>
        <div>
          <h2>Explore</h2>
          <SiteLink href="/catalogue/">Fabric catalogue</SiteLink>
          <SiteLink href="/festivals/">Festival collection</SiteLink>
          <SiteLink href="/our-story/">Our story</SiteLink>
          <SiteLink href="/visit/">Visit the shop</SiteLink>
          <SiteLink href="/privacy-and-terms/">Privacy &amp; terms</SiteLink>
        </div>
        <div>
          <h2>Get in touch</h2>
          {(store.address || store.locality) && <address>{store.address || store.locality}</address>}
          {store.phone && <SiteLink href={`tel:${store.phone}`}>{displayPhone(store.phone)}</SiteLink>}
          {store.email && <SiteLink href={`mailto:${store.email}`}>{store.email}</SiteLink>}
          <WhatsApp store={store} className="footer-whatsapp" message={`Hello ${store.name}, I’d like to ask about your fabrics.`} />
          {!store.address && !store.phone && !store.email && !store.whatsapp && <SiteLink href="/visit/">Store information</SiteLink>}
        </div>
      </div>
    </footer>
  )
}
