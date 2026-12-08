import { SiteLink } from '../components/SiteLink.jsx'

export function NotFound() {
  return (
    <section className="section container not-found">
      <p className="eyebrow">Page unavailable</p>
      <h1>We couldn’t find that page.</h1>
      <p>Browse the catalogue to find fabrics and collections.</p>
      <SiteLink href="/catalogue/" className="button">Browse catalogue</SiteLink>
    </section>
  )
}
