import { Link } from 'react-router-dom'
import Badge from '../ui/Badge'
import Button from '../ui/Button'

// Soft light that follows the pointer; sets CSS variables only, so no re-render.
function trackPointer(e) {
  const rect = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
}

export default function ProjectCard({ project }) {
  const { title, summary, tech, liveUrl, repoUrl, slug, thumbnailUrl } = project
  return (
    <article className="card project-card" onPointerMove={trackPointer}>
      {thumbnailUrl && (
        <img
          className="project-thumb"
          src={thumbnailUrl}
          alt=""
          loading="lazy"
          decoding="async"
        />
      )}
      <h3 className="project-title">
        {slug ? <Link to={`/projects/${encodeURIComponent(slug)}`}>{title}</Link> : title}
      </h3>
      {summary && <p className="project-summary">{summary}</p>}
      {tech.length > 0 && (
        <ul className="badge-list" aria-label="Technologies">
          {tech.map((t) => (
            <li key={t}>
              <Badge>{t}</Badge>
            </li>
          ))}
        </ul>
      )}
      {(liveUrl || repoUrl) && (
        <div className="project-actions">
          {liveUrl && (
            <Button href={liveUrl} size="sm" icon="external" aria-label={`Live demo of ${title}`}>
              Live demo
            </Button>
          )}
          {repoUrl && (
            <Button href={repoUrl} variant="secondary" size="sm" icon="github" aria-label={`Source code of ${title}`}>
              Source code
            </Button>
          )}
        </div>
      )}
    </article>
  )
}
