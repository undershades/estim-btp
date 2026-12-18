import { useState, useEffect } from 'react'

export function useLocalStorage(key, initialValue, version) {
  const [value, setValue] = useState(() => {
    try {
      if (version !== undefined) {
        const storedVersion = localStorage.getItem(`${key}-v`)
        if (storedVersion !== String(version)) {
          localStorage.removeItem(key)
          localStorage.setItem(`${key}-v`, String(version))
          return initialValue
        }
      }
      const saved = localStorage.getItem(key)
      return saved ? JSON.parse(saved) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      console.error('Erreur sauvegarde localStorage')
    }
  }, [key, value])

  return [value, setValue]
}