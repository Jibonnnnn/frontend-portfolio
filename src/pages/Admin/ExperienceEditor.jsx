import { useState } from 'react'
import Button from '../../components/ui/Button'
import Field from '../../components/ui/Field'
import Icon from '../../components/ui/Icon'
import { createExperience, updateExperience } from '../../services/api'

const emptyDraft = {
  title: '',
  organization: '',
  description: '',
  startDate: '',
  endDate: '',
  sortOrder: '0',
}

function toDraft(item) {
  if (!item) return emptyDraft
  return {
    title: item.title ?? '',
    organization: item.organization ?? '',
    description: item.description ?? '',
    startDate: item.startDate ?? '',
    endDate: item.endDate ?? '',
    sortOrder: String(item.sortOrder ?? 0),
  }
}

export default function ExperienceEditor({ item, onSaved, onCancel, onExpired }) {
  const [draft, setDraft] = useState(() => toDraft(item))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const editing = Boolean(item)

  const set = (field) => (event) => setDraft((current) => ({ ...current, [field]: event.target.value }))

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (!draft.title.trim() || !draft.organization.trim() || !draft.startDate) {
      setError('Title, organization and start date are required.')
      return
    }

    const payload = {
      title: draft.title.trim(),
      organization: draft.organization.trim(),
      description: draft.description.trim(),
      startDate: draft.startDate,
      endDate: draft.endDate || null,
      sortOrder: Number(draft.sortOrder) || 0,
    }

    setBusy(true)
    try {
      if (editing) {
        await updateExperience(item.id, payload)
        onSaved(`“${payload.title}” was updated.`)
      } else {
        await createExperience(payload)
        onSaved(`“${payload.title}” was created.`)
      }
    } catch (err) {
      if (err?.status === 401) {
        onExpired()
        return
      }
      setError(err?.message || 'The experience entry could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="admin-form" noValidate aria-label={editing ? 'Edit experience' : 'Add experience'}>
      {error && (
        <p className="form-alert" role="alert">
          <Icon name="alert" size={18} /> {error}
        </p>
      )}
      <Field label="Title" name="title" value={draft.title} onChange={set('title')} />
      <Field label="Organization" name="organization" value={draft.organization} onChange={set('organization')} />
      <Field
        label="Description"
        name="description"
        multiline
        rows={4}
        value={draft.description}
        onChange={set('description')}
      />
      <Field label="Start date" name="startDate" type="date" value={draft.startDate} onChange={set('startDate')} />
      <Field
        label="End date"
        name="endDate"
        type="date"
        hint="Leave blank for ongoing work."
        value={draft.endDate}
        onChange={set('endDate')}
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
      <div className="form-actions">
        <Button type="submit" loading={busy} disabled={busy}>
          {busy ? 'Saving…' : editing ? 'Save changes' : 'Add experience'}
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
