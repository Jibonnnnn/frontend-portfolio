import { createServer } from 'node:http'

// Minimal stand-in for the ASP.NET Core API so the browser smoke tests can run
// without a database. Vite proxies /api here during the test run.
const skills = [
  { id: 1, name: 'React', category: 'Frontend', sortOrder: 1 },
  { id: 2, name: 'ASP.NET Core', category: 'Backend', sortOrder: 2 },
  { id: 3, name: 'SQL Server', category: 'Data', sortOrder: 3 },
]

const projects = [
  {
    id: 1,
    title: 'Portfolio Platform',
    slug: 'portfolio-platform',
    summary: 'A full-stack portfolio with a live admin dashboard.',
    description: 'Built with React, ASP.NET Core and SQL Server.\nIt loads its content from the API.',
    thumbnailUrl: 'https://placehold.co/1200x675/0b0c12/4fd1e8?text=Portfolio',
    liveUrl: 'https://example.com',
    repoUrl: 'https://github.com/example/portfolio',
    isFeatured: true,
    sortOrder: 0,
    createdAt: '2024-01-01T00:00:00Z',
    images: ['https://placehold.co/800x600/14151d/ffffff?text=One', 'https://placehold.co/800x600/14151d/ffffff?text=Two'],
    skills,
  },
  {
    id: 2,
    title: 'Task API',
    slug: 'task-api',
    summary: 'A small REST API for tracking tasks.',
    description: 'An exercise in clean endpoints and validation.',
    thumbnailUrl: null,
    liveUrl: null,
    repoUrl: 'https://github.com/example/task-api',
    isFeatured: false,
    sortOrder: 1,
    createdAt: '2024-02-01T00:00:00Z',
    images: [],
    skills: [skills[1]],
  },
]

const experience = [
  {
    id: 1,
    title: 'Backend Developer',
    organization: 'Acme Studio',
    description: 'Built and shipped internal APIs.',
    startDate: '2022-01-01',
    endDate: null,
    sortOrder: 0,
  },
]

const profile = {
  id: 1,
  name: 'Jibon',
  title: 'Full-stack developer',
  bio: 'I build complete web apps from the database to the interface.',
  photoUrl: null,
}

const messages = [{ id: 1, name: 'Ada', email: 'ada@example.com', subject: null, body: 'Hello!', isRead: false }]

function send(res, status, body) {
  if (body === undefined) {
    res.writeHead(status)
    res.end()
    return
  }
  const json = JSON.stringify(body)
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(json)
}

const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const path = url.pathname

  if (req.method === 'GET' && path === '/api/profile') return send(res, 200, profile)
  if (req.method === 'GET' && path === '/api/skills') return send(res, 200, skills)
  if (req.method === 'GET' && path === '/api/experience') return send(res, 200, experience)
  if (req.method === 'GET' && path === '/api/messages') return send(res, 200, messages)

  if (req.method === 'GET' && path === '/api/projects') {
    const featuredOnly = url.searchParams.get('featuredOnly') === 'true'
    return send(res, 200, featuredOnly ? projects.filter((p) => p.isFeatured) : projects)
  }

  const detail = path.match(/^\/api\/projects\/([^/]+)$/)
  if (req.method === 'GET' && detail) {
    const project = projects.find((p) => p.slug === decodeURIComponent(detail[1]))
    return project ? send(res, 200, project) : send(res, 404, { message: 'Project not found.' })
  }

  if (req.method === 'POST' && path === '/api/messages') return send(res, 201, { id: 2 })
  if (req.method === 'POST' && path === '/api/auth/login') {
    return send(res, 200, { token: 'test-token', expiresAt: '2030-01-01T00:00:00Z' })
  }
  if (req.method === 'PUT' && /^\/api\/projects\/\d+$/.test(path)) return send(res, 204)
  if (req.method === 'POST' && path === '/api/projects') return send(res, 201, projects[0])
  if (req.method === 'PUT' && /^\/api\/experience\/\d+$/.test(path)) return send(res, 204)
  if (req.method === 'POST' && path === '/api/experience') return send(res, 201, experience[0])

  return send(res, 404, { message: 'Not found.' })
})

const port = Number(process.env.MOCK_API_PORT || 5201)
server.listen(port, () => {
  console.log(`Mock API listening on http://localhost:${port}`)
})
