import storeData from './data/store.json' with { type: 'json' }
import categoryData from './data/categories.json' with { type: 'json' }
import productData from './data/products.json' with { type: 'json' }

export const store = storeData
export const categories = categoryData.map((category) => ({
  ...category,
  url: `/catalogue/${category.slug}/`,
}))

const categoriesBySlug = new Map(categories.map((category) => [category.slug, category]))
const byName = new Intl.Collator('en-IN', { sensitivity: 'base' })
const compareProducts = (a, b) => byName.compare(a.name, b.name) || byName.compare(a.slug, b.slug)

// ---------------------------------------------------------------------------
// Search
// Text is folded (lower-case, accents and apostrophes removed) so "siyarams"
// finds "Siyaram’s" and "Cafe" finds "Café".
// ---------------------------------------------------------------------------
const fold = (value) => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').toLowerCase()
const tokenize = (value) => fold(value).split(/[^\p{L}\p{N}]+/u).filter(Boolean)

function buildSearchIndex(product, category) {
  const nameWords = tokenize(product.name)
  const tagWords = Array.from(new Set(tokenize([
    category.name, product.brand, product.material, product.weave, product.weight, product.colourDescription,
    ...product.colours.map(({ name }) => name),
  ].filter(Boolean).join(' '))))
  const bodyWords = tokenize(product.description)
  return {
    name: fold(product.name),
    nameWords,
    tagWords,
    bodyWords,
    body: fold(product.description),
    vocabulary: Array.from(new Set([...nameWords, ...tagWords, ...bodyWords])),
  }
}

// Optimal-string-alignment distance (counts a swapped pair of letters as one edit),
// abandoned early once it is certain to exceed `max`.
function withinEdits(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false
  let previous2 = []
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i]
    let best = i
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let value = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) value = Math.min(value, previous2[j - 2] + 1)
      row[j] = value
      if (value < best) best = value
    }
    if (best > max) return false
    previous2 = previous
    previous = row
  }
  return previous[b.length] <= max
}

// How well one search term matches one product. Higher is better, 0 is no match.
function scoreTerm(term, index) {
  if (index.name.startsWith(term)) return 100
  if (index.nameWords.some((word) => word.startsWith(term))) return 80
  if (index.tagWords.some((word) => word.startsWith(term))) return 65
  if (term.length > 1 && index.name.includes(term)) return 50
  const bodyHits = index.bodyWords.filter((word) => word.startsWith(term)).length
  if (bodyHits) return 20 + Math.min(bodyHits, 5)
  if (term.length > 2 && index.body.includes(term)) return 10
  return 0
}

// Forgiving match for typos ("shrit", "oxfrod"), only used when nothing matches exactly.
function scoreTermFuzzy(term, index) {
  if (term.length < 4) return 0
  const max = term.length >= 8 ? 2 : 1
  return index.vocabulary.some((word) => withinEdits(term, word, max) || (word.length > term.length && withinEdits(term, word.slice(0, term.length), max))) ? 30 : 0
}

function rank(items, terms, phrase, fuzzy) {
  const ranked = []
  for (const product of items) {
    let score = 0
    for (const term of terms) {
      const termScore = scoreTerm(term, product.searchIndex) || (fuzzy ? scoreTermFuzzy(term, product.searchIndex) : 0)
      if (!termScore) { score = 0; break }
      score += termScore
    }
    if (!score) continue
    if (product.searchIndex.name.startsWith(phrase)) score += 40
    ranked.push({ product, score })
  }
  return ranked.sort((a, b) => b.score - a.score
    || Number(b.product.featured) - Number(a.product.featured)
    || Number(b.product.available) - Number(a.product.available)
    || compareProducts(a.product, b.product)).map(({ product }) => product)
}

// Every product matching the query, best match first. Without a query the items come back unchanged.
export function searchProducts(items, query) {
  const terms = tokenize(query)
  if (!terms.length) return { matches: items, fuzzy: false }
  const phrase = terms.join(' ')
  const exact = rank(items, terms, phrase, false)
  if (exact.length) return { matches: exact, fuzzy: false }
  const close = rank(items, terms, phrase, true)
  return { matches: close, fuzzy: close.length > 0 }
}

