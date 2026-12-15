import { Phone } from 'lucide-react'
import { SiteLink } from '../components/SiteLink.jsx'
import { Photo } from '../components/Photo.jsx'
import { Collections } from '../components/Collections.jsx'
import { ProductGrid } from '../components/ProductCard.jsx'
import { FestivalInvitation, VisitInvitation } from '../components/Invitations.jsx'
import { HeroSlideshow } from '../components/HeroSlideshow.jsx'
import { catalogueUrl, localizeStore, products } from '../catalogue.js'
import { HoursRange } from '../components/OpeningHours.jsx'
import { BuyingGuide } from '../components/BuyingGuide.jsx'
import { useI18n } from '../lib/i18n.jsx'

const brands = [...new Set(products.filter((p) => !p.sample && p.brand).map((p) => p.brand))].sort()

export function Home({ store, categories, featured }) {
  const { language, t } = useI18n()
  const shop = localizeStore(store, language)
  const { familyTradeSince, firstMarket, shopOpened } = shop.history
  const heroSlides = shop.heroSlides ?? (shop.heroImage ? [shop.heroImage] : [])
  const quotes = shop.customerQuotes?.filter(({ approved, quote, quoteHi }) => approved === true && quote && quoteHi)

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">{shop.locality}{t(', Delhi', ', दिल्ली')}</p>
            <h1 id="hero-title">{t('Suiting, shirting', 'सूट, शर्ट और')} <em>{t('& kurta cloth.', 'कुर्ते का कपड़ा।')}</em></h1>
            <p className="hero-description">{t(
              `Our family has chosen cloth by touch since ${familyTradeSince}.`,
              `हमारा परिवार ${familyTradeSince} से कपड़ा छूकर, परखकर चुनता आया है।`,
            )}</p>
            <div className="button-row">
              <SiteLink className="button" href="/catalogue/">{t('Browse catalogue', 'कैटलॉग देखें')}</SiteLink>
              {store.phone && <a className="button button-outline" href={`tel:${store.phone}`}><Phone size={17} aria-hidden="true" />{t('Call', 'फ़ोन करें')}</a>}
            </div>
          </div>
          <HeroSlideshow images={heroSlides} />
        </div>
      </section>
      <div className="trust-strip">
        <ul className="container">
          <li>{t(`Family trade since ${familyTradeSince}`, `${familyTradeSince} से पारिवारिक कारोबार`)}</li>
          <li>{t(`In ${shop.locality} since ${shopOpened}`, `${shopOpened} से ${shop.locality} में`)}</li>
          {shop.hours?.length === 1 && shop.hours[0].days.length === 7 && (
            <li><SiteLink href="/visit/">{t('Open daily ', 'रोज़ खुला है ')}<HoursRange {...shop.hours[0]} /></SiteLink></li>
          )}
          <li>{t('Wholesale rates', 'थोक के दाम')}</li>
        </ul>
      </div>
      <Collections categories={categories} />
      {brands.length > 0 && (
        <nav className="container brands-strip" aria-label={t('Browse by brand', 'ब्रांड के हिसाब से देखें')}>
          <span className="eyebrow">{t('Shop by brand', 'ब्रांड चुनें')}</span>
          {brands.map((brand) => <SiteLink key={brand} href={catalogueUrl('/catalogue/', { brand })}>{brand}</SiteLink>)}
        </nav>
      )}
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
      <BuyingGuide store={store} />
      <section className="section container story-preview" aria-labelledby="story-preview-heading" data-reveal>
        <Photo photo={shop.storefrontImage || shop.storyImage} tone="slate" variant="story" decorative={!shop.storefrontImage} />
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
      {!!quotes?.length && (
        <section className="container customer-quotes" aria-labelledby="customers-heading" data-reveal>
          <h2 id="customers-heading" className="eyebrow">{t('From our customers', 'हमारे ग्राहकों की राय')}</h2>
          <div>
            {quotes.map(({ name, quote, quoteHi }) => (
              <figure key={quote}>
                <blockquote>{t(quote, quoteHi)}</blockquote>
                {name && <figcaption>{name}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}
      <VisitInvitation store={store} />
    </>
  )
}
