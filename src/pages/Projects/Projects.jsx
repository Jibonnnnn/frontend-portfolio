import { useState } from 'react'
import SectionHeading from '../../components/ui/SectionHeading'
import Icon from '../../components/ui/Icon'
import ProjectsView from '../../components/common/ProjectsView'
import { useProjects } from '../../hooks/useProjects'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

const SEARCH_THRESHOLD = 4

export default function Projects() {
  useDocumentTitle('Projects', {
    description: 'Projects Jibon has built, loaded live from the portfolio backend.',
  })
  const { status, projects } = useProjects()
  const [query, setQuery] = useState('')
  const showSearch = status === 'success' && projects.length >= SEARCH_THRESHOLD

  return (
    <div className="container page-section">
      <SectionHeading
        as="h1"
        id="projects-title"
        title="Projects"
        description="Things I’ve built, loaded live from my backend."
      />
      {showSearch && (
        <div className="search">
          <Icon name="search" size={18} className="search-icon" />
          <label className="sr-only" htmlFor="project-search">
            Search projects
          </label>
          <input
            id="project-search"
            type="search"
            className="control search-input"
            placeholder="Search by title, description or technology"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      )}
      <ProjectsView query={showSearch ? query : ''} />
    </div>
  )
}
