import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronRight, Menu, Phone, Search, X } from 'lucide-react'
import { displayPhone } from '../lib/format.jsx'
import { EnquiryButton } from './Enquiries.jsx'
import { catalogueUrl, emptyFilters, localizeStore } from '../catalogue.js'
import { SiteLink } from './SiteLink.jsx'
import { SiteSearch } from './SiteSearch.jsx'
import { Brand } from './Brand.jsx'
import { navLinks } from '../lib/constants.js'
import { useI18n } from '../lib/i18n.jsx'
import { localizedPath } from '../lib/pagePaths.js'

function currentPage(page, target) {
  return page === target || (page === 'product' && target === 'catalogue') ? 'page' : undefined
}

const headerLinks = [
  ...navLinks,
  { href: '/visit/', label: 'Visit the shop', labelHi: 'दुकान पर आएँ', page: 'visit' },
]
const languageKey = 'goyal-textiles:language'

function LanguageSwitcher({ inMenu = false }) {
  const { language, t } = useI18n()
  const { pathname, search, hash } = useLocation()
  const href = (locale) => `${localizedPath(pathname, locale)}${search}${hash}`
  function remember(locale) {
    try {
      localStorage.setItem(languageKey, locale)
    } catch {
      // The language always remains encoded in the URL.
    }
  }
  return (
    <div className="language-switcher" role="group" aria-label={t('Website language', 'वेबसाइट की भाषा')}>
      <Link to={href('en')} onClick={() => remember('en')} hrefLang="en-IN" lang="en" aria-label="English" aria-current={language === 'en' ? 'page' : undefined}>{inMenu ? 'English' : 'EN'}</Link>
      <Link to={href('hi')} onClick={() => remember('hi')} hrefLang="hi-IN" lang="hi" aria-current={language === 'hi' ? 'page' : undefined}>हिन्दी</Link>
    </div>
  )
}

