import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, CornerDownLeft, Gift, Layers3, Search, SearchX, X } from 'lucide-react'
import { SiteLink } from './SiteLink.jsx'
import { catalogueUrl, categories, emptyFilters, localizeCategory, localizeProduct, localizeSearchSuggestion, popularSearches, suggestProducts } from '../catalogue.js'
import { useI18n } from '../lib/i18n.jsx'
import { imageSizes } from '../lib/responsiveImages.js'
import { searchHighlightParts } from '../lib/search.js'

const SUGGESTION_LIMIT = 5

function Highlight({ text, term }) {
  return searchHighlightParts(text, term).map(({ text, hit }, index) => (
    hit ? <mark className="hs-hit" key={index}>{text}</mark> : text
  ))
}

// A colour search can match a fabric that isn't mentioned in the box name.
// Use the existing metadata line so the suggestion stays compact on phones.
function SuggestionDetail({ product, term }) {
  const { t } = useI18n()
  if (term.length > 1 && product.categorySlug === 'gifting-boxes') {
    for (const [label, shades] of [
      [t('Shirt fabric', 'शर्ट का कपड़ा'), product.shirtShades],
      [t('Pant fabric', 'पैंट का कपड़ा'), product.pantShades],
    ]) {
      const match = shades?.find((shade) => searchHighlightParts(shade, term).some((part) => part.hit))
      if (match) return <>{label} <i aria-hidden="true">·</i> <span><Highlight text={match} term={term} /></span></>
    }
  }
  return <>
    <span><Highlight text={product.category} term={term} /></span>
    {product.material && <><i aria-hidden="true">·</i> <span><Highlight text={product.material} term={term} /></span></>}
  </>
}

// A small tile for each suggestion: the product photo when there is one,
// otherwise a swatch of its own colours so every row still looks like fabric.
function Thumb({ product }) {
  if (product.image) {
    return (
      <picture className="hs-thumb hs-thumb--photo" aria-hidden="true">
        {product.image.avifSrcSet && <source type="image/avif" sizes={imageSizes.searchThumb} srcSet={product.image.avifSrcSet} />}
        <img alt="" loading="lazy" decoding="async"
          sizes={product.image.srcSet ? imageSizes.searchThumb : undefined} srcSet={product.image.srcSet} src={product.image.url}
          style={product.image.displayScale ? { '--photo-display-scale': product.image.displayScale } : undefined} />
      </picture>
    )
  }
  const swatches = product.colours.map(({ swatch }) => swatch).filter(Boolean)
  if (swatches.length) {
    return (
      <span className="hs-thumb hs-thumb--swatch" aria-hidden="true"
        style={{ '--swatch-a': swatches[0], '--swatch-b': swatches[1] || swatches[0] }} />
    )
  }
  const Icon = product.categorySlug === 'gifting-boxes' ? Gift : Layers3
  return <span className="hs-thumb hs-thumb--plain" aria-hidden="true"><Icon size={20} strokeWidth={1.4} /></span>
}

function Swatches({ product }) {
  const colours = product.colours.filter(({ swatch }) => swatch).slice(0, 3)
  if (!colours.length) return null
  return (
    <span className="hs-swatches" aria-hidden="true">
      {colours.map(({ name, swatch }) => <span key={name} style={{ background: swatch }} />)}
    </span>
  )
}

function CategoryChips({ onNavigate }) {
  const { language } = useI18n()
  return (
    <ul className="hs-chips">
      {categories.map((category) => (
        <li key={category.slug}><SiteLink href={category.url} onClick={onNavigate}>{localizeCategory(category, language).name}</SiteLink></li>
      ))}
    </ul>
  )
}

