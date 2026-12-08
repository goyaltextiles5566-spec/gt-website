import { cataloguePage, categories, featuredProducts, festivalCategories, festivalProducts, products, store } from './catalogue.js'
import { registerPage } from './lib/pagePaths.js'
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
  return <Page store={store} {...props} />
}

function pageRoute(pathname, page, props = {}) {
  registerPage(pathname, page)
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

export const routes = [{ path: '/', element: <Layout />, children: pageRoutes }]
