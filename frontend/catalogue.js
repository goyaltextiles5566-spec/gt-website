import storeData from './data/store.json' with { type: 'json' }
import categoryData from './data/categories.json' with { type: 'json' }
import productRecords from 'virtual:published-products'
import { createCatalogue } from './lib/catalogueModel.js'
import { createPageMetadata } from './lib/pageMetadata.js'
import { byName, searchProducts, tokenize } from './lib/search.js'

export { searchProducts }
export const store = storeData

const catalogue = createCatalogue({ store, categoryData, productRecords })
export const { categories, products, featuredProducts, festivalProducts, festivalCategories } = catalogue
export const { pageMetadata, publicPagePaths } = createPageMetadata(catalogue)

// Up to `limit` autocomplete suggestions for what has been typed so far.
export function suggestProducts(query, limit = 5) {
  if (!tokenize(query).length) return { suggestions: [], count: 0, fuzzy: false }
  const { matches, fuzzy } = searchProducts(products, query)
  return { suggestions: matches.slice(0, limit), count: matches.length, fuzzy }
}

// Starter ideas for an empty search box, taken from the catalogue itself so they never go stale.
export const popularSearches = (() => {
  const tally = new Map()
  for (const product of products) {
    for (const label of new Set([product.material, ...product.colours.map(({ name }) => name)].filter(Boolean))) {
      tally.set(label, (tally.get(label) || 0) + 1)
    }
  }
  return Array.from(tally).sort((a, b) => b[1] - a[1] || byName.compare(a[0], b[0])).slice(0, 5).map(([label]) => label)
})()

export const emptyFilters = { q: '' }

export function catalogueUrl(path, filters, page = 1) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    const text = value.trim()
    if (text) params.set(key, text)
  }
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

export function cataloguePage(category = null) {
  const items = category ? products.filter((product) => product.categorySlug === category.slug) : products
  return {
    category,
    catalogueTitle: category?.name || 'The Fabric Catalogue',
    summary: category?.description || 'Browse fabrics for suits, pants, shirts and kurta pajama, plus gifting boxes.',
    path: category?.url || '/catalogue/',
    tabs: [{ name: 'All items', url: '/catalogue/', selected: !category }, ...categories.map((item) => ({
      name: item.name,
      url: item.url,
      selected: item.slug === category?.slug,
    }))],
    items,
  }
}

export function readCatalogueSelection(search) {
  const params = new URLSearchParams(search)
  const page = Number(params.get('page'))
  return {
    filters: { q: (params.get('q') || '').trim().slice(0, 120) },
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  }
}

export function getCatalogueResults(items, filters, page, pageSize) {
  const { matches, fuzzy } = searchProducts(items, filters.q)
  const count = matches.length
  const pageCount = Math.max(1, Math.ceil(count / pageSize))
  const currentPage = Math.min(pageCount, page)
  const offset = (currentPage - 1) * pageSize
  return { products: matches.slice(offset, offset + pageSize), count, currentPage, pageCount, fuzzy }
}
