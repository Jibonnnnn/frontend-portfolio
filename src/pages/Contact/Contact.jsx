import { useState } from 'react'
import Button from '../../components/ui/Button'
import Field from '../../components/ui/Field'
import Icon from '../../components/ui/Icon'
import { sendMessage } from '../../services/api'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { validateContact } from '../../utils/contact'
import { site } from '../../config/site'

const empty = { name: '', email: '', message: '' }

export default function Contact() {
  useDocumentTitle('Contact', {
    description: 'Send Jibon a message about a project, a question or an opportunity.',
  })
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [state, setState] = useState({ status: 'idle', error: '' })

  const update = (field) => (e) => {
    const next = { ...form, [field]: e.target.value }
    setForm(next)
    if (touched[field]) setErrors(validateContact(next))
  }

  const blur = (field) => () => {
    setTouched((t) => ({ ...t, [field]: true }))
    setErrors(validateContact(form))
  }

  async function submit(e) {
    e.preventDefault()
    const found = validateContact(form)
    setTouched({ name: true, email: true, message: true })
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setState({ status: 'submitting', error: '' })
    try {
      await sendMessage({ name: form.name.trim(), email: form.email.trim(), message: form.message.trim() })
      setState({ status: 'success', error: '' })
    } catch (err) {
      setState({ status: 'error', error: err.message })
    }
  }

  function reset() {
    setForm(empty)
    setErrors({})
    setTouched({})
    setState({ status: 'idle', error: '' })
  }

  const submitting = state.status === 'submitting'
  const shown = (field) => (touched[field] ? errors[field] : undefined)

  return (
    <div className="container page-section contact-grid">
      <div className="contact-intro">
        <h1 className="section-title">Let’s talk</h1>
        <p className="section-desc">
          Have a project, a question, or an opportunity? Write a few lines about it and send it here. Your message goes
          straight to my backend.
        </p>
        <ul className="contact-links">
          {site.email && (
            <li>
              <a href={`mailto:${site.email}`}>
                <Icon name="mail" size={18} /> {site.email}
              </a>
            </li>
          )}
          {site.github && (
            <li>
              <a href={site.github} target="_blank" rel="noopener noreferrer">
                <Icon name="github" size={18} /> GitHub
              </a>
            </li>
          )}
        </ul>
      </div>

      <div className="card form-card">
        {state.status === 'success' ? (
          <div className="form-success" role="status">
            <span className="success-icon">
              <Icon name="check" size={24} />
            </span>
            <h2>Message sent</h2>
            <p>Thanks, {form.name.trim().split(' ')[0]}. Your message has been received.</p>
            <Button variant="secondary" onClick={reset}>
              Send another message
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate aria-label="Contact form">
            <Field
              label="Name"
              name="name"
              autoComplete="name"
              value={form.name}
              onChange={update('name')}
              onBlur={blur('name')}
              error={shown('name')}
            />
            <Field
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={update('email')}
              onBlur={blur('email')}
              error={shown('email')}
            />
            <Field
              label="Message"
              name="message"
              multiline
              rows={6}
              value={form.message}
              onChange={update('message')}
              onBlur={blur('message')}
              error={shown('message')}
            />
            {state.status === 'error' && (
              <p className="form-alert" role="alert">
                <Icon name="alert" size={18} /> {state.error}
              </p>
            )}
            <Button type="submit" size="lg" icon="send" loading={submitting} disabled={submitting} className="btn-block">
              {submitting ? 'Sending…' : 'Send message'}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
