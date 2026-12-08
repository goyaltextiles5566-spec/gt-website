import { SiteLink } from './SiteLink.jsx'
import { Photo } from './Photo.jsx'
import { tones } from '../lib/constants.js'

export function Collections({ categories, title = 'Explore the catalogue' }) {
  if (!categories.length) return null
  return (
    <section className="section container" aria-labelledby="collections-heading" data-reveal>
      <div className="section-head section-head--split">
        <div>
          <p className="eyebrow">The collections</p>
          <h2 id="collections-heading">{title}</h2>
        </div>
        <SiteLink className="text-link" href="/catalogue/">View the full catalogue</SiteLink>
      </div>
      <div className="collection-grid">
        {categories.map((category) => (
          <SiteLink className="collection-card" href={category.url} key={category.slug}>
            <Photo photo={category.image} tone={tones[category.slug] || 'slate'} variant="collection" decorative />
            <div className="collection-content">
              <h3>{category.name}</h3>
              <p>{category.description}</p>
            </div>
          </SiteLink>
        ))}
      </div>
    </section>
  )
}
