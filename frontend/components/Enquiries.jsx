import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Check, ListChecks, Plus, X } from 'lucide-react'
import { localizeProduct, products, store } from '../catalogue.js'
import { productLink } from '../lib/contact.js'
import { useI18n } from '../lib/i18n.jsx'
import { SiteLink } from './SiteLink.jsx'
import { WhatsApp } from './WhatsApp.jsx'
import { Photo } from './Photo.jsx'
import { imageSizes } from '../lib/responsiveImages.js'

const Enquiries = createContext(null)
const storageKey = 'goyal-textiles:enquiries:v1'
const items = new Map(products.filter((item) => !item.sample).map((item) => [item.slug, item]))

function readSelection() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(saved)) return [...new Set(saved.filter((slug) => items.has(slug)))]
  } catch {
    // Browsing with storage disabled is supported.
  }
  return []
}

export function EnquiryProvider({ origin, children }) {
  const [selected, setSelected] = useState([])
  const dialog = useRef(null)
  const { pathname } = useLocation()
  const { t } = useI18n()
  useEffect(() => {
    if (dialog.current.open) dialog.current.close()
  }, [pathname])

  useEffect(() => {
    setSelected(readSelection())
    function sync(event) {
      if (!event.key || event.key === storageKey) setSelected(readSelection())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function update(slugs) {
    setSelected(slugs)
    try {
      if (slugs.length) localStorage.setItem(storageKey, JSON.stringify(slugs))
      else localStorage.removeItem(storageKey)
    } catch {
      // Keep the list in memory for this visit.
    }
  }
  function remove(slug) {
    update(selected.filter((value) => value !== slug))
  }
  function toggle(slug) {
    if (selected.includes(slug)) remove(slug)
    else if (items.has(slug)) update([...selected, slug])
  }
  return (
    <Enquiries.Provider value={{ selected, toggle, openList: () => dialog.current.showModal() }}>
      {children}
      <span className="visually-hidden" role="status">
        {t(`Items on your enquiry list: ${selected.length}`, `पूछताछ की सूची में ${selected.length} चीज़ें हैं`)}
      </span>
      <dialog ref={dialog} className="enquiry-dialog" aria-labelledby="enquiry-title"
        onClick={(event) => { if (event.target === dialog.current) dialog.current.close() }}>
        <EnquiryList origin={origin} selected={selected} remove={remove} clear={() => update([])} close={() => dialog.current.close()} />
      </dialog>
    </Enquiries.Provider>
  )
}

export function EnquiryButton({ onOpen }) {
  const { selected, openList } = useContext(Enquiries)
  const { t } = useI18n()
  const label = t('Enquiry list', 'पूछताछ की सूची')
  if (!store.whatsapp) return null
  return (
    <button type="button" className="icon-button enquiry-button" aria-haspopup="dialog"
      title={label} aria-label={`${label} (${selected.length})`} onClick={() => { onOpen?.(); openList() }}>
      <ListChecks size={21} strokeWidth={1.7} aria-hidden="true" />
      {selected.length > 0 && <span aria-hidden="true">{selected.length}</span>}
    </button>
  )
}

export function EnquiryToggle({ product }) {
  const { selected, toggle, openList } = useContext(Enquiries)
  const { t } = useI18n()
  if (!store.whatsapp || product.sample) return null
  const added = selected.includes(product.slug)
  const Icon = added ? Check : Plus
  return (
    <div className="enquiry-toggle">
      <button type="button" aria-pressed={added} onClick={() => toggle(product.slug)}
        aria-label={added
          ? t(`Added to enquiry list, remove ${product.name}`, `सूची में जोड़ दिया, ${product.name} हटाएँ`)
          : t(`Add to enquiry list, ${product.name}`, `सूची में जोड़ें, ${product.name}`)}>
        <Icon size={16} aria-hidden="true" />
        {added ? t('Added', 'जोड़ दिया') : t('Add to enquiry', 'सूची में जोड़ें')}
      </button>
      {added && <button type="button" className="view-list" onClick={openList} aria-haspopup="dialog">
        {t('View list', 'सूची देखें')}
      </button>}
    </div>
  )
}

function EnquiryList({ origin, selected, remove, clear, close }) {
  const { t, language } = useI18n()
  const list = selected.map((slug) => localizeProduct(items.get(slug), language))
  const message = [
    t(`Hello ${store.name}, please confirm stock and wholesale prices for these items.`,
      `नमस्ते ${store.name}, क्या ये चीज़ें अभी मिल सकती हैं? कृपया इनके थोक भाव भी बताएं।`),
    ...list.map((product, index) => `${index + 1}. ${product.name}\n${productLink(product, language, origin)}`),
  ].join('\n\n')
  return (
    <div className="enquiry-panel">
      <div className="enquiry-heading">
        <h2 id="enquiry-title">{t('Your enquiry list', 'आपकी पूछताछ की सूची')}</h2>
        <button type="button" className="icon-button" aria-label={t('Close', 'बंद करें')} onClick={close}><X size={21} /></button>
      </div>
      {list.length ? <>
        <p>{t('Review your selection, then send the list and product links in one WhatsApp message.', 'अपनी सूची देख लें। फिर सभी चीज़ों के लिंक एक ही WhatsApp संदेश में भेजें।')}</p>
        <ul>
          {list.map((product) => (
            <li key={product.slug}>
              <SiteLink href={product.url} onClick={close}>
                {product.image && <Photo photo={product.image} sizes={imageSizes.searchThumb} decorative />}
                {product.name}
              </SiteLink>
              <button type="button" className="icon-button" onClick={() => remove(product.slug)}
                aria-label={t(`Remove ${product.name}`, `${product.name} हटाएँ`)}><X size={17} /></button>
            </li>
          ))}
        </ul>
        <div className="button-row">
          <WhatsApp store={store} message={message}>{t('Open list in WhatsApp', 'WhatsApp में सूची खोलें')}</WhatsApp>
          <button type="button" className="text-link" onClick={clear}>{t('Clear list', 'सूची खाली करें')}</button>
        </div>
      </> : <>
        <p>{t('Add fabrics from the catalogue to ask about them together on WhatsApp.', 'एक साथ कई कपड़ों की जानकारी WhatsApp पर पूछने के लिए उन्हें कैटलॉग से अपनी सूची में जोड़ें।')}</p>
        <SiteLink className="button" href="/catalogue/" onClick={close}>{t('Browse catalogue', 'कैटलॉग देखें')}</SiteLink>
      </>}
    </div>
  )
}