export function SiteSearch({ open, initialQuery = '', inputRef, onClose, onSearch, onNavigate }) {
  const { language, t } = useI18n()
  const uid = useId()
  const listId = `${uid}-list`
  const optionId = (index) => `${uid}-option-${index}`
  const [query, setQuery] = useState(initialQuery)
  const popular = useMemo(popularSearches, [])
  const [active, setActive] = useState(-1)
  const dropdown = useRef(null)
  const root = useRef(null)

  const term = query.trim()
  const result = useMemo(() => (term ? suggestProducts(term, SUGGESTION_LIMIT) : null), [term])
  const suggestions = (result?.suggestions ?? []).map((product) => localizeProduct(product, language))
  const total = result?.count ?? 0
  const hasOptions = suggestions.length > 0
  const allHref = catalogueUrl('/catalogue/', { ...emptyFilters, q: term })
  // Navigable rows: the suggestions plus a final "view all" row.
  const optionCount = hasOptions ? suggestions.length + 1 : 0

  let status = ''
  if (term) {
    const shown = suggestions.length
    status = hasOptions
      ? t(`${total} ${total === 1 ? 'result' : 'results'}. ${shown < total ? `Showing ${shown}. ` : ''}Use the up and down arrow keys to browse the suggestions.`,
        `${total} ${total === 1 ? 'नतीजा मिला' : 'नतीजे मिले'}। ${shown < total ? `इनमें से ${shown} सुझाव यहाँ हैं। ` : ''}सुझाव देखने के लिए ऊपर या नीचे की तीर वाली कुंजी दबाएँ।`)
      : t('No results found.', 'कोई नतीजा नहीं मिला।')
  }

  // Keep the dropdown inside the visible area, including above a phone's on-screen keyboard.
  useEffect(() => {
    if (!open) return undefined
    const viewport = window.visualViewport
    const mobile = window.matchMedia('(max-width: 865px)')
    const fit = () => {
      const element = dropdown.current
      const bar = root.current
      if (!element || !bar) return
      const height = viewport?.height ?? window.innerHeight
      const offset = viewport?.offsetTop ?? 0
      // A mobile keyboard may pan the visual viewport. Anchor the controls to
      // its top edge and measure the bar independently of the sheet animation.
      const room = mobile.matches ? height - bar.offsetHeight : height + offset - element.getBoundingClientRect().top - 12
      bar.style.setProperty('--hs-offset', `${offset}px`)
      element.style.setProperty('--hs-room', `${Math.max(0, Math.floor(room))}px`)
      element.toggleAttribute('data-short', room < (mobile.matches ? 200 : 150))
    }
    const frame = requestAnimationFrame(fit)
    viewport?.addEventListener('resize', fit)
    viewport?.addEventListener('scroll', fit)
    window.addEventListener('resize', fit)
    return () => {
      cancelAnimationFrame(frame)
      viewport?.removeEventListener('resize', fit)
      viewport?.removeEventListener('scroll', fit)
      window.removeEventListener('resize', fit)
    }
  }, [open])

  useEffect(() => {
    if (active < 0) return
    document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  function change(value) {
    if (dropdown.current) dropdown.current.scrollTop = 0
    setQuery(value)
    setActive(-1)
  }

  function move(step) {
    if (!optionCount) return
    setActive((current) => {
      if (step > 0) return current + 1 >= optionCount ? 0 : current + 1
      return current <= 0 ? optionCount - 1 : current - 1
    })
  }

  function submit(event) {
    event.preventDefault()
    if (!term) {
      inputRef.current?.focus()
      return
    }
    const chosen = suggestions[active]
    if (chosen) {
      onNavigate(chosen.url)
      return
    }
    onSearch(term)
  }

  function followAll(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onSearch(term)
  }

  function pick(label) {
    change(label)
    inputRef.current?.focus()
  }

  function keyDown(event) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.target === inputRef.current && event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
    } else if (event.target === inputRef.current && event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
    }
  }

  return (
    <div className="hs" ref={root} data-open={open} aria-hidden={!open || undefined} inert={open ? undefined : ''}
      onKeyDown={keyDown}
      onBlur={(event) => {
        // Tabbing out of the search closes it; tapping inside never does.
        if (event.relatedTarget && !root.current.contains(event.relatedTarget)) onClose(false)
      }}>
      <div className="hs-scrim" onClick={() => onClose()} aria-hidden="true" />
      <div className="hs-bar container">
        <div className="hs-box">
          <form className="hs-field" role="search" aria-label={t('Search the catalogue', 'कैटलॉग में खोजें')} onSubmit={submit}>
            <label className="visually-hidden" htmlFor={`${uid}-input`}>{t('Search fabrics by name, colour or material', 'कपड़े का नाम, रंग या किस्म डालकर खोजें')}</label>
            <input id={`${uid}-input`} ref={inputRef} className="hs-input" type="text" value={query} maxLength={120}
              placeholder={t('Search fabrics, colours…', 'कपड़ा या रंग खोजें…')} autoComplete="off" autoCorrect="off" autoCapitalize="none"
              spellCheck="false" enterKeyHint="search" inputMode="search"
              role="combobox" aria-autocomplete="list" aria-expanded={hasOptions}
              aria-controls={hasOptions ? listId : undefined}
              aria-activedescendant={active >= 0 ? optionId(active) : undefined}
              onChange={(event) => change(event.target.value)} />
            {query && (
              <button className="hs-clear" type="button" aria-label={t('Clear search', 'खोज हटाएँ')}
                onClick={() => { change(''); inputRef.current?.focus() }}>
                <X size={16} strokeWidth={1.8} aria-hidden="true" />
              </button>
            )}
            <button className="hs-submit" type="submit" aria-label={t('Search', 'खोजें')}>
              <Search size={20} strokeWidth={1.7} aria-hidden="true" />
            </button>
          </form>

          <div className="hs-dropdown" ref={dropdown}>
            <p className="visually-hidden" role="status" aria-live="polite">{status}</p>

            {hasOptions && (
              <>
                <p className="hs-label">{result.fuzzy ? t(`Closest matches for “${term}”`, `“${term}” से मिलते-जुलते कपड़े`) : t('Suggestions', 'सुझाव')}</p>
                <ul className="hs-list" id={listId} role="listbox" aria-label={t('Product suggestions', 'कपड़ों के सुझाव')}>
                  {suggestions.map((product, index) => (
                    <li role="presentation" key={product.slug}>
                      <SiteLink className="hs-option" role="option" id={optionId(index)} href={product.url} tabIndex={-1} onClick={() => onClose(false)}
                        aria-selected={active === index} onPointerMove={(event) => {
                          if (event.pointerType === 'mouse' && active !== index) setActive(index)
                        }}>
                        <Thumb product={product} />
                        <span className="hs-copy">
                          <span className="hs-name"><Highlight text={product.name} term={term} /></span>
                          <span className="hs-meta">
                            <SuggestionDetail product={product} term={term} />
                            {!product.available && <em>{t('Unavailable', 'उपलब्ध नहीं')}</em>}
                            {product.sample && <em>{t('Sample', 'नमूना')}</em>}
                          </span>
                        </span>
                        <span className="hs-end">
                          <Swatches product={product} />
                          <ArrowUpRight className="hs-go" size={17} strokeWidth={1.5} aria-hidden="true" />
                        </span>
                      </SiteLink>
                    </li>
                  ))}
                  <li role="presentation">
                    <SiteLink className="hs-all" role="option" id={optionId(suggestions.length)} href={allHref} tabIndex={-1}
                      aria-selected={active === suggestions.length} onClick={followAll}
                      onPointerMove={(event) => {
                        if (event.pointerType === 'mouse' && active !== suggestions.length) setActive(suggestions.length)
                      }}>
                      <Search size={16} strokeWidth={1.7} aria-hidden="true" />
                      <span className="hs-all-text">
                        {total > SUGGESTION_LIMIT
                          ? t(`See all ${total} results for “${term}”`, `“${term}” के सभी ${total} नतीजे देखें`)
                          : t(`View “${term}” in the catalogue`, `“${term}” को कैटलॉग में देखें`)}
                      </span>
                      <kbd className="hs-kbd" aria-hidden="true"><CornerDownLeft size={13} strokeWidth={1.8} /></kbd>
                      <ArrowRight className="hs-all-arrow" size={16} strokeWidth={1.6} aria-hidden="true" />
                    </SiteLink>
                  </li>
                </ul>
              </>
            )}

            {term && !hasOptions && (
              <div className="hs-empty">
                <SearchX size={30} strokeWidth={1.25} aria-hidden="true" />
                <p className="hs-empty-title">{t(`No fabrics match “${term}”`, `“${term}” के लिए कोई कपड़ा नहीं मिला`)}</p>
                <p className="hs-empty-hint">{t('Check the spelling or try a colour or fabric name.', 'स्पेलिंग जाँचें या रंग या कपड़े का नाम लिखकर देखें।')}</p>
                <p className="hs-label hs-label--centered">{t('Or browse a category', 'या कोई कलेक्शन देखें')}</p>
                <CategoryChips onNavigate={() => onClose(false)} />
                <SiteLink className="hs-browse" href="/catalogue/" onClick={() => onClose(false)}>{t('Browse the full catalogue', 'पूरा कैटलॉग देखें')} <ArrowRight size={15} strokeWidth={1.7} aria-hidden="true" /></SiteLink>
              </div>
            )}

            {!term && (
              <div className="hs-start">
                <p className="hs-label">{t('Browse by category', 'कलेक्शन देखें')}</p>
                <CategoryChips onNavigate={() => onClose(false)} />
                {popular.length > 0 && (
                  <>
                    <p className="hs-label">{t('Popular searches', 'अक्सर खोजे जाने वाले कपड़े')}</p>
                    <ul className="hs-chips">
                      {popular.map((label) => {
                        const localizedLabel = localizeSearchSuggestion(label, language)
                        return <li key={label}><button type="button" onClick={() => pick(localizedLabel)}>{localizedLabel}</button></li>
                      })}
                    </ul>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        <button className="hs-close" type="button" onClick={() => onClose()} aria-label={t('Close search', 'खोज बंद करें')}>
          <span className="hs-close-text" aria-hidden="true">{t('Cancel', 'बंद करें')}</span>
          <X className="hs-close-icon" size={22} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
