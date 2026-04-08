import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { getTranslation, getLanguageTranslations, type TranslationDictionary } from '@/translations'

export type Language = 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'ru' | 'zh' | 'ja' | 'ko' | 'ar' | 'hi' | 'sw' | 'tn'

export interface LanguageOption {
  code: Language
  name: string
  nativeName: string
  flag: string
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'sw', name: 'Kiswahili', nativeName: 'Kiswahili', flag: '🇰🇪' },
  { code: 'tn', name: 'Setswana', nativeName: 'Setswana', flag: '🇧🇼' }
]

interface LanguageContextType {
  currentLanguage: Language
  setLanguage: (language: Language) => void
  getLanguageOption: (code: Language) => LanguageOption | undefined
  translate: (key: keyof TranslationDictionary) => string
  t: (key: keyof TranslationDictionary) => string
  translations: TranslationDictionary
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

interface LanguageProviderProps {
  children: ReactNode
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [currentLanguage, setCurrentLanguageState] = useState<Language>('en')

  // Load language from localStorage on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem('civa-language') as Language
    if (savedLanguage && SUPPORTED_LANGUAGES.some(lang => lang.code === savedLanguage)) {
      setCurrentLanguageState(savedLanguage)
    }
  }, [])

  // Save language to localStorage when changed
  const setLanguage = (language: Language) => {
    setCurrentLanguageState(language)
    localStorage.setItem('civa-language', language)
  }

  const getLanguageOption = (code: Language): LanguageOption | undefined => {
    return SUPPORTED_LANGUAGES.find(lang => lang.code === code)
  }

  // Translation function using the translation dictionary
  const translate = (key: keyof TranslationDictionary): string => {
    return getTranslation(currentLanguage, key)
  }

  // Short alias for translate
  const t = translate

  // Get all translations for current language
  const translations = getLanguageTranslations(currentLanguage)

  return (
    <LanguageContext.Provider value={{
      currentLanguage,
      setLanguage,
      getLanguageOption,
      translate,
      t,
      translations
    }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}

// Helper function to get language name for AI prompts
export function getLanguageNameForAI(language: Language): string {
  const langMap: Record<Language, string> = {
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'it': 'Italian',
    'pt': 'Portuguese',
    'ru': 'Russian',
    'zh': 'Chinese (Simplified)',
    'ja': 'Japanese',
    'ko': 'Korean',
    'ar': 'Arabic',
    'hi': 'Hindi',
    'sw': 'Swahili',
    'tn': 'Tswana'
  }
  return langMap[language] || 'English'
}

