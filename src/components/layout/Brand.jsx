import { Link } from 'react-router-dom'
import { site } from '../../config/site'

export default function Brand() {
  return (
    <Link to="/" className="brand" aria-label={`${site.name}, home`}>
      <span className="brand-mark" aria-hidden="true">
        {site.name.charAt(0)}
      </span>
      <span className="brand-name">
        {site.name}
        <span className="brand-dot">.</span>
      </span>
    </Link>
  )
}
