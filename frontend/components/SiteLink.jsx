import { Link } from 'react-router-dom'
import { useI18n } from '../lib/i18n.jsx'
import { localizedPath } from '../lib/pagePaths.js'

const internalPath = /^\/(?!\/)/

// Internal paths navigate on the client so the header, footer and fonts stay mounted;
// external, hash, tel: and mailto: links stay plain anchors.
export function SiteLink({ href, children, ...props }) {
  const { language } = useI18n()
  if (typeof href === 'string' && internalPath.test(href) && !props.target && props.download === undefined) {
    return <Link to={localizedPath(href, language)} {...props}>{children}</Link>
  }
  return <a href={href} {...props}>{children}</a>
}
