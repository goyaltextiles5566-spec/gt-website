import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { ViteReactSSG } from 'vite-react-ssg'
import {
  cataloguePage, catalogueUrl, categories, emptyFilters, featuredProducts, festivalCategories,
  festivalProducts, getCatalogueResults, products, readCatalogueSelection, store,
} from './catalogue.js'
import { SiteSearch } from './search.jsx'
import { SiteLink } from './link.jsx'
import { FabricNote } from './fabric-note.jsx'
import {
  ArrowRight, ChevronLeft, ChevronRight, Clock3, Gift, Image as ImageIcon, Layers3, MapPin, Menu, MessageCircle,
  Phone, Search, Mail, X, Check, Pause, Play,
} from 'lucide-react'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/dm-sans/latin-700.css'
import '@fontsource/manrope/latin-600.css'
import '@fontsource/manrope/latin-700.css'
import '@fontsource/manrope/latin-800.css'
import '@fontsource/manrope/latin-ext-600.css'
import '@fontsource/manrope/latin-ext-700.css'
import '@fontsource/manrope/latin-ext-800.css'
import './styles.css'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

// Set once the first (server-rendered) page has hydrated. Pages mounted after that can read the URL immediately.
const shell = { hydrated: false }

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
const percentage = new Intl.NumberFormat('en-IN', { style: 'percent', maximumFractionDigits: 0 })

// Wraps every number in a string so it can use the dedicated numeral font.
function Num({ children }) {
  return String(children).split(/(\d[\d.,]*)/).map((part, index) => (
    index % 2 ? <span className="num" key={index}>{part}</span> : part
  ))
}

function displayPhone(phone) {
  return phone.replace(/^(\+91)(\d{5})(\d{5})$/, '$1 $2 $3')
}

function currentPage(page, target) {
  return page === target || (page === 'product' && target === 'catalogue') ? 'page' : undefined
}

function Brand({ store, stacked = false }) {
  return (
    <SiteLink className="brand" href="/" aria-label={`${store.name} home`}>
      {stacked
        ? <img className="brand-logo brand-logo--stacked" src={store.footerLogo} alt="" width={193} height={185} loading="lazy" />
        : <img className="brand-logo" src={store.headerLogo} alt="" width={358} height={109} />}
    </SiteLink>
  )
}

function Header({ store, page, pathname }) {
  const navigate = useNavigate()
  const [search, setSearch] = useState({ open: false, session: 0, initialQuery: '' })
  const searchOpen = search.open
  const searchButton = useRef(null)
  const searchInput = useRef(null)
  const mobileMenu = useRef(null)
  const headerRow = useRef(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  // The header stays mounted across pages, so close the menu and search when the page changes.
  useEffect(() => {
    if (mobileMenu.current) mobileMenu.current.open = false
    setSearch((current) => (current.open ? { ...current, open: false } : current))
  }, [pathname])

  // React 18 cannot render a boolean `inert`, so the header row is made inert (unreachable while the
  // search covers it) through the DOM property instead.
  useEffect(() => {
    if (headerRow.current) headerRow.current.inert = searchOpen
  }, [searchOpen])

  function closeSearch(restoreFocus = true) {
    flushSync(() => setSearch((current) => (current.open ? { ...current, open: false } : current)))
    if (headerRow.current) headerRow.current.inert = false
    if (restoreFocus) searchButton.current?.focus({ preventScroll: true })
  }

  function openSearch() {
    if (mobileMenu.current) mobileMenu.current.open = false
    const initialQuery = page === 'catalogue' ? (new URLSearchParams(window.location.search).get('q') || '') : ''
    // Mount a fresh, closed search first, then open it on the next step so the opening animation plays.
    flushSync(() => setSearch((current) => ({ open: false, session: current.session + 1, initialQuery })))
    void searchInput.current?.offsetWidth
    flushSync(() => setSearch((current) => ({ ...current, open: true })))
    searchInput.current?.focus({ preventScroll: true })
    searchInput.current?.select()
  }

  // Shows every match for a search in the catalogue.
  function showResults(term) {
    navigate(catalogueUrl('/catalogue/', { ...emptyFilters, q: term }))
    closeSearch()
  }

  function goTo(url) {
    navigate(url)
    closeSearch(false)
  }

  // "/" or Ctrl/Cmd + K opens the search from anywhere on the site.
  useEffect(() => {
    function shortcut(event) {
      const target = event.target
      const typing = target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      const wanted = (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey)
        || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')
      if (!wanted || event.defaultPrevented) return
      event.preventDefault()
      openSearch()
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  })

  return (
    <>
      <SiteLink className="skip-link" href="#main-content">Skip to content</SiteLink>
      <div className="announcement">{store.locality && <>{store.locality} <span aria-hidden="true">·</span> </>}Wholesale fabric shop since {store.history.shopOpened}</div>
      <header className={`site-header${searchOpen ? ' site-header--searching' : ''}`} data-scrolled={scrolled}>
        <div className="container header-inner" ref={headerRow}>
          <Brand store={store} />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navLinks.map((link) => (
              <SiteLink key={link.href} href={link.href} aria-current={currentPage(page, link.page)}>{link.label}</SiteLink>
            ))}
          </nav>
          <div className="header-actions">
            <button className="icon-button header-search-toggle" type="button" ref={searchButton}
              aria-label="Search the catalogue" aria-keyshortcuts="/" aria-expanded={searchOpen} onClick={openSearch}>
              <Search size={21} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <SiteLink className="button button-small header-visit" href="/visit/" aria-current={currentPage(page, 'visit')}><MapPin size={15} /> Visit the shop</SiteLink>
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
                  <SiteLink key={link.href} href={link.href} aria-current={currentPage(page, link.page)}>{link.label}</SiteLink>
                ))}
              </nav>
            </details>
          </div>
        </div>
        <SiteSearch key={search.session} open={searchOpen} initialQuery={search.initialQuery} inputRef={searchInput}
          onClose={closeSearch} onSearch={showResults} onNavigate={goTo} />
      </header>
    </>
  )
}

