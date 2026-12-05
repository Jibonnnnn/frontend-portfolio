import { useProjects } from '../../hooks/useProjects'
import ProjectCard from './ProjectCard'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import { ProjectCardSkeleton } from '../ui/Skeleton'
import { selectProjects } from '../../utils/projects'

// Renders every state of the projects request: loading, error, empty, list.
export default function ProjectsView({ limit, query = '', featured = false }) {
  const { status, projects, error, reload } = useProjects()

  if (status === 'loading') {
    return (
      <div className="project-grid" aria-busy="true" aria-label="Loading projects">
        {Array.from({ length: limit ?? 3 }, (_, i) => (
          <ProjectCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (status === 'error') {
    return (
      <EmptyState
        icon="alert"
        tone="error"
        title="Projects couldn’t be loaded"
        action={
          <Button variant="secondary" size="sm" onClick={reload}>
            Try again
          </Button>
        }
      >
        {error} The backend may be offline or still starting up.
      </EmptyState>
    )
  }

  if (projects.length === 0) {
    return (
      <EmptyState title="No projects yet">
        Nothing has been published to the backend so far. Check back soon.
      </EmptyState>
    )
  }

  const filtered = selectProjects(projects, { query, featured })

  if (filtered.length === 0) {
    return <EmptyState icon="search" title="No matching projects">Nothing matches “{query.trim()}”. Try a different word.</EmptyState>
  }

  const visible = limit ? filtered.slice(0, limit) : filtered
  return (
    <div className="project-grid">
      {visible.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
    </div>
  )
}
