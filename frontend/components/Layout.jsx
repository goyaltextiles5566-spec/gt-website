import { useEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { store } from '../catalogue.js'
import { basePagePath, pageForPath } from '../lib/pagePaths.js'
import { Header } from './Header.jsx'
import { Footer } from './Footer.jsx'
import { WhatsAppShortcut } from './WhatsApp.jsx'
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

export function Layout() {
  const location = useLocation()
  const { key } = location
  const pathname = basePagePath(location.pathname)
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
    const target = navigationType === 'POP' ? (scrollPositions.get(key) ?? 0) : 0
    jumpTo(target)
    mainContent.current?.focus({ preventScroll: true })
    // Re-assert once after layout settles so late layout changes can never leave the page mid-scroll.
    const frame = requestAnimationFrame(() => {
      if (Math.abs(window.scrollY - target) > 1) jumpTo(target)
    })
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.setAttribute('data-revealed', '')
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px 24px' })

    // Start just before a section enters view. Content stays readable while the observer waits.
    document.querySelectorAll('[data-reveal]:not([data-revealed])').forEach((section) => {
      if (section.getBoundingClientRect().top < window.innerHeight) return
      observer.observe(section)
    })

    return () => observer.disconnect()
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
