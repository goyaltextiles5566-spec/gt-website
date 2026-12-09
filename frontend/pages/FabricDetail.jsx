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
import { localizeProduct } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

export function FabricDetail({ store, product: sourceProduct, related }) {
  const { language, t } = useI18n()
  const [colour, setColour] = useState('')
  const product = localizeProduct(sourceProduct, language)
  const specs = Object.entries(product.specs)
  const callForDetails = !product.sample && product.phoneEnquiry && store.phone
  const hasWhatsApp = !product.sample && store.whatsapp
  const colourIndex = sourceProduct.colours.findIndex((option) => option.name === colour)
  const chosenColour = product.colours[colourIndex]?.name
  const message = t(
    `Hello ${store.name}, I’d like to ask about ${product.name}${chosenColour ? ` in ${chosenColour}` : ''}. Could you share current availability and wholesale pricing?`,
    `नमस्ते ${store.name}, मुझे ${product.name}${chosenColour ? ` (${chosenColour} रंग)` : ''} के बारे में पूछना है। क्या आप बता सकते हैं कि यह अभी उपलब्ध है और इसका थोक भाव क्या है?`,
  )
  return (
    <>
      <div className="container product-page">
        <Breadcrumb><SiteLink href="/catalogue/">{t('Catalogue', 'कैटलॉग')}</SiteLink><span aria-hidden="true">/</span><SiteLink href={product.categoryUrl}>{product.category}</SiteLink><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span></Breadcrumb>
        <div className="product-layout">
          <ProductGallery key={product.slug} images={product.images} note={product.imageNote} tone={tones[product.categorySlug] || 'slate'} />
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
            {(product.measurements.length > 0 || product.boxContentsNote) && (
              <div className="fabric-measurements">
                <FabricMeasurements measurements={product.measurements} />
                {product.boxContentsNote && <p className="box-contents-note"><FabricNote text={product.boxContentsNote} /></p>}
              </div>
            )}
            <p className="product-description">{product.description}</p>
            {(product.colourDescription || product.colours.length > 0) && (
              <div className="colour-options">
                <h2>{t('Colours', 'रंग')}</h2>
                {product.colourDescription && <p className="product-description">{product.colourDescription}</p>}
                {product.colours.length > 0 && (
                  <div className="colour-list">
                    {sourceProduct.colours.map((option, index) => (
                      <button type="button" key={option.name} aria-pressed={option.name === colour}
                        onClick={() => setColour(option.name === colour ? '' : option.name)}>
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
            <div className="fabric-enquiry">
              <p>{callForDetails
                ? t('Call to confirm current colour combinations, stock and wholesale details.', 'अभी कौन-से रंग साथ मिलते हैं, कितना स्टॉक है और थोक भाव क्या है, यह जानने के लिए फ़ोन करें।')
                : product.sample
                  ? t('This is an example of a catalogue listing.', 'यह कैटलॉग में दिखाया गया एक नमूना है।')
                  : t('Ask about wholesale rates, current stock and bulk orders.', 'थोक भाव, मौजूदा स्टॉक और बड़े ऑर्डर के बारे में पूछें।')}</p>
              <div className="button-row">
                {callForDetails && <SiteLink className="button" href={`tel:${store.phone}`}><Phone size={17} aria-hidden="true" /> {t('Call for details', 'जानकारी के लिए फ़ोन करें')}</SiteLink>}
                {hasWhatsApp && <WhatsApp store={store} message={message} className={callForDetails ? 'button button-outline' : 'button'} />}
                <SiteLink className={`button${callForDetails || hasWhatsApp ? ' button-outline' : ''}`} href="/visit/"><MapPin size={17} /> {t('Visit the shop', 'दुकान पर आएँ')}</SiteLink>
              </div>
              {!store.whatsapp && !product.sample && <p className="contact-note">{t('WhatsApp enquiries will be available once the shop’s number is added.', 'दुकान का नंबर जुड़ने के बाद आप WhatsApp पर पूछताछ कर सकेंगे।')}</p>}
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
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  )
}
