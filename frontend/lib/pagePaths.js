const normalizePath = (path) => (path.length > 1 ? path.replace(/\/$/, '') : path)
const hindiPrefix = /^\/hi(?=\/|[?#]|$)/
const pageByPath = new Map()

export const languageForPath = (path) => hindiPrefix.test(path) ? 'hi' : 'en'

export function basePagePath(path) {
  const base = path.replace(hindiPrefix, '')
  return base.startsWith('/') ? base : `/${base}`
}

export function localizedPath(path, language) {
  const base = basePagePath(path)
  return language === 'hi' ? `/hi${base}` : base
}

export const registerPage = (pathname, page) => pageByPath.set(normalizePath(pathname), page)
export const pageForPath = (pathname) => pageByPath.get(normalizePath(basePagePath(pathname))) ?? 'notFound'
