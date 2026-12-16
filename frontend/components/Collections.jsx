import { ArrowUpRight } from 'lucide-react'
import { SiteLink } from './SiteLink.jsx'
import { imageSizes } from '../lib/responsiveImages.js'
import { Photo } from './Photo.jsx'
import { tones } from '../lib/constants.js'
import { localizeCategory } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

export function Collections({ categories, title, festivalImage }) {
  const { language, t } = useI18n()
  if (!categories.length) return null
  return (
    <section className="section container" aria-labelledby="collections-heading" data-reveal>
      <div className="section-head section-head--split">
        <h2 id="collections-heading">{title ?? t('Collections', 'कलेक्शन')}</h2>
        <SiteLink className="text-link" href="/catalogue/">{t('Full catalogue', 'पूरा कैटलॉग देखें')}</SiteLink>
      </div>
      <div className="collection-grid">
        {categories.map((category, index) => {
          const { url, slug, image, name, description } = localizeCategory(category, language)
          return (
            <SiteLink className="collection-card" href={url} key={slug} data-reveal>
              <Photo photo={image} tone={tones[slug] || 'slate'} variant="collection" decorative
                sizes={festivalImage ? imageSizes.collection : index === categories.length - 1 ? imageSizes.collectionWide : index < 2 ? imageSizes.collectionFeature : imageSizes.collection} />
              <div className="collection-content">
                <h3>{name}</h3>
                <ArrowUpRight size={21} aria-hidden="true" />
                <span className="visually-hidden">{description}</span>
              </div>
            </SiteLink>
          )
        })}
        {festivalImage && (
          <SiteLink className="collection-card" href="/festivals/" data-reveal>
            <Photo photo={festivalImage} variant="collection" decorative />
            <div className="collection-content">
              <h3>{t('Festivals', 'त्योहार')}</h3>
              <ArrowUpRight size={21} aria-hidden="true" />
            </div>
          </SiteLink>
        )}
      </div>
    </section>
  )
}
