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

export const products = productData
  .filter((product) => product.published && (store.showDemo || !product.sample))
  .map((product) => {
    const category = categoriesBySlug.get(product.categorySlug)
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
      image: product.images[0] || null,
      measurements,
      specs,
      searchText: [
        product.name, product.description, product.brand, product.material, product.weave, product.colourDescription, category.name,
        ...product.colours.flatMap(({ name, swatch }) => [name, swatch]),
      ].join(' ').toLowerCase(),
    }
  })
  .sort((a, b) => Number(b.featured) - Number(a.featured) || compareProducts(a, b))

export const featuredProducts = products.filter((product) => product.featured).slice(0, 4)
export const festivalProducts = products.filter((product) => product.festival)
  .sort((a, b) => Number(b.available) - Number(a.available))
  .slice(0, 12)
const festivalSlugs = new Set(['kurta-pajama', 'suits', 'gifting-boxes'])
export const festivalCategories = categories.filter((category) => festivalSlugs.has(category.slug))

export const emptyFilters = { q: '', material: '', availability: '', sort: '' }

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
    materials: Array.from(new Set(items.map((product) => product.material).filter(Boolean))).sort(byName.compare),
    tabs: [{ name: 'All items', url: '/catalogue/', selected: !category }, ...categories.map((item) => ({
      name: item.name,
      url: item.url,
      selected: item.slug === category?.slug,
    }))],
    items,
  }
}

export function readCatalogueSelection(search, materials) {
  const params = new URLSearchParams(search)
  const material = (params.get('material') || '').trim().slice(0, 90)
  const availability = params.get('availability')
  const sort = params.get('sort')
  const page = Number(params.get('page'))
  return {
    filters: {
      q: (params.get('q') || '').trim().slice(0, 120),
      material: materials.includes(material) ? material : '',
      availability: ['available', 'unavailable'].includes(availability) ? availability : '',
      sort: ['name', 'name-desc'].includes(sort) ? sort : '',
    },
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  }
}

export function getCatalogueResults(items, filters, page, pageSize) {
  const query = filters.q.trim().toLowerCase()
  const terms = query ? query.split(/\s+/) : []
  const matches = items.filter((product) =>
    (!filters.material || product.material === filters.material)
    && (!filters.availability || product.available === (filters.availability === 'available'))
    && terms.every((term) => product.searchText.includes(term))
  )
  if (filters.sort === 'name') matches.sort(compareProducts)
  if (filters.sort === 'name-desc') matches.sort((a, b) => compareProducts(b, a))
  const count = matches.length
  const pageCount = Math.max(1, Math.ceil(count / pageSize))
  const currentPage = Math.min(pageCount, page)
  const offset = (currentPage - 1) * pageSize
  return { products: matches.slice(offset, offset + pageSize), count, currentPage, pageCount }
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
