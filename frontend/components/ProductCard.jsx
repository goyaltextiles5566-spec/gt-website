import { SiteLink } from './SiteLink.jsx'
import { Photo } from './Photo.jsx'
import { percentage, rupees } from '../lib/format.jsx'
import { tones } from '../lib/constants.js'
import { localizeProduct } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

export function ProductPricing({ pricing, compact = false }) {
  const { t } = useI18n()
  if (!pricing) return null

  const { wholesale, retailMrp } = pricing
  const difference = retailMrp - wholesale
  const discount = retailMrp > 0 ? difference / retailMrp : 0

  if (!compact) {
    return (
      <div className="product-pricing">
        <p className="price-label">{t('Wholesale price', 'थोक दाम')}</p>
        <p className="price-line">
          <span className="wholesale-price num">{rupees.format(wholesale)}</span>
          {retailMrp != null && (
            <span className="price-mrp">
              <span className="visually-hidden">{t('Retail MRP ', 'खुदरा एमआरपी ')}</span>
              <s className="num">{rupees.format(retailMrp)}</s>
            </span>
          )}
        </p>
        {discount > 0 && (
          <p className="price-off">
            <span><span className="num">{percentage.format(discount)}</span> {t('off', 'छूट')}</span>
            <span aria-hidden="true" className="price-off-dot" />
            <span>{t(<>Save <span className="num">{rupees.format(difference)}</span></>, <><span className="num">{rupees.format(difference)}</span> की बचत</>)}</span>
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="product-pricing product-pricing--compact">
      <dl className="product-price-amounts">
        <div className="price-primary">
          <dt>{t('Wholesale price', 'थोक दाम')}</dt>
          <dd className="wholesale-price num">{rupees.format(wholesale)}</dd>
        </div>
        {retailMrp != null && (
          <div className="price-secondary">
            <dt>{t('Retail MRP', 'खुदरा एमआरपी')}</dt>
            <dd className="retail-price num"><span className="retail-price-amount">{rupees.format(retailMrp)}</span></dd>
          </div>
        )}
      </dl>
    </div>
  )
}

export function ProductCard({ product }) {
  const { language, t } = useI18n()
  const { url, image, categorySlug, sample, category, name, material, available, pricing } = localizeProduct(product, language)
  return (
    <SiteLink className="product-card" href={url}>
      <div className={`product-card-image${image ? ' product-card-image--framed' : ''}`}>
        <Photo photo={image} tone={tones[categorySlug] || 'slate'} variant="product" decorative />
        {sample && <span className="sample-label">{t('Sample', 'नमूना')}</span>}
      </div>
      <div className="product-card-copy">
        <p className="card-meta">{category}</p>
        <h3>{name}</h3>
        {(material || !available) && (
          <div className="card-details">
            {material && <span>{material}</span>}
            {!available && <span className="unavailable">{t('Unavailable', 'उपलब्ध नहीं')}</span>}
          </div>
        )}
        <ProductPricing pricing={pricing} compact />
      </div>
    </SiteLink>
  )
}

export function ProductGrid({ products, className = '' }) {
  return <div className={`product-grid ${className}`}>{products.map((product) => <ProductCard key={product.url} product={product} />)}</div>
}
