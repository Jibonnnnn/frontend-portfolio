import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Icon from '../../components/ui/Icon'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { getProjectBySlug } from '../../services/api'

const initialState = { status: 'loading', project: null, error: '', slug: null }

export default function ProjectDetail() {
  const { slug } = useParams()
  const [state, setState] = useState(() => ({ ...initialState, slug }))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getProjectBySlug(slug, controller.signal)
      .then((project) => {
        if (controller.signal.aborted) return
        setState({ status: 'ready', project, error: '', slug })
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === 'AbortError') return
        setState({ status: 'error', project: null, error: err?.message || 'The project could not be loaded.', slug })
      })
    return () => controller.abort()
  }, [slug, attempt])

  // Ignore a response that belongs to the previous slug while a new one loads.
  const current = state.slug === slug ? state : { ...initialState, slug }
  const { status, project, error } = current

  function retry() {
    setState({ ...initialState, slug })
    setAttempt((n) => n + 1)
  }
  useDocumentTitle(project ? project.title : 'Project', {
    description: project?.summary || 'Project details from Jibon’s portfolio.',
    noindex: status === 'ready' && !project,
  })

  if (status === 'loading') {
    return (
      <div className="container page-section route-fallback" role="status">
        Loading project…
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="container page-section">
        <EmptyState
          icon="alert"
          tone="error"
          titleAs="h1"
          title="Project couldn’t be loaded"
          action={
            <Button variant="secondary" size="sm" onClick={retry}>
              Try again
            </Button>
          }
        >
          {error}
        </EmptyState>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="container page-section">
        <EmptyState
          icon="folder"
          titleAs="h1"
          title="Project not found"
          action={
            <Button to="/projects" variant="secondary" size="sm">
              All projects
            </Button>
          }
        >
          That project may have been renamed or removed.
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="container page-section project-detail">
      <Link to="/projects" className="back-link">
        <Icon name="arrow" size={16} />
        All projects
      </Link>

      <header className="project-detail-head">
        <h1 className="section-title">{project.title}</h1>
        {project.summary && <p className="section-desc">{project.summary}</p>}
        {project.tech.length > 0 && (
          <ul className="badge-list" aria-label="Technologies">
            {project.tech.map((tech) => (
              <li key={tech}>
                <Badge>{tech}</Badge>
              </li>
            ))}
          </ul>
        )}
        {(project.liveUrl || project.repoUrl) && (
          <div className="project-detail-actions">
            {project.liveUrl && (
              <Button href={project.liveUrl} icon="external">
                Live demo
              </Button>
            )}
            {project.repoUrl && (
              <Button href={project.repoUrl} variant="secondary" icon="github">
                Source code
              </Button>
            )}
          </div>
        )}
      </header>

      {project.thumbnailUrl && (
        <img
          className="project-hero-image"
          src={project.thumbnailUrl}
          alt={`${project.title} preview`}
          decoding="async"
        />
      )}

      {project.description && (
        <section className="project-description" aria-label="Project description">
          <p>{project.description}</p>
        </section>
      )}

      {project.images.length > 0 && (
        <section className="project-gallery-section" aria-labelledby="project-gallery-title">
          <h2 id="project-gallery-title" className="project-gallery-title">
            Screenshots
          </h2>
          <ul className="project-gallery">
            {project.images.map((image, index) => (
              <li key={image}>
                <img src={image} alt={`${project.title} screenshot ${index + 1}`} loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
