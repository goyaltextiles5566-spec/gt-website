import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Layers3 } from 'lucide-react'
import { catalogueUrl, categories, emptyFilters, store } from '../catalogue.js'
import { cataloguePage, getCatalogueResults, readCatalogueSelection } from '../lib/catalogueFilters.js'
import { SiteLink } from '../components/SiteLink.jsx'
import { CatalogueTools } from '../components/CatalogueTools.jsx'
import { ProductGrid } from '../components/ProductCard.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { shell } from '../lib/shell.js'
import { useI18n } from '../lib/i18n.jsx'
import { useIsoLayoutEffect } from '../lib/useIsoLayoutEffect.js'
import { basePagePath, localizedPath } from '../lib/pagePaths.js'

function scrollBehavior() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

// Keep the same catalogue state across languages, but reset it for a new category.
export function Component() {
  const { pathname } = useLocation()
  const { language } = useI18n()
  const path = basePagePath(pathname).replace(/\/?$/, '/')
  const category = categories.find((item) => item.url === path)
  return <Catalogue key={path} {...cataloguePage(category, language)} />
}

function Catalogue({ catalogueTitle, category, summary, tabs, path, items }) {
  const { language, t } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const [selection, setSelection] = useState(() => (
    shell.hydrated ? readCatalogueSelection(location.search) : { filters: emptyFilters, page: 1 }
  ))
  const resultsHeading = useRef(null)
  const tabList = useRef(null)
  const [categoriesExpanded, setCategoriesExpanded] = useState(false)
  const results = getCatalogueResults(items, selection.filters, selection.page, 12, language)
  const searchTerm = selection.filters.q.trim()
  const hasFilters = Object.entries(selection.filters).some(([key, value]) => key !== 'sort' && key !== 'q' && value)
  const catalogueLabel = t('Catalogue', 'कैटलॉग')
  const clearSearchLabel = hasFilters ? t('Clear all', 'सब हटाएँ') : t('Clear search', 'खोज हटाएँ')
  const visitLabel = t('Visit the shop', 'दुकान पर आएँ')

  useEffect(() => {
    setSelection(readCatalogueSelection(location.search))
  }, [path, location.search])

  useIsoLayoutEffect(() => {
    // On phones the category tabs scroll sideways; bring the current one into view.
    const list = tabList.current
    const current = list?.querySelector('[aria-current]')
    if (!list || !current) return
    const updateEdges = () => {
      const { scrollLeft, clientWidth, scrollWidth } = list
      list.toggleAttribute('data-more-left', scrollLeft > 1)
      list.toggleAttribute('data-more-right', scrollLeft + clientWidth < scrollWidth - 1)
    }
    const alignCurrent = () => {
      // Reserve the expand button's width before centring, including after fonts load.
      updateEdges()
      if (list.scrollWidth <= list.clientWidth) return
      const offset = current.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft
      list.scrollTo({ left: offset - (list.clientWidth - current.offsetWidth) / 2 })
      updateEdges()
    }
    alignCurrent()
    list.addEventListener('scroll', updateEdges, { passive: true })
    const observer = 'ResizeObserver' in window ? new ResizeObserver(alignCurrent) : null
    observer?.observe(list)
    for (const chip of list.children) observer?.observe(chip)
    return () => {
      list.removeEventListener('scroll', updateEdges)
      observer?.disconnect()
    }
  }, [category?.slug, language, categoriesExpanded])

  function choose(next) {
    setSelection(next)
    const url = localizedPath(catalogueUrl(path, next.filters, next.page), language)
    if (url !== location.pathname + location.search) {
      navigate(url, { replace: true, preventScrollReset: true })
    }
  }

  function updateFilters(patch) {
    choose({ filters: { ...selection.filters, ...patch }, page: 1 })
    // A new search from the sticky toolbar should show the first row, even on long pages.
    const controls = tabList.current?.closest('.catalogue-tools')?.querySelector('.catalogue-controls')
    if (controls && resultsHeading.current?.getBoundingClientRect().top < controls.getBoundingClientRect().bottom) {
      resultsHeading.current.scrollIntoView({ block: 'start' })
    }
  }

  function showResults() {
    resultsHeading.current?.focus({ preventScroll: true })
    resultsHeading.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  }

  function clearSearch() {
    updateFilters(hasFilters ? emptyFilters : { q: '' })
    showResults()
  }

  function changePage(event, number) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    choose({ ...selection, page: number })
    showResults()
  }
  return (
    <>
      <section className="page-intro catalogue-intro">
        <div className="container">
          <Breadcrumb>{category ? <><SiteLink href="/catalogue/">{catalogueLabel}</SiteLink><span aria-hidden="true">/</span><span aria-current="page">{category.name}</span></> : <span aria-current="page">{catalogueLabel}</span>}</Breadcrumb>
          <h1>
            {category ? category.name : <>
              <span className="catalogue-long-title">{catalogueTitle}</span>
              <span className="catalogue-short-title">{catalogueLabel}</span>
            </>}
            <span className="catalogue-title-count" aria-hidden="true">({results.count})</span>
          </h1>
          <p>
            {summary}
            {!category && store.phone && <> <a className="text-link" href={`tel:${store.phone}`}>
              {t('Call us for any information.', 'किसी भी जानकारी के लिए फ़ोन करें।')}
            </a></>}
          </p>
        </div>
      </section>
      <section className="container catalogue-body" aria-labelledby="results-heading">
        <CatalogueTools items={items} filters={selection.filters} onChange={updateFilters} onSubmit={showResults}>
          <div className="catalogue-categories">
            <nav className="category-tabs" id="catalogue-categories" data-expanded={categoriesExpanded || undefined}
              aria-label={t('Fabric categories', 'कपड़ों के कलेक्शन')} ref={tabList}>
              {tabs.map((tab) => (
                <SiteLink key={tab.url} href={catalogueUrl(tab.url, selection.filters)} state={{ fromCatalogueTab: true }}
                  aria-current={tab.selected ? 'page' : undefined}>{tab.name}</SiteLink>
              ))}
            </nav>
            <button type="button" className="icon-button catalogue-expand" aria-controls="catalogue-categories"
              aria-expanded={categoriesExpanded} onClick={() => setCategoriesExpanded((value) => !value)}
              aria-label={categoriesExpanded ? t('Collapse categories', 'कलेक्शन समेटें') : t('Show all categories', 'सभी कलेक्शन देखें')}>
              <ChevronDown size={20} aria-hidden="true" />
            </button>
          </div>
        </CatalogueTools>
        <div className="results-heading">
          <h2 id="results-heading" ref={resultsHeading} tabIndex={-1} aria-live="polite">
            {t(
              `${results.count} ${results.count === 1 ? 'item' : 'items'}${searchTerm ? ` for “${searchTerm}”` : ''}`,
              `${searchTerm ? `“${searchTerm}” के लिए ` : ''}${results.count} ${results.count === 1 ? 'नतीजा' : 'नतीजे'}`,
            )}
          </h2>
          {(hasFilters || searchTerm) && <button type="button" className="text-link link-button" onClick={clearSearch}>{clearSearchLabel}</button>}
        </div>
        {results.fuzzy && <p className="sample-note">{t(
          `Showing the closest matches for “${searchTerm}”.`,
          `“${searchTerm}” से मिलते-जुलते नतीजे दिख रहे हैं।`,
        )}</p>}
        {results.products.length ? (
          <ProductGrid products={results.products} className="results-reveal" />
        ) : (
          <div className="empty-state results-reveal">
            <Layers3 size={30} strokeWidth={1.2} />
            <h3>{hasFilters ? t('No items match these filters', 'इन फ़िल्टर से कोई नतीजा नहीं मिला') : searchTerm
              ? t(`No items match “${searchTerm}”`, `“${searchTerm}” से मिलता हुआ कुछ नहीं मिला`)
              : t('No items listed here yet', 'यहाँ अभी कोई कपड़ा नहीं दिखाया गया है')}</h3>
            <p>{hasFilters ? t('Try a different category or clear your filters.', 'दूसरा कलेक्शन देखें या फ़िल्टर हटाएँ।') : searchTerm
              ? t('Check the spelling or try a colour or fabric name.', 'स्पेलिंग जाँचें या रंग या कपड़े का नाम लिखकर देखें।')
              : t('Visit the shop to explore fabrics in person.', 'कपड़े खुद देखने के लिए दुकान पर आएँ।')}</p>
            {hasFilters || searchTerm
              ? <button className="button button-outline" type="button" onClick={clearSearch}>{clearSearchLabel}</button>
              : <SiteLink className="button button-outline" href="/visit/">{visitLabel}</SiteLink>}
          </div>
        )}
        {results.pageCount > 1 && (
          <nav className="pagination" aria-label={t('Catalogue pages', 'कैटलॉग के पेज')}>
            {results.currentPage > 1 && (
              <SiteLink className="button button-outline" href={catalogueUrl(path, selection.filters, results.currentPage - 1)}
                onClick={(event) => changePage(event, results.currentPage - 1)}>{t('Previous', 'पिछला')}</SiteLink>
            )}
            <span>{t(`Page ${results.currentPage} of ${results.pageCount}`, `${results.pageCount} में से पेज ${results.currentPage}`)}</span>
            {results.currentPage < results.pageCount && (
              <SiteLink className="button button-outline" href={catalogueUrl(path, selection.filters, results.currentPage + 1)}
                onClick={(event) => changePage(event, results.currentPage + 1)}>{t('Next', 'अगला')}</SiteLink>
            )}
          </nav>
        )}
      </section>
    </>
  )
}
