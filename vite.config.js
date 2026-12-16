import { copyFile, writeFile } from 'node:fs/promises'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { languageForPath } from './frontend/lib/pagePaths.js'
import { defineConfig, loadEnv, normalizePath } from 'vite'
import store from './frontend/data/store.json' with { type: 'json' }
import categoryData from './frontend/data/categories.json' with { type: 'json' }
import { createCatalogue, isListed, productPhoto } from './frontend/lib/catalogueModel.js'
import { createPageMetadata } from './frontend/lib/pageMetadata.js'
import { pageHeadTags, siteSettings } from './frontend/lib/pageHead.js'
import { imageSizes, withResponsiveSources } from './frontend/lib/responsiveImages.js'

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => entities[character])

function renderHeadTag([tag, attributes, content]) {
  const attrs = Object.entries(attributes).map(([name, value]) => `${name}="${escapeHtml(value)}"`).join(' ')
  return `<${tag} ${attrs} data-page-meta>${content === undefined ? '' : `${content}</${tag}>`}`
}

// Let Vite resolve and fingerprint the font URLs before choosing each page's preloads.
function localizedPreloads(html, path) {
  const language = languageForPath(path)
  const page = html.replace(/<link\b[^>]*data-font-locale="(en|hi)"[^>]*>/gi,
    (link, locale) => locale === language ? link : '')
  const hero = store.heroSlides?.[0] ?? store.heroImage
  if (!hero?.url || !/^\/(?:hi\/?)?$/.test(path)) return page

  // Match the first <picture> exactly. An unconditional WebP href would also
  // fetch the original on some browsers that choose an AVIF or smaller source.
  const manifest = new URL('./frontend/generated/image-variants.json', import.meta.url)
  const variants = existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')).photos : null
  const photo = withResponsiveSources(hero, variants)
  const sources = photo.avifSrcSet || photo.srcSet
  const preload = renderHeadTag(['link', {
    rel: 'preload', as: 'image', fetchpriority: 'high',
    ...(sources ? { type: photo.avifSrcSet ? 'image/avif' : 'image/webp', imagesrcset: sources, imagesizes: imageSizes.hero } : { href: photo.url }),
  }])
  return page.replace('</head>', () => `${preload}\n  </head>`)
}

const productsDirectory = normalizePath(fileURLToPath(new URL('./frontend/data/products', import.meta.url)))
const publicDirectory = fileURLToPath(new URL('./public/', import.meta.url))
const categorySlugs = new Set(categoryData.map(({ slug }) => slug))
const IMAGE_BUDGET_KB = 300
const isText = (value) => typeof value === 'string' && value.trim().length > 0
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const isPrice = (value) => Number.isFinite(value) && value >= 0

function listPublicFiles(directory = '') {
  return readdirSync(join(publicDirectory, directory.slice(1)), { withFileTypes: true }).flatMap((entry) => {
    const path = `${directory}/${entry.name}`
    if (entry.isDirectory()) return listPublicFiles(path)
    return entry.isFile() ? [path] : []
  })
}

