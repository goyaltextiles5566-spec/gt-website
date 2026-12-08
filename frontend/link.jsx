import { Link } from 'react-router-dom'

const internalPath = /^\/(?!\/)/

// Internal paths navigate on the client so the header, footer and fonts stay mounted;
// external, hash, tel: and mailto: links stay plain anchors.
export function SiteLink({ href, children, ...props }) {
  if (typeof href === 'string' && internalPath.test(href) && !props.target && props.download === undefined) {
    return <Link to={href} {...props}>{children}</Link>
  }
  return <a href={href} {...props}>{children}</a>
}
