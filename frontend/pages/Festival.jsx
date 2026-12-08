import { Gift, MapPin } from 'lucide-react'
import { SiteLink } from '../components/SiteLink.jsx'
import { WhatsApp } from '../components/WhatsApp.jsx'
import { Collections } from '../components/Collections.jsx'
import { ProductGrid } from '../components/ProductCard.jsx'
import { VisitInvitation } from '../components/Invitations.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'

export function Festival({ store, categories, products }) {
  return (
    <>
      <section className="page-intro festival-intro">
        <div className="container festival-intro-inner">
          <div>
            <Breadcrumb><span aria-current="page">Festivals</span></Breadcrumb>
            <h1>Festival collection</h1>
            <p>Choose fabrics for festive outfits or explore gifting boxes for family and friends.</p>
            <div className="button-row">
              <SiteLink className="button" href="/visit/"><MapPin size={17} /> Visit the shop</SiteLink>
              <WhatsApp store={store} className="button button-outline" message={`Hello ${store.name}, I’d like to ask about festive fabrics or gifting boxes.`} />
            </div>
          </div>
          <Gift size={100} strokeWidth={.65} className="festival-intro-mark" aria-hidden="true" />
        </div>
      </section>
      <Collections categories={categories} title="Browse festive collections" />
      {!!products.length && (
        <section className="section featured" aria-labelledby="festival-picks" data-reveal>
          <div className="container">
            <div className="section-head"><h2 id="festival-picks">Festival picks</h2></div>
            <ProductGrid products={products} />
          </div>
        </section>
      )}
      <VisitInvitation store={store} />
    </>
  )
}
