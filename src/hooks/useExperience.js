import { useCallback, useEffect, useState } from 'react'
import { getExperience } from '../services/api'

const initial = { status: 'loading', items: [], error: '' }

export function useExperience() {
  const [state, setState] = useState(initial)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getExperience(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return
        setState({ status: 'success', items, error: '' })
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === 'AbortError') return
        setState({ status: 'error', items: [], error: err?.message || 'Experience could not be loaded.' })
      })
    return () => controller.abort()
  }, [attempt])

  const reload = useCallback(() => {
    setState(initial)
    setAttempt((n) => n + 1)
  }, [])

  return { ...state, reload }
}
