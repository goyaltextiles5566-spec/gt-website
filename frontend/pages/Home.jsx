import { ArrowRight } from 'lucide-react'
import { SiteLink } from '../components/SiteLink.jsx'
import { Photo } from '../components/Photo.jsx'
import { Collections } from '../components/Collections.jsx'
import { ProductRail } from '../components/ProductCard.jsx'
import { VisitInvitation } from '../components/Invitations.jsx'
import { HeroSlideshow } from '../components/HeroSlideshow.jsx'
import { catalogueUrl, localizeStore, products } from '../catalogue.js'
import { HoursRange } from '../components/OpeningHours.jsx'
import { useI18n } from '../lib/i18n.jsx'

const brands = [...new Set(products.filter((p) => !p.sample && p.brand).map((p) => p.brand))].sort()

function StoryPreview({ shop }) {
  const { t } = useI18n()
  const { familyTradeSince, firstMarket, shopOpened } = shop.history
  const photo = shop.ownerImage || shop.storyImage

  return (
    <section className="container section story-preview home-story" aria-labelledby="home-story-heading" data-reveal>
      <div className="story-preview-copy">
        <p className="eyebrow">{t('Our story', 'हमारी कहानी')}</p>
        <h2 id="home-story-heading">{t('The fabric trade is in our blood', 'कपड़े का कारोबार हमारे खून में है')}</h2>
      </div>
      {photo && <Photo photo={photo} tone="slate" variant="story" />}
      <ol className="story-milestones">
        <li>
          <time dateTime={String(familyTradeSince)}>{familyTradeSince}</time>
          <p>{t(
            `My father started selling fabric in ${firstMarket}. I learned the trade by watching him.`,
            `पिताजी ने ${firstMarket} में कपड़े का काम शुरू किया। मैंने उन्हें देखकर ही यह काम सीखा।`,
          )}</p>
        </li>
        <li>
          <time dateTime={String(shopOpened)}>{shopOpened}</time>
          <p>{t(
            `My brother and I opened ${shop.name} in ${shop.locality}. I still run the shop today.`,
            `मेरे भाई और मैंने ${shop.locality} में ${shop.name} की दुकान खोली। आज भी मैं यही दुकान संभालता हूँ।`,
          )}</p>
        </li>
      </ol>
      <SiteLink className="text-link story-link" href="/our-story/">
        {t('Read our full story', 'हमारी पूरी कहानी पढ़ें')} <ArrowRight size={18} aria-hidden="true" />
      </SiteLink>
    </section>
  )
}

export function Home({ store, categories, featured }) {
  const { language, t } = useI18n()
  const shop = localizeStore(store, language)
  const { shopOpened } = shop.history
  const highlights = products.filter((item) => !item.sample && item.image).slice(0, 4)
  const row = highlights.length ? highlights : featured
  const heroSlides = shop.heroSlides ?? (shop.heroImage ? [shop.heroImage] : [])
  const quotes = shop.customerQuotes?.filter(({ approved, quote, quoteHi }) => approved === true && quote && quoteHi)

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">
              <span>{shop.locality}{t(', Delhi', ', दिल्ली')}</span>
              <span className="hero-since">{t(`Since ${shopOpened}`, `${shopOpened} से`)}</span>
            </p>
            <h1 id="hero-title">{t('Suiting, shirting', 'सूट, शर्ट और')} <em>{t('& kurta cloth.', 'कुर्ते का कपड़ा।')}</em></h1>
            <p className="hero-description">{t(
              'Choose fabric for one outfit or order in bulk.',
              'एक शर्ट के लिए कपड़ा लें या थोक में खरीदें।',
            )}</p>
            <div className="button-row">
              <SiteLink className="button" href="/catalogue/">
                {t('Browse catalogue', 'कैटलॉग देखें')} <ArrowRight size={18} aria-hidden="true" />
              </SiteLink>
            </div>
          </div>
          <HeroSlideshow images={heroSlides} />
        </div>
      </section>
      <div className="trust-strip">
        <ul className="container">
          <li>{t('Wholesale & retail', 'थोक और खुदरा')}</li>
          <li>{t('No minimum order', 'जितना चाहें, उतना लें')}</li>
          <li className="trust-location">{t(`In ${shop.locality} since ${shopOpened}`, `${shopOpened} से ${shop.locality} में`)}</li>
          {shop.hours?.length === 1 && shop.hours[0].days.length === 7 && (
            <li className="trust-hours"><SiteLink href="/visit/">{t('Open daily ', 'रोज़ ')}<HoursRange {...shop.hours[0]} /></SiteLink></li>
          )}
        </ul>
      </div>
      <Collections categories={categories} festivalImage={shop.festivalImage} />
      {brands.length > 0 && (
        <nav className="container brands-strip" aria-label={t('Browse by brand', 'ब्रांड के हिसाब से देखें')}>
          {brands.map((brand) => <SiteLink key={brand} href={catalogueUrl('/catalogue/', { brand })}>{brand}</SiteLink>)}
        </nav>
      )}
      {!!row.length && (
        <section className="featured home-featured section" aria-labelledby="featured-heading" data-reveal>
          <div className="container">
            <div className="section-head section-head--split">
              <h2 id="featured-heading">{t('Featured', 'खास कलेक्शन')}</h2>
              <SiteLink className="text-link" href="/catalogue/">{t('All fabrics', 'सभी कपड़े देखें')}</SiteLink>
            </div>
            <ProductRail products={row} />
          </div>
        </section>
      )}
      <StoryPreview shop={shop} />
      {!!quotes?.length && (
        <section className="container customer-quotes" aria-labelledby="customers-heading" data-reveal>
          <h2 id="customers-heading">{t('From our customers', 'हमारे ग्राहकों की राय')}</h2>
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
