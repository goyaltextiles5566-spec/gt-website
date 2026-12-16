import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { EnquiryToggle } from './Enquiries.jsx'
import { SiteLink } from './SiteLink.jsx'
import { Photo } from './Photo.jsx'
import { percentage, rupees } from '../lib/format.jsx'
import { imageSizes } from '../lib/responsiveImages.js'
import { tones } from '../lib/constants.js'
import { localizeProduct, localizeSearchSuggestion } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

export function ProductPricing({ pricing, compact = false }) {
  const { t } = useI18n()
  if (!Number.isFinite(pricing?.wholesale)) return null

  const { wholesale, retailMrp } = pricing
  const savings = retailMrp > wholesale ? retailMrp - wholesale : 0
  const mrp = retailMrp != null && (
    <div className="price-secondary">
      <dt>{t('MRP', 'एमआरपी')}</dt>
      <dd className="retail-price num">{savings ? <s>{rupees.format(retailMrp)}</s> : rupees.format(retailMrp)}</dd>
    </div>
  )
  return (
    <div className={compact ? 'product-pricing product-pricing--compact' : 'product-pricing'}>
      <dl className="product-price-amounts">
        <div className="price-primary">
          <dt>{t('Price', 'दाम')}</dt>
          <dd className="wholesale-price num">{rupees.format(wholesale)}</dd>
        </div>
        {mrp}
      </dl>
      {!compact && savings > 0 && (
        <p className="price-off">
          <span><span className="num">{percentage.format(savings / retailMrp)}</span> {t('off', 'छूट')}</span>
          <span className="price-off-dot" aria-hidden="true" />
          <span>{t(`Save ${rupees.format(savings)}`, `${rupees.format(savings)} की बचत`)}</span>
        </p>
      )}
    </div>
  )
}

function CardPhoto({ product, rail }) {
  const { t } = useI18n()
  const { image, images, categorySlug, sample } = product
  const sizes = rail ? imageSizes.rail : categorySlug === 'gifting-boxes' ? imageSizes.boxCard : imageSizes.product
  const preview = images.find((photo) => photo.packagingRole === 'open') || images[1]
  const [requested, requestPreview] = useState(false)
  const [ready, setReady] = useState(false)
  return (
    <div className="product-card-image"
      onPointerEnter={(event) => { if (preview && event.pointerType === 'mouse') requestPreview(true) }}>
      <Photo photo={image} tone={tones[categorySlug] || 'slate'} variant="product" sizes={sizes} decorative />
      {requested && preview && (
        <div className="card-preview" data-ready={ready}>
          <Photo photo={preview} variant="product" sizes={sizes} decorative onSettled={(event) => setReady(event.currentTarget.naturalWidth > 0)} />
        </div>
      )}
      {sample && <span className="sample-label">{t('Sample only', 'सिर्फ़ नमूना')}</span>}
    </div>
  )
}

// Keep the comparison line short. The full shade names stay on the box page.
const cardShades = {
  'Light and cool shades': ['Cool tones', 'हल्के ठंडे रंग'],
  'Soft light shades': ['Soft tones', 'हल्के रंग'],
  'Light Grey': ['Grey', 'हल्का ग्रे'],
  'Dark Charcoal': ['Charcoal', 'गहरा ग्रे'],
  Dark: ['Dark suiting', 'गहरी सूटिंग'],
}

function GiftSummary({ product }) {
  const { language, t } = useI18n()
  const { shirtStyle, shirtShades, pantShades } = product
  const shortShade = (shade) => cardShades[shade]
    ? t(...cardShades[shade])
    : localizeSearchSuggestion(shade, language)
  const shirt = shortShade(shirtShades[0])
  const shirting = shirtShades.length > 1
    ? t(`${shirtShades.length} shirt shades`, `शर्ट के ${shirtShades.length} रंग`)
    : <>{shirt}{shirtStyle === 'checked' && <span className="check-description">{t(' checks', ' चेक')}</span>}</>
  const suiting = pantShades.length > 1
    ? t(`${pantShades.length} pant shades`, `पैंट के ${pantShades.length} रंग`)
    : pantShades[0] === 'Dark' && language === 'en'
      ? <>Dark<span className="suiting-description"> suiting</span></>
      : shortShade(pantShades[0])
  return (
    <p className="gift-summary">{shirting} · {suiting}</p>
  )
}

