import { MapPin } from 'lucide-react'
import { SiteLink } from '../components/SiteLink.jsx'
import { Photo } from '../components/Photo.jsx'
import { Collections } from '../components/Collections.jsx'
import { ProductGrid } from '../components/ProductCard.jsx'
import { FestivalInvitation, VisitInvitation } from '../components/Invitations.jsx'
import { HeroSlideshow } from '../components/HeroSlideshow.jsx'
import { localizeStore } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

export function Home({ store, categories, featured }) {
  const { language, t } = useI18n()
  const shop = localizeStore(store, language)
  const { familyTradeSince, firstMarket, shopOpened } = shop.history
  const heroSlides = shop.heroSlides ?? (shop.heroImage ? [shop.heroImage] : [])

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">{t('The fabric shop', 'कपड़े की दुकान')}</p>
            <h1 id="hero-title">{t('A finer choice', 'कपड़ों की')}<br /><em>{t('of fabric.', 'बेहतर पसंद।')}</em></h1>
            <p className="hero-description">{t(
              `Discover fabrics for suits, pants, shirts and kurta pajama, plus gifting boxes, from our family-run shop${shop.locality ? ` in ${shop.locality}` : ''}.`,
              `${shop.locality ? `${shop.locality} में ` : ''}हमारे परिवार की दुकान पर सूट, पैंट, शर्ट और कुर्ता-पायजामा के कपड़े और गिफ्ट बॉक्स देखें।`,
            )}</p>
            <div className="button-row">
              <SiteLink className="button" href="/catalogue/">{t('Browse catalogue', 'कैटलॉग देखें')}</SiteLink>
              <SiteLink className="button button-outline" href="/visit/"><MapPin size={17} /> {t('Plan your visit', 'दुकान आने की जानकारी')}</SiteLink>
            </div>
          </div>
          <HeroSlideshow images={heroSlides} />
        </div>
      </section>
      <Collections categories={categories} />
      <FestivalInvitation photo={shop.festivalImage} />
      {!!featured.length && (
        <section className="featured section" aria-labelledby="featured-heading" data-reveal>
          <div className="container">
            <div className="section-head section-head--split">
              <h2 id="featured-heading">{t('From the catalogue', 'कैटलॉग की झलक')}</h2>
              <SiteLink className="text-link" href="/catalogue/">{t('Browse all fabrics', 'सभी कपड़े देखें')}</SiteLink>
            </div>
            <ProductGrid products={featured} />
          </div>
        </section>
      )}
      <section className="section container story-preview" aria-labelledby="story-preview-heading" data-reveal>
        <Photo photo={shop.storyImage} tone="slate" variant="story" decorative />
        <div className="story-preview-copy">
          <p className="eyebrow">{t('Our story', 'हमारी कहानी')}</p>
          <h2 id="story-preview-heading">{t(`A family trade since ${familyTradeSince}`, `${familyTradeSince} से परिवार का कारोबार`)}</h2>
          <p>{t(
            `Our family’s fabric business began in ${firstMarket}. In ${shopOpened}, ${store.owner} and his brother opened ${store.name} in ${shop.locality}.`,
            `हमारे परिवार का कपड़े का कारोबार ${firstMarket} में शुरू हुआ। ${shopOpened} में ${shop.owner} और उनके भाई ने ${shop.locality} में ${store.name} की दुकान खोली।`,
          )}</p>
          <SiteLink className="text-link" href="/our-story/">{t('Get to know the shop', 'दुकान की कहानी पढ़ें')}</SiteLink>
        </div>
      </section>
      <VisitInvitation store={store} />
    </>
  )
}
