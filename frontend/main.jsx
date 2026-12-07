import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { ViteReactSSG } from 'vite-react-ssg'
import {
  cataloguePage, catalogueUrl, categories, emptyFilters, featuredProducts, festivalCategories,
  festivalProducts, getCatalogueResults, pageMetadata, products, readCatalogueSelection, store,
} from './catalogue.js'
import {
  Clock3, Gift, Image as ImageIcon, Layers3, MapPin, Menu, MessageCircle,
  Phone, Search, Mail, X,
} from 'lucide-react'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/dm-sans/latin-700.css'
import './styles.css'

const navLinks = [
  { href: '/', label: 'Home', page: 'home' },
  { href: '/catalogue/', label: 'Catalogue', page: 'catalogue' },
  { href: '/festivals/', label: 'Festivals', page: 'festival' },
  { href: '/our-story/', label: 'Our story', page: 'story' },
]

const tones = {
  suits: 'ink',
  pants: 'slate',
  shirts: 'blue',
  'kurta-pajama': 'ocean',
  'gifting-boxes': 'midnight',
}

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
})

function displayPhone(phone) {
  return phone.replace(/^(\+91)(\d{5})(\d{5})$/, '$1 $2 $3')
}

function currentPage(page, target) {
  return page === target || (page === 'product' && target === 'catalogue') ? 'page' : undefined
}

function Brand({ store, stacked = false }) {
  return (
    <a className="brand" href="/" aria-label={`${store.name} home`}>
      {stacked
        ? <img className="brand-logo brand-logo--stacked" src={store.footerLogo} alt="" width={193} height={185} loading="lazy" />
        : <img className="brand-logo" src={store.headerLogo} alt="" width={358} height={109} />}
    </a>
  )
}

