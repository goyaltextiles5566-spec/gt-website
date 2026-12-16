// These estimates match the image slots and breakpoints in content.css and responsive.css.
export const imageSizes = {
  // The desktop hero crops to fill a tall panel, so allow for the width of the cropped image.
  hero: '(max-width: 520px) min(100vw, 400px), (max-width: 865px) min(100vw, 600px), clamp(46.5rem, 62.4vw, 62.5rem)',
  product: '(max-width: 865px) 44vw, (max-width: 1050px) 28vw, min(21vw, 20rem)',
  boxCard: '(max-width: 649px) 37vw, (max-width: 865px) 44vw, (max-width: 1050px) 28vw, min(21vw, 20rem)',
  rail: '(max-width: 865px) min(75vw, 17rem), (max-width: 1140px) 44vw, min(21vw, 20rem)',
  collection: '(max-width: 865px) 46vw, min(30vw, 27rem)',
  collectionFeature: '(max-width: 780px) 55vw, min(45vw, 40rem)',
  collectionWide: '(max-width: 780px) 90vw, min(30vw, 27rem)',
  festival: '(max-width: 520px) min(91vw, 400px), (max-width: 865px) min(91vw, 600px), clamp(24rem, 38vw, 34rem)',
  detail: '(max-width: 649px) min(87vw, 27rem), (max-width: 865px) 42vw, min(41vw, 39rem)',
  comparison: '(max-width: 649px) min(42vw, 13rem), min(18vw, 17rem)',
  story: '(max-width: 520px) min(91vw, 400px), (max-width: 865px) min(91vw, 600px), min(42vw, 36rem)',
  galleryThumb: '4rem',
  searchThumb: '(max-width: 865px) 3.25rem, 3.5rem',
}

export function withResponsiveSources(photo, variants) {
  if (!variants || !photo?.url?.startsWith('/images/')) return photo

  const original = new URL(photo.url, 'https://catalogue.invalid')
  let entry
  try {
    entry = variants[decodeURIComponent(original.pathname)]
  } catch {
    // Leave malformed paths to the existing image validation.
    return photo
  }
  if (!entry) return photo

  const path = original.pathname.replaceAll(',', '%2C')
  const suffix = `${original.search}${original.hash}`.replaceAll(',', '%2C')
  const candidate = (width, format) => `${path.replace(/\.webp$/i, `.w${width}.${format}`)}${suffix} ${width}w`
  const webp = entry.widths.map((width) => candidate(width, 'webp'))
  if (!entry.capped) webp.push(`${path}${suffix} ${entry.originalWidth}w`)
  const result = { ...photo, srcSet: webp.join(', ') }
  if (entry.avifWidths?.length) {
    result.avifSrcSet = entry.avifWidths.map((width) => candidate(width, 'avif')).join(', ')
  }
  return result
}
