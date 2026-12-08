import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { MapPin, Menu, Search, X } from 'lucide-react'
import { catalogueUrl, emptyFilters } from '../catalogue.js'
import { SiteLink } from './SiteLink.jsx'
import { SiteSearch } from './SiteSearch.jsx'
import { Brand } from './Brand.jsx'
import { navLinks } from '../lib/constants.js'

function currentPage(page, target) {
  return page === target || (page === 'product' && target === 'catalogue') ? 'page' : undefined
}

export function Header({ store, page, pathname }) {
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
