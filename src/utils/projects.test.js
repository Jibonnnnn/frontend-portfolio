import { describe, expect, it } from 'vitest'
import { selectProjects } from './projects'

const projects = [
  { id: 1, title: 'Alpha', summary: 'A React app', tech: ['React', 'Vite'], isFeatured: true },
  { id: 2, title: 'Beta', summary: 'An API', tech: ['ASP.NET Core'], isFeatured: false },
  { id: 3, title: 'Gamma', summary: 'A database', tech: ['SQL Server'], isFeatured: false },
]

describe('selectProjects', () => {
  it('returns every project when no filter is applied', () => {
    expect(selectProjects(projects)).toHaveLength(3)
  })

  it('keeps only featured projects when one is flagged', () => {
    const result = selectProjects(projects, { featured: true })
    expect(result.map((project) => project.title)).toEqual(['Alpha'])
  })

  it('falls back to all projects when nothing is featured', () => {
    const plain = projects.map((project) => ({ ...project, isFeatured: false }))
    expect(selectProjects(plain, { featured: true })).toHaveLength(3)
  })

  it('searches title, summary and technology case-insensitively', () => {
    expect(selectProjects(projects, { query: 'alpha' }).map((p) => p.id)).toEqual([1])
    expect(selectProjects(projects, { query: 'api' }).map((p) => p.id)).toEqual([2])
    expect(selectProjects(projects, { query: 'sql server' }).map((p) => p.id)).toEqual([3])
  })

  it('does not choke on projects with missing fields', () => {
    const sparse = [{ id: 1, title: 'Only title' }, { id: 2, summary: 'Only summary' }]
    expect(selectProjects(sparse, { query: 'title' }).map((p) => p.id)).toEqual([1])
    expect(selectProjects(sparse, { query: 'summary' }).map((p) => p.id)).toEqual([2])
  })

  it('applies a limit after filtering', () => {
    expect(selectProjects(projects, { limit: 2 })).toHaveLength(2)
    expect(selectProjects(projects, { query: 'a', limit: 1 })).toHaveLength(1)
  })

  it('treats missing input as an empty list', () => {
    expect(selectProjects(undefined)).toEqual([])
  })
})
