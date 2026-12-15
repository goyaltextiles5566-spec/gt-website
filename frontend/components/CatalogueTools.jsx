import { useMemo, useRef, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { catalogueFacets, emptyFilters, localizeSearchSuggestion } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'

function SortOrder({ value, onChange }) {
  const { t } = useI18n()
  return (
    <label className="catalogue-sort">
      <span>{t('Sort by', 'क्रम चुनें')}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{t('Recommended', 'हमारी पसंद')}</option>
        <option value="price-asc">{t('Price, low to high', 'कीमत, कम से ज़्यादा')}</option>
        <option value="price-desc">{t('Price, high to low', 'कीमत, ज़्यादा से कम')}</option>
        <option value="available">{t('Available first', 'पहले जो उपलब्ध हैं')}</option>
        <option value="brand">{t('Brand name', 'ब्रांड का नाम')}</option>
        <option value="colour">{t('Colour name', 'रंग का नाम')}</option>
      </select>
    </label>
  )
}

// Keep a selection from another category visible so it can still be removed.
function withCurrent(values, selected) {
  return selected && !values.includes(selected) ? [selected, ...values] : values
}

function FilterDialog({ filters, selectedCount, onChange, items }) {
  const { language, t } = useI18n()
  const dialog = useRef(null)
  const [draft, setDraft] = useState(filters)
  const facets = useMemo(() => catalogueFacets(items), [items])
  const brands = withCurrent(facets.brands, draft.brand)
  const colours = withCurrent(facets.colours, draft.colour)
  const showPrice = facets.hasPrices || draft.minPrice || draft.maxPrice
  const invalidRange = draft.minPrice && draft.maxPrice && Number(draft.minPrice) > Number(draft.maxPrice)
  const update = (key, value) => setDraft((current) => ({ ...current, [key]: value }))
  const close = () => dialog.current.close()

  function open() {
    setDraft(filters)
    dialog.current.showModal()
  }

  function apply(event) {
    event.preventDefault()
    if (invalidRange) {
      event.currentTarget.elements.maxPrice.focus()
      return
    }
    close()
    onChange(draft)
  }

  return (
    <>
      <button type="button" className="button button-small button-outline catalogue-filter-toggle"
        aria-haspopup="dialog" aria-controls="catalogue-filter-dialog" onClick={open}>
        <SlidersHorizontal size={17} aria-hidden="true" />
        {t('Filters', 'फ़िल्टर')}<span className="catalogue-mobile-sort">{t('& sort', 'और क्रम')}</span>
        {selectedCount > 0 && <span className="catalogue-filter-count">{selectedCount}</span>}
      </button>
      <dialog className="catalogue-filter-dialog" ref={dialog} id="catalogue-filter-dialog"
        aria-labelledby="catalogue-filter-title" onKeyDown={(event) => event.stopPropagation()}
        onClick={(event) => { if (event.target === event.currentTarget) close() }}>
        <form onSubmit={apply}>
          <div className="catalogue-dialog-heading">
            <h2 id="catalogue-filter-title">{t('Filters & sorting', 'फ़िल्टर और क्रम')}</h2>
            <button className="icon-button" type="button" onClick={close} aria-label={t('Close filters', 'फ़िल्टर बंद करें')}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="catalogue-filter-fields">
            <SortOrder value={draft.sort} onChange={(value) => update('sort', value)} />
            {brands.length > 0 && (
              <label>
                <span>{t('Brand', 'ब्रांड')}</span>
                <select value={draft.brand} onChange={(event) => update('brand', event.target.value)}>
                  <option value="">{t('All brands', 'सभी ब्रांड')}</option>
                  {brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
                </select>
              </label>
            )}
            {colours.length > 0 && (
              <label>
                <span>{t('Fabric colour', 'कपड़े का रंग')}</span>
                <select value={draft.colour} onChange={(event) => update('colour', event.target.value)}
                  aria-describedby={facets.hasExamples ? 'catalogue-colour-note' : undefined}>
                  <option value="">{t('All colours', 'सभी रंग')}</option>
                  {colours.map((colour) => (
                    <option key={colour} value={colour}>{localizeSearchSuggestion(colour, language)}</option>
                  ))}
                </select>
              </label>
            )}
            {facets.hasExamples && <p id="catalogue-colour-note">{t(
              'Gift box colours are examples from the photos. Ask us which colours are available.',
              'गिफ्ट बॉक्स के रंग तस्वीरों के हिसाब से दिखाए गए हैं। कौन से रंग मिलेंगे, यह हमसे पूछ लें।',
            )}</p>}
            {showPrice && (
              <div className="catalogue-price-range" role="group" aria-label={t('Price range', 'कीमत की सीमा')}>
                {['minPrice', 'maxPrice'].map((key) => (
                  <label key={key}>
                    <span>{key === 'minPrice' ? t('Min price (₹)', 'कम से कम (₹)') : t('Max price (₹)', 'ज़्यादा से ज़्यादा (₹)')}</span>
                    <input type="text" name={key} inputMode="numeric" maxLength={9} value={draft[key]}
                      aria-invalid={Boolean(invalidRange)} aria-describedby={invalidRange ? 'catalogue-price-error' : undefined}
                      onChange={(event) => { if (/^\d*$/.test(event.target.value)) update(key, event.target.value) }} />
                  </label>
                ))}
                {invalidRange && <p role="alert" id="catalogue-price-error">{t(
                  'The maximum price must be at least the minimum price.',
                  'ऊपरी कीमत निचली कीमत से कम नहीं हो सकती।',
                )}</p>}
              </div>
            )}
            <label>
              <span>{t('Availability', 'उपलब्धता')}</span>
              <select value={draft.availability} onChange={(event) => update('availability', event.target.value)}>
                <option value="">{t('All items', 'सभी')}</option>
                <option value="available">{t('Available', 'उपलब्ध')}</option>
                <option value="unavailable">{t('Currently unavailable', 'अभी उपलब्ध नहीं')}</option>
              </select>
            </label>
          </div>
          <div className="catalogue-dialog-actions">
            <button type="button" className="text-link link-button"
              onClick={() => setDraft({ ...emptyFilters, q: filters.q, occasion: filters.occasion })}>
              {t('Reset filters', 'फ़िल्टर हटाएँ')}
            </button>
            <button type="submit" className="button">{t('Show results', 'नतीजे देखें')}</button>
          </div>
        </form>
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
          </form>
          <SortOrder value={filters.sort} onChange={(sort) => onChange({ sort })} />
          <FilterDialog filters={filters} selectedCount={active.length} onChange={onChange} items={items} />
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
      {active.length > 0 && (
        <div className="catalogue-active" role="group" aria-label={t('Active filters', 'चुने हुए फ़िल्टर')}>
          {active.map(([label, clear]) => (
            <button type="button" key={Object.keys(clear)[0]} onClick={() => onChange(clear)}
              aria-label={t('Remove ' + label, label + ' हटाएँ')}>
              {label} <X size={15} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </>
  )
}
