import { SiteLink } from './SiteLink.jsx'

export function Brand({ store, stacked = false }) {
  return (
    <SiteLink className="brand" href="/" aria-label={`${store.name} home`}>
      {stacked
        ? <img className="brand-logo brand-logo--stacked" src={store.footerLogo} alt="" width={193} height={185} loading="lazy" />
        : <img className="brand-logo" src={store.headerLogo} alt="" width={358} height={109} />}
    </SiteLink>
  )
}
