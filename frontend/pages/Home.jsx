import { MapPin } from 'lucide-react'
import { SiteLink } from '../components/SiteLink.jsx'
import { Photo } from '../components/Photo.jsx'
import { Collections } from '../components/Collections.jsx'
import { ProductGrid } from '../components/ProductCard.jsx'
import { FestivalInvitation, VisitInvitation } from '../components/Invitations.jsx'
import { HeroSlideshow } from '../components/HeroSlideshow.jsx'

export function Home({ store, categories, featured }) {
  const { familyTradeSince, firstMarket, shopOpened } = store.history
  const heroSlides = store.heroSlides ?? (store.heroImage ? [store.heroImage] : [])

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">The fabric shop</p>
            <h1 id="hero-title">A finer choice<br /><em>of fabric.</em></h1>
            <p className="hero-description">Discover fabrics for suits, pants, shirts and kurta pajama, plus gifting boxes, from our family-run shop{store.locality ? ` in ${store.locality}` : ''}.</p>
            <div className="button-row">
              <SiteLink className="button" href="/catalogue/">Browse catalogue</SiteLink>
              <SiteLink className="button button-outline" href="/visit/"><MapPin size={17} /> Plan your visit</SiteLink>
            </div>
          </div>
          <HeroSlideshow images={heroSlides} />
        </div>
      </section>
      <Collections categories={categories} />
      <FestivalInvitation />
      {!!featured.length && (
        <section className="featured section" aria-labelledby="featured-heading" data-reveal>
          <div className="container">
            <div className="section-head section-head--split">
              <h2 id="featured-heading">From the catalogue</h2>
              <SiteLink className="text-link" href="/catalogue/">Browse all fabrics</SiteLink>
            </div>
            <ProductGrid products={featured} />
          </div>
        </section>
      )}
      <section className="section container story-preview" aria-labelledby="story-preview-heading" data-reveal>
        <Photo photo={store.storyImage} tone="slate" variant="story" decorative />
        <div className="story-preview-copy">
          <p className="eyebrow">Our story</p>
          <h2 id="story-preview-heading">A family trade since {familyTradeSince}</h2>
          <p>Our family’s fabric business began in {firstMarket}. In {shopOpened}, {store.owner} and his brother opened {store.name} in {store.locality}.</p>
          <SiteLink className="text-link" href="/our-story/">Get to know the shop</SiteLink>
        </div>
      </section>
      <VisitInvitation store={store} />
    </>
  )
}
