import { SiteLink } from './SiteLink.jsx'
import { Photo } from './Photo.jsx'
import { percentage, rupees } from '../lib/format.jsx'
import { tones } from '../lib/constants.js'

export function ProductPricing({ pricing, compact = false }) {
  if (!pricing) return null

  const { wholesale, retailMrp } = pricing
  const difference = retailMrp - wholesale
  const discount = retailMrp > 0 ? difference / retailMrp : 0

  if (!compact) {
    return (
      <div className="product-pricing">
        <p className="price-label">Wholesale price</p>
        <p className="price-line">
          <span className="wholesale-price num">{rupees.format(wholesale)}</span>
          {retailMrp != null && (
            <span className="price-mrp">
              <span className="visually-hidden">Retail MRP </span>
              <s className="num">{rupees.format(retailMrp)}</s>
            </span>
          )}
        </p>
        {discount > 0 && (
          <p className="price-off">
            <span className="num">{percentage.format(discount)} off</span>
            <span aria-hidden="true" className="price-off-dot" />
            <span>Save <span className="num">{rupees.format(difference)}</span></span>
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="product-pricing product-pricing--compact">
      <dl className="product-price-amounts">
        <div className="price-primary">
          <dt>Wholesale price</dt>
          <dd className="wholesale-price num">{rupees.format(wholesale)}</dd>
        </div>
        {retailMrp != null && (
          <div className="price-secondary">
            <dt>Retail MRP</dt>
            <dd className="retail-price num"><span className="retail-price-amount">{rupees.format(retailMrp)}</span></dd>
          </div>
        )}
      </dl>
    </div>
  )
}

export function ProductCard({ product }) {
  return (
    <SiteLink className="product-card" href={product.url}>
      <div className={`product-card-image${product.image ? ' product-card-image--framed' : ''}`}>
        <Photo photo={product.image} tone={tones[product.categorySlug] || 'slate'} variant="product" decorative />
        {product.sample && <span className="sample-label">Sample</span>}
      </div>
      <div className="product-card-copy">
        <p className="card-meta">{product.category}</p>
        <h3>{product.name}</h3>
        {(product.material || !product.available) && (
          <div className="card-details">
            {product.material && <span>{product.material}</span>}
            {!product.available && <span className="unavailable">Unavailable</span>}
          </div>
        )}
        <ProductPricing pricing={product.pricing} compact />
      </div>
    </SiteLink>
  )
}

export function ProductGrid({ products, className = '' }) {
  return <div className={`product-grid ${className}`}>{products.map((product) => <ProductCard key={product.url} product={product} />)}</div>
}