export function Header({ store, page, pathname }) {
  const { language, t } = useI18n()
  const { locality } = localizeStore(store, language)
  const navigate = useNavigate()
  const [search, setSearch] = useState({ open: false, session: 0, initialQuery: '' })
  const searchOpen = search.open
  const searchButton = useRef(null)
  const searchInput = useRef(null)
  const mobileMenu = useRef(null)
  const headerRow = useRef(null)
  const [scrolled, setScrolled] = useState(false)
  const firstVisit = useRef(true)

  // Only a fresh visit to the root can default to Hindi. Never rewrite a
  // shared product URL, a Back navigation, or an explicit English selection.
  useEffect(() => {
    if (!firstVisit.current) return
    firstVisit.current = false
    if (window.location.pathname !== '/' || !window.matchMedia('(max-width: 865px)').matches) return
    let preferred
    try {
      preferred = localStorage.getItem(languageKey)
    } catch {
      // Respect the current URL when preferences cannot be saved.
      return
    }
    if (preferred === 'hi' || (!preferred && /^hi(?:-|$)/i.test(navigator.language))) {
      navigate(`/hi/${window.location.search}${window.location.hash}`, { replace: true })
    }
  }, [navigate])

  useEffect(() => {
    const update = () => {
      const top = window.scrollY
      setScrolled((current) => top > (current ? 10 : 48))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  // The header stays mounted across pages, so close the menu and search when the page changes.
  useEffect(() => {
    if (mobileMenu.current) mobileMenu.current.open = false
    setSearch((current) => (current.open ? { ...current, open: false } : current))
  }, [pathname, language])

  useEffect(() => {
    const menu = mobileMenu.current
    const wide = window.matchMedia('(min-width: 866px)')
    function dismiss(event) {
      if (menu.open && !menu.contains(event.target)) menu.open = false
    }
    function onResize() {
      if (wide.matches) menu.open = false
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    wide.addEventListener('change', onResize)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      wide.removeEventListener('change', onResize)
    }
  }, [])

  // React 18 cannot render a boolean `inert`, so the header row is made inert (unreachable while the
  // search covers it) through the DOM property instead.
  useEffect(() => {
    if (headerRow.current) headerRow.current.inert = searchOpen
  }, [searchOpen])

  function closeSearch(restoreFocus = true) {
    setSearch((current) => (current.open ? { ...current, open: false } : current))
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
    navigate(localizedPath(catalogueUrl('/catalogue/', { ...emptyFilters, q: term }), language))
    closeSearch()
  }

  function goTo(url) {
    navigate(localizedPath(url, language))
    closeSearch(false)
  }

  // "/" or Ctrl/Cmd + K opens the search from anywhere on the site.
  useEffect(() => {
    function shortcut(event) {
      if (event.isComposing || document.querySelector('dialog[open]')) return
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
      <SiteLink className="skip-link" href="#main-content">{t('Skip to content', 'सीधे मुख्य जानकारी पर जाएँ')}</SiteLink>
      <div className="announcement">
        {locality && <>{locality} <span aria-hidden="true">·</span> </>}{t(`Wholesale and retail since ${store.history.shopOpened}`, `${store.history.shopOpened} से थोक और खुदरा में कपड़े`)}
        {store.phone && (
          <a href={`tel:${store.phone}`} className={page === 'product' ? 'product-call' : undefined}>
            <Phone size={14} aria-hidden="true" />
            {page === 'product' ? t('Call', 'फ़ोन करें') : displayPhone(store.phone)}
          </a>
        )}
      </div>
      <header className={`site-header${searchOpen ? ' site-header--searching' : ''}`} data-scrolled={scrolled}>
        <div className="container header-inner" ref={headerRow}>
          <Brand store={store} />
          <nav className="desktop-nav" aria-label={t('Main navigation', 'वेबसाइट के मुख्य लिंक')}>
            {headerLinks.map((link) => (
              <SiteLink key={link.href} href={link.href} aria-current={currentPage(page, link.page)}>{t(link.label, link.labelHi)}</SiteLink>
            ))}
          </nav>
          <div className="header-actions">
            <LanguageSwitcher />
            <EnquiryButton />
            <button className="icon-button header-search-toggle" type="button" ref={searchButton}
              aria-label={t('Search the catalogue', 'कैटलॉग में खोजें')} aria-keyshortcuts="/" aria-expanded={searchOpen} onClick={openSearch}>
              <Search size={21} strokeWidth={1.6} aria-hidden="true" />
            </button>
            {store.phone && <a className="button button-small header-call" href={`tel:${store.phone}`}><Phone size={16} aria-hidden="true" />{t('Call', 'फ़ोन करें')}</a>}
            <details className="mobile-menu" ref={mobileMenu}
              onToggle={(event) => {
                event.currentTarget.querySelector('nav')?.toggleAttribute('inert', !event.currentTarget.open)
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
              <summary className="icon-button" aria-label={t('Main menu', 'मुख्य मेनू')}>
                <Menu className="toggle-icon" size={23} strokeWidth={1.6} aria-hidden="true" />
                <X className="toggle-icon toggle-icon--close" size={23} strokeWidth={1.6} aria-hidden="true" />
              </summary>
              <div className="menu-shade" aria-hidden="true" onClick={() => {
                mobileMenu.current.open = false
                mobileMenu.current.querySelector('summary')?.focus({ preventScroll: true })
              }} />
              <nav aria-label={t('Main navigation', 'वेबसाइट के मुख्य लिंक')} inert="">
                <div className="mobile-menu-tools">
                  <LanguageSwitcher inMenu />
                  <EnquiryButton inMenu onOpen={() => {
                    mobileMenu.current.open = false
                    mobileMenu.current.querySelector('summary')?.focus({ preventScroll: true })
                  }} />
                </div>
                {headerLinks.map((link) => (
                  <SiteLink key={link.href} href={link.href} onClick={() => { mobileMenu.current.open = false }}
                    aria-current={currentPage(page, link.page)}>
                    {t(link.label, link.labelHi)}
                    <ChevronRight size={18} aria-hidden="true" />
                  </SiteLink>
                ))}
              </nav>
            </details>
          </div>
        </div>
        {search.session > 0 && <SiteSearch key={search.session} open={searchOpen} initialQuery={search.initialQuery} inputRef={searchInput}
          onClose={closeSearch} onSearch={showResults} onNavigate={goTo} />}
      </header>
    </>
  )
}
