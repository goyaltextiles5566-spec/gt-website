import { X } from 'lucide-react'
import { localizeProduct, store } from '../catalogue.js'
import { productLink } from '../lib/contact.js'
import { useI18n } from '../lib/i18n.jsx'
import { SiteLink } from './SiteLink.jsx'
import { WhatsApp } from './WhatsApp.jsx'
import { Photo } from './Photo.jsx'
import { imageSizes } from '../lib/responsiveImages.js'
import { rupees } from '../lib/format.jsx'

function SelectionLabel({ product, list }) {
  const { t } = useI18n()
  const { brand, range, pricing } = product
  // Two boxes with the same brand and range need their full names to tell them apart.
  const compact = product.categorySlug === 'gifting-boxes' && brand && Number.isFinite(pricing?.wholesale)
    && !list.some((other) => other !== product && other.brand === brand && other.range === range)
  if (!compact) return product.name
  return (
    <>
      <span className="enquiry-full-name">{product.name}</span>
      <span className="enquiry-box">
        <span>{[brand, range].filter(Boolean).join(' ')}</span>
        <span className="enquiry-box-detail">{t('Fabric set', 'कपड़े का सेट')} · <strong className="num">{rupees.format(pricing.wholesale)}</strong></span>
      </span>
    </>
  )
}

export default function EnquiryList({ origin, products, remove, clear, close }) {
  const { t, language } = useI18n()
  const list = products.map((product) => localizeProduct(product, language))
  const message = [
    t(`Hello ${store.name}, I’m interested in these fabrics. Are they available?`,
      `नमस्ते ${store.name}, मुझे इन कपड़ों के बारे में जानकारी चाहिए। क्या ये अभी मिल सकते हैं?`),
    ...list.map((product, index) => `${index + 1}. ${product.name}\n${productLink(product, language, origin)}`),
  ].join('\n\n')
  return (
    <>
      {list.length ? <>
        <div className="enquiry-selection">
          <p>{t('Review your selection, then send the list and product links in one WhatsApp message.', 'अपनी सूची देख लें। फिर सभी चीज़ों के लिंक एक ही WhatsApp संदेश में भेजें।')}</p>
          <ul>
            {list.map((product) => (
              <li key={product.slug}>
                <SiteLink href={product.url} onClick={close} aria-label={product.name}>
                  {product.image && <Photo photo={product.image} sizes={imageSizes.searchThumb} decorative />}
                  <SelectionLabel product={product} list={list} />
                </SiteLink>
                <button type="button" className="icon-button" onClick={() => remove(product.slug)}
                  aria-label={t(`Remove ${product.name}`, `${product.name} हटाएँ`)}><X size={17} /></button>
              </li>
            ))}
          </ul>
        </div>
        <div className="button-row">
          <WhatsApp store={store} message={message}>
            <span className="enquiry-action">{t('Open list in WhatsApp', 'WhatsApp में सूची खोलें')}</span>
            <span className="enquiry-action-short" aria-hidden="true">WhatsApp</span>
          </WhatsApp>
          <button type="button" className="text-link" onClick={clear}>{t('Clear list', 'सूची खाली करें')}</button>
        </div>
      </> : <>
        <p>{t('Add fabrics from the catalogue to ask about them together on WhatsApp.', 'एक साथ कई कपड़ों की जानकारी WhatsApp पर पूछने के लिए उन्हें कैटलॉग से अपनी सूची में जोड़ें।')}</p>
        <SiteLink className="button" href="/catalogue/" onClick={close}>{t('Browse catalogue', 'कैटलॉग देखें')}</SiteLink>
      </>}
    </>
  )
}
