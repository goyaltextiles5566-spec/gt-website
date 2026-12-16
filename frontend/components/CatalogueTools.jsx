import { useRef, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { emptyFilters, localizeSearchSuggestion } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

function sortLabels(t) {
  return {
    '': t('Recommended', 'हमारी पसंद'),
    'price-asc': t('Price, low to high', 'कीमत, कम से ज़्यादा'),
    'price-desc': t('Price, high to low', 'कीमत, ज़्यादा से कम'),
    available: t('Available first', 'पहले जो उपलब्ध हैं'),
    brand: t('Brand name', 'ब्रांड का नाम'),
    colour: t('Colour name', 'रंग का नाम'),
  }
}

function SortOrder({ value, onChange }) {
  const { t } = useI18n()
  return (
    <label className="catalogue-sort">
      <span>{t('Sort by', 'क्रम चुनें')}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {Object.entries(sortLabels(t)).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
    </label>
  )
}

function FilterDialog({ filters, selectedCount, onChange, items, occasions }) {
  const { t } = useI18n()
  const dialog = useRef(null)
  const [Fields, setFields] = useState(null)
  const [failed, setFailed] = useState(false)
  const close = () => dialog.current.close()

  async function loadFields() {
    setFailed(false)
    try {
      const module = await import('./CatalogueFilters.jsx')
      if (dialog.current?.open) setFields(() => module.default)
    } catch {
      if (dialog.current?.open) setFailed(true)
    }
  }

  function open() {
    dialog.current.showModal()
    loadFields()
  }

  return (
    <>
      <button type="button" className="button button-small button-outline catalogue-filter-toggle"
        aria-haspopup="dialog" aria-controls="catalogue-filter-dialog" onClick={open}
        data-active={Boolean(selectedCount || filters.sort) || undefined}>
        <SlidersHorizontal size={17} aria-hidden="true" />
        <span>{t('Filters', 'फ़िल्टर')}<span className="catalogue-mobile-sort">{t(' & sort', ' और क्रम')}</span></span>
        {selectedCount > 0 && <span className="catalogue-filter-count">{selectedCount}</span>}
      </button>
      <dialog className="catalogue-filter-dialog" ref={dialog} id="catalogue-filter-dialog"
        aria-labelledby="catalogue-filter-title" onClose={() => setFields(null)} onKeyDown={(event) => event.stopPropagation()}
        onClick={(event) => { if (event.target === event.currentTarget) close() }}>
        <div className="catalogue-dialog-heading">
          <h2 id="catalogue-filter-title">{t('Filters & sorting', 'फ़िल्टर और क्रम')}</h2>
          <button className="icon-button" type="button" onClick={close} aria-label={t('Close filters', 'फ़िल्टर बंद करें')}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {Fields ? (
          <Fields filters={filters} items={items} onChange={onChange} close={close} SortOrder={SortOrder} occasions={occasions} />
        ) : failed ? (
          <div className="catalogue-filter-message" role="alert">
            <p>{t('Could not load filters.', 'फ़िल्टर नहीं खुल पाए।')}</p>
            <button type="button" className="button button-outline" onClick={loadFields}>{t('Try again', 'फिर कोशिश करें')}</button>
          </div>
        ) : <p className="catalogue-filter-message" role="status">{t('Loading filters…', 'फ़िल्टर खुल रहे हैं…')}</p>}
      </dialog>
    </>
  )
}

export function CatalogueTools({ items, filters, onChange, onSubmit, children }) {
  const { language, t } = useI18n()
  const occasions = [
    ['wedding', t('Wedding', 'शादी')],
    ['office', t('Office', 'ऑफ़िस')],
    ['festive', t('Festive', 'त्योहार')],
    ['gifting', t('Gifting', 'उपहार')],
  ]
  const active = [
    [filters.brand, { brand: '' }],
    [localizeSearchSuggestion(filters.colour, language), { colour: '' }],
    [filters.minPrice && t('From ₹' + filters.minPrice, '₹' + filters.minPrice + ' से'), { minPrice: '' }],
    [filters.maxPrice && t('Up to ₹' + filters.maxPrice, '₹' + filters.maxPrice + ' तक'), { maxPrice: '' }],
    [filters.availability && (filters.availability === 'available'
      ? t('Available', 'उपलब्ध') : t('Currently unavailable', 'अभी उपलब्ध नहीं')), { availability: '' }],
  ].filter(([label]) => label)
  // On phones the occasion buttons and sort menu live inside the sheet.
  const chips = [...active]
  const occasion = occasions.find(([key]) => key === filters.occasion)
  if (occasion) chips.push([occasion[1], { occasion: '' }])
  const selectedCount = chips.length
  if (filters.sort) chips.push([sortLabels(t)[filters.sort], { sort: '' }])
  return (
    <>
      <div className="catalogue-tools">
        {children}
        <div className="catalogue-controls">
          <form role="search" aria-label={t('Catalogue', 'कैटलॉग')} className="catalogue-search"
            onSubmit={(event) => {
              event.preventDefault()
              onSubmit()
            }}>
            <Search size={19} aria-hidden="true" />
            <input type="search" name="q" value={filters.q} maxLength={120} enterKeyHint="search"
              aria-label={t('Search by fabric, brand or colour', 'कपड़े, ब्रांड या रंग से खोजें')}
              placeholder={t('Search', 'खोजें')} onChange={(event) => onChange({ q: event.target.value })} />
            {filters.q && <button className="icon-button catalogue-search-clear" type="button"
              aria-label={t('Clear search', 'खोज हटाएँ')}
              onClick={(event) => {
                event.currentTarget.form.elements.q.focus()
                onChange({ q: '' })
              }}>
              <X size={17} aria-hidden="true" />
            </button>}
          </form>
          <SortOrder value={filters.sort} onChange={(sort) => onChange({ sort })} />
          <FilterDialog filters={filters} selectedCount={selectedCount} occasions={occasions} onChange={onChange} items={items} />
        </div>
      </div>
      <div className="catalogue-occasions" role="group" aria-label={t('Shop by occasion', 'मौके के हिसाब से चुनें')}>
        <span>{t('Shop by occasion', 'मौके के हिसाब से चुनें')}</span>
        {occasions.map(([occasion, label]) => (
          <button type="button" key={occasion} aria-pressed={filters.occasion === occasion}
            onClick={() => onChange({ occasion: filters.occasion === occasion ? '' : occasion })}>
            {label}
          </button>
        ))}
      </div>
      {chips.length > 0 && (
        <div className="catalogue-active-row" data-mobile-only={!active.length || undefined}>
          <div className="catalogue-active" role="group" aria-label={t('Active filters', 'चुने हुए फ़िल्टर')}>
            {chips.map(([label, clear], index) => (
              <button type="button" key={Object.keys(clear)[0]} onClick={() => onChange(clear)}
                data-mobile-only={index >= active.length || undefined} aria-label={t('Remove ' + label, label + ' हटाएँ')}>
                {label} <X size={15} aria-hidden="true" />
              </button>
            ))}
          </div>
          {chips.length > 1 && (
            <button type="button" className="text-link link-button catalogue-clear-filters"
              onClick={() => onChange({ ...emptyFilters, q: filters.q })}>
              {t('Clear filters', 'फ़िल्टर हटाएँ')}
            </button>
          )}
        </div>
      )}
    </>
  )
}
