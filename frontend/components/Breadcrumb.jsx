import { SiteLink } from './SiteLink.jsx'
import { useI18n } from '../lib/i18n.jsx'

export function Breadcrumb({ children }) {
  const { t } = useI18n()
  return <nav className="breadcrumb" aria-label={t('Breadcrumb', 'इस पेज तक का रास्ता')}><SiteLink href="/">{t('Home', 'होम')}</SiteLink><span aria-hidden="true">/</span>{children}</nav>
}