function HeaderSearch({ initialQuery, inputRef, onClose }) {
  const [query, setQuery] = useState(initialQuery || '')
  const [page, setPage] = useState(1)
  const term = query.trim()
  const data = term ? getCatalogueResults(products, { ...emptyFilters, q: term }, page, 6) : null

  return (
    <section id="header-search" className="header-search" aria-label="Catalogue search"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          onClose()
        }
      }}>
      <div className="container header-search-inner">
        <form className="header-search-form max-w-[44rem]" role="search" aria-label="Search all products" onSubmit={(event) => event.preventDefault()}>
          <label className="visually-hidden" htmlFor="site-search">Search by product name, material or colour</label>
          <span className="search-field">
            <Search size={19} aria-hidden="true" />
            <input id="site-search" name="q" type="search" ref={inputRef} value={query} enterKeyHint="search"
              maxLength={120} placeholder="Search by name, material or colour"
              onChange={(event) => { setQuery(event.target.value); setPage(1) }} />
          </span>
        </form>
        {data && (
          <div className="search-results">
            <p className={`search-result-count${data.count ? '' : ' results-reveal'}`} role="status">
              {data.count ? `${data.count} ${data.count === 1 ? 'match' : 'matches'}` : `No matches for “${term}”.`}
            </p>
            {!!data.products.length && (
              <ul className="search-product-list results-reveal" key={data.products.map((product) => product.url).join('|')}>
                {data.products.map((product) => (
                  <li key={product.url}>
                    <a className="search-product-link" href={product.url}>
                      <Photo photo={product.image} tone={tones[product.categorySlug] || 'slate'} variant="search" decorative />
                      <span className="search-product-copy">
                        <strong>{product.name}</strong>
                        <span>{product.category}{product.material && ` · ${product.material}`}</span>
                        {product.sample && <span>Sample</span>}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {data.pageCount > 1 && (
              <nav className="search-pagination" aria-label="Search results pages">
                <button type="button" className="button button-small button-outline" disabled={data.currentPage === 1}
                  onClick={() => setPage(data.currentPage - 1)}>Previous</button>
                <span>Page {data.currentPage} of {data.pageCount}</span>
                <button type="button" className="button button-small button-outline" disabled={data.currentPage === data.pageCount}
                  onClick={() => setPage(data.currentPage + 1)}>Next</button>
              </nav>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function Header({ store, page }) {
  const [search, setSearch] = useState({ open: false, session: 0, initialQuery: '' })
  const searchOpen = search.open
  const searchButton = useRef(null)
  const searchInput = useRef(null)
  const mobileMenu = useRef(null)

  function closeSearch() {
    searchButton.current?.focus({ preventScroll: true })
    setSearch((current) => ({ ...current, open: false }))
  }

  function toggleSearch() {
    if (searchOpen) {
      closeSearch()
      return
    }
    if (mobileMenu.current) mobileMenu.current.open = false
    const initialQuery = page === 'catalogue' ? new URLSearchParams(window.location.search).get('q') : ''
    flushSync(() => setSearch((current) => ({ open: true, session: current.session + 1, initialQuery })))
    searchInput.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="announcement">{store.locality && <>{store.locality} <span aria-hidden="true">·</span> </>}Wholesale fabrics for around 30 years</div>
      <header className="site-header">
        <div className="container header-inner">
          <Brand store={store} />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} aria-current={currentPage(page, link.page)}>{link.label}</a>
            ))}
          </nav>
          <div className="header-actions">
            <button className="icon-button header-search-toggle" type="button" ref={searchButton}
              aria-label={searchOpen ? 'Close catalogue search' : 'Search the catalogue'}
              aria-expanded={searchOpen} aria-controls="header-search" onClick={toggleSearch}>
              <Search className="toggle-icon" size={21} strokeWidth={1.6} aria-hidden="true" />
              <X className="toggle-icon toggle-icon--close" size={21} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <a className="button button-small header-visit" href="/visit/" aria-current={currentPage(page, 'visit')}><MapPin size={15} /> Visit the shop</a>
            <details className="mobile-menu" ref={mobileMenu}
              onToggle={(event) => {
                if (event.currentTarget.open) {
                  if (document.activeElement === searchInput.current) {
                    event.currentTarget.querySelector('summary')?.focus({ preventScroll: true })
                  }
                  setSearch((current) => current.open ? { ...current, open: false } : current)
                }
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Escape' || !event.currentTarget.open) return
                event.preventDefault()
                event.currentTarget.open = false
                event.currentTarget.querySelector('summary')?.focus({ preventScroll: true })
              }}>
              <summary className="icon-button" aria-label="Main menu">
                <Menu className="toggle-icon" size={23} strokeWidth={1.6} aria-hidden="true" />
                <X className="toggle-icon toggle-icon--close" size={23} strokeWidth={1.6} aria-hidden="true" />
              </summary>
              <nav aria-label="Main navigation">
                {[...navLinks, { href: '/visit/', label: 'Visit the shop', page: 'visit' }].map((link) => (
                  <a key={link.href} href={link.href} aria-current={currentPage(page, link.page)}>{link.label}</a>
                ))}
              </nav>
            </details>
          </div>
        </div>
        <div className="header-search-panel" data-open={searchOpen} inert={searchOpen ? undefined : ''} aria-hidden={!searchOpen || undefined}>
          <HeaderSearch key={search.session} initialQuery={search.initialQuery} inputRef={searchInput} onClose={closeSearch} />
        </div>
      </header>
    </>
  )
}

function WhatsApp({ store, message, children = 'Ask on WhatsApp', className = 'button' }) {
  if (!store.whatsapp) return null
  const href = `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />{children}</a>
}

function WhatsAppShortcut({ store }) {
  if (!store.whatsapp) return null
  return (
    <a className="whatsapp-shortcut" href={`https://wa.me/${store.whatsapp}`} target="_blank"
      rel="noopener noreferrer" aria-label={`Chat with ${store.name} on WhatsApp`} title="Chat on WhatsApp">
      <MessageCircle size={30} strokeWidth={1.65} aria-hidden="true" />
      <Phone className="whatsapp-handset" size={13} strokeWidth={1.9} aria-hidden="true" />
    </a>
  )
}

function Photo({ photo, tone = 'ink', variant = '', eager = false, decorative = false }) {
  return (
    <div className={`photo photo--${tone} ${variant ? `photo--${variant}` : ''} ${photo ? 'has-photo' : 'is-placeholder'}`}>
      {photo ? (
        <img src={photo.url} alt={decorative ? '' : photo.alt} loading={eager ? 'eager' : 'lazy'}
            fetchpriority={eager ? 'high' : 'auto'} decoding="async" />
      ) : (
        <div className="photo-placeholder" aria-hidden={decorative || undefined}>
          <span className="placeholder-icon"><ImageIcon size={22} strokeWidth={1.25} /></span>
          <span>Photo placeholder</span>
        </div>
      )}
    </div>
  )
}

function Footer({ store }) {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div><Brand store={store} stacked /><p>Wholesale fabrics and gifting boxes{store.locality ? ` in ${store.locality}` : ''}.</p></div>
        <div>
          <h2>Explore</h2>
          <a href="/catalogue/">Fabric catalogue</a>
          <a href="/festivals/">Festival collection</a>
          <a href="/our-story/">Our story</a>
          <a href="/visit/">Visit the shop</a>
          <a href="/privacy-and-terms/">Privacy &amp; terms</a>
        </div>
        <div>
          <h2>Get in touch</h2>
          {(store.address || store.locality) && <address>{store.address || store.locality}</address>}
          {store.phone && <a href={`tel:${store.phone}`}>{displayPhone(store.phone)}</a>}
          {store.email && <a href={`mailto:${store.email}`}>{store.email}</a>}
          <WhatsApp store={store} className="footer-whatsapp" message={`Hello ${store.name}, I’d like to ask about your fabrics.`} />
          {!store.address && !store.phone && !store.email && !store.whatsapp && <a href="/visit/">Store information</a>}
        </div>
      </div>
    </footer>
  )
}

function Collections({ categories, title = 'Explore the catalogue' }) {
  if (!categories.length) return null
  return (
    <section className="section container" aria-labelledby="collections-heading" data-reveal>
      <div className="section-head section-head--split">
        <div>
          <p className="eyebrow">The collections</p>
          <h2 id="collections-heading">{title}</h2>
        </div>
        <a className="text-link" href="/catalogue/">View the full catalogue</a>
      </div>
      <div className="collection-grid">
        {categories.map((category) => (
          <a className="collection-card" href={category.url} key={category.slug}>
            <Photo photo={category.image} tone={tones[category.slug] || 'slate'} variant="collection" decorative />
            <div className="collection-content">
              <h3>{category.name}</h3>
              <p>{category.description}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

function ProductPricing({ pricing, compact = false }) {
  if (!pricing) return null

  const { wholesale, retailMrp } = pricing
  const difference = retailMrp - wholesale
  return (
    <div className={`product-pricing${compact ? ' product-pricing--compact' : ''}`}>
      <div className="product-price-amounts">
        <span className="wholesale-price"><strong>{rupees.format(wholesale)}</strong> wholesale</span>
        {retailMrp != null && <span className="retail-price">Retail MRP <span>{rupees.format(retailMrp)}</span></span>}
      </div>
      {!compact && difference > 0 && <span className="price-difference">{rupees.format(difference)} below retail MRP</span>}
    </div>
  )
}

function ProductCard({ product }) {
  return (
    <a className="product-card" href={product.url}>
      <div className="product-card-image">
        <Photo photo={product.image} tone={tones[product.categorySlug] || 'slate'} variant="product" decorative />
        {product.sample && <span className="sample-label">Sample</span>}
      </div>
      <div className="product-card-copy">
        <p className="card-meta">{product.category}</p>
        <h3>{product.name}</h3>
        {(product.material || !product.available) && (
          <div className="card-details">
            {product.material && <span>{product.material}</span>}
            {!product.available && <span className="unavailable">Unavailable</span>}
          </div>
        )}
        <ProductPricing pricing={product.pricing} compact />
      </div>
    </a>
  )
}

function ProductGrid({ products, className = '' }) {
  return <div className={`product-grid ${className}`}>{products.map((product) => <ProductCard key={product.url} product={product} />)}</div>
}

function VisitInvitation({ store }) {
  return (
    <section className="visit-invitation" aria-labelledby="visit-invitation-heading" data-reveal>
      <div className="container invitation-inner">
        <div>
          <p className="eyebrow">Visit the shop</p>
          <h2 id="visit-invitation-heading">Some things are best felt in person.</h2>
          <p>See the colours in daylight, compare textures and find the right fabric at the shop.</p>
        </div>
        <div className="button-row">
          <a className="button button-light" href="/visit/"><MapPin size={17} /> Plan your visit</a>
          <WhatsApp store={store} className="button button-light-outline" message={`Hello ${store.name}, I’d like to ask about visiting the shop.`} />
        </div>
      </div>
    </section>
  )
}

function FestivalInvitation() {
  return (
    <section className="container festival-invitation" aria-labelledby="festival-invitation-heading" data-reveal>
      <div className="festival-banner">
        <div>
          <p className="eyebrow">Festival collection</p>
          <h2 id="festival-invitation-heading">Dress for the occasion.</h2>
          <p>Explore fabrics for festive outfits and gifting boxes for the people you’re celebrating with.</p>
          <a className="button button-light" href="/festivals/">Explore the festival collection</a>
        </div>
        <Gift className="festival-mark" size={110} strokeWidth={.65} aria-hidden="true" />
      </div>
    </section>
  )
}

function Home({ store, categories, featured }) {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">The fabric shop</p>
            <h1 id="hero-title">A finer choice<br /><em>of fabric.</em></h1>
            <p className="hero-description">Discover fabrics for suits, pants, shirts and kurta pajama, plus gifting boxes, from our family-run shop{store.locality ? ` in ${store.locality}` : ''}.</p>
            <div className="button-row">
              <a className="button" href="/catalogue/">Browse catalogue</a>
              <a className="button button-outline" href="/visit/"><MapPin size={17} /> Plan your visit</a>
            </div>
          </div>
          <Photo photo={store.heroImage} variant="hero" eager />
        </div>
      </section>
      <Collections categories={categories} />
      <FestivalInvitation />
      {!!featured.length && (
        <section className="featured section" aria-labelledby="featured-heading" data-reveal>
          <div className="container">
            <div className="section-head section-head--split">
              <h2 id="featured-heading">From the catalogue</h2>
              <a className="text-link" href="/catalogue/">Browse all fabrics</a>
            </div>
            <ProductGrid products={featured} />
          </div>
        </section>
      )}
      <section className="section container story-preview" aria-labelledby="story-preview-heading" data-reveal>
        <Photo photo={store.storyImage} tone="slate" variant="story" decorative />
        <div className="story-preview-copy">
          <p className="eyebrow">Our story</p>
          <h2 id="story-preview-heading">Around 30 years behind the fabric counter</h2>
          <p>Our family has spent decades helping customers choose fabrics by feel, drape and the way they’ll be worn. You can still browse the range in person and talk through the options with us.</p>
          <a className="text-link" href="/our-story/">Get to know the shop</a>
        </div>
      </section>
      <VisitInvitation store={store} />
    </>
  )
}

function Breadcrumb({ children }) {
  return <nav className="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span>{children}</nav>
}

function Catalogue({ catalogueTitle, category, summary, tabs, path, materials, items }) {
  const [selection, setSelection] = useState({ filters: emptyFilters, page: 1 })
  const resultsHeading = useRef(null)
  const results = getCatalogueResults(items, selection.filters, selection.page, 12)
  const searchTerm = selection.filters.q.trim()
  const filtered = Object.values(selection.filters).some((value) => value.trim())

  useEffect(() => {
    function restoreSelection() {
      setSelection(readCatalogueSelection(window.location.search, materials))
    }
    restoreSelection()
    window.addEventListener('popstate', restoreSelection)
    return () => window.removeEventListener('popstate', restoreSelection)
  }, [materials])

  function choose(next) {
    setSelection(next)
    const url = catalogueUrl(path, next.filters, next.page)
    if (url !== window.location.pathname + window.location.search) {
      window.history.replaceState(window.history.state, '', url)
    }
  }

  function updateFilter(event) {
    const { name, value } = event.target
    choose({ filters: { ...selection.filters, [name]: value }, page: 1 })
  }

  function clearFilters() {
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
          <Breadcrumb>{category ? <><a href="/catalogue/">Catalogue</a><span aria-hidden="true">/</span><span aria-current="page">{category.name}</span></> : <span aria-current="page">Catalogue</span>}</Breadcrumb>
          <h1>{catalogueTitle}</h1>
          <p>{summary}</p>
        </div>
      </section>
      <section className="container catalogue-body" aria-labelledby="results-heading">
        <nav className="category-tabs" aria-label="Fabric categories">
          {tabs.map((tab) => (
            <a key={tab.name} href={catalogueUrl(tab.url, { ...selection.filters, material: '' })}
              aria-current={tab.selected ? 'page' : undefined}>{tab.name}</a>
          ))}
        </nav>
        <form className="filters" role="search" aria-label="Filter catalogue products" onSubmit={(event) => event.preventDefault()}>
          <label className="filter-search" htmlFor="catalogue-search">
            Search catalogue
            <span className="search-field">
              <Search size={17} aria-hidden="true" />
              <input name="q" id="catalogue-search" type="search" value={selection.filters.q} onChange={updateFilter}
                enterKeyHint="search" placeholder="Name, colour or weave" maxLength={120} />
            </span>
          </label>
          <label htmlFor="material">Material
            <select id="material" name="material" value={selection.filters.material} onChange={updateFilter}>
              <option value="">All materials</option>
              {materials.map((material) => <option value={material} key={material}>{material}</option>)}
            </select>
          </label>
          <label htmlFor="availability">Availability
            <select id="availability" name="availability" value={selection.filters.availability} onChange={updateFilter}>
              <option value="">Any availability</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </label>
          <label htmlFor="sort">Sort by
            <select id="sort" name="sort" value={selection.filters.sort} onChange={updateFilter}>
              <option value="">Featured first</option>
              <option value="name">Name A–Z</option>
              <option value="name-desc">Name Z–A</option>
            </select>
          </label>
        </form>
        <div className="results-heading">
          <h2 id="results-heading" ref={resultsHeading} tabIndex={-1} aria-live="polite">
            {results.count} {results.count === 1 ? 'item' : 'items'}{searchTerm && ` for “${searchTerm}”`}
          </h2>
          {filtered && <button type="button" className="text-link link-button" onClick={clearFilters}>Clear filters</button>}
        </div>
        {results.products.some((product) => product.sample) && <p className="sample-note">Items marked Sample illustrate how products are displayed in the catalogue.</p>}
        {results.products.length ? (
          <ProductGrid products={results.products} className="results-reveal" key={results.products.map((product) => product.url).join('|')} />
        ) : (
          <div className="empty-state results-reveal">
            <Layers3 size={30} strokeWidth={1.2} />
            <h3>{filtered ? 'No items match your filters' : 'No items listed here yet'}</h3>
            <p>{filtered ? 'Try a different search or clear the filters.' : 'Visit the shop to explore fabrics in person.'}</p>
            {filtered
              ? <button className="button button-outline" type="button" onClick={clearFilters}>Reset filters</button>
              : <a className="button button-outline" href="/visit/">Visit the shop</a>}
          </div>
        )}
        {results.pageCount > 1 && (
          <nav className="pagination" aria-label="Catalogue pages">
            {results.currentPage > 1 && (
              <a className="button button-outline" href={catalogueUrl(path, selection.filters, results.currentPage - 1)}
                onClick={(event) => changePage(event, results.currentPage - 1)}>Previous</a>
            )}
            <span>Page {results.currentPage} of {results.pageCount}</span>
            {results.currentPage < results.pageCount && (
              <a className="button button-outline" href={catalogueUrl(path, selection.filters, results.currentPage + 1)}
                onClick={(event) => changePage(event, results.currentPage + 1)}>Next</a>
            )}
          </nav>
        )}
      </section>
    </>
  )
}

function FabricDetail({ store, product, related }) {
  const [activePhoto, setActivePhoto] = useState(0)
  const [colour, setColour] = useState('')
  const specs = Object.entries(product.specs)
  const callForDetails = !product.sample && product.phoneEnquiry && store.phone
  const hasWhatsApp = !product.sample && store.whatsapp
  const message = `Hello ${store.name}, I’d like to ask about ${product.name}${colour ? ` in ${colour}` : ''}. Could you share current availability and wholesale pricing?`
  return (
    <>
      <div className="container product-page">
        <Breadcrumb><a href="/catalogue/">Catalogue</a><span aria-hidden="true">/</span><a href={product.categoryUrl}>{product.category}</a><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span></Breadcrumb>
        <div className="product-layout">
          <div className="gallery">
            <Photo key={activePhoto} photo={product.images[activePhoto]} tone={tones[product.categorySlug] || 'slate'} variant="detail" eager />
            {product.imageNote && <p className="gallery-note">{product.imageNote}</p>}
            {product.images.length > 1 && <div className="thumbnails" aria-label="Fabric photos">
              {product.images.map((photo, index) => (
                <button type="button" key={photo.url} aria-label={`Show photo ${index + 1}${photo.alt ? `, ${photo.alt}` : ''}`}
                  aria-pressed={activePhoto === index} onClick={() => setActivePhoto(index)}>
                  <Photo photo={photo} decorative />
                </button>
              ))}
            </div>}
          </div>
          <div className="product-details">
            <p className="eyebrow">{product.category}</p>
            <h1>{product.name}</h1>
            <div className="product-status">
              {product.sample && <span className="sample-label sample-label--inline">Sample listing</span>}
              <span className={`status ${product.available ? 'status--available' : ''}`}>
                {product.sample ? 'Example status: ' : ''}{product.available ? 'Available' : 'Currently unavailable'}
              </span>
            </div>
            <ProductPricing pricing={product.pricing} />
            <p className="product-description">{product.description}</p>
            {(product.colourDescription || product.colours.length > 0) && (
              <div className="colour-options">
                <h2>Colours</h2>
                {product.colourDescription && <p className="product-description">{product.colourDescription}</p>}
                {product.colours.length > 0 && (
                  <div className="colour-list">
                    {product.colours.map((option) => (
                      <button type="button" key={option.name} aria-pressed={option.name === colour}
                        onClick={() => setColour(option.name === colour ? '' : option.name)}>
                        {option.swatch && <span className="swatch" style={{ backgroundColor: option.swatch }} aria-hidden="true" />}
                        {option.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {!!specs.length && (
              <div className="specifications">
              <h2>Product details</h2>
                <dl>{specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
              </div>
            )}
            <div className="fabric-enquiry">
              <p>{callForDetails ? 'Call to confirm current colour combinations, stock and wholesale details.' :
                product.sample ? 'This is an example of a catalogue listing.' : 'Ask about wholesale rates, current stock and bulk orders.'}</p>
              <div className="button-row">
                {callForDetails && <a className="button" href={`tel:${store.phone}`}><Phone size={17} aria-hidden="true" /> Call for details</a>}
                {hasWhatsApp && <WhatsApp store={store} message={message} className={callForDetails ? 'button button-outline' : 'button'} />}
                <a className={`button${callForDetails || hasWhatsApp ? ' button-outline' : ''}`} href="/visit/"><MapPin size={17} /> Visit the shop</a>
              </div>
              {!store.whatsapp && !product.sample && <p className="contact-note">WhatsApp enquiries will be available once the shop’s number is added.</p>}
            </div>
          </div>
        </div>
      </div>
      {!!related.length && (
        <section className="section featured" aria-labelledby="related-heading" data-reveal>
          <div className="container">
            <div className="section-head section-head--split">
              <h2 id="related-heading">More {product.category.toLowerCase()}</h2>
              <a className="text-link" href={product.categoryUrl}>View collection</a>
            </div>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  )
}

function Story({ store }) {
  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">Our story</span></Breadcrumb>
          <h1>Our story</h1>
          <p>A family-run fabric shop with around 30 years in the trade.</p>
        </div>
      </section>
      <section className="section container story-preview" aria-labelledby="story-heading" data-reveal>
        <Photo photo={store.storyImage} tone="slate" variant="story" />
        <div className="story-preview-copy">
          <p className="eyebrow">{store.name}</p>
          <h2 id="story-heading">Three decades of choosing cloth</h2>
          <p>{store.name}{store.owner ? `, run by ${store.owner},` : ''} is a family fabric shop{store.locality ? ` in ${store.locality}` : ''}. Our family has spent around 30 years in the trade. We carry fabrics for suits, pants, shirts and kurta pajama, plus gifting boxes.</p>
          <p>In the shop, you can feel the weave, compare shades side by side and see how the fabric falls. Tell us what you’re making and we can help you work through the options.</p>
          <a className="text-link" href="/catalogue/">Explore the catalogue</a>
        </div>
      </section>
      <VisitInvitation store={store} />
    </>
  )
}

function Festival({ store, categories, products }) {
  return (
    <>
      <section className="page-intro festival-intro">
        <div className="container festival-intro-inner">
          <div>
            <Breadcrumb><span aria-current="page">Festivals</span></Breadcrumb>
            <h1>Festival collection</h1>
            <p>Choose fabrics for festive outfits or explore gifting boxes for family and friends.</p>
            <div className="button-row">
              <a className="button" href="/visit/"><MapPin size={17} /> Visit the shop</a>
              <WhatsApp store={store} className="button button-outline" message={`Hello ${store.name}, I’d like to ask about festive fabrics or gifting boxes.`} />
            </div>
          </div>
          <Gift size={100} strokeWidth={.65} className="festival-intro-mark" aria-hidden="true" />
        </div>
      </section>
      <Collections categories={categories} title="Browse festive collections" />
      {!!products.length && (
        <section className="section featured" aria-labelledby="festival-picks" data-reveal>
          <div className="container">
            <div className="section-head"><h2 id="festival-picks">Festival picks</h2></div>
            <ProductGrid products={products} />
          </div>
        </section>
      )}
      <VisitInvitation store={store} />
    </>
  )
}

function ContactItem({ icon: Icon, title, children }) {
  return <div className="contact-item"><Icon size={21} strokeWidth={1.6} aria-hidden="true" /><div><h3>{title}</h3>{children}</div></div>
}

function ShopMap({ store }) {
  const [preview, setPreview] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [mapVersion, setMapVersion] = useState(0)
  const showIllustration = preview && loaded

  function changeView(showPreview) {
    if (showPreview === preview) return
    if (showPreview) {
      // Reset the interactive map before putting the illustration back over the pin.
      setLoaded(false)
      setMapVersion((version) => version + 1)
    }
    setPreview(showPreview)
  }

  return (
    <figure className="map-panel">
      <figcaption className="shop-map-toolbar">
        <strong>Shop location</strong>
        <div className="shop-map-views" role="group" aria-label="Shop map view">
          <button type="button" aria-pressed={preview} onClick={() => changeView(true)}>3D shop</button>
          <button type="button" aria-pressed={!preview} onClick={() => changeView(false)}>Explore map</button>
        </div>
      </figcaption>
      <div className="shop-map-frame relative">
        <iframe key={mapVersion} className="location-embed" data-loaded={loaded} src={store.mapEmbed}
          title={`Google Maps location of ${store.name}`} referrerPolicy="strict-origin-when-cross-origin"
          loading="lazy" allowFullScreen inert={preview ? '' : undefined} onLoad={() => setLoaded(true)} />
        <div className="shop-map-illustration pointer-events-none absolute inset-0" data-visible={showIllustration}
          role="img" aria-hidden={!showIllustration} aria-label={`3D illustration of ${store.name} at the map pin`}>
          <span className="shop-map-stem" />
          <div className="shop-model-stage">
            <div className="shop-model">
              <div className="shop-model-base" />
              <div className="shop-model-roof" />
              <div className="shop-model-side shop-model-side--left" />
              <div className="shop-model-side shop-model-side--right" />
              <div className="shop-model-front">
                <span className="shop-model-awning" />
                <span className="shop-model-windows"><span /><span /><span /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  )
}

function Visit({ store }) {
  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">Visit the shop</span></Breadcrumb>
          <h1>Visit the shop</h1>
          <p>Browse fabrics in person, compare colours and ask us about wholesale rates or bulk orders.</p>
        </div>
      </section>
      <section className="section container visit-layout" aria-labelledby="store-heading">
        <div className="contact-panel">
          <h2 id="store-heading">{store.name}</h2>
          {store.owner && <p className="contact-owner">Owner · {store.owner}</p>}
          <ContactItem icon={MapPin} title="Address">
            {store.address ? <address>{store.address}</address> : store.locality && <address>{store.locality}</address>}
            {!store.address && store.phone && <p>Call for the exact shop address.</p>}
          </ContactItem>
          <ContactItem icon={Clock3} title="Opening hours">
            {store.hours.length ? <ul>{store.hours.map((line, index) => <li key={index}>{line}</li>)}</ul> : <p>Contact us to confirm opening hours.</p>}
          </ContactItem>
          <ContactItem icon={Phone} title="Phone">
            {store.phone ? <a href={`tel:${store.phone}`}>{displayPhone(store.phone)}</a> : <p>Phone number coming soon.</p>}
          </ContactItem>
          {store.email && <ContactItem icon={Mail} title="Email"><a href={`mailto:${store.email}`}>{store.email}</a></ContactItem>}
          <div className="button-row contact-buttons">
            {store.mapUrl && <a className="button" href={store.mapUrl} target="_blank" rel="noopener noreferrer"><MapPin size={17} /> Open in Google Maps</a>}
            <WhatsApp store={store} className="button button-outline" message={`Hello ${store.name}, I’d like to ask about visiting the shop or placing a bulk enquiry.`} />
            {!store.mapUrl && !store.whatsapp && <a className="button button-outline" href="/catalogue/">Browse catalogue</a>}
          </div>
        </div>
        {store.mapEmbed && <ShopMap store={store} />}
      </section>
    </>
  )
}

function PrivacyAndTerms({ store }) {
  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">Privacy &amp; terms</span></Breadcrumb>
          <h1>Privacy &amp; terms</h1>
          <p>Using the {store.name} catalogue and getting in touch with our shop.</p>
        </div>
      </section>
      <div className="section container">
        <div className="policy-content">
          <section>
            <h2>Using the catalogue</h2>
            <p>The catalogue helps you browse fabrics and plan a shop visit. Contact us to confirm current prices, colours and stock, or to discuss bulk orders. Items marked Sample are illustrative.</p>
          </section>
          <section>
            <h2>Website privacy</h2>
            <p>Catalogue searches and filters run in your browser. Our hosting provider may process technical details such as your IP address, browser information and the pages you request to deliver and secure the site.</p>
          </section>
          <section>
            <h2>Phone and WhatsApp enquiries</h2>
            <p>When you contact us, we use your phone number and the details you share to respond to and follow up on your enquiry. WhatsApp handles messages according to its own privacy policy.</p>
            <p className="policy-links">
              <a className="text-link" href="https://www.whatsapp.com/legal/privacy-policy">WhatsApp Privacy Policy</a>
            </p>
          </section>
          {store.mapEmbed && (
            <section>
              <h2>Google Maps</h2>
              <p>When the embedded map loads on the Visit the shop page, your browser connects to Google. Google may use cookies depending on your browser settings. Use of the map is subject to Google’s terms and privacy policy.</p>
              <p className="policy-links">
                <a className="text-link" href="https://www.google.com/help/terms_maps/">Google Maps Terms</a>
                <a className="text-link" href="https://policies.google.com/privacy">Google Privacy Policy</a>
              </p>
            </section>
          )}
          <section>
            <h2>Privacy questions</h2>
            <p>Contact the shop if you have a privacy question or want to ask us to correct or delete personal details you shared with us.</p>
            <p className="policy-links">
              {store.phone && <a className="text-link" href={`tel:${store.phone}`}>Call {displayPhone(store.phone)}</a>}
              <a className="text-link" href="/visit/">Shop contact details</a>
            </p>
          </section>
        </div>
      </div>
    </>
  )
}

function NotFound() {
  return (
    <section className="section container not-found">
      <p className="eyebrow">Page unavailable</p>
      <h1>We couldn’t find that page.</h1>
      <p>Browse the catalogue to find fabrics and collections.</p>
      <a href="/catalogue/" className="button">Browse catalogue</a>
    </section>
  )
}

const pages = { home: Home, catalogue: Catalogue, product: FabricDetail, story: Story, festival: Festival, visit: Visit, privacyAndTerms: PrivacyAndTerms, notFound: NotFound }

function App({ page, pathname, ...props }) {
  const Page = pages[page]
  const mainContent = useRef(null)

  useEffect(() => {
    document.title = pageMetadata(pathname).title
  }, [pathname])

  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.setAttribute('data-revealed', '')
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px 32px' })

    mainContent.current.querySelectorAll('[data-reveal]').forEach((section) => {
      if (section.getBoundingClientRect().top >= window.innerHeight) observer.observe(section)
    })

    return () => observer.disconnect()
  }, [pathname])

  return (
    <>
      <Header page={page} store={store} />
      <main id="main-content" ref={mainContent} tabIndex={-1}><Page store={store} {...props} /></main>
      <Footer store={store} />
      <WhatsAppShortcut store={store} />
    </>
  )
}

function pageRoute(pathname, page, props = {}) {
  return {
    path: pathname === '/' ? '/' : pathname.replace(/\/$/, ''),
    element: <App page={page} pathname={pathname} {...props} />,
  }
}

const routes = [
  pageRoute('/', 'home', { categories, featured: featuredProducts }),
  pageRoute('/catalogue/', 'catalogue', cataloguePage()),
  ...categories.map((category) => pageRoute(category.url, 'catalogue', cataloguePage(category))),
  ...products.map((product) => pageRoute(product.url, 'product', {
    product,
    related: products.filter((item) => item.categorySlug === product.categorySlug && item.slug !== product.slug).slice(0, 4),
  })),
  pageRoute('/festivals/', 'festival', { categories: festivalCategories, products: festivalProducts }),
  pageRoute('/our-story/', 'story'),
  pageRoute('/visit/', 'visit'),
  pageRoute('/privacy-and-terms/', 'privacyAndTerms'),
  pageRoute('/404/', 'notFound'),
  pageRoute('*', 'notFound'),
]

export const createRoot = ViteReactSSG({ routes })
