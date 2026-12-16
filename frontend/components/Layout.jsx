import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { store } from '../catalogue.js'
import { basePagePath, pageForPath } from '../lib/pagePaths.js'
import { Header } from './Header.jsx'
import { Footer } from './Footer.jsx'
import { ContactBar } from './WhatsApp.jsx'
import { EnquiryProvider } from './Enquiries.jsx'
import { productMessage } from '../lib/contact.js'
import { useI18n } from '../lib/i18n.jsx'
import { shell } from '../lib/shell.js'
import { useIsoLayoutEffect } from '../lib/useIsoLayoutEffect.js'

function jumpTo(top) {
  const root = document.documentElement
  const previous = root.style.scrollBehavior
  root.style.scrollBehavior = 'auto'
  window.scrollTo(0, top)
  root.style.scrollBehavior = previous
}

const scrollPositions = new Map()

// Keep the tabs in view when switching categories from deep in the results.
// Use the section's normal position because the toolbar itself may already be stuck.
function catalogueTabTop(tab) {
  const section = tab.closest('.catalogue-body')
  const tools = tab.closest('.catalogue-tools')
  const start = window.scrollY + section.getBoundingClientRect().top + parseFloat(getComputedStyle(section).paddingTop)
  const sticky = getComputedStyle(tools).display === 'contents' ? tools.querySelector('.catalogue-controls') : tools
  const header = parseFloat(getComputedStyle(sticky).top) || 0
  return Math.min(window.scrollY, Math.max(0, start - header))
}

export function Layout({ product, origin }) {
  const { language } = useI18n()
  const [siteOrigin, setSiteOrigin] = useState(origin)
  const [colourIndex, setColourIndex] = useState(-1)
  const message = product && !product.sample
    ? productMessage(store, product, product.colours[colourIndex]?.name, language, siteOrigin)
    : undefined
  useIsoLayoutEffect(() => {
    if (!origin) setSiteOrigin(window.location.origin)
  }, [origin])
  useIsoLayoutEffect(() => setColourIndex(-1), [product?.slug])
  const location = useLocation()
  const { key } = location
  const pathname = basePagePath(location.pathname)
  const navigationType = useNavigationType()
  const page = pageForPath(pathname)
  const mainContent = useRef(null)
  const previousPage = useRef(null)
  const locationKey = useRef(key)

  useIsoLayoutEffect(() => {
    shell.hydrated = true
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    const remember = () => scrollPositions.set(locationKey.current, window.scrollY)
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [])

  useIsoLayoutEffect(() => {
    // A live catalogue query replaces the current history entry. Retain its scroll
    // position for Back from a product without keeping a key for every keystroke.
    if (navigationType === 'REPLACE' && locationKey.current !== key) {
      scrollPositions.delete(locationKey.current)
      scrollPositions.set(key, window.scrollY)
    }
    locationKey.current = key
  }, [key, navigationType])

  // Entrance animations belong to the first page load only; after that, pages swap in place without replaying them.
  useIsoLayoutEffect(() => {
    const previous = previousPage.current
    previousPage.current = { pathname, language }
    if (!previous) return
    // A fresh search from the header may push another entry for /catalogue/.
    // Keep the scroll position during live edits and language switches.
    if (previous.pathname === pathname &&
        (page !== 'catalogue' || previous.language !== language || navigationType === 'REPLACE')) return
    document.documentElement.setAttribute('data-navigated', '')
    const activeTab = navigationType === 'PUSH' && location.state?.fromCatalogueTab
      ? mainContent.current?.querySelector('.catalogue-tools .category-tabs [aria-current]')
      : null
    const target = activeTab ? catalogueTabTop(activeTab) : navigationType === 'POP' ? (scrollPositions.get(key) ?? 0) : 0
    jumpTo(target)
    const focusTarget = activeTab ?? mainContent.current
    focusTarget?.focus({ preventScroll: true })
    // Re-assert once after layout settles so late layout changes can never leave the page mid-scroll.
    const frame = requestAnimationFrame(() => {
      if (Math.abs(window.scrollY - target) > 1) jumpTo(target)
    })
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, language, key])

  useEffect(() => {
    if (!('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 865px)').matches) return undefined

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.setAttribute('data-revealed', '')
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px 24px' })

    // Let the catalogue restore its URL filters before observing the new cards.
    const frame = requestAnimationFrame(() => {
      document.querySelectorAll('[data-reveal]:not([data-revealed])').forEach((section) => {
        if (section.getBoundingClientRect().top < window.innerHeight) return
        observer.observe(section)
      })
    })

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [pathname, location.search])

  return (
    <EnquiryProvider origin={siteOrigin}>
      <Header page={page} pathname={pathname} store={store} />
      <main id="main-content" ref={mainContent} tabIndex={-1}><Outlet context={{ colourIndex, setColourIndex, message }} /></main>
      <Footer store={store} productPage={page === 'product'} />
      {page !== 'visit' && <ContactBar store={store} message={message} mobileOnly={Boolean(message)} />}
    </EnquiryProvider>
  )
}
