import { SiteLink } from '../components/SiteLink.jsx'
import { Photo } from '../components/Photo.jsx'
import { ProductGrid } from '../components/ProductCard.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { catalogueUrl, localizeCategory } from '../catalogue.js'

export function Festival({ store, categories, products }) {
  const { language, t } = useI18n()

  return (
    <>
      <section className="page-intro festival-intro">
        <div className="container festival-intro-inner">
          <div>
            <Breadcrumb><span aria-current="page">{t('Festivals', 'त्योहार')}</span></Breadcrumb>
            <h1>{t('Festival collection', 'त्योहारों का कलेक्शन')}</h1>
            <p>{t(
              'For weddings and Diwali, we carry suit and kurta pajama fabrics, plus gift boxes with fabric for a shirt and a pair of pants.',
              'शादियों और दिवाली के लिए सूट और कुर्ता-पायजामे का कपड़ा मिलता है। शर्ट और पैंट के कपड़े वाले गिफ्ट बॉक्स भी हैं।',
            )}</p>
            <nav className="button-row" aria-label={t('Shop by occasion', 'मौके के हिसाब से देखें')}>
              <SiteLink className="button" href={catalogueUrl('/catalogue/', { occasion: 'wedding' })}>
                {t('Weddings', 'शादी के लिए')}
              </SiteLink>
              <SiteLink className="button button-outline" href={catalogueUrl('/catalogue/', { occasion: 'festive' })}>
                {t('Diwali', 'दिवाली के लिए')}
              </SiteLink>
            </nav>
          </div>
          {store.festivalImage && <Photo photo={store.festivalImage} variant="festival" eager decorative />}
        </div>
      </section>
      <nav className="container festival-categories" aria-label={t('Browse collections', 'कलेक्शन देखें')}>
        {categories.map((category) => {
          const { slug, url, name } = localizeCategory(category, language)
          return <SiteLink key={slug} className="text-link" href={url}>{name}</SiteLink>
        })}
        <SiteLink className="text-link" href="/catalogue/">{t('Full catalogue', 'पूरा कैटलॉग')}</SiteLink>
        <SiteLink className="text-link" href="/visit/">{t('Visit the shop', 'दुकान पर आएँ')}</SiteLink>
      </nav>
      {!!products.length && (
        <section className="section featured" aria-labelledby="festival-picks" data-reveal>
          <div className="container">
            <div className="section-head"><h2 id="festival-picks">{t('Festival picks', 'त्योहारों के लिए खास')}</h2></div>
            <ProductGrid products={products} />
          </div>
        </section>
      )}
    </>
  )
}
