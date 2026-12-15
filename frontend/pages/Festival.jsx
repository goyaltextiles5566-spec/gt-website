import { MapPin } from 'lucide-react'
import { SiteLink } from '../components/SiteLink.jsx'
import { WhatsApp } from '../components/WhatsApp.jsx'
import { Photo } from '../components/Photo.jsx'
import { ProductGrid } from '../components/ProductCard.jsx'
import { VisitInvitation } from '../components/Invitations.jsx'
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
            <p>{t('Find fabric for a wedding suit, a Diwali kurta or a gift to take home to your family.', 'शादी के सूट या दिवाली के कुर्ते के लिए कपड़ा चुनें। घर ले जाने के लिए अपनों की पसंद का गिफ्ट बॉक्स भी देखें।')}</p>
            <div className="button-row">
              <SiteLink className="button" href="/visit/"><MapPin size={17} aria-hidden="true" /> {t('Visit the shop', 'दुकान पर आएँ')}</SiteLink>
              <WhatsApp store={store} className="button button-outline" message={t(
                `Hello ${store.name}, I’d like to ask about festive fabrics or gifting boxes.`,
                `नमस्ते ${store.name}, मुझे त्योहारों के कपड़ों या गिफ्ट बॉक्स के बारे में पूछना है।`,
              )} />
            </div>
          </div>
          {store.festivalImage && <Photo photo={store.festivalImage} variant="festival" eager decorative sizes="(max-width: 780px) 90vw, min(43vw, 38rem)" />}
        </div>
      </section>
      <section className="section container festival-occasions" aria-label={t('Shop by occasion', 'मौके के हिसाब से चुनें')} data-reveal>
        <div>
          <h2>{t('Wedding season', 'शादियों का मौसम')}</h2>
          <p>{t(
            'For a daytime ceremony, try an ivory kurta. For the reception, pair a deep navy suit with a light shirt. Bring a swatch if you’d like to match family outfits.',
            'दिन की रस्मों के लिए क्रीम रंग का कुर्ता और रिसेप्शन के लिए गहरे नीले सूट के साथ हल्की शर्ट आज़माएँ। परिवार के कपड़ों से रंग मिलाना हो तो कपड़े का नमूना साथ लाएँ।',
          )}</p>
          <SiteLink className="text-link" href={catalogueUrl('/catalogue/', { occasion: 'wedding' })}>
            {t('Browse wedding fabrics and gifts', 'शादी के कपड़े और गिफ्ट देखें')}
          </SiteLink>
        </div>
        <div>
          <h2>{t('Diwali', 'दिवाली')}</h2>
          <p>{t(
            'Pair a maroon or deep green kurta with cream pajamas for Diwali evening. Visiting family? Take a gift box with matching shirt and trouser fabrics.',
            'दिवाली की शाम के लिए गहरे हरे या मरून कुर्ते के साथ क्रीम पायजामे का कपड़ा चुनें। रिश्तेदारों से मिलने जा रहे हैं तो शर्ट और पैंट के कपड़े का गिफ्ट बॉक्स ले जा सकते हैं।',
          )}</p>
          <SiteLink className="text-link" href={catalogueUrl('/catalogue/', { occasion: 'festive' })}>
            {t('Browse Diwali fabrics and gifts', 'दिवाली के कपड़े और गिफ्ट देखें')}
          </SiteLink>
        </div>
        <nav className="festival-categories" aria-label={t('Browse festive collections', 'त्योहारों के लिए कपड़े देखें')}>
          {categories.map((category) => {
            const { slug, url, name } = localizeCategory(category, language)
            return <SiteLink key={slug} className="text-link" href={url}>{name}</SiteLink>
          })}
          <SiteLink className="text-link" href="/catalogue/">{t('View the full catalogue', 'पूरा कैटलॉग देखें')}</SiteLink>
        </nav>
      </section>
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
