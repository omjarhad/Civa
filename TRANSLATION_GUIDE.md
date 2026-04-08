# Multi-Language Support with NLLB M2M-100

## Overview

CIVA Platform now supports 12 languages using Meta's NLLB (No Language Left Behind) M2M-100 model for high-quality neural machine translation.

## Supported Languages

| Code | Language | Native Name |
|------|----------|-------------|
| en   | English  | English     |
| es   | Spanish  | Español     |
| fr   | French   | Français    |
| de   | German   | Deutsch     |
| it   | Italian  | Italiano    |
| pt   | Portuguese | Português |
| ru   | Russian  | Русский     |
| zh   | Chinese  | 中文        |
| ja   | Japanese | 日本語      |
| ko   | Korean   | 한국어      |
| ar   | Arabic   | العربية     |
| hi   | Hindi    | हिन्दी      |

## Installation

### Backend Setup

1. Install Python dependencies:
```bash
cd backend
pip install -r requirements.txt
```

2. The NLLB model will be downloaded automatically on first use (approximately 2.4GB)

### Frontend Setup

No additional installation required - translation API is integrated.

## Usage

### Frontend (React)

#### Using the Translation Hook


```typescript
import { useTranslation } from '@/hooks/useTranslation'

function MyComponent() {
  const { translate, isTranslating } = useTranslation()
  
  const handleTranslate = async () => {
    const translated = await translate('Hello, world!', 'en', 'es')
    console.log(translated) // "¡Hola, mundo!"
  }
  
  return (
    <button onClick={handleTranslate} disabled={isTranslating}>
      Translate
    </button>
  )
}
```

#### Using the Language Selector

```typescript
import { LanguageSelector } from '@/components/LanguageSelector'

function Header() {
  return (
    <div>
      <LanguageSelector variant="dropdown" showFlag={true} />
    </div>
  )
}
```

#### Batch Translation

```typescript
const { translateBatch } = useTranslation()

const texts = ['Hello', 'Goodbye', 'Thank you']
const translated = await translateBatch(texts, 'en', 'fr')
// ['Bonjour', 'Au revoir', 'Merci']
```

### Backend (Python)

#### Direct Translation Service

```python
from app.services.translation_service import translation_service

# Single translation
translated = translation_service.translate(
    text="Hello, world!",
    source_lang='en',
    target_lang='es'
)
```


#### API Endpoints

**Translate Single Text**
```bash
POST /api/translation/translate
Content-Type: application/json
Authorization: Bearer <token>

{
  "text": "Hello, world!",
  "source_lang": "en",
  "target_lang": "es"
}
```

**Batch Translation**
```bash
POST /api/translation/translate/batch
Content-Type: application/json
Authorization: Bearer <token>

{
  "texts": ["Hello", "Goodbye"],
  "source_lang": "en",
  "target_lang": "fr"
}
```

**Get Supported Languages**
```bash
GET /api/translation/languages
```

## Chat Integration

Chat messages are automatically translated based on user's language preference:

```typescript
// User sends message in Spanish
const response = await apiClient.sendChatMessage({
  message: "¿Cómo crear una política ISO?",
  language: "es"
})
// Response is automatically translated back to Spanish
```

## Performance Considerations

- **Model Size**: 600M parameters (distilled version)
- **First Load**: ~2-3 seconds to load model
- **Translation Speed**: ~1-2 seconds per request
- **Batch Processing**: More efficient for multiple texts
- **GPU Support**: Automatically uses CUDA if available

## Model Options

You can change the model in `translation_service.py`:


```python
# Faster, smaller (600M params) - Default
translation_service = TranslationService("facebook/nllb-200-distilled-600M")

# Better quality (1.3B params)
translation_service = TranslationService("facebook/nllb-200-1.3B")

# Best quality (3.3B params)
translation_service = TranslationService("facebook/nllb-200-3.3B")
```

## Troubleshooting

### Model Download Issues
If model download fails, manually download:
```bash
python -c "from transformers import AutoTokenizer, AutoModelForSeq2SeqLM; \
AutoTokenizer.from_pretrained('facebook/nllb-200-distilled-600M'); \
AutoModelForSeq2SeqLM.from_pretrained('facebook/nllb-200-distilled-600M')"
```

### Memory Issues
- Use distilled 600M model for lower memory usage
- Enable GPU acceleration if available
- Reduce max_length parameter for shorter texts

### Translation Quality
- NLLB performs best with complete sentences
- Avoid very long texts (split into chunks)
- Technical terms may need post-processing

## Best Practices

1. **Cache translations** to avoid repeated API calls
2. **Use batch translation** for multiple texts
3. **Handle errors gracefully** with fallback to original text
4. **Test with real content** in target languages
5. **Consider context** when translating technical terms

## Future Enhancements

- [ ] Translation memory/caching
- [ ] Custom terminology dictionaries
- [ ] Document translation with formatting preservation
- [ ] Real-time streaming translation
- [ ] Language detection
