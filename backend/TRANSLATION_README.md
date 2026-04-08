# NLLB M2M-100 Translation Service

## Overview

This translation service uses Meta's NLLB (No Language Left Behind) M2M-100 model to provide high-quality neural machine translation for the CIVA platform.

## Features

- **12 Languages Supported**: English, Spanish, French, German, Italian, Portuguese, Russian, Chinese, Japanese, Korean, Arabic, Hindi
- **Bidirectional Translation**: Translate between any language pair
- **Batch Processing**: Efficient translation of multiple texts
- **GPU Acceleration**: Automatic CUDA support when available
- **REST API**: Easy integration with FastAPI endpoints
- **Lazy Loading**: Model loads only when first needed

## Architecture

```
┌─────────────────┐
│   Frontend      │
│   (React)       │
└────────┬────────┘
         │
         │ HTTP/REST
         │
┌────────▼────────┐
│   FastAPI       │
│   Translation   │
│   Router        │
└────────┬────────┘
         │
         │
┌────────▼────────┐
│  Translation    │
│  Service        │
└────────┬────────┘
         │
         │
┌────────▼────────┐
│  NLLB M2M-100   │
│  Model          │
│  (HuggingFace)  │
└─────────────────┘
```

## Installation

### 1. Install Dependencies

```bash
pip install transformers==4.36.0
pip install torch==2.1.0
pip install sentencepiece==0.1.99
pip install protobuf==4.25.1
```

### 2. Download Model (Optional)

The model will download automatically on first use, but you can pre-download:

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

tokenizer = AutoTokenizer.from_pretrained("facebook/nllb-200-distilled-600M")
model = AutoModelForSeq2SeqLM.from_pretrained("facebook/nllb-200-distilled-600M")
```

Model size: ~2.4GB

## Usage

### Python API

```python
from app.services.translation_service import translation_service

# Single translation
result = translation_service.translate(
    text="Hello, world!",
    source_lang="en",
    target_lang="es"
)
print(result)  # "¡Hola, mundo!"

# Batch translation
texts = ["Hello", "Goodbye", "Thank you"]
results = translation_service.translate_batch(
    texts=texts,
    source_lang="en",
    target_lang="fr"
)
print(results)  # ["Bonjour", "Au revoir", "Merci"]
```


### REST API

#### Translate Single Text

```bash
curl -X POST "http://localhost:8000/api/translation/translate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "text": "Hello, world!",
    "source_lang": "en",
    "target_lang": "es"
  }'
```

Response:
```json
{
  "original_text": "Hello, world!",
  "translated_text": "¡Hola, mundo!",
  "source_lang": "en",
  "target_lang": "es"
}
```

#### Batch Translation

```bash
curl -X POST "http://localhost:8000/api/translation/translate/batch" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "texts": ["Hello", "Goodbye", "Thank you"],
    "source_lang": "en",
    "target_lang": "fr"
  }'
```

#### Get Supported Languages

```bash
curl "http://localhost:8000/api/translation/languages"
```

## Configuration

### Model Selection

Edit `app/services/translation_service.py`:

```python
# Fast, smaller model (600M params) - Default
translation_service = TranslationService("facebook/nllb-200-distilled-600M")

# Better quality (1.3B params)
translation_service = TranslationService("facebook/nllb-200-1.3B")

# Best quality (3.3B params) - Requires more memory
translation_service = TranslationService("facebook/nllb-200-3.3B")
```

### GPU Configuration

The service automatically detects and uses CUDA if available:

```python
# Check device being used
print(translation_service.device)  # "cuda" or "cpu"
```

## Performance

### Benchmarks (600M model)

| Operation | CPU (Intel i7) | GPU (NVIDIA RTX 3080) |
|-----------|----------------|----------------------|
| Model Load | 2-3 seconds | 1-2 seconds |
| Single Translation | 1-2 seconds | 0.3-0.5 seconds |
| Batch (10 texts) | 5-8 seconds | 1-2 seconds |

### Memory Usage

| Model | RAM | VRAM (GPU) |
|-------|-----|------------|
| 600M (distilled) | ~3GB | ~2GB |
| 1.3B | ~6GB | ~4GB |
| 3.3B | ~14GB | ~10GB |

## Testing

Run the test suite:

```bash
cd backend
python test_translation.py
```

Expected output:
```
=== Testing Single Translation ===
✓ en -> es: 'Hello, world!' => '¡Hola, mundo!'
✓ en -> fr: 'How are you?' => 'Comment allez-vous?'
...
```

## Integration with Chat

The chat service automatically translates messages:

```python
# User sends message in Spanish
request = ChatRequest(
    message="¿Cómo crear una política ISO?",
    language="es"
)

# Message is translated to English for processing
# Response is translated back to Spanish
```

## Troubleshooting

### Issue: Model Download Fails

**Solution**: Check internet connection and disk space (need ~3GB free)

```bash
# Manual download
python -c "from transformers import AutoTokenizer, AutoModelForSeq2SeqLM; \
AutoTokenizer.from_pretrained('facebook/nllb-200-distilled-600M'); \
AutoModelForSeq2SeqLM.from_pretrained('facebook/nllb-200-distilled-600M')"
```

### Issue: Out of Memory

**Solutions**:
1. Use smaller model (600M distilled)
2. Reduce max_length parameter
3. Process texts in smaller batches
4. Enable GPU if available

### Issue: Slow Translation

**Solutions**:
1. Enable GPU acceleration
2. Use batch translation for multiple texts
3. Implement caching for repeated translations
4. Consider using smaller model

### Issue: Poor Translation Quality

**Solutions**:
1. Use larger model (1.3B or 3.3B)
2. Ensure complete sentences (not fragments)
3. Add context for technical terms
4. Post-process for domain-specific terminology

## Language Codes

| Code | Language | NLLB Code |
|------|----------|-----------|
| en | English | eng_Latn |
| es | Spanish | spa_Latn |
| fr | French | fra_Latn |
| de | German | deu_Latn |
| it | Italian | ita_Latn |
| pt | Portuguese | por_Latn |
| ru | Russian | rus_Cyrl |
| zh | Chinese | zho_Hans |
| ja | Japanese | jpn_Jpan |
| ko | Korean | kor_Hang |
| ar | Arabic | arb_Arab |
| hi | Hindi | hin_Deva |

## Best Practices

1. **Cache translations** to avoid repeated API calls
2. **Use batch processing** for multiple texts
3. **Handle errors gracefully** with fallback to original text
4. **Monitor memory usage** especially with larger models
5. **Test with real content** in target languages
6. **Consider context** for technical/domain-specific terms
7. **Implement rate limiting** to prevent abuse
8. **Log translation requests** for debugging and analytics

## Future Enhancements

- [ ] Translation memory/caching system
- [ ] Custom terminology dictionaries
- [ ] Document translation with formatting
- [ ] Streaming translation for real-time chat
- [ ] Automatic language detection
- [ ] Translation quality scoring
- [ ] A/B testing different models
- [ ] Fine-tuning for ISO/compliance terminology

## Resources

- [NLLB Paper](https://arxiv.org/abs/2207.04672)
- [HuggingFace Model Card](https://huggingface.co/facebook/nllb-200-distilled-600M)
- [Transformers Documentation](https://huggingface.co/docs/transformers)
