/**
 * React hook for using NLLB M2M-100 translation service
 */

import { useState, useCallback } from 'react'
import { translationApi, TranslationRequest, BatchTranslationRequest } from '@/services/translationApi'
import { useLanguage } from './useLanguage'
import { useToast } from './use-toast'

export function useTranslation() {
  const { currentLanguage } = useLanguage()
  const { toast } = useToast()
  const [isTranslating, setIsTranslating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Translate a single text to the current language
   */
  const translate = useCallback(async (
    text: string,
    sourceLang: string = 'en',
    targetLang?: string
  ): Promise<string> => {
    setIsTranslating(true)
    setError(null)

    try {
      const target = targetLang || currentLanguage
      
      // If source and target are the same, return original text
      if (sourceLang === target) {
        return text
      }

      const response = await translationApi.translate({
        text,
        source_lang: sourceLang,
        target_lang: target
      })

      return response.translated_text
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Translation failed'
      setError(errorMessage)
      
      toast({
        title: 'Translation Error',
        description: errorMessage,
        variant: 'destructive'
      })
      
      // Return original text on error
      return text
    } finally {
      setIsTranslating(false)
    }
  }, [currentLanguage, toast])

  /**
   * Translate multiple texts in batch
   */
  const translateBatch = useCallback(async (
    texts: string[],
    sourceLang: string = 'en',
    targetLang?: string
  ): Promise<string[]> => {
    setIsTranslating(true)
    setError(null)

    try {
      const target = targetLang || currentLanguage
      
      // If source and target are the same, return original texts
      if (sourceLang === target) {
        return texts
      }

      const response = await translationApi.translateBatch({
        texts,
        source_lang: sourceLang,
        target_lang: target
      })

      return response.translations.map(t => t.translated_text)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Batch translation failed'
      setError(errorMessage)
      
      toast({
        title: 'Translation Error',
        description: errorMessage,
        variant: 'destructive'
      })
      
      // Return original texts on error
      return texts
    } finally {
      setIsTranslating(false)
    }
  }, [currentLanguage, toast])

  /**
   * Translate text to a specific language (override current language)
   */
  const translateTo = useCallback(async (
    text: string,
    targetLang: string,
    sourceLang: string = 'en'
  ): Promise<string> => {
    return translate(text, sourceLang, targetLang)
  }, [translate])

  return {
    translate,
    translateBatch,
    translateTo,
    isTranslating,
    error,
    currentLanguage
  }
}

/**
 * Hook for translating UI strings with caching
 */
export function useUITranslation() {
  const { translate, isTranslating } = useTranslation()
  const [cache, setCache] = useState<Map<string, string>>(new Map())

  const t = useCallback(async (key: string, fallback?: string): Promise<string> => {
    // Check cache first
    if (cache.has(key)) {
      return cache.get(key)!
    }

    // Translate and cache
    const translated = await translate(fallback || key)
    setCache(prev => new Map(prev).set(key, translated))
    return translated
  }, [translate, cache])

  const clearCache = useCallback(() => {
    setCache(new Map())
  }, [])

  return {
    t,
    isTranslating,
    clearCache
  }
}
