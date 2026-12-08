// Page titles, descriptions and share images for every public page. Used by vite.config.js while the site is built.
export function createPageMetadata({ store, categories, products }) {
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

  const publicPagePaths = Array.from(pageDetails).filter(([, details]) => !details[3]).map(([path]) => path)

  function pageMetadata(path) {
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

  return { pageMetadata, publicPagePaths }
}
