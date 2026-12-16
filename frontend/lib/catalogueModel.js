// Turns the raw files in frontend/data into the catalogue the site uses.
// Pure functions with no imports of site data, so the same code runs in the browser,
// during static generation and in vite.config.js.
import { buildSearchIndex, compareProducts } from './search.js'
import { localizeCategory, localizeProduct } from './catalogueLocalization.js'
import { withResponsiveSources } from './responsiveImages.js'

// A product is listed when it is published, and sample products only appear while showDemo is on.
export const isListed = (record, store) => Boolean(record?.published) && (store.showDemo || !record.sample)

// Photos are written compactly: { "file": "box-back.webp", "alt": "..." } plus one "imageDir" per product.
// A "file" that starts with "/" is used as a full path, and an old-style "url" still works.
export function productPhoto({ file, url, ...photo }, imageDir) {
  const path = typeof file === 'string' ? file.trim() : ''
  const directory = typeof imageDir === 'string' ? imageDir.trim() : ''
  let localUrl = path
  if (!path.startsWith('/')) localUrl = directory && path ? `${directory.replace(/\/*$/, '/')}${path}` : ''
  return { ...photo, url: typeof url === 'string' && url.trim() ? url.trim() : localUrl }
}

// Calculate the diagram's proportions before the display units are translated.
function centimetres(value) {
  const match = /^(\d+(?:\.\d+)?)\s*(m|cm)$/i.exec(String(value ?? '').trim())
  if (!match) return null
  return Number(match[1]) * (match[2].toLowerCase() === 'm' ? 100 : 1)
}

function fabricCut(piece, name, length, width) {
  const lengthCm = centimetres(length)
  const widthCm = centimetres(width)
  const aspectRatio = lengthCm && widthCm ? widthCm / lengthCm : null
  return { piece, name, length, width, aspectRatio }
}

function shapeProduct(record, category, imageVariants) {
  const recordImages = (record.images ?? []).map((photo) => withResponsiveSources(productPhoto(photo, record.imageDir), imageVariants))
  const box = recordImages.find((photo) => photo.packagingRole === 'box')
  const sleeve = recordImages.find((photo) => photo.packagingRole === 'sleeve')
  const openBox = recordImages.find((photo) => photo.packagingRole === 'open')
  const packagingPhotos = [box, sleeve, openBox].filter(Boolean)
  const images = box && sleeve
    ? [...packagingPhotos, ...recordImages.filter((photo) => !packagingPhotos.includes(photo))]
    : recordImages
  const measurements = [
    fabricCut('shirt', 'Shirt fabric', record.shirtLength, record.shirtWidth),
    fabricCut('pant', 'Pant fabric', record.pantLength, record.pantWidth),
  ].filter(({ length, width }) => length || width)
  const specs = Object.fromEntries([
    ['Material', record.material],
    ['Weave', record.weave],
    ['Width', record.width],
    ['Weight', record.weight],
  ].filter(([, value]) => value))

  const product = {
    colours: [],
    featured: false,
    festival: false,
    sample: false,
    ...record,
    // The catalogue filter and search share the shades shown on the box page.
    shownColours: record.shirtShades || record.pantShades
      ? [...new Set([...(record.shirtShades ?? []), ...(record.pantShades ?? [])])]
      : record.shownColours,
    category: category.name,
    categoryHi: category.hi?.name,
    categoryUrl: category.url,
    boxContentsNote: category.boxContentsNote,
    boxContentsNoteHi: category.hi?.boxContentsNote,
    url: `/fabric/${record.slug}/`,
    images,
    image: images[0] || null,
    measurements,
    specs,
  }
  // A normal page view doesn't need to tokenize every description. Keep the
  // cache off enumerable fields so localization and metadata don't trigger it.
  let index
  return Object.defineProperty(product, 'searchIndex', {
    get() {
      return index ??= buildSearchIndex(product, category, localizeProduct(product, 'hi'), localizeCategory(category, 'hi'))
    },
  })
}

export function createCatalogue({ store, categoryData, productRecords, imageVariants }) {
  const categories = categoryData.map((category) => ({
    ...category,
    image: withResponsiveSources(category.image, imageVariants),
    url: `/catalogue/${category.slug}/`,
  }))
  const categoriesBySlug = new Map(categories.map((category) => [category.slug, category]))

  const products = productRecords
    .filter((record) => isListed(record, store))
    .map((record) => shapeProduct(record, categoriesBySlug.get(record.categorySlug), imageVariants))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || compareProducts(a, b))

  const featuredProducts = products.filter((product) => product.featured).slice(0, 4)
  const festivalProducts = products.filter((product) => product.festival)
    .sort((a, b) => Number(b.available) - Number(a.available))
    .slice(0, 12)
  const festivalSlugs = new Set(['kurta-pajama', 'suits', 'gifting-boxes'])
  const festivalCategories = categories.filter((category) => festivalSlugs.has(category.slug))

  const shop = imageVariants ? {
    ...store,
    heroSlides: store.heroSlides?.map((photo) => withResponsiveSources(photo, imageVariants)),
    heroImage: withResponsiveSources(store.heroImage, imageVariants),
    festivalImage: withResponsiveSources(store.festivalImage, imageVariants),
    storyImage: withResponsiveSources(store.storyImage, imageVariants),
    ownerImage: withResponsiveSources(store.ownerImage, imageVariants),
    storefrontImage: withResponsiveSources(store.storefrontImage, imageVariants),
    shopPhotos: store.shopPhotos?.map((photo) => withResponsiveSources(photo, imageVariants)),
  } : store
  return { store: shop, categories, products, featuredProducts, festivalProducts, festivalCategories }
}
