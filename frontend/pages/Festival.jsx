import { Gift, MapPin } from 'lucide-react'
import { SiteLink } from '../components/SiteLink.jsx'
import { WhatsApp } from '../components/WhatsApp.jsx'
import { Collections } from '../components/Collections.jsx'
import { ProductGrid } from '../components/ProductCard.jsx'
import { VisitInvitation } from '../components/Invitations.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { useI18n } from '../lib/i18n.jsx'

export function Festival({ store, categories, products }) {
  const { t } = useI18n()

  return (
    <>
      <section className="page-intro festival-intro">
        <div className="container festival-intro-inner">
          <div>
            <Breadcrumb><span aria-current="page">{t('Festivals', 'त्योहार')}</span></Breadcrumb>
            <h1>{t('Festival collection', 'त्योहारों का कलेक्शन')}</h1>
            <p>{t('Choose fabrics for festive outfits or explore gifting boxes for family and friends.', 'त्योहार के लिए कपड़े चुनें या परिवार और दोस्तों के लिए गिफ्ट बॉक्स देखें।')}</p>
            <div className="button-row">
              <SiteLink className="button" href="/visit/"><MapPin size={17} /> {t('Visit the shop', 'दुकान पर आएँ')}</SiteLink>
              <WhatsApp store={store} className="button button-outline" message={t(
                `Hello ${store.name}, I’d like to ask about festive fabrics or gifting boxes.`,
                `नमस्ते ${store.name}, मुझे त्योहारों के कपड़ों या गिफ्ट बॉक्स के बारे में पूछना है।`,
              )} />
            </div>
          </div>
          <Gift size={100} strokeWidth={.65} className="festival-intro-mark" aria-hidden="true" />
        </div>
      </section>
      <Collections categories={categories} title={t('Browse festive collections', 'त्योहारों के लिए कपड़े देखें')} />
      {!!products.length && (
        <section className="section featured" aria-labelledby="festival-picks" data-reveal>
          <div className="container">
            <div className="section-head"><h2 id="festival-picks">{t('Festival picks', 'त्योहारों के लिए खास पसंद')}</h2></div>
            <ProductGrid products={products} />
          </div>
        </section>
      )}
      <VisitInvitation store={store} />
    </>
  )
}
