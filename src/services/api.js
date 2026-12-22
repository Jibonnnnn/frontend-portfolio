import { getToken } from './auth'

// Empty base URL means "same origin" (the Vite proxy handles /api in development).
const API = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')
const DEFAULT_TIMEOUT = 15_000
const UPLOAD_TIMEOUT = 30_000

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function authHeaders() {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

// Combine our timeout with the caller's abort signal without leaking listeners.
function withTimeout(timeout, signal) {
  if (typeof AbortSignal === 'undefined' || typeof AbortSignal.timeout !== 'function') return signal
  const timer = AbortSignal.timeout(timeout)
  if (!signal) return timer
  return typeof AbortSignal.any === 'function' ? AbortSignal.any([signal, timer]) : signal
}

async function request(path, { timeout = DEFAULT_TIMEOUT, signal, headers, ...options } = {}) {
  try {
    return await fetch(`${API}${path}`, {
      ...options,
      headers: { Accept: 'application/json', ...headers },
      signal: withTimeout(timeout, signal),
    })
  } catch (err) {
    // The caller aborted (navigation/unmount): let it through untouched.
    if (signal?.aborted) throw err
    if (err?.name === 'TimeoutError') {
      throw new ApiError(`The server took too long to respond (${Math.round(timeout / 1000)}s). Please try again.`)
    }
    if (err?.name === 'AbortError') throw err
    throw new ApiError('Could not reach the server. Check your connection and try again.')
  }
}

async function readJson(res) {
  try {
    return await res.json()
  } catch {
    return null
  }
}

function defaultMessage(status) {
  if (status === 401) return 'Your session has expired. Please sign in again.'
  if (status === 403) return 'You do not have permission to do that.'
  if (status === 404) return 'The requested resource was not found.'
  if (status === 429) return 'Too many requests. Wait a moment and try again.'
  if (status >= 500) return 'The server ran into a problem. Please try again.'
  return `The server responded with ${status}.`
}

async function failure(res, message) {
  const data = await readJson(res)
  const fromServer = typeof data?.message === 'string' ? data.message.trim() : ''
  return new ApiError(fromServer || message || defaultMessage(res.status), res.status)
}

function toList(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => (item && typeof item === 'object' ? item.name : item))
      .filter((item) => typeof item === 'string' || typeof item === 'number')
      .map((item) => String(item).trim())
      .filter(Boolean)
  }
  if (typeof value === 'string') return value.split(',').map((s) => s.trim()).filter(Boolean)
  return []
}

// Only absolute http(s) URLs and same-origin absolute paths are safe to render;
// anything else (javascript:, protocol-relative, ...) is dropped. The backend
// serves uploads as "/uploads/<file>", so root-relative paths are resolved
// against the API origin — without this they silently vanish in production.
function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return ''
  const trimmed = value.trim()
  if (trimmed.startsWith('//')) return ''
  if (trimmed.startsWith('/')) return `${API}${trimmed}`
  try {
    const url = new URL(trimmed)
    return url.protocol === 'http:' || url.protocol === 'https:' ? trimmed : ''
  } catch {
    return ''
  }
}


function safeUrls(value) {
  return Array.isArray(value) ? value.map(safeUrl).filter(Boolean) : []
}

function normalizeSkill(skill) {
  if (!skill || typeof skill !== 'object') return null
  const name = typeof skill.name === 'string' ? skill.name.trim() : ''
  if (!name) return null
  return {
    id: Number.isInteger(skill.id) ? skill.id : null,
    name,
    category: typeof skill.category === 'string' ? skill.category.trim() : '',
  }
}

// Tech stack is optional; show it only when the API provides it. The real API
// returns `skills` as objects, while older payloads used plain string arrays.
export function normalizeProject(p) {
  const skills = Array.isArray(p.skills) ? p.skills.map(normalizeSkill).filter(Boolean) : []
  return {
    id: p.id,
    slug: typeof p.slug === 'string' ? p.slug : '',
    title: p.title,
    summary: p.summary,
    description: typeof p.description === 'string' ? p.description : '',
    thumbnailUrl: safeUrl(p.thumbnailUrl),
    images: safeUrls(p.images),
    liveUrl: safeUrl(p.liveUrl),
    repoUrl: safeUrl(p.repoUrl),
    isFeatured: Boolean(p.isFeatured),
    sortOrder: Number.isInteger(p.sortOrder) ? p.sortOrder : 0,
    skills,
    skillIds: skills.map((skill) => skill.id).filter((id) => id != null),
    tech: skills.length ? skills.map((skill) => skill.name) : toList(p.techStack ?? p.technologies ?? p.tags ?? p.stack),
  }
}

