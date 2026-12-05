import { useCallback, useEffect, useState } from 'react'

const KEY = 'theme'
const query = '(prefers-color-scheme: light)'

function stored() {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null
  }
}

function systemTheme() {
  return window.matchMedia(query).matches ? 'light' : 'dark'
}

export function useTheme() {
  const [theme, setTheme] = useState(() => stored() ?? systemTheme())

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const colorScheme = document.querySelector('meta[name="color-scheme"]')
    if (colorScheme) colorScheme.content = theme
    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) themeColor.content = theme === 'light' ? '#f6f6fb' : '#0b0c12'
  }, [theme])

  // Follow the OS setting only while the visitor hasn't chosen a theme.
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => {
      if (!stored()) setTheme(systemTheme())
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(KEY, next)
      } catch {
        /* storage unavailable: theme still changes for this visit */
      }
      return next
    })
  }, [])

  return { theme, toggle }
}
