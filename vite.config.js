import { copyFile, writeFile } from 'node:fs/promises'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, normalizePath } from 'vite'
import store from './frontend/data/store.json' with { type: 'json' }
import categoryData from './frontend/data/categories.json' with { type: 'json' }
import { createCatalogue, isListed, productPhoto } from './frontend/lib/catalogueModel.js'
import { createPageMetadata } from './frontend/lib/pageMetadata.js'

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => entities[character])

function configuredOrigin(value) {
  if (!value) return ''
  const url = new URL(value)
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
    throw new Error('VITE_SITE_URL must be the public HTTPS origin, without a path or query.')
  }
  return url.origin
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
    .filter((file) => file.startsWith('/images/') && /\.(webp|jpe?g|png|gif|avif)$/i.test(file))
    .map((file) => ({ file, bytes: statSync(join(publicDirectory, file.slice(1))).size }))
    .filter(({ bytes }) => bytes > IMAGE_BUDGET_KB * 1024)
    .sort((a, b) => b.bytes - a.bytes)
  if (heavy.length) {
    const list = heavy.map(({ file, bytes }) => `  ${Math.ceil(bytes / 1024)} KB  public${file}`).join('\n')
    console.warn(`\nPhotos over ${IMAGE_BUDGET_KB} KB:\n${list}\nUse the image tool described in README.md to shrink selected WebP photos.\n`)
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
  const origin = configuredOrigin((env.VITE_SITE_URL || store.siteUrl || '').trim())
  const indexingEnabled = Boolean(origin) && !store.showDemo

  return {
    plugins: [publishedCatalogue(getProducts), tailwindcss()],
    esbuild: { jsx: 'automatic' },
    ssgOptions: {
      entry: 'frontend/main.jsx',
      dirStyle: 'nested',
      beastiesOptions: false,
      onBeforePageRender(path, html) {
        const page = (buildMetadata ?? getMetadata()).pageMetadata(path)
        const route = path.endsWith('/') ? path : `${path}/`
        const canonical = origin && !page.noindex ? new URL(route, origin).href : ''
        const image = page.image?.url || page.image || '/images/og-image-1200x630.webp'
        const imageUrl = origin ? new URL(image, origin).href : image
        const tags = [
          `<meta name="description" content="${escapeHtml(page.description)}">`,
          `<meta property="og:title" content="${escapeHtml(page.title)}">`,
          `<meta property="og:description" content="${escapeHtml(page.description)}">`,
          '<meta property="og:type" content="website">',
          `<meta property="og:image" content="${escapeHtml(imageUrl)}">`,
        ]
        if (canonical) {
          tags.push(`<link rel="canonical" href="${escapeHtml(canonical)}">`)
          tags.push(`<meta property="og:url" content="${escapeHtml(canonical)}">`)
        }
        if (!indexingEnabled || page.noindex) tags.push('<meta name="robots" content="noindex,follow">')
        return html.replace(/<title>[^<]*<\/title>/, (title) => `${title}\n    ${tags.join('\n    ')}`)
      },
      async onFinished(directory) {
        const notFound = join(directory, '404.html')
        if (!existsSync(notFound)) await copyFile(join(directory, '404', 'index.html'), notFound)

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
