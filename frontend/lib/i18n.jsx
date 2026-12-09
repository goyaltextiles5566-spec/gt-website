import { createContext, useContext, useMemo, useState } from 'react'
import { useIsoLayoutEffect } from './useIsoLayoutEffect.js'

const storageKey = 'goyal-textiles-language'
const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  // Start in English to match the static HTML, then restore the preference before paint.
  const [language, setLanguageState] = useState('en')

  useIsoLayoutEffect(() => {
    try {
      if (window.localStorage.getItem(storageKey) === 'hi') setLanguageState('hi')
    } catch {
      // The switcher still works for the current visit if browser storage is disabled.
    }
  }, [])

  useIsoLayoutEffect(() => {
    document.documentElement.lang = `${language}-IN`
  }, [language])

  const value = useMemo(() => ({
    language,
    t: (english, hindi) => language === 'hi' ? hindi : english,
    setLanguage(next) {
      setLanguageState(next)
      try {
        window.localStorage.setItem(storageKey, next)
      } catch {
        // Updating the current page does not depend on browser storage.
      }
    },
  }), [language])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useI18n() {
  return useContext(LanguageContext)
}
