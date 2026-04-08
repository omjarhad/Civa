/**
 * Translation API client for NLLB M2M-100 translation service
 */

import { apiClient } from './api'

export interface TranslationRequest {
  text: string
  source_lang?: string
  target_lang: string
  max_length?: number
}

export interface BatchTranslationRequest {
  texts: string[]
  source_lang?: string
  target_lang: string
  max_length?: number
}

export interface TranslationResponse {
  original_text: string
  translated_text: string
  source_lang: string
  target_lang: string
}

export interface BatchTranslationResponse {
  translations: TranslationResponse[]
  count: number
}

export interface SupportedLanguagesResponse {
  languages: Record<string, string>
  count: number
}

class TranslationApiClient {
  private baseUrl: string

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000'
  }

  /**
   * Translate a single text
   */
  async translate(request: TranslationRequest): Promise<TranslationResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/translation/translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          text: request.text,
          source_lang: request.source_lang || 'en',
          target_lang: request.target_lang,
          max_length: request.max_length || 512
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Translation failed')
      }

      return await response.json()
    } catch (error) {
      console.error('Translation error:', error)
      throw error
    }
  }

  /**
   * Translate multiple texts in batch
   */
  async translateBatch(request: BatchTranslationRequest): Promise<BatchTranslationResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/translation/translate/batch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          texts: request.texts,
          source_lang: request.source_lang || 'en',
          target_lang: request.target_lang,
          max_length: request.max_length || 512
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Batch translation failed')
      }

      return await response.json()
    } catch (error) {
      console.error('Batch translation error:', error)
      throw error
    }
  }

  /**
   * Get supported languages
   */
  async getSupportedLanguages(): Promise<SupportedLanguagesResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/translation/languages`)

      if (!response.ok) {
        throw new Error('Failed to fetch supported languages')
      }

      return await response.json()
    } catch (error) {
      console.error('Error fetching supported languages:', error)
      throw error
    }
  }

  /**
   * Check translation service health
   */
  async healthCheck(): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/api/translation/health`)
      return await response.json()
    } catch (error) {
      console.error('Translation health check error:', error)
      throw error
    }
  }
}

export const translationApi = new TranslationApiClient()
