import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const imagesRoot = fileURLToPath(new URL('../public/images/', import.meta.url))
const manifestPath = fileURLToPath(new URL('../frontend/generated/image-variants.json', import.meta.url))
const variants = [{ width: 240, quality: 82 }, { width: 800, quality: 88 }, { width: 1200, quality: 84 }, { width: 1600, quality: 90 }]
const maxDisplayWidth = variants.at(-1).width
const budget = 300 * 1024
const avif = { quality: 60, thumbnailQuality: 52, effort: 4 }
const configKey = JSON.stringify({ variants, budget, avif })

async function readManifest() {
  try {
    return await readFile(manifestPath, 'utf8')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return ''
  }
}

async function writeAtomic(file, contents) {
  const temporary = `${file}.${randomUUID()}.tmp`
  try {
    await writeFile(temporary, contents, { flag: 'wx' })
    await rename(temporary, file)
  } finally {
    await rm(temporary, { force: true })
  }
}

async function fileExists(file) {
  try {
    const info = await stat(file)
    return info.isFile() && info.size > 0
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return false
  }
}

function variantPath(file, width, format) {
  return file.replace(/\.webp$/i, `.w${width}.${format}`)
}

// A <picture> source replaces the whole WebP set. Only offer AVIF if every
// size is present and saves bytes, so a thumbnail never requests a large photo.
async function makeAvifSet(file, original, originalWidth, widths) {
  const outputs = []
  for (const width of widths) {
    const webpSize = width === originalWidth
      ? original.length
      : (await stat(variantPath(file, width, 'webp'))).size
    const encoded = await sharp(original)
      .autoOrient()
      .resize({ width, withoutEnlargement: true })
      .avif({ quality: width <= 240 ? avif.thumbnailQuality : avif.quality, effort: avif.effort })
      .toBuffer()
    if (encoded.length >= webpSize) return []
    outputs.push({ target: variantPath(file, width, 'avif'), encoded })
  }
  for (const { target, encoded } of outputs) await writeAtomic(target, encoded)
  return widths
}

const originalFiles = (await readdir(imagesRoot, { withFileTypes: true, recursive: true }))
  .filter((entry) => entry.isFile() && /\.webp$/i.test(entry.name) && !/\.w\d+\.webp$/i.test(entry.name))
  .map((entry) => join(entry.parentPath, entry.name))
  .sort()

const lastManifestText = await readManifest()
const lastManifest = lastManifestText && JSON.parse(lastManifestText)
const cache = lastManifest?.configKey === configKey ? lastManifest.photos : {}
const photos = {}
let written = 0

for (const file of originalFiles) {
  const name = `/images/${relative(imagesRoot, file).split(sep).join('/')}`
  const original = await readFile(file)
  const hash = createHash('sha256').update(original).digest('base64url')
  const previous = cache[name]
  const metadata = await sharp(original).metadata()
  if (metadata.pages > 1) continue
  const originalWidth = metadata.autoOrient.width
  const widths = []

  for (const { width, quality } of variants) {
    if (originalWidth <= width) continue
    const target = variantPath(file, width, 'webp')
    if (previous?.hash !== hash || !(await fileExists(target))) {
      const resized = await sharp(original)
        .autoOrient()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality, effort: 4 })
        .toBuffer()
      await writeAtomic(target, resized)
      written += 1
    }
    widths.push(width)
  }

  // Larger originals are available on demand in the zoom viewer.
  const capped = originalWidth > maxDisplayWidth
  let avifWidths
  if (original.length > budget) {
    const cached = previous?.hash === hash && previous.avifWidths
    const present = cached && await Promise.all(cached.map((width) => fileExists(variantPath(file, width, 'avif'))))
    // An empty cached list records an encode that didn't reduce file size.
    if (present && present.every(Boolean)) {
      avifWidths = cached
    } else {
      try {
        avifWidths = await makeAvifSet(file, original, originalWidth, capped ? widths : [...widths, originalWidth])
        written += avifWidths.length
      } catch (error) {
        console.warn(`Using WebP for ${name}. AVIF generation failed: ${error.message}`)
      }
    }
  }
  if (widths.length || avifWidths) photos[name] = { hash, originalWidth, widths, capped: capped || undefined, avifWidths }
}

const manifestText = `${JSON.stringify({ configKey, photos }, null, 2)}\n`
if (manifestText !== lastManifestText) {
  await mkdir(dirname(manifestPath), { recursive: true })
  await writeAtomic(manifestPath, manifestText)
}

console.log(`Responsive images: ${written} generated, ${Object.keys(photos).length} originals with variants.`)