export function normalizeExperience(item) {
  if (!item || typeof item !== 'object') return null
  return {
    id: item.id,
    title: typeof item.title === 'string' ? item.title : '',
    organization: typeof item.organization === 'string' ? item.organization : '',
    description: typeof item.description === 'string' ? item.description : '',
    startDate: typeof item.startDate === 'string' ? item.startDate : '',
    endDate: typeof item.endDate === 'string' ? item.endDate : '',
    sortOrder: Number.isInteger(item.sortOrder) ? item.sortOrder : 0,
  }
}

export async function getProjects(signal, { featuredOnly = false } = {}) {
  const started = performance.now()
  const query = featuredOnly ? '?featuredOnly=true' : ''
  const res = await request(`/api/projects${query}`, { signal })
  if (!res.ok) throw await failure(res)
  const data = await readJson(res)
  if (!Array.isArray(data)) throw new ApiError('The server returned projects in an unexpected format.')
  return {
    projects: data.filter((p) => p && typeof p === 'object').map(normalizeProject),
    latency: Math.round(performance.now() - started),
  }
}

export async function getProjectBySlug(slug, signal) {
  const res = await request(`/api/projects/${encodeURIComponent(slug)}`, { signal })
  if (res.status === 404) return null
  if (!res.ok) throw await failure(res)
  const data = await readJson(res)
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ApiError('The server returned project data in an unexpected format.')
  }
  return normalizeProject(data)
}

export async function getSkills(signal) {
  const res = await request('/api/skills', { signal })
  if (!res.ok) throw await failure(res)
  const data = await readJson(res)
  if (!Array.isArray(data)) throw new ApiError('The server returned skills in an unexpected format.')
  return data.map(normalizeSkill).filter(Boolean)
}

export async function getExperience(signal) {
  const res = await request('/api/experience', { signal })
  if (!res.ok) throw await failure(res)
  const data = await readJson(res)
  if (!Array.isArray(data)) throw new ApiError('The server returned experience in an unexpected format.')
  return data.map(normalizeExperience).filter(Boolean)
}

export async function createProject(payload) {
  const res = await request('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw await failure(res, 'The project could not be created.')
  return readJson(res)
}

export async function updateProject(id, payload) {
  const res = await request(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw await failure(res, 'The project could not be saved.')
}

export async function deleteProject(id) {
  const res = await request(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })
  if (!res.ok) throw await failure(res, 'The project could not be deleted.')
}

export async function createExperience(payload) {
  const res = await request('/api/experience', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw await failure(res, 'The experience entry could not be created.')
  return readJson(res)
}

export async function updateExperience(id, payload) {
  const res = await request(`/api/experience/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw await failure(res, 'The experience entry could not be saved.')
}

export async function deleteExperience(id) {
  const res = await request(`/api/experience/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
  })
  if (!res.ok) throw await failure(res, 'The experience entry could not be deleted.')
}

export async function sendMessage(payload) {
  const res = await request('/api/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: payload.name, email: payload.email, body: payload.message }),
  })
  if (!res.ok) {
    const data = await readJson(res)
    throw new ApiError(data?.message || 'Your message could not be sent. Please try again.', res.status)
  }
}

export async function getProfile(signal) {
  const res = await request('/api/profile', { signal })
  if (res.status === 404) return null
  if (!res.ok) throw await failure(res)
  const data = await readJson(res)
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ApiError('The server returned profile data in an unexpected format.')
  }
  // Backend-relative photo paths ("/uploads/...") must resolve to the API
  // origin, or they break when the site and API live on different origins.
  return { ...data, photoUrl: safeUrl(data.photoUrl) }
}

export async function getMessages(signal) {
  const res = await request('/api/messages', { signal, headers: authHeaders() })
  if (!res.ok) throw await failure(res)
  const data = await readJson(res)
  if (!Array.isArray(data)) throw new ApiError('The server returned messages in an unexpected format.')
  return data
}

export async function saveProfile(profile) {
  const res = await request('/api/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(profile),
  })
  if (!res.ok) throw await failure(res, 'The profile could not be saved.')
}

export async function uploadImage(file) {
  const form = new FormData()
  form.append('file', file)
  const res = await request('/api/uploads', {
    method: 'POST',
    headers: authHeaders(),
    body: form,
    timeout: UPLOAD_TIMEOUT,
  })
  if (!res.ok) throw await failure(res, 'The image could not be uploaded.')
  const data = await readJson(res)
  if (!data?.url) throw new ApiError('The upload succeeded but no image URL was returned.')
  return data.url
}

export async function login(username, password) {
  const res = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  const data = await readJson(res)
  if (!res.ok) {
    const fallback = res.status === 401 ? 'Incorrect username or password.' : 'Sign-in failed. Please try again.'
    throw new ApiError(data?.message || fallback, res.status)
  }
  if (!data?.token) throw new ApiError('Sign-in succeeded but no session was returned.')
  return data.token
}
