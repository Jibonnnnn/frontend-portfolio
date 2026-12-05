import { Link } from 'react-router-dom'
import Icon from './Icon'

// One button for routes (to), external links (href) and actions (onClick/submit).
export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  icon,
  loading = false,
  className = '',
  children,
  ...rest
}) {
  const cls = `btn btn-${variant} btn-${size} ${className}`.trim()
  const content = (
    <>
      {loading && <span className="spinner" aria-hidden="true" />}
      <span>{children}</span>
      {icon && !loading && <Icon name={icon} size={18} className="btn-icon" />}
    </>
  )
  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {content}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" {...rest}>
        {content}
      </a>
    )
  }
  return (
    <button type="button" className={cls} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  )
}
