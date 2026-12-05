import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import ProjectCard from './ProjectCard'

const base = {
  id: 1,
  title: 'Alpha',
  summary: 'A React app',
  tech: ['React'],
  liveUrl: '',
  repoUrl: '',
  slug: '',
  thumbnailUrl: '',
  isFeatured: false,
}

function renderCard(project) {
  return render(
    <MemoryRouter>
      <ProjectCard project={project} />
    </MemoryRouter>,
  )
}

describe('ProjectCard', () => {
  it('links the title to the detail page when a slug exists', () => {
    renderCard({ ...base, slug: 'alpha' })
    expect(screen.getByRole('link', { name: 'Alpha' })).toHaveAttribute('href', '/projects/alpha')
  })

  it('renders the title as plain text without a slug', () => {
    renderCard(base)
    expect(screen.queryByRole('link', { name: 'Alpha' })).not.toBeInTheDocument()
    expect(screen.getByText('Alpha')).toBeInTheDocument()
  })

  it('shows the thumbnail, technologies and outbound links', () => {
    renderCard({
      ...base,
      slug: 'alpha',
      thumbnailUrl: 'https://example.com/thumb.png',
      liveUrl: 'https://example.com/demo',
      repoUrl: 'https://github.com/example/alpha',
    })

    expect(screen.getByRole('presentation')).toHaveAttribute('src', 'https://example.com/thumb.png')
    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /live demo of alpha/i })).toHaveAttribute(
      'href',
      'https://example.com/demo',
    )
    expect(screen.getByRole('link', { name: /source code of alpha/i })).toHaveAttribute(
      'href',
      'https://github.com/example/alpha',
    )
  })

  it('hides the action row when there are no links', () => {
    renderCard(base)
    expect(screen.queryByRole('link', { name: /live demo/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /source code/i })).not.toBeInTheDocument()
  })
})
