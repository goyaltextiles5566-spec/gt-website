export function siteSettings(store, configuredUrl) {
  const value = (configuredUrl || store.siteUrl || '').trim()
  const origin = value && new URL(value)
  if (origin && (origin.protocol !== 'https:' || origin.pathname !== '/' || origin.search || origin.hash || origin.username || origin.password)) {
    throw new Error('VITE_SITE_URL must be the public HTTPS origin, without a path or query.')
  }
  return { origin: origin ? origin.origin : '', indexingEnabled: Boolean(origin) && !store.showDemo }
}

export function storeStructuredData(store, origin) {
  const openingHoursSpecification = (store.hours ?? []).map(({ days, opens, closes }) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: days,
    opens,
    closes,
  }))

  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    ...(origin && { '@id': `${origin}/#store`, url: `${origin}/`, logo: new URL(store.headerLogo, origin).href }),
    name: store.name,
    description: store.tagline,
    telephone: store.phone || undefined,
    address: { '@type': 'PostalAddress', ...store.postalAddress },
    hasMap: store.mapUrl || undefined,
    openingHoursSpecification: openingHoursSpecification.length ? openingHoursSpecification : undefined,
  }
}

function productStructuredData({ product, path }, store, origin) {
  const url = origin + path
  const price = product.pricing?.wholesale
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description: product.description,
    category: product.category,
    url,
    image: product.images.map(({ url }) => origin ? new URL(url, origin).href : url),
    brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
    offers: Number.isFinite(price) ? {
      '@type': 'Offer', url, priceCurrency: 'INR', price,
      availability: product.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Store', '@id': `${origin}/#store`, name: store.name },
    } : undefined,
  }
}

const meta = (name, value) => ['meta', { [name.startsWith('og:') ? 'property' : 'name']: name, content: value }]
const link = (rel, href, attributes = {}) => ['link', { rel, href, ...attributes }]

export function pageHeadTags(page, store, { origin, indexingEnabled }) {
  const image = page.image?.url || '/images/og-image-1200x630.webp'
  const tags = [
    meta('description', page.description),
    meta('og:title', page.title),
    meta('og:description', page.description),
    meta('og:type', page.product && !page.product.sample ? 'product' : 'website'),
    meta('og:locale', page.language === 'hi' ? 'hi_IN' : 'en_IN'),
    meta('og:locale:alternate', page.language === 'hi' ? 'en_IN' : 'hi_IN'),
    meta('og:image', origin ? new URL(image, origin).href : image),
    meta('og:image:alt', page.image?.alt || store.name),
  ]

  if (origin && !page.noindex) {
    const canonical = new URL(page.path, origin).href
    const english = new URL(page.alternates.en, origin).href
    tags.push(link('canonical', canonical), meta('og:url', canonical),
      link('alternate', english, { hreflang: 'en-IN' }),
      link('alternate', new URL(page.alternates.hi, origin).href, { hreflang: 'hi-IN' }),
      link('alternate', english, { hreflang: 'x-default' }))
  }
  if (!indexingEnabled || page.noindex) tags.push(meta('robots', 'noindex,follow'))
  if (page.showStore || (page.product && !page.product.sample)) {
    const data = page.showStore ? storeStructuredData(store, origin) : productStructuredData(page, store, origin)
    if (page.showStore && page.language === 'hi' && store.hi?.tagline) data.description = store.hi.tagline
    const json = JSON.stringify(data).replace(/</g, '\\u003c')
    tags.push(['script', { type: 'application/ld+json' }, json])
  }
  return tags
}
