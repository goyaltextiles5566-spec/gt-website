import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Check, ListChecks, ListPlus, X } from 'lucide-react'
import { products, store } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

const Enquiries = createContext(null)
const storageKey = 'goyal-textiles:enquiries:v1'
const hintKey = 'goyal-textiles:enquiry-hint'
let items
function findProduct(slug) {
  items ??= new Map(products.filter((item) => !item.sample).map((item) => [item.slug, item]))
  return items.get(slug)
}

function readSelection() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(saved)) return [...new Set(saved.filter(findProduct))]
  } catch {
    // Browsing with storage disabled is supported.
  }
  return []
}

export function EnquiryProvider({ origin, children }) {
  const [selected, setSelected] = useState([])
  const dialog = useRef(null)
  const [open, setOpen] = useState(false)
  const [List, setList] = useState(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [hint, setHint] = useState(false)
  const [hintFocused, setHintFocused] = useState(false)
  const hintSeen = useRef(false)
  const { pathname } = useLocation()
  const { t } = useI18n()
  useEffect(() => {
    if (dialog.current.open) dialog.current.close()
  }, [pathname])

  useEffect(() => {
    setSelected(readSelection())
    try { hintSeen.current = localStorage.getItem(hintKey) === '1' } catch { /* session only */ }
    function sync(event) {
      if (!event.key || event.key === storageKey) setSelected(readSelection())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  useEffect(() => {
    if (!hint || hintFocused) return
    const timer = window.setTimeout(() => setHint(false), 6000)
    return () => window.clearTimeout(timer)
  }, [hint, hintFocused])

  function loadList() {
    setLoadFailed(false)
    import('./EnquiryList.jsx').then((module) => setList(() => module.default))
      .catch(() => setLoadFailed(true))
  }

  function openList() {
    setHint(false)
    setOpen(true)
    if (!List) loadList()
    dialog.current.showModal()
  }

  function update(slugs) {
    if (!slugs.length) setHint(false)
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
    else if (findProduct(slug)) {
      update([...selected, slug])
      if (!hintSeen.current) {
        hintSeen.current = true
        setHint(true)
        try { localStorage.setItem(hintKey, '1') } catch { /* session only */ }
      }
    }
  }
  return (
    <Enquiries.Provider value={{ selected, toggle, openList }}>
      {children}
      <span className="visually-hidden" role="status">
        {t(`Items on your enquiry list: ${selected.length}`, `पूछताछ की सूची में ${selected.length} ${selected.length === 1 ? 'चीज़ है' : 'चीज़ें हैं'}`)}
      </span>
      {hint && selected.length > 0 && (
        <div className="enquiry-hint" role="status">
          <span>{t('Saved in Enquiries.', 'पूछताछ की सूची में जोड़ दिया।')}</span>
          <button type="button" onClick={openList} onFocus={() => setHintFocused(true)} onBlur={() => setHintFocused(false)}>
            {t('View list', 'सूची देखें')}
          </button>
        </div>
      )}
      <dialog ref={dialog} className="enquiry-dialog" aria-labelledby="enquiry-title"
        onClose={() => setOpen(false)} onClick={(event) => { if (event.target === dialog.current) dialog.current.close() }}>
        <div className="enquiry-panel">
          <div className="enquiry-heading">
            <h2 id="enquiry-title">{t('Your enquiry list', 'आपकी पूछताछ की सूची')}</h2>
            <button type="button" className="icon-button" aria-label={t('Close', 'बंद करें')} onClick={() => dialog.current.close()}><X size={21} /></button>
          </div>
          {open && (List ? <List origin={origin} products={selected.map(findProduct)} remove={remove}
            clear={() => update([])} close={() => dialog.current.close()} /> : loadFailed ? (
            <>
              <p role="alert">{t('Could not load your list.', 'सूची नहीं खुल पाई।')}</p>
              <button type="button" className="button" onClick={loadList}>{t('Try again', 'फिर कोशिश करें')}</button>
            </>
          ) : <p role="status">{t('Loading your list…', 'सूची खुल रही है…')}</p>)}
        </div>
      </dialog>
    </Enquiries.Provider>
  )
}

export function EnquiryButton({ inMenu = false, onOpen }) {
  const { selected, openList } = useContext(Enquiries)
  const { t } = useI18n()
  const label = t('Enquiries', 'पूछताछ')
  if (!store.whatsapp || (inMenu && !selected.length)) return null
  return (
    <button type="button" className="icon-button enquiry-button" aria-haspopup="dialog"
      title={label} aria-label={`${label} (${selected.length})`} onClick={() => { onOpen?.(); openList() }}>
      <ListChecks size={21} strokeWidth={1.7} aria-hidden="true" />
      <span className="enquiry-label">{label}</span>
      {selected.length > 0 && <span className="enquiry-count" aria-hidden="true">{selected.length}</span>}
    </button>
  )
}

export function EnquiryToggle({ product }) {
  const { selected, toggle, openList } = useContext(Enquiries)
  const { t } = useI18n()
  if (!store.whatsapp || product.sample) return null
  const added = selected.includes(product.slug)
  const Icon = added ? Check : ListPlus
  return (
    <div className="enquiry-toggle">
      <button type="button" aria-pressed={added} onClick={() => toggle(product.slug)}
        aria-label={added
          ? t(`Added to enquiry list, remove ${product.name}`, `सूची में जोड़ दिया, ${product.name} हटाएँ`)
          : t(`Add to enquiry list, ${product.name}`, `सूची में जोड़ें, ${product.name}`)}>
        <Icon size={20} aria-hidden="true" />
        <span>{added ? t('Added', 'जोड़ दिया') : t('Add to enquiry', 'सूची में जोड़ें')}</span>
      </button>
      {added && <button type="button" className="view-list" onClick={openList} aria-haspopup="dialog">
        {t('View list', 'सूची देखें')}
      </button>}
    </div>
  )
}