function photoProblems(product, publicFiles) {
  if (product.images === undefined) return []
  if (!Array.isArray(product.images)) return ['"images" must be an array.']

  const problems = []
  const seen = new Set()
  for (const [index, entry] of product.images.entries()) {
    const label = `Photo ${index + 1}`
    if (!isRecord(entry)) {
      problems.push(`${label} must be a JSON object.`)
      continue
    }

    const { url, alt } = productPhoto(entry, product.imageDir)
    for (const field of ['videoUrl', 'zoomUrl']) {
      const value = entry[field]
      if (value === undefined) continue
      if (!isText(value) || !/^(?:\/(?!\/)|https?:\/\/)/i.test(value) || value.includes('\\') || !URL.canParse(value, 'https://catalogue.invalid')) {
        problems.push(`${label} needs a site path or HTTP(S) URL for ${field}.`)
      } else if (value.startsWith('/')) {
        try {
          const path = decodeURIComponent(new URL(value, 'https://catalogue.invalid').pathname)
          if (publicFiles && !publicFiles.has(path)) problems.push(`${label} ${field} refers to missing file "public${path}".`)
        } catch {
          problems.push(`${label} has invalid encoding in ${field}.`)
        }
      }
    }
    if (!isText(alt)) problems.push(`${label}${url ? ` ("${url}")` : ''} needs descriptive "alt" text.`)
    const local = url.startsWith('/') && !url.startsWith('//') && !url.includes('\\')
    const base = 'https://catalogue.invalid'
    if ((!local && !/^https?:\/\//i.test(url)) || !URL.canParse(url, base)) {
      problems.push(`${label} needs a valid "file" with an "imageDir", an absolute site path, or a full HTTP(S) "url".`)
      continue
    }

    const parsed = new URL(url, base)
    let path = parsed.href
    if (local) {
      try {
        path = decodeURIComponent(parsed.pathname)
      } catch {
        problems.push(`${label} has invalid URL encoding in "${url}".`)
        continue
      }
      if (publicFiles && !publicFiles.has(path)) {
        problems.push(`${label} refers to "public${path}", which is missing or has different filename casing.`)
      }
    }
    if (seen.has(path)) problems.push(`${label} repeats "${url}".`)
    seen.add(path)
  }
  return problems
}

function productProblems(record, publicFiles) {
  const problems = photoProblems(record, publicFiles)
  for (const field of ['name', 'description']) {
    if (!isText(record[field])) problems.push(`"${field}" must be text.`)
  }
  if (typeof record.available !== 'boolean') problems.push('"available" must be true or false.')
  if (!categorySlugs.has(record.categorySlug)) {
    problems.push(`Unknown categorySlug "${record.categorySlug}". Use one of ${[...categorySlugs].join(', ')}.`)
  }
  for (const flag of ['featured', 'festival']) {
    if (record[flag] !== undefined && typeof record[flag] !== 'boolean') problems.push(`"${flag}" must be true or false.`)
  }
  if (record.colours !== undefined && (!Array.isArray(record.colours) || record.colours.some((colour) => !isText(colour?.name)))) {
    problems.push('"colours" must be an array of objects with a "name".')
  }
  for (const field of ['shownColours', 'occasions']) {
    if (record[field] !== undefined && (!Array.isArray(record[field]) || !record[field].every(isText))) {
      problems.push(`"${field}" must be an array of labels.`)
    }
  }
  if (record.categorySlug === 'gifting-boxes' && !record.sample) {
    for (const fabric of ['shirt', 'pant']) {
      const style = record[`${fabric}Style`]
      const shades = record[`${fabric}Shades`]
      if (!['plain', 'checked', 'patterned'].includes(style)) problems.push(`"${fabric}Style" must be plain, checked or patterned.`)
      if (!Array.isArray(shades) || !shades.length || !shades.every(isText)) problems.push(`"${fabric}Shades" needs at least one shade.`)
    }
  }
  if (record.pricing != null && (!isRecord(record.pricing) || !isPrice(record.pricing.wholesale)
    || (record.pricing.retailMrp != null && !isPrice(record.pricing.retailMrp)))) {
    problems.push('"pricing.wholesale" and optional "pricing.retailMrp" must be non-negative numbers.')
  }
  return problems
}

function readProducts(publicFiles) {
  const records = []
  const problems = []
  const files = readdirSync(productsDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.json$/i.test(entry.name))
    .map((entry) => entry.name)
    .sort()

  for (const file of files) {
    const report = (message) => problems.push(`products/${file}: ${message}`)
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/.test(file)) {
      report('Use a lowercase file name such as navy-suiting.json.')
      continue
    }

    let record
    try {
      const source = readFileSync(join(productsDirectory, file), 'utf8').replace(/^\uFEFF/, '')
      record = JSON.parse(source)
    } catch (error) {
      report(error.message)
      continue
    }
    if (!isRecord(record)) {
      report('Expected one product object.')
      continue
    }
    for (const flag of ['published', 'sample']) {
      if (record[flag] !== undefined && typeof record[flag] !== 'boolean') report(`"${flag}" must be true or false.`)
    }

    const slug = file.slice(0, -'.json'.length)
    if (record.slug !== undefined && record.slug !== slug) report(`Remove "slug" or set it to "${slug}".`)
    if (!isListed(record, store)) continue
    for (const problem of productProblems(record, publicFiles)) report(problem)
    records.push({ ...record, slug })
  }

  if (problems.length) throw new Error(`Catalogue problems:\n  - ${problems.join('\n  - ')}`)
  return records
}

