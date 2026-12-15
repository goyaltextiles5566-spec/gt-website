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
  const question = language === 'hi'
    ? `नमस्ते ${store.name}, मुझे ${name} के बारे में पूछना है। क्या यह अभी मिल सकता है? इसका थोक भाव क्या है और कम से कम कितना लेना होगा?`
    : `Hello ${store.name}, is ${name} in stock? Please share the wholesale price and minimum quantity.`
  return `${question}\n${productLink(product, language, origin)}`
}
