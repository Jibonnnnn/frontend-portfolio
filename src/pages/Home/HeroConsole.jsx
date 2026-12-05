import { useProjects } from '../../hooks/useProjects'
import { site } from '../../config/site'

// A console that prints the real result of GET /api/projects.
export default function HeroConsole() {
  const { status, projects, latency, error } = useProjects()
  const stack = site.stack.flatMap((g) => g.items).slice(0, 5).map((s) => s.toLowerCase())

  return (
    <figure className="console" aria-label="Live request to the portfolio API">
      <figcaption className="console-bar">portfolio-api</figcaption>
      <div className="console-body">
        <p className="console-line" style={{ '--i': 0 }}>
          <span className="prompt">$</span> whoami
        </p>
        <p className="console-out" style={{ '--i': 1 }}>
          {site.name.toLowerCase()} · {site.role.toLowerCase()}
        </p>

        <p className="console-line" style={{ '--i': 2 }}>
          <span className="prompt">$</span> GET /api/projects
        </p>
        {status === 'loading' && (
          <p className="console-out" style={{ '--i': 3 }}>
            connecting<span className="cursor" aria-hidden="true" />
          </p>
        )}
        {status === 'success' && (
          <>
            <p className="console-out ok" style={{ '--i': 3 }}>
              200 OK · {latency} ms
            </p>
            <p className="console-out" style={{ '--i': 4 }}>
              {projects.length} {projects.length === 1 ? 'project' : 'projects'} returned
            </p>
          </>
        )}
        {status === 'error' && (
          <p className="console-out bad" style={{ '--i': 3 }}>
            request failed: {error}
          </p>
        )}

        <p className="console-line" style={{ '--i': 5 }}>
          <span className="prompt">$</span> stack
        </p>
        <p className="console-out" style={{ '--i': 6 }}>
          {stack.join(' · ')}
          <span className="cursor" aria-hidden="true" />
        </p>
      </div>
    </figure>
  )
}
