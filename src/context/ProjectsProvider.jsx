import { useCallback, useEffect, useMemo, useState } from 'react'
import { getProjects } from '../services/api'
import { ProjectsContext } from './projectsContext'

const initial = { status: 'loading', projects: [], latency: null, error: '' }

// Fetches /api/projects once and shares it, so the hero console, the home
// page and the Projects page all show the same real response.
export function ProjectsProvider({ children }) {
  const [state, setState] = useState(initial)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getProjects(controller.signal)
      .then(({ projects, latency }) => setState({ status: 'success', projects, latency, error: '' }))
      .catch((err) => {
        if (err?.name === 'AbortError') return
        setState({ status: 'error', projects: [], latency: null, error: err.message })
      })
    return () => controller.abort()
  }, [attempt])

  // Retry: show the loading state immediately, then request again.
  const reload = useCallback(() => {
    setState(initial)
    setAttempt((n) => n + 1)
  }, [])

  const value = useMemo(() => ({ ...state, reload }), [state, reload])
  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>
}
