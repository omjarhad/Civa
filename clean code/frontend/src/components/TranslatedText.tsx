/**
 * TranslatedText Component
 * Automatically translates text based on current language setting
 */

import React from 'react'
import { useLanguage } from '@/hooks/useLanguage'
import type { TranslationDictionary } from '@/translations'

interface TranslatedTextProps {
  /** Translation key from the dictionary */
  textKey: keyof TranslationDictionary
  /** Fallback text if translation key is not found */
  fallback?: string
  /** Additional CSS classes */
  className?: string
  /** HTML element to render (default: span) */
  as?: keyof JSX.IntrinsicElements
  /** Additional props to pass to the element */
  [key: string]: any
}

export function TranslatedText({ 
  textKey, 
  fallback, 
  className = '', 
  as: Element = 'span',
  ...props 
}: TranslatedTextProps) {
  const { t } = useLanguage()
  
  const translatedText = t(textKey) || fallback || textKey
  
  return React.createElement(Element, {
    className,
    ...props
  }, translatedText)
}

/**
 * Hook for getting translated text
 */
export function useTranslatedText() {
  const { t } = useLanguage()
  
  return {
    getText: (key: keyof TranslationDictionary, fallback?: string) => {
      return t(key) || fallback || key
    },
    t
  }
}

/**
 * Higher-order component for adding translation support
 */
export function withTranslation<P extends object>(
  Component: React.ComponentType<P>
) {
  return function TranslatedComponent(props: P) {
    const { t } = useLanguage()
    
    return <Component {...props} t={t} />
  }
}

export default TranslatedText