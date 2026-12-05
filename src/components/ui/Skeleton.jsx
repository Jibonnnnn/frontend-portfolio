export function ProjectCardSkeleton() {
  return (
    <div className="card project-card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-line skeleton-title" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line skeleton-short" />
      <div className="skeleton-row">
        <div className="skeleton skeleton-pill" />
        <div className="skeleton skeleton-pill" />
      </div>
    </div>
  )
}
