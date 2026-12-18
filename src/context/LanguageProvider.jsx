import { useState } from 'react'
import { LanguageContext } from './LanguageContext'
import { translations } from '../data/translations'

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('fr')
  const t = (key) => translations[lang][key] || key

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}