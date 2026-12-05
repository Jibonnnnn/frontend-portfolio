import { lazy } from 'react'

const RELOAD_KEY = 'chunk-reload-at'
const RELOAD_WINDOW = 10_000

// A deploy can delete the old JS chunks. Reload once to pick up the new index,
// then let the error boundary handle it if the chunk is still missing.
export function lazyWithRetry(factory) {
  return lazy(async () => {
    try {
      return await factory()
    } catch (error) {
      try {
        const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0)
        if (Date.now() - last > RELOAD_WINDOW) {
          sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
          window.location.reload()
        }
      } catch {
        /* storage unavailable: fall through to the error boundary */
      }
      throw error
    }
  })
}
