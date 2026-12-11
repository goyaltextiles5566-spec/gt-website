// These estimates match the image slots and breakpoints in content.css and responsive.css.
export const imageSizes = {
  // The desktop hero crops to fill a tall panel, so allow for the width of the cropped image.
  hero: '(max-width: 780px) 100vw, clamp(46.5rem, 62.4vw, 62.5rem)',
  product: '(max-width: 780px) 43vw, (max-width: 1050px) 28vw, min(21vw, 20rem)',
  collection: '(max-width: 780px) 45vw, (max-width: 1050px) 28vw, min(28vw, 24rem)',
  festival: '(max-width: 640px) 89vw, clamp(24rem, 38vw, 34rem)',
  detail: '(max-width: 780px) 87vw, min(41vw, 39rem)',
  comparison: '(max-width: 780px) 38vw, min(18vw, 17rem)',
  story: '(max-width: 780px) 89vw, min(42vw, 36rem)',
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
  const candidates = entry.widths.map((width) => `${path.replace(/\.webp$/i, `.w${width}.webp`)} ${width}w`)
  const originalCandidate = `${path}${original.search}${original.hash}`.replaceAll(',', '%2C')
  return { ...photo, srcSet: [...candidates, `${originalCandidate} ${entry.originalWidth}w`].join(', ') }
}
