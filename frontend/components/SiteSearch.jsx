import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, CornerDownLeft, Gift, Layers3, Search, SearchX, X } from 'lucide-react'
import { SiteLink } from './SiteLink.jsx'
import { catalogueUrl, categories, emptyFilters, popularSearches, suggestProducts } from '../catalogue.js'

const SUGGESTION_LIMIT = 5

const fold = (value) => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// Splits a product name into plain and highlighted parts so the characters
// the visitor has typed stand out, e.g. "Sh" in "Shirting".
function highlight(name, query) {
  const lower = fold(name)
  // Only highlight when folding kept the string the same length, so indexes line up.
  if (lower.length !== name.length) return name
  const terms = Array.from(new Set(fold(query).split(/\s+/).filter(Boolean))).sort((a, b) => b.length - a.length)
  const marked = new Array(name.length).fill(false)
  for (const term of terms) {
    const wordStart = new RegExp(`(^|[^a-z0-9])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').exec(lower)
    // Prefer the start of a word; a lone letter is never highlighted mid-word.
    const at = wordStart ? wordStart.index + wordStart[1].length : (term.length > 1 ? lower.indexOf(term) : -1)
    if (at >= 0) marked.fill(true, at, at + term.length)
  }
  const parts = []
  let start = 0
  for (let i = 1; i <= name.length; i += 1) {
    if (i === name.length || marked[i] !== marked[start]) {
      parts.push({ text: name.slice(start, i), hit: marked[start] })
      start = i
    }
  }
  return parts.map((part, index) => (part.hit ? <mark className="hs-hit" key={index}>{part.text}</mark> : part.text))
}

// A small tile for each suggestion: the product photo when there is one,
// otherwise a swatch of its own colours so every row still looks like fabric.
function Thumb({ product }) {
  if (product.image) {
    return (
      <span className="hs-thumb hs-thumb--photo" aria-hidden="true">
        <img src={product.image.url} alt="" loading="lazy" decoding="async"
          style={product.image.displayScale ? { '--photo-display-scale': product.image.displayScale } : undefined} />
      </span>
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
  return (
    <ul className="hs-chips">
      {categories.map((category) => <li key={category.slug}><SiteLink href={category.url} onClick={onNavigate}>{category.name}</SiteLink></li>)}
    </ul>
  )
}

export function SiteSearch({ open, initialQuery = '', inputRef, onClose, onSearch, onNavigate }) {
  const uid = useId()
  const listId = `${uid}-list`
  const optionId = (index) => `${uid}-option-${index}`
  const [query, setQuery] = useState(initialQuery)
  const [active, setActive] = useState(-1)
  const dropdown = useRef(null)
  const root = useRef(null)

  const term = query.trim()
  const result = useMemo(() => (term ? suggestProducts(term, SUGGESTION_LIMIT) : null), [term])
  const suggestions = result?.suggestions ?? []
  const total = result?.count ?? 0
  const hasOptions = suggestions.length > 0
  const allHref = catalogueUrl('/catalogue/', { ...emptyFilters, q: term })
  // Navigable rows: the suggestions plus a final "view all" row.
  const optionCount = hasOptions ? suggestions.length + 1 : 0

  let status = ''
  if (term) {
    status = hasOptions
      ? `${total} ${total === 1 ? 'result' : 'results'}. Showing ${suggestions.length}. Use the up and down arrow keys to review them.`
      : 'No results found.'
  }

  // Keep the dropdown inside the visible area, including above a phone's on-screen keyboard.
  useEffect(() => {
    if (!open) return undefined
    const fit = () => {
      const element = dropdown.current
      if (!element) return
      const viewport = window.visualViewport
      const bottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight
      const room = bottom - element.getBoundingClientRect().top - 12
      element.style.setProperty('--hs-room', `${Math.max(180, Math.floor(room))}px`)
    }
    const frame = requestAnimationFrame(fit)
    const viewport = window.visualViewport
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

  // On phones the page behind the search should not scroll under the visitor's finger.
  useEffect(() => {
    if (!open || !window.matchMedia('(max-width: 865px)').matches) return undefined
    document.documentElement.classList.add('search-open')
    return () => document.documentElement.classList.remove('search-open')
  }, [open])

  useEffect(() => {
    if (active < 0) return
    document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  function change(value) {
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
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
    }
  }

  return (
    <div className="hs" ref={root} data-open={open} aria-hidden={!open || undefined}
      onKeyDown={keyDown}
      onBlur={(event) => {
        // Tabbing out of the search closes it; tapping inside never does.
        if (event.relatedTarget && !root.current.contains(event.relatedTarget)) onClose(false)
      }}>
      <div className="hs-scrim" onClick={() => onClose()} aria-hidden="true" />
      <div className="hs-bar container">
        <div className="hs-box">
          <form className="hs-field" role="search" aria-label="Search the catalogue" onSubmit={submit}>
            <label className="visually-hidden" htmlFor={`${uid}-input`}>Search fabrics by name, colour or material</label>
            <input id={`${uid}-input`} ref={inputRef} className="hs-input" type="text" value={query} maxLength={120}
              placeholder="Search fabrics, colours…" autoComplete="off" autoCorrect="off" autoCapitalize="none"
              spellCheck="false" enterKeyHint="search" inputMode="search"
              role="combobox" aria-autocomplete="list" aria-expanded={hasOptions}
              aria-controls={hasOptions ? listId : undefined}
              aria-activedescendant={active >= 0 ? optionId(active) : undefined}
              onChange={(event) => change(event.target.value)} />
            {query && (
              <button className="hs-clear" type="button" aria-label="Clear search"
                onClick={() => { change(''); inputRef.current?.focus() }}>
                <X size={16} strokeWidth={1.8} aria-hidden="true" />
              </button>
            )}
            <button className="hs-submit" type="submit" aria-label="Search">
              <Search size={20} strokeWidth={1.7} aria-hidden="true" />
            </button>
          </form>

          <div className="hs-dropdown" ref={dropdown}>
            <p className="visually-hidden" role="status" aria-live="polite">{status}</p>

            {hasOptions && (
              <>
                <p className="hs-label">{result.fuzzy ? `Closest matches for “${term}”` : 'Suggestions'}</p>
                <ul className="hs-list" id={listId} role="listbox" aria-label="Product suggestions">
                  {suggestions.map((product, index) => (
                    <li role="presentation" key={product.slug}>
                      <SiteLink className="hs-option" role="option" id={optionId(index)} href={product.url} tabIndex={-1} onClick={() => onClose(false)}
                        aria-selected={active === index} onMouseMove={() => active !== index && setActive(index)}>
                        <Thumb product={product} />
                        <span className="hs-copy">
                          <span className="hs-name">{highlight(product.name, term)}</span>
                          <span className="hs-meta">
                            {product.category}{product.material && <> <i aria-hidden="true">·</i> {product.material}</>}
                            {!product.available && <em>Unavailable</em>}
                            {product.sample && <em>Sample</em>}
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
                      onMouseMove={() => active !== suggestions.length && setActive(suggestions.length)}>
                      <Search size={16} strokeWidth={1.7} aria-hidden="true" />
                      <span className="hs-all-text">
                        {total > SUGGESTION_LIMIT ? `See all ${total} results` : 'Show in the catalogue'} for “{term}”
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
                <p className="hs-empty-title">No fabrics match “{term}”</p>
                <p className="hs-empty-hint">Check the spelling, or try a shorter word such as a colour or material.</p>
                <p className="hs-label hs-label--centered">Or browse a category</p>
                <CategoryChips onNavigate={() => onClose(false)} />
                <SiteLink className="hs-browse" href="/catalogue/" onClick={() => onClose(false)}>Browse the full catalogue <ArrowRight size={15} strokeWidth={1.7} aria-hidden="true" /></SiteLink>
              </div>
            )}

            {!term && (
              <div className="hs-start">
                <p className="hs-label">Browse by category</p>
                <CategoryChips onNavigate={() => onClose(false)} />
                {popularSearches.length > 0 && (
                  <>
                    <p className="hs-label">Popular searches</p>
                    <ul className="hs-chips">
                      {popularSearches.map((label) => (
                        <li key={label}><button type="button" onClick={() => pick(label)}>{label}</button></li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        <button className="hs-close" type="button" onClick={() => onClose()} aria-label="Close search">
          <span className="hs-close-text" aria-hidden="true">Cancel</span>
          <X className="hs-close-icon" size={22} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
