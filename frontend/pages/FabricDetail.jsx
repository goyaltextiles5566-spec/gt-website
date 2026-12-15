import { useOutletContext } from 'react-router-dom'
import { EnquiryToggle } from '../components/Enquiries.jsx'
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
import { localizeProduct } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

export function FabricDetail({ store, product: sourceProduct, related }) {
  const { language, t } = useI18n()
  const { colourIndex, setColourIndex, message } = useOutletContext()
  const product = localizeProduct(sourceProduct, language)
  const specs = Object.entries(product.specs)
  return (
    <>
      <div className="container product-page">
        <Breadcrumb><SiteLink href="/catalogue/">{t('Catalogue', 'कैटलॉग')}</SiteLink><span aria-hidden="true">/</span><SiteLink href={product.categoryUrl}>{product.category}</SiteLink><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span></Breadcrumb>
        <div className="product-layout">
          <div className="product-details">
            <p className="eyebrow">{product.category}</p>
            <h1>{product.name}</h1>
            <div className="product-status">
              {product.sample && <span className="sample-label sample-label--inline">{t('Sample listing', 'नमूना')}</span>}
              <span className={`status ${product.available ? 'status--available' : ''}`}>
                {product.available && <Check size={15} strokeWidth={2.4} aria-hidden="true" />}
                {product.sample && t('Example status: ', 'उदाहरण के लिए: ')}
                {product.available ? t('Available', 'उपलब्ध है') : t('Currently unavailable', 'अभी उपलब्ध नहीं है')}
              </span>
              {product.brand && <span className="product-brand">{t(`by ${product.brand}`, `ब्रांड ${product.brand}`)}</span>}
              <p className="product-fabric-note"><FabricNote /></p>
            </div>
            <ProductPricing pricing={product.pricing} />
            <div className="product-actions">
              {!product.sample && <WhatsApp store={store} message={message}>WhatsApp</WhatsApp>}
              {!product.sample && store.phone && <a className="button button-outline" href={`tel:${store.phone}`}><Phone size={16} aria-hidden="true" />{t('Call', 'फ़ोन करें')}</a>}
              <SiteLink className="button button-outline" href="/visit/"><MapPin size={16} aria-hidden="true" />{t('Visit', 'दुकान आएँ')}</SiteLink>
            </div>
            <EnquiryToggle product={product} />
          </div>
          <ProductGallery key={product.slug} images={product.images} note={product.imageNote} tone={tones[product.categorySlug] || 'slate'} />
          <div className="product-information">
            {(product.measurements.length > 0 || product.boxContentsNote) && (
              <div className="fabric-measurements">
                <FabricMeasurements measurements={product.measurements} />
                {product.boxContentsNote && <p className="box-contents-note"><FabricNote text={product.boxContentsNote} /></p>}
              </div>
            )}
            <p className="buying-note">{product.sample
              ? t('This is an example of a catalogue listing.', 'यह कैटलॉग में दिखाया गया एक नमूना है।')
              : t('For personal or bulk orders, ask us about stock, minimum quantity, GST invoices and delivery.',
                'अपने लिए लें या थोक में, हमसे पूछें कि कितना स्टॉक है और कम से कम कितना लेना होगा। GST बिल और डिलीवरी की जानकारी भी ले लें।')}</p>
            <p className="product-description">{product.description}</p>
            {(product.colourDescription || product.colours.length > 0) && (
              <div className="colour-options">
                <h2>{t('Colours', 'रंग')}</h2>
                {product.colourDescription && <p className="product-description">{product.colourDescription}</p>}
                {product.colours.length > 0 && (
                  <div className="colour-list">
                    {sourceProduct.colours.map((option, index) => (
                      <button type="button" key={option.name} aria-pressed={index === colourIndex}
                        onClick={() => setColourIndex(index === colourIndex ? -1 : index)}>
                        {option.swatch && <span className="swatch" style={{ backgroundColor: option.swatch }} aria-hidden="true" />}
                        {product.colours[index].name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {!!specs.length && (
              <div className="specifications">
                <h2>{t('Product details', 'कपड़े की जानकारी')}</h2>
                <dl>{specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd><Num>{value}</Num></dd></div>)}</dl>
              </div>
            )}
          </div>
        </div>
      </div>
      {!!related.length && (
        <section className="section featured" aria-labelledby="related-heading" data-reveal>
          <div className="container">
            <div className="section-head section-head--split">
              <h2 id="related-heading">{t(`More ${product.category.toLowerCase()}`, `और ${product.category}`)}</h2>
              <SiteLink className="text-link" href={product.categoryUrl}>{t('View collection', 'कलेक्शन देखें')}</SiteLink>
            </div>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  )
}
