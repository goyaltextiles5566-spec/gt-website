import { useOutletContext } from 'react-router-dom'
import { ArrowLeft, Check, Info, Ruler } from 'lucide-react'
import { EnquiryToggle } from '../components/Enquiries.jsx'
import { SiteLink } from '../components/SiteLink.jsx'
import { BoxContents } from '../components/BoxContents.jsx'
import { FabricNote } from '../components/FabricNote.jsx'
import { WhatsApp } from '../components/WhatsApp.jsx'
import { ProductRail, ProductPricing } from '../components/ProductCard.jsx'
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
  const isBox = product.categorySlug === 'gifting-boxes'
  const hasBoxContents = isBox && (product.shirtShades?.length || product.pantShades?.length) > 0
  const measurementTarget = hasBoxContents ? 'box-contents-heading' : 'fabric-measurements-heading'

  function showMeasurements() {
    const target = document.getElementById(measurementTarget)
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return (
    <>
      <div className="container product-page">
        <Breadcrumb>
          <SiteLink href="/catalogue/">{t('Catalogue', 'कैटलॉग')}</SiteLink><span aria-hidden="true">/</span>
          <SiteLink href={product.categoryUrl}>{product.category}</SiteLink><span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </Breadcrumb>
        <div className="product-shortcuts">
          <SiteLink href={product.categoryUrl} className="product-back">
            <ArrowLeft size={18} aria-hidden="true" />{product.category}
          </SiteLink>
          {product.measurements.length > 0 && (
            <button type="button" onClick={showMeasurements} aria-controls={measurementTarget}>
              <Ruler size={17} aria-hidden="true" />
              {t('Measurements', 'नाप देखें')}
            </button>
          )}
        </div>
        <div className="product-layout" key={product.slug}>
          <ProductGallery images={product.images} showColourNote={isBox} tone={tones[product.categorySlug] || 'slate'} />
          <div className="product-copy">
            <div className="product-details">
              <p className="eyebrow">{product.category}</p>
              <h1>{product.name}</h1>
              <div className="product-status">
                {product.sample && <span className="sample-label sample-label--inline">{t('Sample only', 'सिर्फ़ नमूना')}</span>}
                <span className={`status ${product.available ? 'status--available' : ''}`}>
                  {product.available && <Check size={15} strokeWidth={2.4} aria-hidden="true" />}
                  {product.available ? t('Available', 'उपलब्ध है') : t('Currently unavailable', 'अभी उपलब्ध नहीं है')}
                </span>
                {product.brand && !product.name.includes(product.brand) && <span className="product-brand">{t(`by ${product.brand}`, `ब्रांड ${product.brand}`)}</span>}
                {product.width && (
                  <span className="fabric-width">
                    <Ruler size={16} aria-hidden="true" />
                    {t('Width', 'चौड़ाई')} <strong><Num>{product.width}</Num></strong>
                  </span>
                )}
              </div>
              <div className="product-offer">
                <ProductPricing pricing={product.pricing} />
                {!product.sample && store.whatsapp && (
                  <div className="product-actions">
                    <WhatsApp store={store} message={message} />
                    <EnquiryToggle product={product} />
                  </div>
                )}
              </div>
            </div>
            <div className="product-information">
              {hasBoxContents && <BoxContents product={product} sourceProduct={sourceProduct} />}
              {isBox && !hasBoxContents && product.boxContentsNote && (
                <p className="box-contents-note"><FabricNote text={product.boxContentsNote} /></p>
              )}
              {!isBox && product.description && <p className="product-description">{product.description}</p>}
              {!isBox && product.colours.length > 0 && (
                <div className="colour-options">
                  <h2>{t('Colours', 'रंग')}</h2>
                  <div className="colour-list">
                    {sourceProduct.colours.map((option, index) => (
                      <button type="button" key={option.name} aria-pressed={index === colourIndex}
                        onClick={() => setColourIndex(index === colourIndex ? -1 : index)}>
                        {option.swatch && <span className="swatch" style={{ backgroundColor: option.swatch }} aria-hidden="true" />}
                        {product.colours[index].name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {!hasBoxContents && product.measurements.length > 0 && (
                <FabricMeasurements measurements={product.measurements} />
              )}
              {specs.length > 0 && (
                <div className="specifications">
                  <dl>{specs.map(([label, value]) => (
                    <div key={label} className={label === t('Width', 'चौड़ाई') ? 'width-spec' : undefined}>
                      <dt>{label}</dt><dd><Num>{value}</Num></dd>
                    </div>
                  ))}</dl>
                </div>
              )}
              {product.images.length > 0 && (
                <p className="fabric-reference">
                  <Info size={17} aria-hidden="true" />
                  {t('Fabric photos and colours are for reference only. Actual designs and shades may vary.',
                    'कपड़े की तस्वीरें और रंग सिर्फ़ उदाहरण के लिए हैं। असली डिज़ाइन और रंग थोड़े अलग हो सकते हैं।')}
                </p>
              )}
            </div>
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
            <ProductRail products={related} />
          </div>
        </section>
      )}
    </>
  )
}
