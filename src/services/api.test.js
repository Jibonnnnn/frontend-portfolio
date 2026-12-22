import { afterEach, describe, expect, it, vi } from 'vitest'
import { getProjects, normalizeExperience, normalizeProject } from './api'

describe('normalizeProject', () => {
  it('maps skill objects from the real API to technology names', () => {
    const project = normalizeProject({
      id: 1,
      title: 'Portfolio',
      skills: [
        { id: 3, name: 'React', category: 'Frontend' },
        { id: 7, name: 'SQL Server', category: 'Data' },
      ],
    })

    expect(project.tech).toEqual(['React', 'SQL Server'])
  })

  it('accepts older plain string arrays', () => {
    expect(normalizeProject({ id: 1, techStack: ['Vite', 'React'] }).tech).toEqual(['Vite', 'React'])
  })

  it('splits comma-separated technology strings', () => {
    expect(normalizeProject({ id: 1, stack: 'React, Vite , CSS' }).tech).toEqual(['React', 'Vite', 'CSS'])
  })

  it('returns an empty tech list when none is provided', () => {
    expect(normalizeProject({ id: 1, title: 'Plain' }).tech).toEqual([])
  })

  it('keeps http and https links', () => {
    const project = normalizeProject({
      id: 1,
      liveUrl: 'https://example.com/demo',
      repoUrl: 'http://example.com/repo',
    })

    expect(project.liveUrl).toBe('https://example.com/demo')
    expect(project.repoUrl).toBe('http://example.com/repo')
  })

  it('drops links with unsafe or invalid protocols', () => {
    const project = normalizeProject({
      id: 1,
      liveUrl: 'javascript:alert(1)',
      repoUrl: 'not a url',
    })

    expect(project.liveUrl).toBe('')
    expect(project.repoUrl).toBe('')
  })

  it('coerces isFeatured to a boolean', () => {
    expect(normalizeProject({ id: 1, isFeatured: 1 }).isFeatured).toBe(true)
    expect(normalizeProject({ id: 1 }).isFeatured).toBe(false)
  })

  it('keeps the detail fields the editor and detail page rely on', () => {
    const project = normalizeProject({
      id: 9,
      title: 'Portfolio',
      slug: 'portfolio',
      description: 'The full story.',
      thumbnailUrl: 'https://example.com/thumb.png',
      images: ['https://example.com/1.png', 'javascript:alert(1)', 'https://example.com/2.png'],
      sortOrder: 4,
      skills: [
        { id: 3, name: 'React', category: 'Frontend' },
        { id: 7, name: 'SQL Server', category: 'Data' },
      ],
    })

    expect(project.slug).toBe('portfolio')
    expect(project.description).toBe('The full story.')
    expect(project.thumbnailUrl).toBe('https://example.com/thumb.png')
    expect(project.images).toEqual(['https://example.com/1.png', 'https://example.com/2.png'])
    expect(project.sortOrder).toBe(4)
    expect(project.skillIds).toEqual([3, 7])
  })

  it('keeps backend-relative upload paths instead of silently dropping them', () => {
    const project = normalizeProject({
      id: 10,
      title: 'Portfolio',
      slug: 'portfolio',
      thumbnailUrl: '/uploads/thumb.png',
      images: ['/uploads/1.png', '//evil.example.com/x.png', 'https://example.com/2.png'],
    })

    // VITE_API_BASE_URL is unset in tests, so relative paths stay root-relative.
    expect(project.thumbnailUrl).toBe('/uploads/thumb.png')
    expect(project.images).toEqual(['/uploads/1.png', 'https://example.com/2.png'])
  })

  it('defaults the new fields when the API omits them', () => {
    const project = normalizeProject({ id: 1, title: 'Plain' })
    expect(project.slug).toBe('')
    expect(project.description).toBe('')
    expect(project.thumbnailUrl).toBe('')
    expect(project.images).toEqual([])
    expect(project.skillIds).toEqual([])
    expect(project.sortOrder).toBe(0)
  })
})

describe('normalizeExperience', () => {
  it('maps an experience entry', () => {
    expect(
      normalizeExperience({
        id: 2,
        title: 'Developer',
        organization: 'Acme',
        description: 'Built things.',
        startDate: '2022-01-01',
        endDate: null,
        sortOrder: 1,
      }),
    ).toEqual({
      id: 2,
      title: 'Developer',
      organization: 'Acme',
      description: 'Built things.',
      startDate: '2022-01-01',
      endDate: '',
      sortOrder: 1,
    })
  })

  it('rejects values that are not objects', () => {
    expect(normalizeExperience(null)).toBeNull()
    expect(normalizeExperience('nope')).toBeNull()
  })
})

describe('getProjects', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('asks the API for featured projects only when requested', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await getProjects(undefined, { featuredOnly: true })

    expect(fetchMock.mock.calls[0][0]).toContain('/api/projects?featuredOnly=true')
  })

  it('omits the query string for a full list', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await getProjects()

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/projects$/)
  })
})
