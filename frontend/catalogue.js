import storeData from './data/store.json' with { type: 'json' }
import categoryData from './data/categories.json' with { type: 'json' }
import productRecords from 'virtual:published-products'
import { localizeCategory } from './lib/catalogueLocalization.js'
import { createCatalogue } from './lib/catalogueModel.js'
import { createPageMetadata } from './lib/pageMetadata.js'
import { byName, searchProducts as findProducts, tokenize } from './lib/search.js'

export { localizeCategory, localizeProduct, localizeSearchSuggestion, localizeStore } from './lib/catalogueLocalization.js'
const shopAliases = [storeData.name, ...(storeData.searchAliases ?? [])]

export function searchProducts(items, query) {
  return findProducts(items, query, shopAliases)
}

// Running Vite directly still works when a fresh checkout has no generated image manifest yet.
const manifests = import.meta.glob('./generated/image-variants.json', { eager: true, import: 'default' })
const imageVariants = manifests['./generated/image-variants.json']?.photos
const catalogue = createCatalogue({ store: storeData, categoryData, productRecords, imageVariants })
export const { store, categories, products, featuredProducts, festivalProducts, festivalCategories } = catalogue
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

export function cataloguePage(category = null, language = 'en') {
  const items = category ? products.filter((product) => product.categorySlug === category.slug) : products
  const localized = localizeCategory(category, language)
  const hindi = language === 'hi'
  return {
    category: localized,
    catalogueTitle: localized?.name || (hindi ? 'कपड़ों का कैटलॉग' : 'The Fabric Catalogue'),
    summary: localized?.description || (hindi
      ? 'सूट, पैंट, शर्ट और कुर्ता-पायजामा के कपड़े और गिफ्ट बॉक्स देखें।'
      : 'Browse fabrics for suits, pants, shirts and kurta pajama, plus gifting boxes.'),
    path: category?.url || '/catalogue/',
    tabs: [{ name: hindi ? 'सभी' : 'All items', url: '/catalogue/', selected: !category }, ...categories.map((item) => ({
      name: localizeCategory(item, language).name,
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
