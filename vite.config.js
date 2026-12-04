import { copyFile, writeFile } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { pageMetadata, publicPagePaths, store } from './frontend/catalogue.js'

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

function publishedCatalogue() {
  const productsFile = fileURLToPath(new URL('./frontend/data/products.json', import.meta.url)).replaceAll('\\', '/')
  return {
    name: 'published-catalogue',
    enforce: 'pre',
    load(id) {
      if (id !== productsFile) return
      const records = JSON.parse(readFileSync(productsFile, 'utf8'))
      return JSON.stringify(records.filter((product) => product.published && (store.showDemo || !product.sample)))
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const origin = configuredOrigin((env.VITE_SITE_URL || store.siteUrl || '').trim())
  const indexingEnabled = Boolean(origin) && !store.showDemo

  return {
    plugins: [publishedCatalogue(), tailwindcss()],
    esbuild: { jsx: 'automatic' },
    ssgOptions: {
      entry: 'frontend/main.jsx',
      dirStyle: 'nested',
      beastiesOptions: false,
      onBeforePageRender(path, html) {
        const page = pageMetadata(path)
        const route = path.endsWith('/') ? path : `${path}/`
        const canonical = origin && !page.noindex ? new URL(route, origin).href : ''
        const image = page.image?.url || page.image || '/images/og-image-1200x630.webp'
        const imageUrl = origin ? new URL(image, origin).href : image
        const tags = [
          `<title>${escapeHtml(page.title)}</title>`,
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
        return html.replace(/<title>[^<]*<\/title>/, () => tags.join('\n    '))
      },
      async onFinished(directory) {
        const notFound = join(directory, '404.html')
        if (!existsSync(notFound)) await copyFile(join(directory, '404', 'index.html'), notFound)

        const robots = indexingEnabled
          ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`
          : 'User-agent: *\nDisallow: /\n'
        await writeFile(join(directory, 'robots.txt'), robots)
        if (indexingEnabled) {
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
