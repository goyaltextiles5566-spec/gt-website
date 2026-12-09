import { useLocation } from 'react-router-dom'
import { cataloguePage, categories, featuredProducts, festivalCategories, festivalProducts, pageMetadata, products, store } from './catalogue.js'
import { registerPage } from './lib/pagePaths.js'
import { localizeCategory, localizeProduct, localizeStore } from './lib/catalogueLocalization.js'
import { LanguageProvider, useI18n } from './lib/i18n.jsx'
import { createPageMetadata } from './lib/pageMetadata.js'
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

function PageView({ page, ...props }) {
  const Page = pages[page]
  const { language } = useI18n()
  if (page === 'catalogue') return <Page store={store} {...cataloguePage(props.category, language)} />
  return <Page store={store} {...props} />
}

function SiteLayout() {
  const { language, t } = useI18n()
  const { pathname } = useLocation()

  useIsoLayoutEffect(() => {
    document.title = `${store.name} - ${t('A Fabric Shop', 'कपड़े की दुकान')}`
    const metadata = language === 'hi' ? hindiPageMetadata(pathname) : pageMetadata(pathname)
    document.querySelector('meta[name="description"]')?.setAttribute('content', metadata.description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', metadata.title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', metadata.description)
  }, [language, pathname, t])

  return <Layout />
}

let localizedPageMetadata
function hindiPageMetadata(path) {
  if (!localizedPageMetadata) {
    localizedPageMetadata = createPageMetadata({
      store: localizeStore(store, 'hi'),
      categories: categories.map((category) => localizeCategory(category, 'hi')),
      products: products.map((product) => localizeProduct(product, 'hi')),
    }, 'hi').pageMetadata
  }
  return localizedPageMetadata(path)
}

function pageRoute(pathname, page, props = {}) {
  registerPage(pathname, page)
  const element = <PageView key={pathname} page={page} {...props} />
  return pathname === '/' ? { index: true, element } : { path: pathname.replace(/^\/|\/$/g, ''), element }
}

const pageRoutes = [
  pageRoute('/', 'home', { categories, featured: featuredProducts }),
  pageRoute('/catalogue/', 'catalogue'),
  ...categories.map((category) => pageRoute(category.url, 'catalogue', { category })),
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

export const routes = [{ path: '/', element: <LanguageProvider><SiteLayout /></LanguageProvider>, children: pageRoutes }]
