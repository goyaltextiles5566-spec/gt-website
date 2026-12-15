import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Layers3 } from 'lucide-react'
import { catalogueUrl, emptyFilters, getCatalogueResults, readCatalogueSelection } from '../catalogue.js'
import { SiteLink } from '../components/SiteLink.jsx'
import { CatalogueTools } from '../components/CatalogueTools.jsx'
import { FabricNote } from '../components/FabricNote.jsx'
import { ProductGrid } from '../components/ProductCard.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { shell } from '../lib/shell.js'
import { useI18n } from '../lib/i18n.jsx'
import { localizedPath } from '../lib/pagePaths.js'
import '../styles/discovery.css'

function scrollBehavior() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

export function Catalogue({ catalogueTitle, category, summary, tabs, path, items }) {
  const { language, t } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const [selection, setSelection] = useState(() => (
    shell.hydrated ? readCatalogueSelection(location.search) : { filters: emptyFilters, page: 1 }
  ))
  const resultsHeading = useRef(null)
  const tabList = useRef(null)
  const results = getCatalogueResults(items, selection.filters, selection.page, 12, language)
  const searchTerm = selection.filters.q.trim()
  const hasFilters = Object.entries(selection.filters).some(([key, value]) => key !== 'sort' && key !== 'q' && value)
  const catalogueLabel = t('Catalogue', 'कैटलॉग')
  const clearSearchLabel = hasFilters ? t('Clear all', 'सब हटाएँ') : t('Clear search', 'खोज हटाएँ')
  const visitLabel = t('Visit the shop', 'दुकान पर आएँ')

  useEffect(() => {
    setSelection(readCatalogueSelection(location.search))
  }, [path, location.search])

  useEffect(() => {
    // On phones the category tabs scroll sideways; bring the current one into view.
    const list = tabList.current
    const current = list?.querySelector('[aria-current]')
    if (!list || !current || list.scrollWidth <= list.clientWidth) return
    const offset = current.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft
    list.scrollTo({ left: offset - (list.clientWidth - current.offsetWidth) / 2, behavior: scrollBehavior() })
  }, [category?.slug, language])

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
    const tools = tabList.current?.closest('.catalogue-tools')
    if (tools && resultsHeading.current?.getBoundingClientRect().top < tools.getBoundingClientRect().bottom) {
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
      <section className="page-intro">
        <div className="container">
          <Breadcrumb>{category ? <><SiteLink href="/catalogue/">{catalogueLabel}</SiteLink><span aria-hidden="true">/</span><span aria-current="page">{category.name}</span></> : <span aria-current="page">{catalogueLabel}</span>}</Breadcrumb>
          <h1>{catalogueTitle}</h1>
          <p>{summary}</p>
          {category?.boxContentsNote && <p><FabricNote text={category.boxContentsNote} /></p>}
        </div>
      </section>
      <section className="container catalogue-body" aria-labelledby="results-heading">
        <CatalogueTools items={items} filters={selection.filters} onChange={updateFilters} onSubmit={showResults}>
          <nav className="category-tabs" aria-label={t('Fabric categories', 'कपड़ों के कलेक्शन')} ref={tabList}>
            {tabs.map((tab) => (
              <SiteLink key={tab.url} href={catalogueUrl(tab.url, selection.filters)} state={{ fromCatalogueTab: true }}
                aria-current={tab.selected ? 'page' : undefined}>{tab.name}</SiteLink>
            ))}
          </nav>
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
          `No exact matches for “${searchTerm}”. Showing the closest results.`,
          `“${searchTerm}” से बिल्कुल मिलता हुआ कुछ नहीं मिला। सबसे मिलते-जुलते नतीजे दिख रहे हैं।`,
        )}</p>}
        {results.products.some((product) => product.sample) && <p className="sample-note">{t('Items marked Sample illustrate how products are displayed in the catalogue.', 'जिन चीज़ों पर “नमूना” लिखा है, वे कैटलॉग के उदाहरण हैं।')}</p>}
        {results.products.length ? (
          <ProductGrid products={results.products} className="results-reveal" />
        ) : (
          <div className="empty-state results-reveal">
            <Layers3 size={30} strokeWidth={1.2} />
            <h3>{hasFilters ? t('No items match these filters', 'इन फ़िल्टर से कोई नतीजा नहीं मिला') : searchTerm
              ? t(`No items match “${searchTerm}”`, `“${searchTerm}” से मिलता हुआ कुछ नहीं मिला`)
              : t('No items listed here yet', 'यहाँ अभी कोई कपड़ा नहीं दिखाया गया है')}</h3>
            <p>{hasFilters ? t('Try a different category or clear your filters.', 'दूसरा कलेक्शन देखें या फ़िल्टर हटाएँ।') : searchTerm
              ? t('Check the spelling, or try a shorter word such as a colour or material.', 'शब्द की स्पेलिंग देखें या रंग या कपड़े का नाम लिखकर खोजें।')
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
