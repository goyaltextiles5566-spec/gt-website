import { Gift, MapPin } from 'lucide-react'
import { SiteLink } from './SiteLink.jsx'
import { WhatsApp } from './WhatsApp.jsx'

export function VisitInvitation({ store }) {
  return (
    <section className="visit-invitation" aria-labelledby="visit-invitation-heading" data-reveal>
      <div className="container invitation-inner">
        <div>
          <p className="eyebrow">Visit the shop</p>
          <h2 id="visit-invitation-heading">Some things are best felt in person.</h2>
          <p>See the colours in daylight, compare textures and find the right fabric at the shop.</p>
        </div>
        <div className="button-row">
          <SiteLink className="button button-light" href="/visit/"><MapPin size={17} /> Plan your visit</SiteLink>
          <WhatsApp store={store} className="button button-light-outline" message={`Hello ${store.name}, I’d like to ask about visiting the shop.`} />
        </div>
      </div>
    </section>
  )
}

export function FestivalInvitation() {
  return (
    <section className="container festival-invitation" aria-labelledby="festival-invitation-heading" data-reveal>
      <div className="festival-banner">
        <div>
          <p className="eyebrow">Festival collection</p>
          <h2 id="festival-invitation-heading">Dress for the occasion.</h2>
          <p>Explore fabrics for festive outfits and gifting boxes for the people you’re celebrating with.</p>
          <SiteLink className="button button-light" href="/festivals/">Explore the festival collection</SiteLink>
        </div>
        <Gift className="festival-mark" size={110} strokeWidth={.65} aria-hidden="true" />
      </div>
    </section>
  )
}
