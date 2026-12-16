import { categories, localizeCategory, localizeSearchSuggestion, productColours, products, searchProducts } from '../catalogue.js'
import { byName } from './search.js'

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

let allFacets
const occasions = {
  wedding: (product) => ['suits', 'kurta-pajama', 'gifting-boxes'].includes(product.categorySlug),
  office: (product) => ['suits', 'shirts', 'pants'].includes(product.categorySlug)
    || Boolean(product.shirtLength && product.pantLength),
  festive: (product) => product.festival || ['kurta-pajama', 'gifting-boxes'].includes(product.categorySlug),
  gifting: (product) => product.categorySlug === 'gifting-boxes',
}
const sortOrders = ['brand', 'colour', 'price-asc', 'price-desc', 'available']

export function cataloguePage(category = null, language = 'en') {
  const items = category ? products.filter((product) => product.categorySlug === category.slug) : products
  const localized = localizeCategory(category, language)
  const hindi = language === 'hi'
  return {
    category: localized,
    catalogueTitle: localized?.name || (hindi ? 'कपड़ों का कैटलॉग' : 'The Fabric Catalogue'),
    summary: localized?.description || (hindi
      ? 'कपड़े और गिफ्ट बॉक्स थोक और खुदरा में मिलते हैं।'
      : 'Browse our wholesale and retail fabrics and gift boxes.'),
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
  const choice = (key, values) => values?.includes(params.get(key)) ? params.get(key) : ''
  // Validate deep links only when a brand or colour was actually supplied.
  if (params.has('brand') || params.has('colour')) allFacets ??= catalogueFacets(products)
  const price = (key) => /^\d{1,9}$/.test(params.get(key)) ? params.get(key) : ''
  const minPrice = price('minPrice')
  const maxPrice = price('maxPrice')
  const reversed = minPrice && maxPrice && Number(minPrice) > Number(maxPrice)
  return {
    filters: {
      q: (params.get('q') || '').slice(0, 120),
      brand: choice('brand', allFacets?.brands),
      colour: choice('colour', allFacets?.colours),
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
