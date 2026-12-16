import { useMemo, useState } from 'react'
import { emptyFilters, localizeSearchSuggestion } from '../catalogue.js'
import { catalogueFacets, getCatalogueResults } from '../lib/catalogueFilters.js'
import { useI18n } from '../lib/i18n.jsx'

// Keep a selection from another category visible so it can still be removed.
function withCurrent(values, selected) {
  return selected && !values.includes(selected) ? [selected, ...values] : values
}

export default function CatalogueFilters({ filters, onChange, items, close, SortOrder, occasions }) {
  const { language, t } = useI18n()
  const [draft, setDraft] = useState(filters)
  const facets = useMemo(() => catalogueFacets(items), [items])
  const brands = withCurrent(facets.brands, draft.brand)
  const colours = withCurrent(facets.colours, draft.colour)
  const showPrice = facets.hasPrices || draft.minPrice || draft.maxPrice
  const invalidRange = draft.minPrice && draft.maxPrice && Number(draft.minPrice) > Number(draft.maxPrice)
  // Preview the same matches as the catalogue without sorting them for each price edit.
  const count = invalidRange ? null : getCatalogueResults(items, { ...draft, sort: '' }, 1, 1, language).count
  const update = (key, value) => setDraft((current) => ({ ...current, [key]: value }))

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
    <form onSubmit={apply}>
      <div className="catalogue-filter-fields">
        <SortOrder value={draft.sort} onChange={(value) => update('sort', value)} />
        <label className={filters.occasion ? undefined : 'catalogue-mobile-occasion'}>
          <span>{t('Occasion', 'मौका')}</span>
          <select value={draft.occasion} onChange={(event) => update('occasion', event.target.value)}>
            <option value="">{t('All occasions', 'सभी मौके')}</option>
            {occasions.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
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
          'The fabric colours shown in gift boxes are examples.',
          'गिफ्ट बॉक्स में दिखाए गए कपड़ों के रंग सिर्फ़ उदाहरण हैं।',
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
          onClick={() => setDraft({ ...emptyFilters, q: filters.q })}>
          {t('Reset filters', 'फ़िल्टर हटाएँ')}
        </button>
        <button type="submit" className="button" aria-live="polite" aria-atomic="true">
          {t('Show results', 'नतीजे देखें')}
          {count !== null && <span className="catalogue-filter-preview">({count})</span>}
        </button>
      </div>
    </form>
  )
}
