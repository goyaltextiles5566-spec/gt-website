const labelsHi = {
  Material: 'कपड़ा',
  Weave: 'बुनाई',
  Width: 'चौड़ाई',
  Weight: 'वज़न',
  'Shirt fabric': 'शर्ट का कपड़ा',
  'Pant fabric': 'पैंट का कपड़ा',
}

const valuesHi = {
  Wool: 'ऊन',
  'Wool blend': 'ऊन का मिश्रण',
  'Cotton stretch blend': 'हल्का खिंचाव वाला सूती मिश्रण',
  Cotton: 'सूती',
  'Cotton-linen blend': 'सूती और लिनन का मिश्रण',
  Herringbone: 'हेरिंगबोन',
  Twill: 'ट्विल',
  'Plain weave': 'सादी बुनाई',
  'Slub plain weave': 'हल्की बनावट वाली सादी बुनाई',
  Windowpane: 'बड़े चौखाने',
  Oxford: 'ऑक्सफ़र्ड',
  Poplin: 'पॉपलिन',
  Midweight: 'मध्यम वज़न',
  Lightweight: 'हल्का',
  Charcoal: 'गहरा स्लेटी',
  Slate: 'स्लेटी',
  Graphite: 'गहरा ग्रे',
  Black: 'काला',
  Indigo: 'नील',
  Clay: 'मिट्टी जैसा भूरा',
  Ivory: 'आइवरी',
  Natural: 'कुदरती बेज',
  Sage: 'मटमैला हरा',
  'Midnight Blue': 'बहुत गहरा नीला',
  'Sky Blue': 'आसमानी',
  White: 'सफ़ेद',
  Stone: 'हल्का भूरा',
  Sand: 'रेतीला बेज',
  Navy: 'नेवी ब्लू',
  'Pale Blue': 'बहुत हल्का नीला',
  Cream: 'क्रीम',
  'Light Grey': 'हल्का ग्रे',
  Pink: 'गुलाबी',
  'Pale Green': 'हल्का हरा',
  'Light Blue': 'हल्का नीला',
  'Light and cool shades': 'हल्के और ठंडे रंग',
  'Soft light shades': 'हल्के, नरम रंग',
  Dark: 'गहरे रंग',
  'Dark Charcoal': 'गहरा चारकोल ग्रे',
  plain: 'सादा',
  checked: 'चेक वाला',
  patterned: 'डिज़ाइन वाला',
}

const unitsHi = { cm: 'सेमी', m: 'मीटर' }

function localizeValue(value) {
  if (typeof value !== 'string') return value
  return valuesHi[value] ?? value.replace(/(\s)(cm|m)$/i, (_, space, unit) => space + unitsHi[unit.toLowerCase()])
}

function localizePhoto(photo) {
  return photo && { ...photo, alt: photo.altHi ?? photo.alt }
}

export function localizeProduct(product, language) {
  if (language !== 'hi') return product
  const { hi = {} } = product
  const images = product.images.map(localizePhoto)
  return {
    ...product,
    name: hi.name ?? product.name,
    description: hi.description ?? product.description,
    shirtStyle: localizeValue(product.shirtStyle),
    shirtShades: product.shirtShades?.map(localizeValue),
    pantStyle: localizeValue(product.pantStyle),
    pantShades: product.pantShades?.map(localizeValue),
    searchAliases: hi.searchAliases,
    category: product.categoryHi ?? product.category,
    boxContentsNote: product.boxContentsNoteHi ?? product.boxContentsNote,
    material: localizeValue(product.material),
    weave: localizeValue(product.weave),
    width: localizeValue(product.width),
    weight: localizeValue(product.weight),
    colours: product.colours.map((colour) => ({ ...colour, name: localizeValue(colour.name) })),
    shownColours: product.shownColours?.map(localizeValue),
    images,
    image: images[0] ?? null,
    measurements: product.measurements.map((cut) => ({
      ...cut,
      name: labelsHi[cut.name] ?? cut.name,
      length: localizeValue(cut.length),
      width: localizeValue(cut.width),
    })),
    specs: Object.fromEntries(Object.entries(product.specs).map(([label, value]) => [
      labelsHi[label] ?? label,
      localizeValue(value),
    ])),
  }
}

export function localizeCategory(category, language) {
  if (!category || language !== 'hi') return category
  const { hi = {} } = category
  return {
    ...category,
    name: hi.name ?? category.name,
    description: hi.description ?? category.description,
    boxContentsNote: hi.boxContentsNote ?? category.boxContentsNote,
    searchAliases: hi.searchAliases,
    image: localizePhoto(category.image),
  }
}

export function localizeStore(store, language) {
  if (language !== 'hi') return store
  const { hi = {} } = store
  return {
    ...store,
    address: hi.address ?? store.address,
    tagline: hi.tagline ?? store.tagline,
    owner: hi.owner ?? store.owner,
    locality: hi.locality ?? store.locality,
    hours: hi.hours ?? store.hours,
    history: { ...store.history, firstMarket: hi.history?.firstMarket ?? store.history.firstMarket },
    heroSlides: store.heroSlides?.map(localizePhoto),
    heroImage: localizePhoto(store.heroImage),
    storyImage: localizePhoto(store.storyImage),
    ownerImage: localizePhoto(store.ownerImage),
    storefrontImage: localizePhoto(store.storefrontImage),
    shopPhotos: store.shopPhotos?.map(localizePhoto),
    localDirections: hi.localDirections,
  }
}

export function localizeSearchSuggestion(label, language) {
  return language === 'hi' ? localizeValue(label) : label
}
