import { createContext, useContext, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { languageForPath } from './pagePaths.js'
import { useIsoLayoutEffect } from './useIsoLayoutEffect.js'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const { pathname } = useLocation()
  const language = languageForPath(pathname)

  useIsoLayoutEffect(() => {
    document.documentElement.lang = `${language}-IN`
  }, [language])

  const value = useMemo(() => ({
    language,
    t: (english, hindi) => language === 'hi' ? hindi : english,
  }), [language])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useI18n() {
  return useContext(LanguageContext)
}
