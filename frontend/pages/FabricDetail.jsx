import { useState } from 'react'
import { MapPin, Phone, Check } from 'lucide-react'
import { SiteLink } from '../components/SiteLink.jsx'
import { FabricNote } from '../components/FabricNote.jsx'
import { WhatsApp } from '../components/WhatsApp.jsx'
import { ProductGrid, ProductPricing } from '../components/ProductCard.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { ProductGallery } from '../components/ProductGallery.jsx'
import { FabricMeasurements } from '../components/FabricMeasurements.jsx'
import { Num } from '../lib/format.jsx'
import { tones } from '../lib/constants.js'

export function FabricDetail({ store, product, related }) {
  const [colour, setColour] = useState('')
  const specs = Object.entries(product.specs)
  const callForDetails = !product.sample && product.phoneEnquiry && store.phone
  const hasWhatsApp = !product.sample && store.whatsapp
  const message = `Hello ${store.name}, I’d like to ask about ${product.name}${colour ? ` in ${colour}` : ''}. Could you share current availability and wholesale pricing?`
  return (
    <>
      <div className="container product-page">
        <Breadcrumb><SiteLink href="/catalogue/">Catalogue</SiteLink><span aria-hidden="true">/</span><SiteLink href={product.categoryUrl}>{product.category}</SiteLink><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span></Breadcrumb>
        <div className="product-layout">
          <ProductGallery key={product.slug} images={product.images} note={product.imageNote} tone={tones[product.categorySlug] || 'slate'} />
          <div className="product-details">
            <p className="eyebrow">{product.category}</p>
            <h1>{product.name}</h1>
            <div className="product-status">
              {product.sample && <span className="sample-label sample-label--inline">Sample listing</span>}
              <span className={`status ${product.available ? 'status--available' : ''}`}>
                {product.available && <Check size={15} strokeWidth={2.4} aria-hidden="true" />}
                {product.sample ? 'Example status: ' : ''}{product.available ? 'Available' : 'Currently unavailable'}
              </span>
              {product.brand && <span className="product-brand">by {product.brand}</span>}
              <p className="product-fabric-note"><FabricNote /></p>
            </div>
            <ProductPricing pricing={product.pricing} />
            {(product.measurements.length > 0 || product.boxContentsNote) && (
              <div className="fabric-measurements">
                <FabricMeasurements measurements={product.measurements} />
                {product.boxContentsNote && <p className="box-contents-note"><FabricNote text={product.boxContentsNote} /></p>}
              </div>
            )}
            <p className="product-description">{product.description}</p>
            {(product.colourDescription || product.colours.length > 0) && (
              <div className="colour-options">
                <h2>Colours</h2>
                {product.colourDescription && <p className="product-description">{product.colourDescription}</p>}
                {product.colours.length > 0 && (
                  <div className="colour-list">
                    {product.colours.map((option) => (
                      <button type="button" key={option.name} aria-pressed={option.name === colour}
                        onClick={() => setColour(option.name === colour ? '' : option.name)}>
                        {option.swatch && <span className="swatch" style={{ backgroundColor: option.swatch }} aria-hidden="true" />}
                        {option.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {!!specs.length && (
              <div className="specifications">
                <h2>Product details</h2>
                <dl>{specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd><Num>{value}</Num></dd></div>)}</dl>
              </div>
            )}
            <div className="fabric-enquiry">
              <p>{callForDetails ? 'Call to confirm current colour combinations, stock and wholesale details.' :
                product.sample ? 'This is an example of a catalogue listing.' : 'Ask about wholesale rates, current stock and bulk orders.'}</p>
              <div className="button-row">
                {callForDetails && <SiteLink className="button" href={`tel:${store.phone}`}><Phone size={17} aria-hidden="true" /> Call for details</SiteLink>}
                {hasWhatsApp && <WhatsApp store={store} message={message} className={callForDetails ? 'button button-outline' : 'button'} />}
                <SiteLink className={`button${callForDetails || hasWhatsApp ? ' button-outline' : ''}`} href="/visit/"><MapPin size={17} /> Visit the shop</SiteLink>
              </div>
              {!store.whatsapp && !product.sample && <p className="contact-note">WhatsApp enquiries will be available once the shop’s number is added.</p>}
            </div>
          </div>
        </div>
      </div>
      {!!related.length && (
        <section className="section featured" aria-labelledby="related-heading" data-reveal>
          <div className="container">
            <div className="section-head section-head--split">
              <h2 id="related-heading">More {product.category.toLowerCase()}</h2>
              <SiteLink className="text-link" href={product.categoryUrl}>View collection</SiteLink>
            </div>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  )
}
