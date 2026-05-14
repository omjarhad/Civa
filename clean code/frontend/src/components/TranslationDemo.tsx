/**
 * Translation Demo Component
 * Demonstrates how to use the NLLB M2M-100 translation service
 */

import { useState } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import { useLanguage, SUPPORTED_LANGUAGES } from '@/hooks/useLanguage'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, Languages } from 'lucide-react'
import { LanguageSelector } from './LanguageSelector'

export function TranslationDemo() {
  const [inputText, setInputText] = useState('Hello, welcome to CIVA Platform!')
  const [translatedText, setTranslatedText] = useState('')
  const [sourceLang, setSourceLang] = useState('en')
  const [targetLang, setTargetLang] = useState('es')
  
  const { translate, isTranslating } = useTranslation()
  const { currentLanguage } = useLanguage()

  const handleTranslate = async () => {
    const result = await translate(inputText, sourceLang, targetLang)
    setTranslatedText(result)
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Languages className="h-6 w-6" />
            NLLB M2M-100 Translation Demo
          </CardTitle>
          <CardDescription>
            Translate text between 12 languages using Meta's No Language Left Behind model
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Language Selector */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Current Language</p>
              <LanguageSelector variant="dropdown" showFlag={true} />
            </div>
            <div className="text-sm text-muted-foreground">
              Selected: {currentLanguage}
            </div>
          </div>

          {/* Translation Controls */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Source Language</label>
              <Select value={sourceLang} onValueChange={setSourceLang}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.flag} {lang.nativeName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Target Language</label>
              <Select value={targetLang} onValueChange={setTargetLang}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.flag} {lang.nativeName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Input Text */}
          <div>
            <label className="text-sm font-medium mb-2 block">Text to Translate</label>
            <Textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter text to translate..."
              rows={4}
            />
          </div>

          {/* Translate Button */}
          <Button 
            onClick={handleTranslate} 
            disabled={isTranslating || !inputText.trim()}
            className="w-full"
          >
            {isTranslating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Translating...
              </>
            ) : (
              <>
                <Languages className="mr-2 h-4 w-4" />
                Translate
              </>
            )}
          </Button>

          {/* Translated Text */}
          {translatedText && (
            <div>
              <label className="text-sm font-medium mb-2 block">Translation Result</label>
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm">{translatedText}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Example Translations */}
      <Card>
        <CardHeader>
          <CardTitle>Example Translations</CardTitle>
          <CardDescription>Common phrases in different languages</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { en: 'Hello', es: 'Hola', fr: 'Bonjour', de: 'Hallo' },
              { en: 'Thank you', es: 'Gracias', fr: 'Merci', de: 'Danke' },
              { en: 'Goodbye', es: 'Adiós', fr: 'Au revoir', de: 'Auf Wiedersehen' },
              { en: 'Welcome', es: 'Bienvenido', fr: 'Bienvenue', de: 'Willkommen' },
            ].map((phrases, idx) => (
              <div key={idx} className="p-3 border rounded-lg space-y-1">
                <p className="font-medium">🇺🇸 {phrases.en}</p>
                <p className="text-sm text-muted-foreground">🇪🇸 {phrases.es}</p>
                <p className="text-sm text-muted-foreground">🇫🇷 {phrases.fr}</p>
                <p className="text-sm text-muted-foreground">🇩🇪 {phrases.de}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
