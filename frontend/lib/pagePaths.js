const normalizePath = (path) => (path.length > 1 ? path.replace(/\/$/, '') : path)
const pageByPath = new Map()

export const registerPage = (pathname, page) => pageByPath.set(normalizePath(pathname), page)
export const pageForPath = (pathname) => pageByPath.get(normalizePath(pathname)) ?? 'notFound'
