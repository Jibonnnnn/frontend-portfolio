import { useCallback, useEffect, useMemo, useState } from 'react'
import { getProfile } from '../services/api'
import { ProfileContext } from './profileContext'

const initial = { status: 'loading', profile: null, error: '' }

// Loads the public profile once so the hero and the admin editor stay in sync.
export function ProfileProvider({ children }) {
  const [state, setState] = useState(initial)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getProfile(controller.signal)
      .then((profile) => {
        if (controller.signal.aborted) return
        setState({ status: 'success', profile, error: '' })
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === 'AbortError') return
        setState({ status: 'error', profile: null, error: err?.message || 'The profile could not be loaded.' })
      })
    return () => controller.abort()
  }, [attempt])

  const reload = useCallback(() => {
    setState(initial)
    setAttempt((n) => n + 1)
  }, [])

  const update = useCallback((profile) => {
    setState({ status: 'success', profile, error: '' })
  }, [])

  const value = useMemo(() => ({ ...state, reload, update }), [state, reload, update])
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}
