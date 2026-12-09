import { useLocation } from 'react-router-dom'
import { cataloguePage, categories, featuredProducts, festivalCategories, festivalProducts, pageMetadata, products, store } from './catalogue.js'
import { localizedPath, registerPage } from './lib/pagePaths.js'
import { LanguageProvider, useI18n } from './lib/i18n.jsx'
import { pageHeadTags, siteSettings } from './lib/pageHead.js'
import { useIsoLayoutEffect } from './lib/useIsoLayoutEffect.js'
import { Layout } from './components/Layout.jsx'
import { Home } from './pages/Home.jsx'
import { Catalogue } from './pages/Catalogue.jsx'
import { FabricDetail } from './pages/FabricDetail.jsx'
import { Story } from './pages/Story.jsx'
import { Festival } from './pages/Festival.jsx'
import { Visit } from './pages/Visit.jsx'
import { PrivacyAndTerms } from './pages/PrivacyAndTerms.jsx'
import { NotFound } from './pages/NotFound.jsx'

const pages = { home: Home, catalogue: Catalogue, product: FabricDetail, story: Story, festival: Festival, visit: Visit, privacyAndTerms: PrivacyAndTerms, notFound: NotFound }
const settings = siteSettings(store, import.meta.env.VITE_SITE_URL)

function PageView({ page, ...props }) {
  const Page = pages[page]
  const { language } = useI18n()
  if (page === 'catalogue') return <Page store={store} {...cataloguePage(props.category, language)} />
  return <Page store={store} {...props} />
}

function SiteLayout() {
  const { pathname } = useLocation()

  useIsoLayoutEffect(() => {
    const metadata = pageMetadata(pathname)
    document.title = metadata.title
    document.head.querySelectorAll('[data-page-meta]').forEach((element) => element.remove())
    for (const [tag, attributes, content] of pageHeadTags(metadata, store, settings)) {
      const element = document.createElement(tag)
      element.setAttribute('data-page-meta', '')
      for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
      if (content) element.textContent = content
      document.head.append(element)
    }
  }, [pathname])

  return <Layout />
}

function pagePair(pathname, page, props = {}) {
  registerPage(pathname, page)
  // Both routes share the page key, so switching language preserves local state.
  const element = <PageView key={pathname} page={page} {...props} />
  return ['en', 'hi'].map((language) => {
    const path = localizedPath(pathname, language).replace(/^\/|\/$/g, '')
    return path ? { path, element } : { index: true, element }
  })
}

const pageRoutes = [
  ...pagePair('/', 'home', { categories, featured: featuredProducts }),
  ...pagePair('/catalogue/', 'catalogue'),
  ...categories.flatMap((category) => pagePair(category.url, 'catalogue', { category })),
  ...products.flatMap((product) => pagePair(product.url, 'product', {
    product,
    related: products.filter((item) => item.categorySlug === product.categorySlug && item.slug !== product.slug).slice(0, 4),
  })),
  ...pagePair('/festivals/', 'festival', { categories: festivalCategories, products: festivalProducts }),
  ...pagePair('/our-story/', 'story'),
  ...pagePair('/visit/', 'visit'),
  ...pagePair('/privacy-and-terms/', 'privacyAndTerms'),
  ...pagePair('/404/', 'notFound'),
  { path: 'hi/*', element: <PageView key="/404/" page="notFound" /> },
  { path: '*', element: <PageView key="/404/" page="notFound" /> },
]

export const routes = [{ path: '/', element: <LanguageProvider><SiteLayout /></LanguageProvider>, children: pageRoutes }]