function WhatsApp({ store, message, children = 'Ask on WhatsApp', className = 'button' }) {
  if (!store.whatsapp) return null
  const href = `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`
  return <SiteLink className={className} href={href} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />{children}</SiteLink>
}

function WhatsAppShortcut({ store }) {
  if (!store.whatsapp) return null
  return (
    <SiteLink className="whatsapp-shortcut" href={`https://wa.me/${store.whatsapp}`} target="_blank"
      rel="noopener noreferrer" aria-label={`Chat with ${store.name} on WhatsApp`} title="Chat on WhatsApp">
      <MessageCircle size={30} strokeWidth={1.65} aria-hidden="true" />
      <Phone className="whatsapp-handset" size={13} strokeWidth={1.9} aria-hidden="true" />
    </SiteLink>
  )
}

function Photo({ photo, tone = 'ink', variant = '', eager = false, decorative = false, onSettled }) {
  const image = useRef(null)
  // Starts visible so server-rendered photos never flash; only an image that is still loading is held back and faded in.
  const [ready, setReady] = useState(true)

  useEffect(() => {
    if (image.current && !image.current.complete) setReady(false)
  }, [photo?.url])

  function settle(event) {
    setReady(true)
    onSettled?.(event)
  }

  return (
    <div className={`photo photo--${tone} ${variant ? `photo--${variant}` : ''} ${photo ? 'has-photo' : 'is-placeholder'}`}>
      {photo ? (
        <img ref={image} src={photo.url} alt={decorative ? '' : photo.alt} loading={eager ? 'eager' : 'lazy'} data-ready={ready}
            fetchPriority={eager ? 'high' : 'auto'} decoding={onSettled ? 'sync' : 'async'} onLoad={settle} onError={settle} />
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
      <div className="container footer-grid" data-reveal>
        <div><Brand store={store} stacked /><p>Wholesale fabrics and gifting boxes{store.locality ? ` in ${store.locality}` : ''}.</p></div>
        <div>
          <h2>Explore</h2>
          <SiteLink href="/catalogue/">Fabric catalogue</SiteLink>
          <SiteLink href="/festivals/">Festival collection</SiteLink>
          <SiteLink href="/our-story/">Our story</SiteLink>
          <SiteLink href="/visit/">Visit the shop</SiteLink>
          <SiteLink href="/privacy-and-terms/">Privacy &amp; terms</SiteLink>
        </div>
        <div>
          <h2>Get in touch</h2>
          {(store.address || store.locality) && <address>{store.address || store.locality}</address>}
          {store.phone && <SiteLink href={`tel:${store.phone}`}>{displayPhone(store.phone)}</SiteLink>}
          {store.email && <SiteLink href={`mailto:${store.email}`}>{store.email}</SiteLink>}
          <WhatsApp store={store} className="footer-whatsapp" message={`Hello ${store.name}, I’d like to ask about your fabrics.`} />
          {!store.address && !store.phone && !store.email && !store.whatsapp && <SiteLink href="/visit/">Store information</SiteLink>}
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
        <SiteLink className="text-link" href="/catalogue/">View the full catalogue</SiteLink>
      </div>
      <div className="collection-grid">
        {categories.map((category) => (
          <SiteLink className="collection-card" href={category.url} key={category.slug}>
            <Photo photo={category.image} tone={tones[category.slug] || 'slate'} variant="collection" decorative />
            <div className="collection-content">
              <h3>{category.name}</h3>
              <p>{category.description}</p>
            </div>
          </SiteLink>
        ))}
      </div>
    </section>
  )
}

function ProductPricing({ pricing, compact = false }) {
  if (!pricing) return null

  const { wholesale, retailMrp } = pricing
  const difference = retailMrp - wholesale
  const discount = retailMrp > 0 ? difference / retailMrp : 0

  if (!compact) {
    return (
      <div className="product-pricing">
        <p className="price-label">Wholesale price</p>
        <p className="price-line">
          <span className="wholesale-price num">{rupees.format(wholesale)}</span>
          {retailMrp != null && (
            <span className="price-mrp">
              <span className="visually-hidden">Retail MRP </span>
              <s className="num">{rupees.format(retailMrp)}</s>
            </span>
          )}
        </p>
        {discount > 0 && (
          <p className="price-off">
            <span className="num">{percentage.format(discount)} off</span>
            <span aria-hidden="true" className="price-off-dot" />
            <span>Save <span className="num">{rupees.format(difference)}</span></span>
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="product-pricing product-pricing--compact">
      <dl className="product-price-amounts">
        <div className="price-primary">
          <dt>Wholesale price</dt>
          <dd className="wholesale-price num">{rupees.format(wholesale)}</dd>
        </div>
        {retailMrp != null && (
          <div className="price-secondary">
            <dt>Retail MRP</dt>
            <dd className="retail-price num"><span className="retail-price-amount">{rupees.format(retailMrp)}</span></dd>
          </div>
        )}
      </dl>
    </div>
  )
}

function ProductCard({ product }) {
  return (
    <SiteLink className="product-card" href={product.url}>
      <div className={`product-card-image${product.image ? ' product-card-image--framed' : ''}`}>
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
    </SiteLink>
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
          <SiteLink className="button button-light" href="/visit/"><MapPin size={17} /> Plan your visit</SiteLink>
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
          <SiteLink className="button button-light" href="/festivals/">Explore the festival collection</SiteLink>
        </div>
        <Gift className="festival-mark" size={110} strokeWidth={.65} aria-hidden="true" />
      </div>
    </section>
  )
}

function HeroSlideshow({ images }) {
  const [autoplay, setAutoplay] = useState(null)
  const [selected, setSelected] = useState(0)
  const [{ active, previous }, setFrame] = useState({ active: 0, previous: null })
  const slideImages = useRef([])

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    setAutoplay(!reducedMotion.matches)

    function stopForReducedMotion(event) {
      if (event.matches) setAutoplay(false)
    }

    reducedMotion.addEventListener('change', stopForReducedMotion)
    return () => reducedMotion.removeEventListener('change', stopForReducedMotion)
  }, [])

  useEffect(() => {
    if (!autoplay || images.length < 2 || selected !== active) return

    const timer = window.setInterval(() => {
      if (!document.hidden) setSelected((active + 1) % images.length)
    }, 5500)

    return () => window.clearInterval(timer)
  }, [autoplay, images.length, selected, active])

  useEffect(() => {
    const image = slideImages.current[selected]
    if (selected === active || !image) return

    // Decode the incoming photo before covering the current one.
    let cancelled = false
    image.decode().then(() => {
      if (!cancelled) setFrame({ active: selected, previous: active })
    }).catch(() => {
      if (!cancelled) setSelected(active)
    })

    return () => { cancelled = true }
  }, [selected, active])

  if (images.length < 2) return <Photo photo={images[0]} variant="hero" eager />

  return (
    <div className="hero-slideshow" role="group" aria-label="Homepage slideshow">
      <div className="hero-slideshow-stage" data-fading={previous !== null}>
        {images.map((photo, index) => (
          <img key={photo.url} src={photo.url} alt={photo.alt} className="hero-slide" data-fit={photo.fit}
            data-slide={index === active ? 'active' : index === previous ? 'previous' : undefined}
            aria-hidden={index !== active || undefined} fetchpriority={index === 0 ? 'high' : 'low'} decoding="async"
            ref={(image) => { slideImages.current[index] = image }} />
        ))}
      </div>
      <div className="hero-slideshow-controls">
        {autoplay !== null && (
          <>
            <button type="button" className="hero-slideshow-playback" aria-label={autoplay ? 'Pause slideshow' : 'Play slideshow'}
              onClick={() => setAutoplay(!autoplay)}>
              {autoplay ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>
            <div className="hero-slideshow-selectors" role="group" aria-label="Choose a photo">
              {images.map((photo, index) => (
                <button type="button" key={photo.url} className="hero-slide-selector" aria-label={`Show photo ${index + 1}`}
                  aria-current={index === active || undefined} onClick={() => { setAutoplay(false); setSelected(index) }} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Home({ store, categories, featured }) {
  const { familyTradeSince, firstMarket, shopOpened } = store.history
  const heroSlides = store.heroSlides ?? (store.heroImage ? [store.heroImage] : [])

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">The fabric shop</p>
            <h1 id="hero-title">A finer choice<br /><em>of fabric.</em></h1>
            <p className="hero-description">Discover fabrics for suits, pants, shirts and kurta pajama, plus gifting boxes, from our family-run shop{store.locality ? ` in ${store.locality}` : ''}.</p>
            <div className="button-row">
              <SiteLink className="button" href="/catalogue/">Browse catalogue</SiteLink>
              <SiteLink className="button button-outline" href="/visit/"><MapPin size={17} /> Plan your visit</SiteLink>
            </div>
          </div>
          <HeroSlideshow images={heroSlides} />
        </div>
      </section>
      <Collections categories={categories} />
      <FestivalInvitation />
      {!!featured.length && (
        <section className="featured section" aria-labelledby="featured-heading" data-reveal>
          <div className="container">
            <div className="section-head section-head--split">
              <h2 id="featured-heading">From the catalogue</h2>
              <SiteLink className="text-link" href="/catalogue/">Browse all fabrics</SiteLink>
            </div>
            <ProductGrid products={featured} />
          </div>
        </section>
      )}
      <section className="section container story-preview" aria-labelledby="story-preview-heading" data-reveal>
        <Photo photo={store.storyImage} tone="slate" variant="story" decorative />
        <div className="story-preview-copy">
          <p className="eyebrow">Our story</p>
          <h2 id="story-preview-heading">A family trade since {familyTradeSince}</h2>
          <p>Our family’s fabric business began in {firstMarket}. In {shopOpened}, {store.owner} and his brother opened {store.name} in {store.locality}.</p>
          <SiteLink className="text-link" href="/our-story/">Get to know the shop</SiteLink>
        </div>
      </section>
      <VisitInvitation store={store} />
    </>
  )
}

function Breadcrumb({ children }) {
  return <nav className="breadcrumb" aria-label="Breadcrumb"><SiteLink href="/">Home</SiteLink><span aria-hidden="true">/</span>{children}</nav>
}

function Catalogue({ catalogueTitle, category, summary, tabs, path, items }) {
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

function PackagingComparison({ sleeve, box, onSettled }) {
  const ready = useRef(new Set())

  function markReady(photo) {
    ready.current.add(photo)
    if (ready.current.size === 2) onSettled()
  }

  return (
    <div className="packaging-comparison">
      <div className="packaging-views">
        <figure className="packaging-view">
          <Photo photo={sleeve} eager onSettled={() => markReady(sleeve)} />
          <figcaption>Outer sleeve</figcaption>
        </figure>
        <ArrowRight className="packaging-arrow" size={19} aria-hidden="true" />
        <figure className="packaging-view">
          <Photo photo={box} eager onSettled={() => markReady(box)} />
          <figcaption>Gift box inside</figcaption>
        </figure>
      </div>
      <p>Slide off the outer sleeve to reveal the gift box.</p>
    </div>
  )
}

function ProductGallery({ images, note, tone }) {
  const [selection, setSelection] = useState({ active: 0, visible: 0, previous: null })
  const { active, visible, previous } = selection
  const hasPhotos = images.length > 0
  const hasNavigation = images.length > 1
  const slideIndices = [previous, visible, active === visible ? null : active].filter((index) => index !== null)
  const box = images.find((photo) => photo.packagingRole === 'box')
  const comparisonIndex = box ? images.findIndex((photo) => photo.packagingRole === 'sleeve') : -1

  function selectPhoto(index) {
    setSelection((current) => {
      if (index === current.active) return current
      if (index === current.previous) return { active: index, visible: index, previous: current.visible }
      return { ...current, active: index, previous: null }
    })
  }

  function showPhoto(index) {
    // Keep the current photo in place until the next image is ready to show.
    setSelection((current) => (
      index === current.active && index !== current.visible
        ? { active: index, visible: index, previous: current.visible }
        : current
    ))
  }

  function stepPhoto(direction) {
    selectPhoto((active + direction + images.length) % images.length)
  }

  function handleGalleryKey(event) {
    if (!hasNavigation || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    stepPhoto(event.key === 'ArrowLeft' ? -1 : 1)
  }

  return (
    <div className="gallery" role="group" aria-label="Product photos" onKeyDown={handleGalleryKey}>
      <div className={`gallery-stage${hasPhotos ? ' gallery-stage--framed' : ''}`}>
        <div className="gallery-slides">
          {hasPhotos ? slideIndices.map((index) => (
            <div key={index} className="gallery-slide"
              data-slide={index === visible ? 'visible' : index === previous ? 'previous' : 'pending'}
              aria-hidden={index !== visible || undefined}>
              {index === comparisonIndex
                ? <PackagingComparison sleeve={images[index]} box={box} onSettled={() => showPhoto(index)} />
                : <Photo photo={images[index]} tone={tone} variant="detail" eager onSettled={() => showPhoto(index)} />}
            </div>
          )) : <Photo tone={tone} variant="detail" />}
        </div>
        {hasNavigation && (
          <>
            <button type="button" className="gallery-arrow gallery-arrow--previous" aria-label="Previous photo" onClick={() => stepPhoto(-1)}>
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button type="button" className="gallery-arrow gallery-arrow--next" aria-label="Next photo" onClick={() => stepPhoto(1)}>
              <ChevronRight size={22} aria-hidden="true" />
            </button>
            <span className="visually-hidden" role="status">Photo {visible + 1} of {images.length}{visible === comparisonIndex && ', outer sleeve and gift box'}</span>
          </>
        )}
      </div>
      {note && <p className="gallery-note">{note}</p>}
      {hasNavigation && (
        <div className="thumbnails" role="group" aria-label="Choose a photo">
          {images.map((photo, index) => (
            <button type="button" key={photo.url} aria-label={index === comparisonIndex ? 'Show outer sleeve and gift box' : `Show photo ${index + 1}${photo.alt ? `, ${photo.alt}` : ''}`}
              aria-pressed={active === index} onClick={() => selectPhoto(index)}>
              {index === comparisonIndex ? (
                <div className="packaging-thumbnail">
                  <Photo photo={photo} decorative />
                  <Photo photo={box} decorative />
                </div>
              ) : <Photo photo={photo} decorative />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function FabricMeasurements({ measurements }) {
  if (!measurements.length) return null

  return (
    <section aria-labelledby="fabric-measurements-heading">
      <h2 id="fabric-measurements-heading">Fabric measurements</h2>
      <div className="measurement-grid">
        {measurements.map(({ name, length, width }) => (
          <div className="measurement-card" key={name}>
            <div>
              <h3>{name}</h3>
              <dl className="measurement-values">
                {length && <div><dt>Length</dt><dd><Num>{length}</Num></dd></div>}
                {width && <div><dt>Width</dt><dd><Num>{width}</Num></dd></div>}
              </dl>
            </div>
            <div className="fabric-cut-diagram" aria-hidden="true">
              <span className="fabric-cut-swatch" />
              {length && <span className="fabric-cut-axis fabric-cut-axis--length" />}
              {width && <span className="fabric-cut-axis fabric-cut-axis--width" />}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function FabricDetail({ store, product, related }) {
  const [colour, setColour] = useState('')
  const specs = Object.entries(product.specs)
  const callForDetails = !product.sample && product.phoneEnquiry && store.phone
  const hasWhatsApp = !product.sample && store.whatsapp
  const message = `Hello ${store.name}, I’d like to ask about ${product.name}${colour ? ` in ${colour}` : ''}. Could you share current availability and wholesale pricing?`
  return (
    <>
      <div className="container product-page">
        <Breadcrumb><SiteLink href="/catalogue/">Catalogue</SiteLink><span aria-hidden="true">/</span><SiteLink href={product.categoryUrl}>{product.category}</SiteLink><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span></Breadcrumb>
        <div className="product-layout">
          <ProductGallery key={product.slug} images={product.images} note={product.imageNote} tone={tones[product.categorySlug] || 'slate'} />
          <div className="product-details">
            <p className="eyebrow">{product.category}</p>
            <h1>{product.name}</h1>
            <div className="product-status">
              {product.sample && <span className="sample-label sample-label--inline">Sample listing</span>}
              <span className={`status ${product.available ? 'status--available' : ''}`}>
                {product.available && <Check size={15} strokeWidth={2.4} aria-hidden="true" />}
                {product.sample ? 'Example status: ' : ''}{product.available ? 'Available' : 'Currently unavailable'}
              </span>
              {product.brand && <span className="product-brand">by {product.brand}</span>}
              <p className="product-fabric-note"><FabricNote /></p>
            </div>
            <ProductPricing pricing={product.pricing} />
            {(product.measurements.length > 0 || product.boxContentsNote) && (
              <div className="fabric-measurements">
                <FabricMeasurements measurements={product.measurements} />
                {product.boxContentsNote && <p className="box-contents-note"><FabricNote text={product.boxContentsNote} /></p>}
              </div>
            )}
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
                <dl>{specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd><Num>{value}</Num></dd></div>)}</dl>
              </div>
            )}
            <div className="fabric-enquiry">
              <p>{callForDetails ? 'Call to confirm current colour combinations, stock and wholesale details.' :
                product.sample ? 'This is an example of a catalogue listing.' : 'Ask about wholesale rates, current stock and bulk orders.'}</p>
              <div className="button-row">
                {callForDetails && <SiteLink className="button" href={`tel:${store.phone}`}><Phone size={17} aria-hidden="true" /> Call for details</SiteLink>}
                {hasWhatsApp && <WhatsApp store={store} message={message} className={callForDetails ? 'button button-outline' : 'button'} />}
                <SiteLink className={`button${callForDetails || hasWhatsApp ? ' button-outline' : ''}`} href="/visit/"><MapPin size={17} /> Visit the shop</SiteLink>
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
              <SiteLink className="text-link" href={product.categoryUrl}>View collection</SiteLink>
            </div>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  )
}

function Story({ store }) {
  const { familyTradeSince, firstMarket, shopOpened } = store.history

  return (
    <>
      <section className="page-intro">
        <div className="container">
          <Breadcrumb><span aria-current="page">Our story</span></Breadcrumb>
          <h1>Our story</h1>
          <p>From {firstMarket} to our shop in {store.locality}, in {store.owner}’s words.</p>
        </div>
      </section>
      <article className="container story-article" aria-labelledby="story-heading">
        <section className="story-preview story-opening" data-reveal>
          <Photo photo={store.storyImage} tone="slate" variant="story" />
          <div className="story-preview-copy">
            <p className="eyebrow">{store.name}</p>
            <h2 id="story-heading">The fabric trade is in our blood</h2>
            <p>My father started his fabric business in {firstMarket} in {familyTradeSince}. He built it one customer at a time, and he taught us that good cloth is something you have to see and touch to trust.</p>
            <p>I grew up around that work. Long before I stood behind a counter myself, I was learning how a good fabric feels in the hand, how it hangs, and how the right shade can change the way a person looks in a suit. Some of it I was taught. Most of it I learned by watching.</p>
            <p>In {shopOpened}, my brother and I opened {store.name} in {store.locality}, one of the oldest and busiest markets in Delhi. It was a big step for us. We wanted to carry on what our father began, in a shop of our own, and we wanted to do it the right way.</p>
            <p>Today I run the shop. I am proud to carry on the work my father began. I try to run it the way he did: with honest advice, fair rates and time for every customer.</p>
          </div>
        </section>
        <div className="story-chapters">
          <section className="story-chapter" aria-labelledby="story-sixty-years" data-reveal>
            <h2 id="story-sixty-years">More than sixty years, one simple idea</h2>
            <p>A lot has changed since {familyTradeSince}. The market is busier. Tastes have changed, and so have the clothes people wear. But the idea at the heart of our work is the same. Fabric is something you choose with your hands and your eyes, and it is best chosen with someone who knows it well.</p>
            <p>That is why we have never tried to be complicated. We do a few things, and we try to do them well.</p>
          </section>
          <section className="story-chapter" aria-labelledby="story-what-we-do" data-reveal>
            <h2 id="story-what-we-do">What we do</h2>
            <p>At the shop, we carry fabric for suits, shirts, pants and kurta pajama. Some people come to us for a single suit length for a wedding. Some come for shirt fabric for the whole year. Some come for kurta pajama before a festival. We are happy to help with all of it.</p>
            <p>We also make fabric gift boxes. They are a neat and thoughtful way to give cloth to someone you care about, whether it is for a wedding, a festival or a special day.</p>
            <p>If you are looking for wholesale rates, I am happy to talk you through what we have. Buying in bulk is a big decision, so I like to sit down with you, hear what you need and show you the options before you decide anything.</p>
          </section>
          <section className="story-chapter" aria-labelledby="story-choosing-fabric" data-reveal>
            <h2 id="story-choosing-fabric">Tell me what you are having stitched</h2>
            <p>When you come in, tell me what you are having stitched. A suit for a wedding? Shirts for the office? Kurta pajama for Diwali? Once I know what you have in mind, I can bring out the fabrics that suit it.</p>
            <p>We put a few shades side by side. You feel the weave. You see how each fabric falls. A photo can only show so much, and a screen can never show the true colour or the true feel of cloth. This is the part that helps you choose well.</p>
            <p>There is no hurry. Take your time, look at a few more, and ask me anything. A good choice is worth a few extra minutes.</p>
          </section>
          <section className="story-chapter" aria-labelledby="story-carrying-forward" data-reveal>
            <h2 id="story-carrying-forward">Carrying it forward</h2>
            <p>I think often about how this work began. One man, one market, and a belief that people deserve honest cloth and honest advice. That belief is still what we stand on today.</p>
            <p>Whether you have been buying from us for years or you are walking in for the first time, you are welcome here. Come in, sit down and let us find the right fabric together.</p>
            <p>Helping someone make that choice is still my favourite part of being behind the counter.</p>
          </section>
          <footer className="story-signoff">
            <p><strong>{store.owner}</strong></p>
            <SiteLink className="text-link" href="/catalogue/">Explore the catalogue</SiteLink>
          </footer>
        </div>
      </article>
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
              <SiteLink className="button" href="/visit/"><MapPin size={17} /> Visit the shop</SiteLink>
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
            {store.phone ? <SiteLink href={`tel:${store.phone}`}>{displayPhone(store.phone)}</SiteLink> : <p>Phone number coming soon.</p>}
          </ContactItem>
          {store.email && <ContactItem icon={Mail} title="Email"><SiteLink href={`mailto:${store.email}`}>{store.email}</SiteLink></ContactItem>}
          <div className="button-row contact-buttons">
            {store.mapUrl && <SiteLink className="button" href={store.mapUrl} target="_blank" rel="noopener noreferrer"><MapPin size={17} /> Open in Google Maps</SiteLink>}
            <WhatsApp store={store} className="button button-outline" message={`Hello ${store.name}, I’d like to ask about visiting the shop or placing a bulk enquiry.`} />
            {!store.mapUrl && !store.whatsapp && <SiteLink className="button button-outline" href="/catalogue/">Browse catalogue</SiteLink>}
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
            <p>Catalogue searches run in your browser. Our hosting provider may process technical details such as your IP address, browser information and the pages you request to deliver and secure the site.</p>
          </section>
          <section>
            <h2>Phone and WhatsApp enquiries</h2>
            <p>When you contact us, we use your phone number and the details you share to respond to and follow up on your enquiry. WhatsApp handles messages according to its own privacy policy.</p>
            <p className="policy-links">
              <SiteLink className="text-link" href="https://www.whatsapp.com/legal/privacy-policy">WhatsApp Privacy Policy</SiteLink>
            </p>
          </section>
          {store.mapEmbed && (
            <section>
              <h2>Google Maps</h2>
              <p>When the embedded map loads on the Visit the shop page, your browser connects to Google. Google may use cookies depending on your browser settings. Use of the map is subject to Google’s terms and privacy policy.</p>
              <p className="policy-links">
                <SiteLink className="text-link" href="https://www.google.com/help/terms_maps/">Google Maps Terms</SiteLink>
                <SiteLink className="text-link" href="https://policies.google.com/privacy">Google Privacy Policy</SiteLink>
              </p>
            </section>
          )}
          <section>
            <h2>Privacy questions</h2>
            <p>Contact the shop if you have a privacy question or want to ask us to correct or delete personal details you shared with us.</p>
            <p className="policy-links">
              {store.phone && <SiteLink className="text-link" href={`tel:${store.phone}`}>Call {displayPhone(store.phone)}</SiteLink>}
              <SiteLink className="text-link" href="/visit/">Shop contact details</SiteLink>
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
      <SiteLink href="/catalogue/" className="button">Browse catalogue</SiteLink>
    </section>
  )
}

const pages = { home: Home, catalogue: Catalogue, product: FabricDetail, story: Story, festival: Festival, visit: Visit, privacyAndTerms: PrivacyAndTerms, notFound: NotFound }

const normalizePath = (path) => (path.length > 1 ? path.replace(/\/$/, '') : path)
const pageByPath = new Map()
const pageForPath = (pathname) => pageByPath.get(normalizePath(pathname)) ?? 'notFound'

function jumpTo(top) {
  const root = document.documentElement
  root.style.scrollBehavior = 'auto'
  window.scrollTo(0, top)
  root.style.scrollBehavior = ''
}

const scrollPositions = new Map()

function Layout() {
  const { pathname, key } = useLocation()
  const navigationType = useNavigationType()
  const page = pageForPath(pathname)
  const mainContent = useRef(null)
  const mounted = useRef(false)
  const locationKey = useRef(key)

  useIsoLayoutEffect(() => {
    shell.hydrated = true
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    const remember = () => scrollPositions.set(locationKey.current, window.scrollY)
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [])

  useIsoLayoutEffect(() => {
    locationKey.current = key
  }, [key])

  // Entrance animations belong to the first page load only; after that, pages swap in place without replaying them.
  useIsoLayoutEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    document.documentElement.setAttribute('data-navigated', '')
    jumpTo(navigationType === 'POP' ? (scrollPositions.get(key) ?? 0) : 0)
    mainContent.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.removeAttribute('data-pending')
        entry.target.setAttribute('data-revealed', '')
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -40px', threshold: 0.05 })

    // Only blocks that start below the fold are held back; anything already on screen is left alone.
    document.querySelectorAll('[data-reveal]:not([data-revealed])').forEach((section) => {
      if (section.getBoundingClientRect().top < window.innerHeight) return
      section.setAttribute('data-pending', '')
      observer.observe(section)
    })

    return () => {
      observer.disconnect()
      document.querySelectorAll('[data-pending]').forEach((section) => section.removeAttribute('data-pending'))
    }
  }, [pathname])

  return (
    <>
      <Header page={page} pathname={pathname} store={store} />
      <main id="main-content" ref={mainContent} tabIndex={-1}><Outlet /></main>
      <Footer store={store} />
      <WhatsAppShortcut store={store} />
    </>
  )
}

function PageView({ page, ...props }) {
  const Page = pages[page]
  return <Page store={store} {...props} />
}

function pageRoute(pathname, page, props = {}) {
  pageByPath.set(normalizePath(pathname), page)
  const element = <PageView key={pathname} page={page} {...props} />
  return pathname === '/' ? { index: true, element } : { path: pathname.replace(/^\/|\/$/g, ''), element }
}

const pageRoutes = [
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

const routes = [{ path: '/', element: <Layout />, children: pageRoutes }]

export const createRoot = ViteReactSSG({ routes })
