import { SiteLink } from './SiteLink.jsx'
import { useI18n } from '../lib/i18n.jsx'

export function Brand({ store, stacked = false }) {
  const { t } = useI18n()
  return (
    <SiteLink className="brand" href="/" aria-label={t(`${store.name} home`, `${store.name} होम`)}>
      {stacked
        ? <img className="brand-logo brand-logo--stacked" src={store.footerLogo} alt="" width={193} height={185} loading="lazy" />
        : <img className="brand-logo" src={store.headerLogo} alt="" width={358} height={109} />}
    </SiteLink>
  )
}