export function ProductCard({ product: sourceProduct, rail = false }) {
  const { language, t } = useI18n()
  const product = localizeProduct(sourceProduct, language)
  const { url, categorySlug, sample, category, brand, name, material, available, pricing } = product
  const isBox = categorySlug === 'gifting-boxes'
  const giftPair = isBox && brand && product.shirtStyle && product.shirtShades?.length && product.pantShades?.length
  return (
    <article className="product-card" data-gift-box={isBox || undefined} data-reveal>
      <SiteLink href={url}>
        <CardPhoto product={product} rail={rail} />
        <div className="product-card-copy">
          {giftPair ? (
            <>
              <h3><span aria-hidden="true">{[brand, product.range].filter(Boolean).join(' ')}</span><span className="visually-hidden">{name}</span></h3>
              <GiftSummary product={sourceProduct} />
            </>
          ) : (
            <>
              <p className="card-meta">{brand || category}</p>
              <h3>{name}</h3>
            </>
          )}
          {!giftPair && material && <div className="card-details">{material}</div>}
          <ProductPricing pricing={pricing} compact />
          {(!sample || !available) && <p className={`card-stock${available ? ' in-stock' : ''}`}>
            {available ? t('Available', 'उपलब्ध है') : t('Currently unavailable', 'अभी उपलब्ध नहीं है')}
          </p>}
        </div>
      </SiteLink>
      <EnquiryToggle product={product} />
    </article>
  )
}

export function ProductGrid({ products, className = '' }) {
  return <div className={`product-grid ${className}`}>{products.map((product) => <ProductCard key={product.url} product={product} />)}</div>
}

// Native scrolling keeps swipes, trackpads and keyboard focus in sync. The
// buttons jump by one card, even when the last card stops short of a full step.
export function ProductRail({ products }) {
  const { t } = useI18n()
  const row = useRef(null)
  const [edges, setEdges] = useState({ first: true, last: true })
  useEffect(() => {
    const list = row.current
    function measure() {
      const first = list.scrollLeft <= 1
      const last = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1
      setEdges((old) => old.first === first && old.last === last ? old : { first, last })
    }
    const observer = window.ResizeObserver && new ResizeObserver(measure)
    observer?.observe(list)
    measure()
    list.addEventListener('scroll', measure, { passive: true })
    return () => {
      observer?.disconnect()
      list.removeEventListener('scroll', measure)
    }
  }, [products.length])

  function step(direction) {
    const list = row.current
    const [first, second] = list.children
    if (!second) return
    const width = second.offsetLeft - first.offsetLeft
    const next = direction > 0 ? Math.floor((list.scrollLeft + 1) / width) + 1 : Math.ceil((list.scrollLeft - 1) / width) - 1
    list.scrollTo({ left: next * width })
  }

  return (
    <>
      <div className="product-grid product-rail" ref={row}>
        {products.map((product) => <ProductCard key={product.url} product={product} rail />)}
      </div>
      {products.length > 1 && (
        <div className="rail-tools">
          <span aria-hidden="true" />
          <button type="button" className="icon-button" disabled={edges.first} onClick={() => step(-1)}
            aria-label={t('Previous product', 'पिछला प्रोडक्ट')}><ChevronLeft size={20} aria-hidden="true" /></button>
          <button type="button" className="icon-button" disabled={edges.last} onClick={() => step(1)}
            aria-label={t('Next product', 'अगला प्रोडक्ट')}><ChevronRight size={20} aria-hidden="true" /></button>
        </div>
      )}
    </>
  )
}
