import { useCallback, useEffect, useState } from 'react'
import Button from '../../components/ui/Button'
import Field from '../../components/ui/Field'
import Icon from '../../components/ui/Icon'
import ExperienceEditor from './ExperienceEditor'
import ProjectEditor from './ProjectEditor'
import {
  deleteExperience,
  deleteProject,
  getExperience,
  getMessages,
  getProjects,
  getSkills,
  login,
  saveProfile,
  uploadImage,
} from '../../services/api'
import { clearToken, getToken, saveToken } from '../../services/auth'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useProfile } from '../../hooks/useProfile'
import { useProjects } from '../../hooks/useProjects'
import { formatMonth } from '../../utils/dates'

const emptyProfile = { name: '', title: '', bio: '', photoUrl: '' }
const tabs = [
  { id: 'messages', label: 'Messages' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'profile', label: 'Profile' },
]
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

function toProfile(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return emptyProfile
  return {
    ...emptyProfile,
    ...data,
    name: data.name ?? '',
    title: data.title ?? '',
    bio: data.bio ?? '',
    photoUrl: data.photoUrl ?? '',
  }
}

export default function Admin() {
  useDocumentTitle('Admin', { description: 'Admin dashboard for this portfolio.', noindex: true })
  const { reload: reloadPublicProjects } = useProjects()
  const [authed, setAuthed] = useState(() => Boolean(getToken()))
  const [authState, setAuthState] = useState({ status: 'idle', error: '' })
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [tab, setTab] = useState('messages')
  const [messages, setMessages] = useState([])
  const [projects, setProjects] = useState([])
  const [skills, setSkills] = useState([])
  const [experience, setExperience] = useState([])
  const [editingProject, setEditingProject] = useState(null)
  const [editingExperience, setEditingExperience] = useState(null)
  const [load, setLoad] = useState(() => ({ status: getToken() ? 'loading' : 'idle', error: '' }))
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState({ tone: '', text: '' })
  const [busy, setBusy] = useState({ projectId: null, experienceId: null })
  const { profile, status: profileStatus, error: profileError, reload: reloadProfile, update: updateProfile } = useProfile()

  const clearDashboard = useCallback(() => {
    setMessages([])
    setProjects([])
    setSkills([])
    setExperience([])
    setEditingProject(null)
    setEditingExperience(null)
    setNotice({ tone: '', text: '' })
    setBusy({ projectId: null, experienceId: null })
  }, [])

  // Expired/invalid token: drop the session and explain why the login form is back.
  const endSession = useCallback(
    (error = 'Your session has expired. Please sign in again.') => {
      clearToken()
      setAuthed(false)
      setAuthState({ status: 'error', error })
      clearDashboard()
      setLoad({ status: 'idle', error: '' })
    },
    [clearDashboard],
  )

  const report = useCallback(
    (err) => {
      if (err?.status === 401) {
        endSession()
        return
      }
      setNotice({ tone: 'error', text: err?.message || 'Something went wrong. Please try again.' })
    },
    [endSession],
  )

  const selectTab = useCallback((id) => {
    setTab(id)
    setNotice({ tone: '', text: '' })
  }, [])

  // Roving tabindex: only the active tab is in the tab order, arrows/Home/End move between them.
  const onTabKeyDown = useCallback(
    (event) => {
      const index = tabs.findIndex((item) => item.id === tab)
      let nextIndex
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length
      else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length
      else if (event.key === 'Home') nextIndex = 0
      else if (event.key === 'End') nextIndex = tabs.length - 1
      else return

      event.preventDefault()
      const next = tabs[nextIndex]
      selectTab(next.id)
      document.getElementById(`tab-${next.id}`)?.focus()
    },
    [tab, selectTab],
  )

  useEffect(() => {
    if (!authed) return undefined
    const controller = new AbortController()
    Promise.all([
      getMessages(controller.signal),
      getProjects(controller.signal),
      getSkills(controller.signal).catch(() => []),
      getExperience(controller.signal).catch(() => []),
    ])
      .then(([messageList, projectResult, skillList, experienceList]) => {
        if (controller.signal.aborted) return
        setMessages(messageList)
        setProjects(projectResult.projects)
        setSkills(skillList)
        setExperience(experienceList)
        setLoad({ status: 'ready', error: '' })
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        if (err?.status === 401) {
          endSession()
          return
        }
        setLoad({ status: 'error', error: err?.message || 'The dashboard could not be loaded.' })
      })
    return () => controller.abort()
  }, [authed, reloadKey, endSession])

  async function submitLogin(e) {
    e.preventDefault()
    const user = username.trim()
    if (!user || !password) {
      setAuthState({ status: 'error', error: 'Enter username and password.' })
      return
    }
    setAuthState({ status: 'submitting', error: '' })
    try {
      saveToken(await login(user, password))
      setPassword('')
      setTab('messages')
      setAuthState({ status: 'idle', error: '' })
      setLoad({ status: 'loading', error: '' })
      setAuthed(true)
    } catch (err) {
      setAuthState({ status: 'error', error: err?.message || 'Sign-in failed. Please try again.' })
    }
  }

  function signOut() {
    clearToken()
    setAuthed(false)
    setAuthState({ status: 'idle', error: '' })
    clearDashboard()
    setLoad({ status: 'idle', error: '' })
  }

  function scrollToEditor(id) {
    if (typeof requestAnimationFrame !== 'function') return
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  function editProject(project) {
    setEditingProject(project)
    setNotice({ tone: '', text: '' })
    scrollToEditor('project-editor')
  }

  function editExperience(item) {
    setEditingExperience(item)
    setNotice({ tone: '', text: '' })
    scrollToEditor('experience-editor')
  }

  function projectSaved(message) {
    setEditingProject(null)
    setNotice({ tone: 'success', text: message })
    setReloadKey((key) => key + 1)
    reloadPublicProjects()
  }

  function experienceSaved(message) {
    setEditingExperience(null)
    setNotice({ tone: 'success', text: message })
    setReloadKey((key) => key + 1)
  }

  async function removeProject(project) {
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return
    setNotice({ tone: '', text: '' })
    setBusy((current) => ({ ...current, projectId: project.id }))
    try {
      await deleteProject(project.id)
      if (editingProject?.id === project.id) setEditingProject(null)
      setNotice({ tone: 'success', text: `“${project.title}” was deleted.` })
      setReloadKey((key) => key + 1)
      reloadPublicProjects()
    } catch (err) {
      report(err)
    } finally {
      setBusy((current) => ({ ...current, projectId: null }))
    }
  }

  async function removeExperience(item) {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return
    setNotice({ tone: '', text: '' })
    setBusy((current) => ({ ...current, experienceId: item.id }))
    try {
      await deleteExperience(item.id)
      if (editingExperience?.id === item.id) setEditingExperience(null)
      setNotice({ tone: 'success', text: `“${item.title}” was deleted.` })
      setReloadKey((key) => key + 1)
    } catch (err) {
      report(err)
    } finally {
      setBusy((current) => ({ ...current, experienceId: null }))
    }
  }

  const submitting = authState.status === 'submitting'

  if (!authed) {
    return (
      <div className="container page-section admin-wrap">
        <div className="card auth-card">
          <span className="auth-icon">
            <Icon name="lock" size={22} />
          </span>
          <h1 className="auth-title">Admin sign in</h1>
          <p className="auth-text">Authorized access only.</p>
          <form onSubmit={submitLogin} noValidate aria-label="Admin sign in">
            <Field
              label="Username"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <Field
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              action={
                <button
                  type="button"
                  className="control-action"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                </button>
              }
            />
            {authState.status === 'error' && (
              <p className="form-alert" role="alert">
                <Icon name="alert" size={18} /> {authState.error}
              </p>
            )}
            <Button type="submit" size="lg" loading={submitting} disabled={submitting} className="btn-block">
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="container page-section">
      <div className="admin-head">
        <h1>Admin dashboard</h1>
        <Button variant="secondary" onClick={signOut}>
          Sign out
        </Button>
      </div>

      <div className="admin-tabs" role="tablist" aria-label="Dashboard sections">
        {tabs.map((t) => (
          <Button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            variant={tab === t.id ? 'primary' : 'secondary'}
            onClick={() => selectTab(t.id)}
            onKeyDown={onTabKeyDown}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {notice.text && (
        <p className={notice.tone === 'error' ? 'notice notice-error' : 'notice notice-success'} role={notice.tone === 'error' ? 'alert' : 'status'}>
          <Icon name={notice.tone === 'error' ? 'alert' : 'check'} size={18} />
          {notice.text}
        </p>
      )}

      {load.status === 'loading' && (
        <p className="admin-muted" role="status">
          Loading dashboard…
        </p>
      )}

      {load.status === 'error' && (
        <div className="notice notice-error" role="alert">
          <Icon name="alert" size={18} />
          <span>
            {load.error}{' '}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setLoad({ status: 'loading', error: '' })
                setReloadKey((key) => key + 1)
              }}
            >
              Retry
            </Button>
          </span>
        </div>
      )}

      {load.status === 'ready' && tab === 'messages' && (
        <div role="tabpanel" id="panel-messages" aria-labelledby="tab-messages" tabIndex={0}>
          <h2>Messages</h2>
          {messages.length === 0 ? (
            <p className="admin-muted">No messages yet.</p>
          ) : (
            <ul className="admin-list">
              {messages.map((m, i) => (
                <li className="card" key={m.id ?? i}>
                  <div className="admin-row">
                    <strong>{m.name}</strong>
                    {m.email && (
                      <a className="admin-muted" href={`mailto:${m.email}`}>
                        {m.email}
                      </a>
                    )}
                  </div>
                  <p>{m.body}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {load.status === 'ready' && tab === 'projects' && (
        <div role="tabpanel" id="panel-projects" aria-labelledby="tab-projects" tabIndex={0}>
          <div id="project-editor">
            <h2>{editingProject ? 'Edit project' : 'Add project'}</h2>
            <ProjectEditor
              key={editingProject?.id ?? 'new'}
              project={editingProject}
              skills={skills}
              onSaved={projectSaved}
              onCancel={() => setEditingProject(null)}
              onExpired={endSession}
            />
          </div>

          <h2>Projects</h2>
          {projects.length === 0 ? (
            <p className="admin-muted">No projects yet.</p>
          ) : (
            <ul className="admin-list">
              {projects.map((p) => (
                <li className="card admin-row" key={p.id}>
                  <div className="admin-item">
                    <span className="admin-item-title">{p.title}</span>
                    <span className="admin-meta">
                      {p.isFeatured && <span className="badge">Featured</span>}
                      {p.slug && <span className="admin-slug">/{p.slug}</span>}
                    </span>
                  </div>
                  <div className="admin-row-actions">
                    {p.slug && (
                      <Button to={`/projects/${encodeURIComponent(p.slug)}`} variant="secondary" size="sm">
                        View
                      </Button>
                    )}
                    <Button variant="secondary" size="sm" onClick={() => editProject(p)}>
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => removeProject(p)}
                      loading={busy.projectId === p.id}
                      disabled={busy.projectId === p.id}
                    >
                      Delete
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {load.status === 'ready' && tab === 'experience' && (
        <div role="tabpanel" id="panel-experience" aria-labelledby="tab-experience" tabIndex={0}>
          <div id="experience-editor">
            <h2>{editingExperience ? 'Edit experience' : 'Add experience'}</h2>
            <ExperienceEditor
              key={editingExperience?.id ?? 'new'}
              item={editingExperience}
              onSaved={experienceSaved}
              onCancel={() => setEditingExperience(null)}
              onExpired={endSession}
            />
          </div>

          <h2>Experience</h2>
          {experience.length === 0 ? (
            <p className="admin-muted">No experience entries yet.</p>
          ) : (
            <ul className="admin-list">
              {experience.map((item) => (
                <li className="card admin-row" key={item.id}>
                  <div className="admin-item">
                    <span className="admin-item-title">{item.title}</span>
                    <span className="admin-meta">
                      <span>{item.organization}</span>
                      <span className="admin-slug">
                        {formatMonth(item.startDate)} – {item.endDate ? formatMonth(item.endDate) : 'Present'}
                      </span>
                    </span>
                  </div>
                  <div className="admin-row-actions">
                    <Button variant="secondary" size="sm" onClick={() => editExperience(item)}>
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => removeExperience(item)}
                      loading={busy.experienceId === item.id}
                      disabled={busy.experienceId === item.id}
                    >
                      Delete
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {load.status === 'ready' && tab === 'profile' && (
        <div role="tabpanel" id="panel-profile" aria-labelledby="tab-profile" tabIndex={0}>
          <h2>Edit profile</h2>
          {profileStatus === 'loading' && (
            <p className="admin-muted" role="status">
              Loading profile…
            </p>
          )}
          {profileStatus === 'error' && (
            <div className="notice notice-error" role="alert">
              <Icon name="alert" size={18} />
              <span>
                {profileError}{' '}
                <Button variant="secondary" size="sm" onClick={reloadProfile}>
                  Retry
                </Button>
              </span>
            </div>
          )}
          {profileStatus === 'success' && <ProfileEditor initial={profile} onSaved={updateProfile} onExpired={endSession} />}
        </div>
      )}
    </div>
  )
}

function ProfileEditor({ initial, onSaved, onExpired }) {
  const [draft, setDraft] = useState(() => toProfile(initial))
  const [busy, setBusy] = useState({ save: false, upload: false })
  const [notice, setNotice] = useState({ tone: '', text: '' })

  const fail = (err, fallback) => {
    if (err?.status === 401) {
      onExpired()
      return
    }
    setNotice({ tone: 'error', text: err?.message || fallback })
  }

  async function submit(e) {
    e.preventDefault()
    setNotice({ tone: '', text: '' })
    setBusy((b) => ({ ...b, save: true }))
    try {
      await saveProfile(draft)
      onSaved(draft)
      setNotice({ tone: 'success', text: 'Profile saved.' })
    } catch (err) {
      fail(err, 'The profile could not be saved.')
    } finally {
      setBusy((b) => ({ ...b, save: false }))
    }
  }

  async function upload(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setNotice({ tone: 'error', text: 'Choose an image file (PNG, JPG, WebP…).' })
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setNotice({ tone: 'error', text: 'Choose an image smaller than 5 MB.' })
      return
    }
    setNotice({ tone: '', text: '' })
    setBusy((b) => ({ ...b, upload: true }))
    try {
      const url = await uploadImage(file)
      setDraft((p) => ({ ...p, photoUrl: url }))
      setNotice({ tone: 'success', text: 'Image uploaded. Press Save to keep the new photo URL.' })
    } catch (err) {
      fail(err, 'The image could not be uploaded.')
    } finally {
      setBusy((b) => ({ ...b, upload: false }))
    }
  }

  return (
    <form onSubmit={submit} noValidate aria-label="Edit profile">
      {notice.text && (
        <p className={notice.tone === 'error' ? 'notice notice-error' : 'notice notice-success'} role={notice.tone === 'error' ? 'alert' : 'status'}>
          <Icon name={notice.tone === 'error' ? 'alert' : 'check'} size={18} />
          {notice.text}
        </p>
      )}
      <Field label="Name" name="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
      <Field label="Title" name="title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
      <Field label="Bio" name="bio" multiline rows={4} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
      <Field
        label="Photo URL"
        name="photoUrl"
        type="url"
        placeholder="https://…"
        value={draft.photoUrl}
        onChange={(e) => setDraft({ ...draft, photoUrl: e.target.value })}
      />
      {draft.photoUrl && <img className="admin-photo" src={draft.photoUrl} alt="Current profile" />}
      <div className="field">
        <label className="label" htmlFor="photo-upload">
          Upload photo
        </label>
        <input id="photo-upload" type="file" accept="image/*" onChange={upload} disabled={busy.upload} />
        {busy.upload && <p className="field-hint">Uploading…</p>}
      </div>
      <Button type="submit" loading={busy.save} disabled={busy.save}>
        {busy.save ? 'Saving…' : 'Save'}
      </Button>
    </form>
  )
}
