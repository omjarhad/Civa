/**
 * Dynamic Translation Component
 * Automatically translates any text using the translation service
 */

import React, { useState, useEffect } from 'react'
import { useLanguage } from '@/hooks/useLanguage'
import { useTranslation } from '@/hooks/useTranslation'

interface DynamicTranslationProps {
  /** Original English text to translate */
  text: string
  /** HTML element to render (default: span) */
  as?: keyof JSX.IntrinsicElements
  /** Additional CSS classes */
  className?: string
  /** Additional props to pass to the element */
  [key: string]: any
}

export function DynamicTranslation({ 
  text, 
  as: Element = 'span',
  className = '',
  ...props 
}: DynamicTranslationProps) {
  const { currentLanguage } = useLanguage()
  const { translate } = useTranslation()
  const [translatedText, setTranslatedText] = useState(text)
  const [isTranslating, setIsTranslating] = useState(false)

  useEffect(() => {
    const translateText = async () => {
      if (currentLanguage === 'en') {
        setTranslatedText(text)
        return
      }

      setIsTranslating(true)
      try {
        const translated = await translate(text, 'en', currentLanguage)
        setTranslatedText(translated)
      } catch (error) {
        console.error('Dynamic translation failed:', error)
        setTranslatedText(text) // Fallback to original
      } finally {
        setIsTranslating(false)
      }
    }

    translateText()
  }, [text, currentLanguage, translate])

  return React.createElement(Element, {
    className: `${className} ${isTranslating ? 'opacity-70' : ''}`,
    ...props
  }, translatedText)
}

/**
 * Hook for dynamic translation
 */
export function useDynamicTranslation() {
  const { currentLanguage } = useLanguage()
  const { translate } = useTranslation()

  const translateText = async (text: string): Promise<string> => {
    if (currentLanguage === 'en') {
      return text
    }

    try {
      return await translate(text, 'en', currentLanguage)
    } catch (error) {
      console.error('Dynamic translation failed:', error)
      return text
    }
  }

  return { translateText, currentLanguage }
}

export default DynamicTranslation