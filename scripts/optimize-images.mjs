// List oversized photos, or shrink the WebP photos in the selected paths under public/images.
import { mkdtemp, readdir, readFile, realpath, rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, isAbsolute, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const BUDGET_BYTES = 300 * 1024
const MAX_SIDE = 1600
const QUALITIES = [92, 88, 84]
const PHOTO_EXTENSION = /\.(webp|jpe?g|png|gif|avif)$/i
const isOriginalPhoto = (file) => PHOTO_EXTENSION.test(file) && !/\.w(?:240|800)\.webp$/i.test(file)

const root = await realpath(fileURLToPath(new URL('../public/images/', import.meta.url)))
const args = process.argv.slice(2)
const targets = args.filter((argument) => argument !== '--check')
const checkOnly = args.includes('--check') || targets.length === 0

async function photoFiles(path) {
  const metadata = await stat(path)
  if (metadata.isFile()) return isOriginalPhoto(path) ? [path] : []
  if (!metadata.isDirectory()) return []

  const contents = await readdir(path, { withFileTypes: true })
  const files = []
  for (const entry of contents) {
    const child = join(path, entry.name)
    if (entry.isDirectory()) files.push(...await photoFiles(child))
    else if (entry.isFile() && isOriginalPhoto(entry.name)) files.push(child)
  }
  return files
}

async function replacePhoto(file, contents) {
  const temporaryDirectory = await mkdtemp(join(dirname(file), '.optimize-'))
  try {
    const temporaryFile = join(temporaryDirectory, 'photo.webp')
    await writeFile(temporaryFile, contents)
    await rename(temporaryFile, file)
  } finally {
    await rm(temporaryDirectory, { recursive: true, force: true })
  }
}

const selected = new Set()
for (const target of targets.length ? targets : [root]) {
  const path = await realpath(target)
  const withinRoot = relative(root, path)
  if (withinRoot === '..' || withinRoot.startsWith(`..${sep}`) || isAbsolute(withinRoot)) {
    throw new Error(`Choose a file or folder under public/images. Received "${target}".`)
  }
  for (const file of await photoFiles(path)) selected.add(file)
}

let sharp
if (!checkOnly) {
  try {
    sharp = (await import('sharp')).default
  } catch {
    console.error('Resizing requires Sharp. Run "npm install -D sharp", then repeat the command with your selected paths.')
    process.exit(1)
  }
}

let saved = 0
for (const file of [...selected].sort()) {
  const name = relative(root, file).replaceAll('\\', '/')
  const { size } = await stat(file)
  if (size <= BUDGET_BYTES) continue
  const kb = Math.ceil(size / 1024)

  if (!/\.webp$/i.test(file)) {
    console.log(`${kb} KB  ${name}  (WebP required for resizing)`)
    continue
  }
  if (checkOnly) {
    console.log(`${kb} KB  ${name}`)
    continue
  }

  const original = await readFile(file)
  if ((await sharp(original).metadata()).pages > 1) {
    console.log(`kept     ${kb} KB  ${name}  (animated WebP)`)
    continue
  }

  let best = original
  for (const quality of QUALITIES) {
    const result = await sharp(original)
      .rotate()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toBuffer()
    if (result.length < best.length) best = result
    if (best.length <= BUDGET_BYTES) break
  }
  if (best.length > original.length * 0.9) {
    console.log(`kept     ${kb} KB  ${name}  (no worthwhile saving)`)
    continue
  }
  await replacePhoto(file, best)
  saved += original.length - best.length
  console.log(`shrunk   ${kb} KB -> ${Math.round(best.length / 1024)} KB  ${name}`)
}

if (!checkOnly) console.log(`\nSaved ${(saved / 1024 / 1024).toFixed(2)} MB.`)
