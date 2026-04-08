# Translation Quick Start Guide

Get multi-language support running in 5 minutes!

## Step 1: Install Dependencies (2 minutes)

### Windows
```bash
# Run the installation script
INSTALL_TRANSLATION.bat
```

### Linux/Mac
```bash
cd backend
source venv/bin/activate
pip install transformers torch sentencepiece protobuf
```

## Step 2: Test Translation Service (1 minute)

```bash
cd backend
python test_translation.py
```

You should see:
```
✓ en -> es: 'Hello, world!' => '¡Hola, mundo!'
✓ en -> fr: 'How are you?' => 'Comment allez-vous?'
...
```

## Step 3: Start Backend (1 minute)

```bash
# Windows
RUN_BACKEND.bat

# Linux/Mac
cd backend
uvicorn app.main:app --reload
```

Backend will be available at: http://localhost:8000

## Step 4: Test API (1 minute)

Open http://localhost:8000/docs and try the translation endpoints:

1. Go to `/api/translation/translate`
2. Click "Try it out"
3. Enter:
```json
{
  "text": "Hello, world!",
  "source_lang": "en",
  "target_lang": "es"
}
```
4. Click "Execute"

## Step 5: Use in Frontend

### Add Language Selector to Your Component

```typescript
import { LanguageSelector } from '@/components/LanguageSelector'

function MyComponent() {
  return (
    <div>
      <LanguageSelector />
      {/* Your content */}
    </div>
  )
}
```

### Translate Text

```typescript
import { useTranslation } from '@/hooks/useTranslation'

function MyComponent() {
  const { translate } = useTranslation()
  
  const handleClick = async () => {
    const result = await translate('Hello!', 'en', 'es')
    console.log(result) // "¡Hola!"
  }
  
  return <button onClick={handleClick}>Translate</button>
}
```

## That's It!

Your CIVA platform now supports 12 languages! 🎉

## Next Steps

- Read [TRANSLATION_GUIDE.md](TRANSLATION_GUIDE.md) for detailed usage
- Check [backend/TRANSLATION_README.md](backend/TRANSLATION_README.md) for API docs
- Try the demo at `/translation-demo` (if route added)

## Troubleshooting

**Model not downloading?**
- Check internet connection
- Ensure 3GB free disk space
- Try manual download (see TRANSLATION_GUIDE.md)

**Out of memory?**
- Use CPU instead of GPU
- Reduce batch size
- Use distilled 600M model (default)

**Slow translations?**
- Enable GPU if available
- Use batch translation
- Implement caching

## Support

For issues or questions:
1. Check [TRANSLATION_GUIDE.md](TRANSLATION_GUIDE.md)
2. Review [backend/TRANSLATION_README.md](backend/TRANSLATION_README.md)
3. Run `python test_translation.py` to diagnose
