import storeData from './data/store.json' with { type: 'json' }
import categoryData from './data/categories.json' with { type: 'json' }
import productRecords from 'virtual:published-products'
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
export function popularSearches() {
  const tally = new Map()
  for (const product of products) {
    for (const label of new Set([product.material, ...productColours(product)].filter(Boolean))) {
      tally.set(label, (tally.get(label) || 0) + 1)
    }
  }
  return Array.from(tally).sort((a, b) => b[1] - a[1] || byName.compare(a[0], b[0])).slice(0, 5).map(([label]) => label)
}

export const emptyFilters = {
  q: '', brand: '', colour: '', minPrice: '', maxPrice: '', availability: '', occasion: '', sort: '',
}

// Gift photos illustrate colours, while swatches are choices a customer can select.
// Both are discoverable here, but only swatches belong in the product's colour picker.
export function productColours(product) {
  return [...product.colours.map(({ name }) => name), ...(product.shownColours ?? [])]
}

export function catalogueUrl(path, filters, page = 1) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    // Keep trailing spaces while the live search field is being edited.
    const text = String(value ?? '')
    if (text.trim()) params.set(key, key === 'q' ? text : text.trim())
  }
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${path}?${query}` : path
}
