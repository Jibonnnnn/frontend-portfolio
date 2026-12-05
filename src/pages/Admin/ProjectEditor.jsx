import { useMemo, useState } from 'react'
import Button from '../../components/ui/Button'
import Field from '../../components/ui/Field'
import Icon from '../../components/ui/Icon'
import { createProject, updateProject } from '../../services/api'

const emptyDraft = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  thumbnailUrl: '',
  liveUrl: '',
  repoUrl: '',
  isFeatured: false,
  sortOrder: '0',
  images: '',
  skillIds: [],
}

function toDraft(project) {
  if (!project) return emptyDraft
  return {
    title: project.title ?? '',
    slug: project.slug ?? '',
    summary: project.summary ?? '',
    description: project.description ?? '',
    thumbnailUrl: project.thumbnailUrl ?? '',
    liveUrl: project.liveUrl ?? '',
    repoUrl: project.repoUrl ?? '',
    isFeatured: Boolean(project.isFeatured),
    sortOrder: String(project.sortOrder ?? 0),
    images: (project.images ?? []).join('\n'),
    skillIds: project.skillIds ?? [],
  }
}

function groupSkills(skills) {
  const groups = new Map()
  for (const skill of skills) {
    const category = skill.category || 'Other'
    if (!groups.has(category)) groups.set(category, [])
    groups.get(category).push(skill)
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b))
}

export default function ProjectEditor({ project, skills, onSaved, onCancel, onExpired }) {
  const [draft, setDraft] = useState(() => toDraft(project))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const editing = Boolean(project)
  const grouped = useMemo(() => groupSkills(skills), [skills])

  const set = (field) => (event) => setDraft((current) => ({ ...current, [field]: event.target.value }))

  function toggleSkill(id) {
    setDraft((current) => ({
      ...current,
      skillIds: current.skillIds.includes(id)
        ? current.skillIds.filter((skillId) => skillId !== id)
        : [...current.skillIds, id],
    }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (!draft.title.trim() || !draft.summary.trim() || !draft.description.trim()) {
      setError('Title, summary and description are required.')
      return
    }

    const payload = {
      title: draft.title.trim(),
      slug: draft.slug.trim(),
      summary: draft.summary.trim(),
      description: draft.description.trim(),
      thumbnailUrl: draft.thumbnailUrl.trim() || null,
      liveUrl: draft.liveUrl.trim() || null,
      repoUrl: draft.repoUrl.trim() || null,
      isFeatured: draft.isFeatured,
      sortOrder: Number(draft.sortOrder) || 0,
      images: draft.images
        .split(/\r?\n/)
        .map((url) => url.trim())
        .filter(Boolean),
      skillIds: draft.skillIds,
    }

    setBusy(true)
    try {
      if (editing) {
        await updateProject(project.id, payload)
        onSaved(`“${payload.title}” was updated.`)
      } else {
        await createProject(payload)
        onSaved(`“${payload.title}” was created.`)
      }
    } catch (err) {
      if (err?.status === 401) {
        onExpired()
        return
      }
      setError(err?.message || 'The project could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="admin-form" noValidate aria-label={editing ? 'Edit project' : 'Add project'}>
      {error && (
        <p className="form-alert" role="alert">
          <Icon name="alert" size={18} /> {error}
        </p>
      )}
      <Field label="Title" name="title" value={draft.title} onChange={set('title')} />
      <Field
        label="Slug"
        name="slug"
        hint="Optional. Leave blank to generate it from the title."
        value={draft.slug}
        onChange={set('slug')}
      />
      <Field label="Summary" name="summary" value={draft.summary} onChange={set('summary')} />
      <Field label="Description" name="description" multiline rows={6} value={draft.description} onChange={set('description')} />
      <Field
        label="Thumbnail URL"
        name="thumbnailUrl"
        type="url"
        placeholder="https://…"
        value={draft.thumbnailUrl}
        onChange={set('thumbnailUrl')}
      />
      <Field
        label="Live URL"
        name="liveUrl"
        type="url"
        placeholder="https://…"
        value={draft.liveUrl}
        onChange={set('liveUrl')}
      />
      <Field
        label="Repo URL"
        name="repoUrl"
        type="url"
        placeholder="https://…"
        value={draft.repoUrl}
        onChange={set('repoUrl')}
      />
      <Field
        label="Gallery URLs"
        name="images"
        multiline
        rows={4}
        hint="One image URL per line."
        value={draft.images}
        onChange={set('images')}
      />
      <Field
        label="Sort order"
        name="sortOrder"
        type="number"
        min="0"
        step="1"
        hint="Lower numbers appear first."
        value={draft.sortOrder}
        onChange={set('sortOrder')}
      />

      <label className="checkbox">
        <input
          type="checkbox"
          name="isFeatured"
          checked={draft.isFeatured}
          onChange={(event) => setDraft((current) => ({ ...current, isFeatured: event.target.checked }))}
        />
        <span>Show in featured projects</span>
      </label>

      <fieldset className="field skill-picker">
        <legend className="label">Skills</legend>
        {grouped.length === 0 ? (
          <p className="field-hint">No skills were returned by the API. Create skills in the backend first.</p>
        ) : (
          grouped.map(([category, items]) => (
            <div className="skill-group" key={category}>
              <p className="skill-group-label">{category}</p>
              <div className="skill-options">
                {items.map((skill) => (
                  <label className="skill-option" key={skill.id}>
                    <input
                      type="checkbox"
                      checked={skill.id != null && draft.skillIds.includes(skill.id)}
                      onChange={() => toggleSkill(skill.id)}
                    />
                    <span>{skill.name}</span>
                  </label>
                ))}
              </div>
            </div>
          ))
        )}
      </fieldset>

      <div className="form-actions">
        <Button type="submit" loading={busy} disabled={busy}>
          {busy ? 'Saving…' : editing ? 'Save changes' : 'Create project'}
        </Button>
        {editing && (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
