import Icon from './Icon'

export default function EmptyState({ icon = 'folder', tone = 'neutral', title, titleAs: Title = 'h3', children, action }) {
  return (
    <div className={`empty empty-${tone}`} role={tone === 'error' ? 'alert' : undefined}>
      <span className="empty-icon">
        <Icon name={icon} size={22} />
      </span>
      <Title className="empty-title">{title}</Title>
      {children && <p className="empty-text">{children}</p>}
      {action}
    </div>
  )
}
