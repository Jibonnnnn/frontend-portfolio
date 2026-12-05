import { useProjects } from '../../hooks/useProjects'

// Honest status: reflects the real /api/projects request, not a claim about availability.
export default function ApiStatus() {
  const { status, latency } = useProjects()
  const label =
    status === 'success' ? `Backend online · ${latency} ms` : status === 'error' ? 'Backend unreachable' : 'Connecting to backend'
  return (
    <p className={`status status-${status}`} role="status">
      <span className="status-dot" aria-hidden="true" />
      {label}
    </p>
  )
}
