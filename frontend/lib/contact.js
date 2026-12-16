import { localizedPath } from './pagePaths.js'

export function directionsUrl(store) {
  if (!store.address) return store.mapUrl
  const destination = encodeURIComponent(`${store.name}, ${store.address}`)
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}`
}

export function productLink(product, language, origin) {
  return origin + localizedPath(product.url, language)
}

export function productMessage(store, product, colour, language, origin) {
  const name = colour ? `${product.name} (${colour})` : product.name
  let question = language === 'hi'
    ? `नमस्ते ${store.name}, मुझे ${name} के बारे में जानकारी चाहिए। क्या यह अभी मिल सकता है?`
    : `Hello ${store.name}, I’m interested in ${name}. Is it available?`
  if (product.categorySlug === 'gifting-boxes') {
    question += language === 'hi'
      ? ' शर्ट और पैंट के लिए कौन-कौन से रंग हैं?'
      : ' Which shirt and pant colours do you have?'
  }
  return `${question}\n${productLink(product, language, origin)}`
}