// Vite gives both the browser and the static renderer the same published records.
// Draft data and filenames never enter the module graph.
function publishedCatalogue(getProducts) {
  const moduleName = 'virtual:published-products'
  const resolvedId = `\0${moduleName}`
  return {
    name: 'published-catalogue',
    resolveId(id) {
      if (id === moduleName) return resolvedId
    },
    load(id) {
      if (id === resolvedId) return `export default ${JSON.stringify(getProducts())}`
    },
    hotUpdate({ file, modules }) {
      if (!file.startsWith(`${productsDirectory}/`) || !/\.json$/i.test(file)) return
      const catalogueModule = this.environment.moduleGraph.getModuleById(resolvedId)
      if (catalogueModule) return [...modules, catalogueModule]
    },
  }
}

function warnAboutLargeImages(publicFiles) {
  const heavy = [...publicFiles]
    .filter((file) => file.startsWith('/images/') && /\.(webp|jpe?g|png|gif|avif)$/i.test(file)
      && !/\.w\d+\.(webp|avif)$/i.test(file))
    .map((file) => ({ file, bytes: statSync(join(publicDirectory, file.slice(1))).size }))
    .filter(({ bytes }) => bytes > IMAGE_BUDGET_KB * 1024)
    .sort((a, b) => b.bytes - a.bytes)
  if (heavy.length) {
    const list = heavy.map(({ file, bytes }) => `  ${Math.ceil(bytes / 1024)} KB  public${file}`).join('\n')
    console.warn(`\nOriginal photos over ${IMAGE_BUDGET_KB} KB:\n${list}\nKeep full-size zoom originals. Responsive variants are generated separately.\n`)
  }
}

export default defineConfig(({ command, mode }) => {
  const publicFiles = command === 'build' ? new Set(listPublicFiles()) : undefined
  const buildProducts = publicFiles ? readProducts(publicFiles) : undefined
  if (publicFiles) warnAboutLargeImages(publicFiles)

  const getProducts = () => buildProducts ?? readProducts()
  const getMetadata = () => createPageMetadata(createCatalogue({ store, categoryData, productRecords: getProducts() }))
  const buildMetadata = command === 'build' ? getMetadata() : undefined
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const settings = siteSettings(store, env.VITE_SITE_URL)
  const { origin, indexingEnabled } = settings

  return {
    plugins: [publishedCatalogue(getProducts), {
      name: 'dev-page-preloads',
      apply: 'serve',
      transformIndexHtml(html, context) {
        return localizedPreloads(html, (context.originalUrl || context.path).split('?')[0])
      },
    }],
    esbuild: { jsx: 'automatic' },
    ssgOptions: {
      entry: 'frontend/main.jsx',
      dirStyle: 'nested',
      beastiesOptions: false,
      onBeforePageRender(path, html) {
        const page = (buildMetadata ?? getMetadata()).pageMetadata(path)
        const tags = pageHeadTags(page, store, settings).map(renderHeadTag).join('\n    ')
        return localizedPreloads(html, page.path)
          .replace(/(<html\b[^>]*\blang=")[^"]*"/, (_, opening) => `${opening}${page.language}-IN"`)
          .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(page.title)}</title>\n    ${tags}`)
      },
      async onFinished(directory) {
        for (const prefix of ['', 'hi']) {
          const notFound = join(directory, prefix, '404.html')
          if (!existsSync(notFound)) await copyFile(join(directory, prefix, '404', 'index.html'), notFound)
        }

        const robots = indexingEnabled
          ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`
          : 'User-agent: *\nDisallow: /\n'
        await writeFile(join(directory, 'robots.txt'), robots)
        if (indexingEnabled) {
          const { publicPagePaths } = buildMetadata ?? getMetadata()
          const urls = publicPagePaths.map((path) => `  <url><loc>${escapeHtml(new URL(path, origin).href)}</loc></url>`)
          const sitemap = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ...urls,
            '</urlset>\n',
          ]
          await writeFile(join(directory, 'sitemap.xml'), sitemap.join('\n'))
        }
      },
    },
  }
})
