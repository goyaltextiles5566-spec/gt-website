import { Clock3, MapPin, Phone, Mail } from 'lucide-react'
import { SiteLink } from '../components/SiteLink.jsx'
import { WhatsApp } from '../components/WhatsApp.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { ShopMap } from '../components/ShopMap.jsx'
import { displayPhone } from '../lib/format.jsx'

function ContactItem({ icon: Icon, title, children }) {
  return <div className="contact-item"><Icon size={21} strokeWidth={1.6} aria-hidden="true" /><div><h3>{title}</h3>{children}</div></div>
}

export function Visit({ store }) {
  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">Visit the shop</span></Breadcrumb>
          <h1>Visit the shop</h1>
          <p>Browse fabrics in person, compare colours and ask us about wholesale rates or bulk orders.</p>
        </div>
      </section>
      <section className="section container visit-layout" aria-labelledby="store-heading">
        <div className="contact-panel">
          <h2 id="store-heading">{store.name}</h2>
          {store.owner && <p className="contact-owner">Owner · {store.owner}</p>}
          <ContactItem icon={MapPin} title="Address">
            {store.address ? <address>{store.address}</address> : store.locality && <address>{store.locality}</address>}
            {!store.address && store.phone && <p>Call for the exact shop address.</p>}
          </ContactItem>
          <ContactItem icon={Clock3} title="Opening hours">
            {store.hours.length ? <ul>{store.hours.map((line, index) => <li key={index}>{line}</li>)}</ul> : <p>Contact us to confirm opening hours.</p>}
          </ContactItem>
          <ContactItem icon={Phone} title="Phone">
            {store.phone ? <SiteLink href={`tel:${store.phone}`}>{displayPhone(store.phone)}</SiteLink> : <p>Phone number coming soon.</p>}
          </ContactItem>
          {store.email && <ContactItem icon={Mail} title="Email"><SiteLink href={`mailto:${store.email}`}>{store.email}</SiteLink></ContactItem>}
          <div className="button-row contact-buttons">
            {store.mapUrl && <SiteLink className="button" href={store.mapUrl} target="_blank" rel="noopener noreferrer"><MapPin size={17} /> Open in Google Maps</SiteLink>}
            <WhatsApp store={store} className="button button-outline" message={`Hello ${store.name}, I’d like to ask about visiting the shop or placing a bulk enquiry.`} />
            {!store.mapUrl && !store.whatsapp && <SiteLink className="button button-outline" href="/catalogue/">Browse catalogue</SiteLink>}
          </div>
        </div>
        {store.mapEmbed && <ShopMap store={store} />}
      </section>
    </>
  )
}
