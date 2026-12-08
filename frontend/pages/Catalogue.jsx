import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Layers3 } from 'lucide-react'
import { catalogueUrl, emptyFilters, getCatalogueResults, readCatalogueSelection } from '../catalogue.js'
import { SiteLink } from '../components/SiteLink.jsx'
import { FabricNote } from '../components/FabricNote.jsx'
import { ProductGrid } from '../components/ProductCard.jsx'
import { Breadcrumb } from '../components/Breadcrumb.jsx'
import { shell } from '../lib/shell.js'

export function Catalogue({ catalogueTitle, category, summary, tabs, path, items }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [selection, setSelection] = useState(() => (
    shell.hydrated ? readCatalogueSelection(location.search) : { filters: emptyFilters, page: 1 }
  ))
  const resultsHeading = useRef(null)
  const tabList = useRef(null)
  const results = getCatalogueResults(items, selection.filters, selection.page, 12)
  const searchTerm = selection.filters.q.trim()

  useEffect(() => {
    setSelection(readCatalogueSelection(location.search))
  }, [location.pathname, location.search])

  useEffect(() => {
    // On phones the category tabs scroll sideways; bring the current one into view.
    const list = tabList.current
    const current = list?.querySelector('[aria-current]')
    if (!list || !current || list.scrollWidth <= list.clientWidth) return
    const offset = current.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft
    list.scrollLeft = offset - (list.clientWidth - current.offsetWidth) / 2
  }, [category])

  function choose(next) {
    setSelection(next)
    const url = catalogueUrl(path, next.filters, next.page)
    if (url !== location.pathname + location.search) {
      navigate(url, { replace: true, preventScrollReset: true })
    }
  }

  function clearSearch() {
    choose({ filters: emptyFilters, page: 1 })
  }

  function changePage(event, number) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    choose({ ...selection, page: number })
    resultsHeading.current?.focus({ preventScroll: true })
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    resultsHeading.current?.scrollIntoView({ behavior, block: 'start' })
  }
  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb>{category ? <><SiteLink href="/catalogue/">Catalogue</SiteLink><span aria-hidden="true">/</span><span aria-current="page">{category.name}</span></> : <span aria-current="page">Catalogue</span>}</Breadcrumb>
          <h1>{catalogueTitle}</h1>
          <p>{summary}</p>
          {category?.boxContentsNote && <p><FabricNote text={category.boxContentsNote} /></p>}
        </div>
      </section>
      <section className="container catalogue-body" aria-labelledby="results-heading">
        <nav className="category-tabs" aria-label="Fabric categories" ref={tabList}>
          {tabs.map((tab) => (
            <SiteLink key={tab.name} href={catalogueUrl(tab.url, selection.filters)}
              aria-current={tab.selected ? 'page' : undefined}>{tab.name}</SiteLink>
          ))}
        </nav>
        <div className="results-heading">
          <h2 id="results-heading" ref={resultsHeading} tabIndex={-1} aria-live="polite">
            {results.count} {results.count === 1 ? 'item' : 'items'}{searchTerm && ` for “${searchTerm}”`}
          </h2>
          {searchTerm && <button type="button" className="text-link link-button" onClick={clearSearch}>Clear search</button>}
        </div>
        {results.fuzzy && <p className="sample-note">No exact matches for “{searchTerm}”. Showing the closest results.</p>}
        {results.products.some((product) => product.sample) && <p className="sample-note">Items marked Sample illustrate how products are displayed in the catalogue.</p>}
        {results.products.length ? (
          <ProductGrid products={results.products} className="results-reveal" key={results.products.map((product) => product.url).join('|')} />
        ) : (
          <div className="empty-state results-reveal">
            <Layers3 size={30} strokeWidth={1.2} />
            <h3>{searchTerm ? `No items match “${searchTerm}”` : 'No items listed here yet'}</h3>
            <p>{searchTerm ? 'Check the spelling, or try a shorter word such as a colour or material.' : 'Visit the shop to explore fabrics in person.'}</p>
            {searchTerm
              ? <button className="button button-outline" type="button" onClick={clearSearch}>Clear search</button>
              : <SiteLink className="button button-outline" href="/visit/">Visit the shop</SiteLink>}
          </div>
        )}
        {results.pageCount > 1 && (
          <nav className="pagination" aria-label="Catalogue pages">
            {results.currentPage > 1 && (
              <SiteLink className="button button-outline" href={catalogueUrl(path, selection.filters, results.currentPage - 1)}
                onClick={(event) => changePage(event, results.currentPage - 1)}>Previous</SiteLink>
            )}
            <span>Page {results.currentPage} of {results.pageCount}</span>
            {results.currentPage < results.pageCount && (
              <SiteLink className="button button-outline" href={catalogueUrl(path, selection.filters, results.currentPage + 1)}
                onClick={(event) => changePage(event, results.currentPage + 1)}>Next</SiteLink>
            )}
          </nav>
        )}
      </section>
    </>
  )
}
