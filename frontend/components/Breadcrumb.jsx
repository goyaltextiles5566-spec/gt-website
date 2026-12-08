import { SiteLink } from './SiteLink.jsx'

export function Breadcrumb({ children }) {
  return <nav className="breadcrumb" aria-label="Breadcrumb"><SiteLink href="/">Home</SiteLink><span aria-hidden="true">/</span>{children}</nav>
}