export const products = productData
  .filter((product) => product.published && (store.showDemo || !product.sample))
  .map((product) => {
    const category = categoriesBySlug.get(product.categorySlug)
    const box = product.images.find((photo) => photo.packagingRole === 'box')
    const sleeve = product.images.find((photo) => photo.packagingRole === 'sleeve')
    const openBox = product.images.find((photo) => photo.packagingRole === 'open')
    const packagingPhotos = [box, sleeve, openBox].filter(Boolean)
    const images = box && sleeve
      ? [...packagingPhotos, ...product.images.filter((photo) => !packagingPhotos.includes(photo))]
      : product.images
    const measurements = [
      { name: 'Shirt fabric', length: product.shirtLength, width: product.shirtWidth },
      { name: 'Pant fabric', length: product.pantLength, width: product.pantWidth },
    ].filter(({ length, width }) => length || width)
    const specs = Object.fromEntries([
      ['Material', product.material],
      ['Weave', product.weave],
      ['Width', product.width],
      ['Weight', product.weight],
    ].filter(([, value]) => value))

    return {
      ...product,
      category: category.name,
      categoryUrl: category.url,
      boxContentsNote: category.boxContentsNote,
      url: `/fabric/${product.slug}/`,
      images,
      image: images[0] || null,
      measurements,
      specs,
      searchIndex: buildSearchIndex(product, category),
    }
  })
  .sort((a, b) => Number(b.featured) - Number(a.featured) || compareProducts(a, b))

export const featuredProducts = products.filter((product) => product.featured).slice(0, 4)
export const festivalProducts = products.filter((product) => product.festival)
  .sort((a, b) => Number(b.available) - Number(a.available))
  .slice(0, 12)
const festivalSlugs = new Set(['kurta-pajama', 'suits', 'gifting-boxes'])
export const festivalCategories = categories.filter((category) => festivalSlugs.has(category.slug))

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

const notFound = ['Page Not Found', 'Browse the Goyal Textiles catalogue to find fabrics and collections.', null, true]
const pageDetails = new Map([
  ['/', ['Wholesale Fabrics & Family Fabric Shop',
    `Browse fabrics for suits, pants, shirts and kurta pajama, plus gifting boxes, at ${store.name} in ${store.locality || 'our shop'}.`]],
  ['/catalogue/', ['The Fabric Catalogue', 'Browse fabrics for suits, pants, shirts and kurta pajama, plus gifting boxes.']],
  ['/festivals/', ['Festival Collection',
    `Explore festive fabrics and gifting boxes from ${store.name}. Ask about colours, availability and bulk orders.`]],
  ['/our-story/', ['Our Story', `Our family entered the fabric trade in ${store.history.familyTradeSince}. ${store.owner} tells how he and his brother opened ${store.name} in ${store.history.shopOpened}.`]],
  ['/visit/', ['Visit the Shop', `Find the location, opening hours and contact details for ${store.name} and browse fabrics in person.`]],
  ['/privacy-and-terms/', ['Privacy & Terms', `Read how ${store.name} handles catalogue enquiries and how Google Maps and WhatsApp are used.`]],
  ...categories.map((category) => [category.url, [category.name, category.description, category.image]]),
  ...products.map((product) => [product.url, [product.name, product.description, product.image, product.sample]]),
])

export const publicPagePaths = Array.from(pageDetails).filter(([, details]) => !details[3]).map(([path]) => path)

export function pageMetadata(path) {
  const normalizedPath = path.endsWith('/') ? path : `${path}/`
  const [heading, description, image, noindex = false] = pageDetails.get(normalizedPath) || notFound
  const summary = description.replace(/\s+/g, ' ').trim()
  return {
    title: `${heading} | ${store.name}`,
    description: summary.length > 155 ? `${summary.slice(0, 154)}…` : summary,
    image: image || { url: '/images/og-image-1200x630.webp', alt: store.name },
    noindex,
  }
}
