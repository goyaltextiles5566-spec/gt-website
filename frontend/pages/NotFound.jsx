import { SiteLink } from '../components/SiteLink.jsx'
import { useI18n } from '../lib/i18n.jsx'

export function NotFound() {
  const { t } = useI18n()

  return (
    <section className="section container not-found">
      <p className="eyebrow">{t('Page unavailable', 'पेज उपलब्ध नहीं है')}</p>
      <h1>{t('We couldn’t find that page.', 'यह पेज नहीं मिला।')}</h1>
      <p>{t('Browse the catalogue to find fabrics and collections.', 'कपड़े और कलेक्शन देखने के लिए कैटलॉग खोलें।')}</p>
      <SiteLink href="/catalogue/" className="button">{t('Browse catalogue', 'कैटलॉग देखें')}</SiteLink>
    </section>
  )
}
