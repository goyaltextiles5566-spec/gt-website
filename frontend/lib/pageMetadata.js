import { localizeCategory, localizeProduct, localizeStore } from './catalogueLocalization.js'
import { basePagePath, languageForPath, localizedPath } from './pagePaths.js'

function describePages({ store, categories, products }, language) {
  const t = (english, hindi) => language === 'hi' ? hindi : english
  const notFound = [t('Page Not Found', 'पेज नहीं मिला'), t(
    `Browse the ${store.name} catalogue to find fabrics and collections.`,
    `कपड़ों और गिफ्ट सेट के लिए ${store.name} का कैटलॉग देखें।`,
  ), null, true]
  const pageDetails = new Map([
    ['/', [t(`Wholesale and Retail Fabrics in ${store.locality}`, `${store.locality} में थोक और खुदरा कपड़े`), t(
      `Visit ${store.name} in ${store.locality} for wholesale and retail fabrics, from suit and shirt lengths to kurta cloth and gift boxes. No minimum order.`,
      `${store.locality} में ${store.name} पर सूट, शर्ट, पैंट और कुर्ते के कपड़े और गिफ्ट बॉक्स थोक और खुदरा में मिलते हैं। जितना चाहें, उतना खरीदें।`,
    )]],
    ['/catalogue/', [t('The Fabric Catalogue', 'कपड़ों का कैटलॉग'), t(
      'Browse wholesale and retail fabrics for suits, pants, shirts and kurta pajama, plus fabric gift boxes.',
      'थोक और खुदरा में सूट, पैंट, शर्ट और कुर्ता-पायजामे के कपड़े और गिफ्ट बॉक्स देखें।',
    )]],
    ['/festivals/', [t('Festival Collection', 'त्योहारों के लिए'), t(
      `Explore fabrics and gift boxes for weddings and Diwali at ${store.name}.`,
      `${store.name} पर शादी और दिवाली के लिए कपड़े और गिफ्ट बॉक्स देखें।`,
    )]],
    ['/our-story/', [t('Our Story', 'हमारी कहानी'), t(
      `Our family’s fabric business began in ${store.history.firstMarket} in ${store.history.familyTradeSince}. ${store.owner} and his brother opened ${store.name} in ${store.history.shopOpened}.`,
      `हमारे परिवार का कपड़े का कारोबार ${store.history.familyTradeSince} में ${store.history.firstMarket} में शुरू हुआ। ${store.history.shopOpened} में ${store.owner} और उनके भाई ने ${store.name} खोली।`,
    )]],
    ['/visit/', [t('Visit the Shop', 'दुकान पर आएँ'), t(
      `Find the location, opening hours and contact details for ${store.name} and browse fabrics in person.`,
      `${store.name} का पता, दुकान का समय और फ़ोन नंबर देखें। कपड़े देखने के लिए दुकान पर आएँ।`,
    )]],
    ['/privacy-and-terms/', [t('Privacy & Terms', 'गोपनीयता और शर्तें'), t(
      `Read how ${store.name} handles catalogue enquiries and how Google Maps and WhatsApp are used.`,
      `जानें कि ${store.name} कैटलॉग से जुड़े सवालों का जवाब कैसे देता है और Google Maps और WhatsApp का इस्तेमाल कैसे होता है।`,
    )]],
    ...categories.map((category) => [category.url, [category.name, category.description, category.image]]),
    ...products.map((product) => [product.url, [product.name, product.description, product.image, product.sample, product]]),
  ])

  const publicPagePaths = Array.from(pageDetails).filter(([, details]) => !details[3]).map(([path]) => path)

  function pageMetadata(path) {
    const normalizedPath = path.endsWith('/') ? path : `${path}/`
    const [heading, description, image, noindex = false, product] = pageDetails.get(normalizedPath) || notFound
    const summary = description.replace(/\s+/g, ' ').trim()
    return {
      title: `${heading} | ${store.name}`,
      description: summary.length > 155 ? `${summary.slice(0, 154)}…` : summary,
      image: image || { url: '/images/og-image-1200x630.webp', alt: store.name },
      noindex,
      product,
    }
  }

  return { pageMetadata, publicPagePaths }
}

// Use the same descriptions and path pairs for prerendered and client-side pages.
export function createPageMetadata(catalogue) {
  const { store, categories, products } = catalogue
  const en = describePages(catalogue, 'en')
  let hindiPages
  function hindiMetadata() {
    return hindiPages ??= describePages({
      store: localizeStore(store, 'hi'),
      categories: categories.map((category) => localizeCategory(category, 'hi')),
      products: products.map((product) => localizeProduct(product, 'hi')),
    }, 'hi')
  }

  function pageMetadata(pathname) {
    // The static renderer supplies paths like `hi/visit`, whereas the router includes the leading slash.
    const absolute = pathname.startsWith('/') ? pathname : `/${pathname}`
    const language = languageForPath(absolute)
    const base = basePagePath(absolute)
    const path = base.endsWith('/') ? base : `${base}/`
    const page = (language === 'hi' ? hindiMetadata() : en).pageMetadata(path)
    return {
      ...page,
      language,
      path: localizedPath(path, language),
      alternates: { en: path, hi: localizedPath(path, 'hi') },
      showStore: path === '/' || path === '/visit/',
    }
  }

  return { pageMetadata, publicPagePaths: en.publicPagePaths.flatMap((path) => [path, localizedPath(path, 'hi')]) }
}
