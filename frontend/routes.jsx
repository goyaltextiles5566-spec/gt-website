import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { categories, featuredProducts, festivalCategories, festivalProducts, pageMetadata, products, store } from './catalogue.js'
import { localizedPath, registerPage } from './lib/pagePaths.js'
import { LanguageProvider, useI18n } from './lib/i18n.jsx'
import { pageHeadTags, siteSettings } from './lib/pageHead.js'
import { useIsoLayoutEffect } from './lib/useIsoLayoutEffect.js'
import { Layout } from './components/Layout.jsx'
import { Home } from './pages/Home.jsx'
import { FabricDetail } from './pages/FabricDetail.jsx'
import { Story } from './pages/Story.jsx'
import { Festival } from './pages/Festival.jsx'
import { Visit } from './pages/Visit.jsx'
import { PrivacyAndTerms } from './pages/PrivacyAndTerms.jsx'
import { NotFound } from './pages/NotFound.jsx'

const pages = { home: Home, product: FabricDetail, story: Story, festival: Festival, visit: Visit, privacyAndTerms: PrivacyAndTerms, notFound: NotFound }
const settings = siteSettings(store, import.meta.env.VITE_SITE_URL)

function PageView({ page, ...props }) {
  const Page = pages[page]
  return <Page store={store} {...props} />
}

function CatalogueError() {
  const { t } = useI18n()
  const { pathname, search } = useLocation()
  return (
    <div className="container section" role="alert">
      <p>{t('The catalogue couldn’t load.', 'कैटलॉग नहीं खुल पाया।')}</p>
      <a className="text-link" href={pathname + search}>{t('Try again', 'फिर कोशिश करें')}</a>
    </div>
  )
}

function SiteLayout() {
  const { pathname } = useLocation()
  const metadata = useMemo(() => pageMetadata(pathname), [pathname])

  useIsoLayoutEffect(() => {
    document.title = metadata.title
    document.head.querySelectorAll('[data-page-meta]').forEach((element) => element.remove())
    for (const [tag, attributes, content] of pageHeadTags(metadata, store, settings)) {
      const element = document.createElement(tag)
      element.setAttribute('data-page-meta', '')
      for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
      if (content) element.textContent = content
      document.head.append(element)
    }
  }, [metadata])

  return <Layout product={metadata.product} origin={settings.origin} />
}

function pagePair(pathname, page, props = {}) {
  registerPage(pathname, page)
  // Both routes share the page key, so switching language preserves local state.
  return ['en', 'hi'].map((language) => {
    const path = localizedPath(pathname, language).replace(/^\/|\/$/g, '')
    if (page === 'catalogue') {
      return { path, lazy: () => import('./pages/Catalogue.jsx'), errorElement: <CatalogueError /> }
    }
    const element = <PageView key={pathname} page={page} {...props} />
    return path ? { path, element } : { index: true, element }
  })
}

// Only the first five in each category can appear in its four related slots.
const relatedByCategory = new Map()
for (const product of products) {
  const { categorySlug } = product
  if (!relatedByCategory.has(categorySlug)) relatedByCategory.set(categorySlug, [])
  const group = relatedByCategory.get(categorySlug)
  if (group.length < 5) group.push(product)
}

const pageRoutes = [
  ...pagePair('/', 'home', { categories, featured: featuredProducts }),
  ...pagePair('/catalogue/', 'catalogue'),
  ...categories.flatMap((category) => pagePair(category.url, 'catalogue')),
  ...products.flatMap((product) => pagePair(product.url, 'product', {
    product,
    related: relatedByCategory.get(product.categorySlug).filter((item) => item.slug !== product.slug).slice(0, 4),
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
