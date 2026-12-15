import storeData from './data/store.json' with { type: 'json' }
import categoryData from './data/categories.json' with { type: 'json' }
import productRecords from 'virtual:published-products'
import { localizeCategory, localizeSearchSuggestion } from './lib/catalogueLocalization.js'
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

export const emptyFilters = {
  q: '', brand: '', colour: '', minPrice: '', maxPrice: '', availability: '', occasion: '', sort: '',
}

// Gift photos illustrate colours, while swatches are choices a customer can select.
// Both are discoverable here, but only swatches belong in the product's colour picker.
function productColours(product) {
  return [...product.colours.map(({ name }) => name), ...(product.shownColours ?? [])]
}

function options(values) {
  return [...new Set(values.filter(Boolean))].sort(byName.compare)
}

export function catalogueFacets(items) {
  return {
    brands: options(items.map((product) => product.brand)),
    colours: options(items.flatMap(productColours)),
    hasPrices: items.some((product) => product.pricing?.wholesale != null),
    hasExamples: items.some((product) => product.shownColours?.length),
  }
}

const { brands, colours } = catalogueFacets(products)
const occasions = {
  wedding: (product) => ['suits', 'kurta-pajama', 'gifting-boxes'].includes(product.categorySlug),
  office: (product) => ['suits', 'shirts', 'pants'].includes(product.categorySlug)
    || Boolean(product.shirtLength && product.pantLength),
  festive: (product) => product.festival || ['kurta-pajama', 'gifting-boxes'].includes(product.categorySlug),
  gifting: (product) => product.categorySlug === 'gifting-boxes',
}
const sortOrders = ['brand', 'colour', 'price-asc', 'price-desc', 'available']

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
  const choice = (key, values) => values.includes(params.get(key)) ? params.get(key) : ''
  const price = (key) => /^\d{1,9}$/.test(params.get(key)) ? params.get(key) : ''
  const minPrice = price('minPrice')
  const maxPrice = price('maxPrice')
  const reversed = minPrice && maxPrice && Number(minPrice) > Number(maxPrice)
  return {
    filters: {
      q: (params.get('q') || '').slice(0, 120),
      brand: choice('brand', brands),
      colour: choice('colour', colours),
      minPrice: reversed ? maxPrice : minPrice,
      maxPrice: reversed ? minPrice : maxPrice,
      availability: choice('availability', ['available', 'unavailable']),
      occasion: choice('occasion', Object.keys(occasions)),
      sort: choice('sort', sortOrders),
    },
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  }
}

function matchesFilters(product, { brand, colour, minPrice, maxPrice, availability, occasion }) {
  if (brand && product.brand !== brand) return false
  if (colour && !productColours(product).includes(colour)) return false
  if (availability && Boolean(product.available) !== (availability === 'available')) return false
  if (minPrice || maxPrice) {
    const price = product.pricing?.wholesale
    if (price == null || (minPrice && price < Number(minPrice)) || (maxPrice && price > Number(maxPrice))) return false
  }
  if (!occasion) return true
  // Explicit occasion tags take precedence over the category defaults.
  return product.occasions?.includes(occasion) ?? occasions[occasion](product)
}

function sortMatches(matches, order, language) {
  if (!order) return
  if (order === 'available') {
    matches.sort((a, b) => Number(b.available) - Number(a.available))
    return
  }
  const compare = new Intl.Collator(language === 'hi' ? 'hi-IN' : 'en-IN', { sensitivity: 'base' }).compare
  const value = (product) => {
    if (order === 'brand') return product.brand
    if (order === 'colour') return localizeSearchSuggestion(productColours(product)[0], language)
    return product.pricing?.wholesale
  }
  matches.sort((a, b) => {
    const left = value(a)
    const right = value(b)
    // Unpriced items always follow priced items, including for descending prices.
    if (left == null || right == null) return Number(left == null) - Number(right == null)
    if (order === 'price-desc') return right - left
    if (order === 'price-asc') return left - right
    return compare(left, right)
  })
}

export function getCatalogueResults(items, filters, page, pageSize, language = 'en') {
  const filtered = items.filter((product) => matchesFilters(product, filters))
  const { matches, fuzzy } = searchProducts(filtered, filters.q)
  sortMatches(matches, filters.sort, language)
  const count = matches.length
  const pageCount = Math.max(1, Math.ceil(count / pageSize))
  const currentPage = Math.min(pageCount, page)
  const offset = (currentPage - 1) * pageSize
  return { products: matches.slice(offset, offset + pageSize), count, currentPage, pageCount, fuzzy }
}
