import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const imagesRoot = fileURLToPath(new URL('../public/images/', import.meta.url))
const manifestPath = fileURLToPath(new URL('../frontend/generated/image-variants.json', import.meta.url))
const variants = [{ width: 240, quality: 82 }, { width: 800, quality: 88 }]
const configKey = JSON.stringify(variants)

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

const originalFiles = (await readdir(imagesRoot, { withFileTypes: true, recursive: true }))
  .filter((entry) => entry.isFile() && /\.webp$/i.test(entry.name) && !/\.w(?:240|800)\.webp$/i.test(entry.name))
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
    const target = file.replace(/\.webp$/i, `.w${width}.webp`)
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

  if (widths.length) photos[name] = { hash, originalWidth, widths }
}

const manifestText = `${JSON.stringify({ configKey, photos }, null, 2)}\n`
if (manifestText !== lastManifestText) {
  await mkdir(dirname(manifestPath), { recursive: true })
  await writeAtomic(manifestPath, manifestText)
}

console.log(`Responsive images: ${written} generated, ${Object.keys(photos).length} originals with variants.`)
