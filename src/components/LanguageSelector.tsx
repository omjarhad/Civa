/**
 * Language Selector Component
 * Allows users to switch between supported languages
 */

import { useLanguage, SUPPORTED_LANGUAGES, Language } from '@/hooks/useLanguage'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface LanguageSelectorProps {
  variant?: 'select' | 'dropdown'
  showFlag?: boolean
  className?: string
}

export function LanguageSelector({ 
  variant = 'dropdown', 
  showFlag = true,
  className = '' 
}: LanguageSelectorProps) {
  const { currentLanguage, setLanguage, getLanguageOption } = useLanguage()
  const currentLangOption = getLanguageOption(currentLanguage)

  if (variant === 'select') {
    return (
      <Select value={currentLanguage} onValueChange={(value) => setLanguage(value as Language)}>
        <SelectTrigger className={`w-[180px] ${className}`}>
          <Globe className="mr-2 h-4 w-4" />
          <SelectValue>
            {showFlag && currentLangOption?.flag} {currentLangOption?.nativeName}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {SUPPORTED_LANGUAGES.map((lang) => (
            <SelectItem key={lang.code} value={lang.code}>
              {showFlag && <span className="mr-2">{lang.flag}</span>}
              {lang.nativeName} ({lang.name})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <Globe className="mr-2 h-4 w-4" />
          {showFlag && <span className="mr-2">{currentLangOption?.flag}</span>}
          {currentLangOption?.nativeName}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[200px]">
        {SUPPORTED_LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLanguage(lang.code)}
            className={currentLanguage === lang.code ? 'bg-accent' : ''}
          >
            {showFlag && <span className="mr-2">{lang.flag}</span>}
            <div className="flex flex-col">
              <span className="font-medium">{lang.nativeName}</span>
              <span className="text-xs text-muted-foreground">{lang.name}</span>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * Compact language selector for mobile/small spaces
 */
export function CompactLanguageSelector({ className = '' }: { className?: string }) {
  const { currentLanguage, setLanguage, getLanguageOption } = useLanguage()
  const currentLangOption = getLanguageOption(currentLanguage)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className={className}>
          <span className="text-lg">{currentLangOption?.flag}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {SUPPORTED_LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLanguage(lang.code)}
            className={currentLanguage === lang.code ? 'bg-accent' : ''}
          >
            <span className="mr-2">{lang.flag}</span>
            {lang.nativeName}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
