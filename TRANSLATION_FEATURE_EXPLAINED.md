# 🌍 Translation Feature - How It Works in CIVA

## 📋 Overview

The CIVA platform uses **Meta's NLLB (No Language Left Behind) M2M-100** model for translation, supporting **14 languages**.

---

## 🔧 Technical Implementation

### Model Used:
- **Name**: `facebook/nllb-200-distilled-600M`
- **Size**: ~600MB (distilled version for speed)
- **Technology**: PyTorch + Transformers (Hugging Face)
- **Type**: Sequence-to-Sequence translation model

### Dependencies Required:
- ✅ **PyTorch** (~4.88 GB) - Deep learning framework
- ✅ **Transformers** (~238 MB) - Hugging Face library
- ✅ **SentencePiece** (~50 MB) - Tokenization

**Total Size**: ~5.2 GB

---

## 🌐 Supported Languages (14 Total)

| Code | Language | NLLB Code |
|------|----------|-----------|
| `en` | English | `eng_Latn` |
| `es` | Spanish | `spa_Latn` |
| `fr` | French | `fra_Latn` |
| `de` | German | `deu_Latn` |
| `it` | Italian | `ita_Latn` |
| `pt` | Portuguese | `por_Latn` |
| `ru` | Russian | `rus_Cyrl` |
| `zh` | Chinese (Simplified) | `zho_Hans` |
| `ja` | Japanese | `jpn_Jpan` |
| `ko` | Korean | `kor_Hang` |
| `ar` | Arabic | `arb_Arab` |
| `hi` | Hindi | `hin_Deva` |
| `sw` | Swahili | `swh_Latn` |
| `tn` | Tswana | `tsn_Latn` |

---

## 🎯 Where Translation is Used

### 1. **Chat API** (`/api/chat`)

**Purpose**: Translate user messages and AI responses in real-time

**How it works**:
```python
# User sends message in Hindi
user_message = "ISO मानक क्या है?"

# Step 1: Translate user message to English (fast mode)
english_message = translation_service.translate_chat(
    text=user_message,
    source_lang='hi',  # Hindi
    target_lang='en'   # English
)
# Result: "What is ISO standard?"

# Step 2: AI generates response in English
ai_response = langchain_service.generate_response(english_message)
# Result: "ISO standards are internationally agreed..."

# Step 3: Translate AI response back to Hindi (fast mode)
hindi_response = translation_service.translate_chat(
    text=ai_response,
    source_lang='en',  # English
    target_lang='hi'   # Hindi
)
# Result: "ISO मानक अंतरराष्ट्रीय स्तर पर सहमत..."
```

**API Endpoint**: `POST /api/chat`

**Request**:
```json
{
  "message": "ISO मानक क्या है?",
  "language": "hi",
  "agent_type": "iso_standards"
}
```

**Response**:
```json
{
  "response": "ISO मानक अंतरराष्ट्रीय स्तर पर सहमत...",
  "conversation_id": "uuid",
  "language": "hi"
}
```

---

### 2. **Translation API** (`/api/translation/translate`)

**Purpose**: Direct text translation for any content

**How it works**:
```python
# Translate ISO document from English to Spanish
translated = translation_service.translate(
    text="ISO 9001 is a quality management standard...",
    source_lang='en',
    target_lang='es',
    max_length=512  # For longer documents
)
# Result: "ISO 9001 es un estándar de gestión de calidad..."
```

**API Endpoint**: `POST /api/translation/translate`

**Request**:
```json
{
  "text": "ISO 9001 is a quality management standard",
  "source_lang": "en",
  "target_lang": "es",
  "max_length": 512
}
```

**Response**:
```json
{
  "original_text": "ISO 9001 is a quality management standard",
  "translated_text": "ISO 9001 es un estándar de gestión de calidad",
  "source_lang": "en",
  "target_lang": "es"
}
```

---

### 3. **Batch Translation API** (`/api/translation/translate/batch`)

**Purpose**: Translate multiple texts at once (more efficient)

**How it works**:
```python
# Translate UI elements in batch
ui_elements = [
    "Dashboard",
    "Settings",
    "Logout",
    "Profile"
]

translated = translation_service.translate_batch(
    texts=ui_elements,
    source_lang='en',
    target_lang='fr'
)
# Result: ["Tableau de bord", "Paramètres", "Déconnexion", "Profil"]
```

**API Endpoint**: `POST /api/translation/translate/batch`

**Request**:
```json
{
  "texts": ["Dashboard", "Settings", "Logout"],
  "source_lang": "en",
  "target_lang": "fr"
}
```

**Response**:
```json
{
  "translations": [
    {
      "original_text": "Dashboard",
      "translated_text": "Tableau de bord",
      "source_lang": "en",
      "target_lang": "fr"
    },
    ...
  ],
  "count": 3
}
```

---

### 4. **Supported Languages API** (`/api/translation/languages`)

**Purpose**: Get list of all supported languages

**API Endpoint**: `GET /api/translation/languages`

**Response**:
```json
{
  "languages": {
    "en": "eng_Latn",
    "es": "spa_Latn",
    "fr": "fra_Latn",
    ...
  },
  "count": 14
}
```

---

## ⚡ Performance Optimizations

### 1. **Fast Mode for Chat**
```python
# Fast mode: Reduced quality but faster (for real-time chat)
translation_service.translate_chat(text, source_lang, target_lang)
# - Max length: 128 tokens
# - Beam search: 2 beams
# - Truncates long messages
```

### 2. **Standard Mode for Documents**
```python
# Standard mode: Better quality (for documents)
translation_service.translate(text, source_lang, target_lang, max_length=512)
# - Max length: 512 tokens
# - Beam search: 5 beams
# - Full translation
```

### 3. **Translation Cache**
```python
# Caches translations to avoid re-translating same text
# Cache size: 1000 entries (FIFO)
# Cache key: source_lang:target_lang:hash(text)
```

### 4. **Lazy Loading**
```python
# Model loads only when first translation is requested
# Saves memory if translation is not used
```

---

## 📊 Use Cases in CIVA

### 1. **Multi-Language Chat**
Users can chat with AI agents in their native language:
- User asks in Hindi → AI responds in Hindi
- User asks in Spanish → AI responds in Spanish
- Works with all 5 AI agents

### 2. **ISO Document Translation**
Translate ISO standards and compliance documents:
- English ISO 9001 → Spanish ISO 9001
- English audit reports → French audit reports

### 3. **UI Localization**
Translate UI elements for different languages:
- Button labels
- Menu items
- Error messages
- Help text

### 4. **Training Material Translation**
Translate training content:
- Course materials
- Quizzes
- Instructions

---

## 🔍 Code Flow Example

### User Chats in Spanish:

```
1. Frontend sends:
   POST /api/chat
   {
     "message": "¿Qué es ISO 9001?",
     "language": "es",
     "agent_type": "iso_standards"
   }

2. Backend (chat.py):
   - Detects language: "es" (Spanish)
   - Translates to English: "What is ISO 9001?"
   
3. Backend (langchain_service.py):
   - Generates response in English:
     "ISO 9001 is a quality management standard..."
   
4. Backend (chat.py):
   - Translates response to Spanish:
     "ISO 9001 es un estándar de gestión de calidad..."
   
5. Frontend receives:
   {
     "response": "ISO 9001 es un estándar de gestión de calidad...",
     "language": "es"
   }
```

---

## 🚫 What Happens Without Translation?

### Lightweight Version (No PyTorch):

**What Works**:
- ✅ All 5 AI agents (in English only)
- ✅ Chat functionality (English only)
- ✅ Document upload (Vault)
- ✅ ChromaDB vector search
- ✅ MongoDB database
- ✅ JWT authentication

**What Doesn't Work**:
- ❌ Multi-language chat
- ❌ Translation API endpoints
- ❌ UI localization
- ❌ Document translation

**Error Handling**:
```python
# If translation fails, system falls back to English
try:
    translated = translation_service.translate(text, 'en', 'es')
except Exception as e:
    logger.warning(f"Translation failed, using original: {e}")
    translated = text  # Use original English text
```

---

## 📈 Performance Metrics

### Translation Speed:
- **Fast mode (chat)**: ~0.5-1 second per message
- **Standard mode (documents)**: ~1-2 seconds per paragraph
- **Batch mode**: ~2-3 seconds for 10 items

### Resource Usage:
- **RAM**: ~2-3 GB (when model is loaded)
- **CPU**: Moderate (if no GPU)
- **GPU**: High performance (if available)

---

## 🎯 Summary

### Translation is Used For:
1. ✅ **Real-time chat translation** (all 5 AI agents)
2. ✅ **Document translation** (ISO standards, reports)
3. ✅ **UI localization** (buttons, menus, messages)
4. ✅ **Batch translation** (multiple texts at once)

### Translation Requires:
- ✅ PyTorch (4.88 GB)
- ✅ Transformers (238 MB)
- ✅ SentencePiece (50 MB)
- ✅ NLLB model (600 MB)

### Without Translation:
- ✅ All features work in **English only**
- ❌ No multi-language support
- ❌ Translation API endpoints return errors

---

## 💡 Recommendation

### For Production with International Users:
**Use Full Version** (with PyTorch)
- Supports 14 languages
- Better user experience
- Worth the extra 1.6 GB

### For English-Only Deployment:
**Use Lightweight Version** (without PyTorch)
- Smaller size (1.27 GB)
- Faster deployment
- All core features work

---

## 📞 API Endpoints Summary

| Endpoint | Method | Purpose | Auth Required |
|----------|--------|---------|---------------|
| `/api/chat` | POST | Chat with translation | ✅ Yes |
| `/api/translation/translate` | POST | Single text translation | ✅ Yes |
| `/api/translation/translate/batch` | POST | Batch translation | ✅ Yes |
| `/api/translation/languages` | GET | List supported languages | ❌ No |
| `/api/translation/health` | GET | Translation service health | ❌ No |

---

**Translation is a key feature for international users but not required for English-only deployments!** 🌍
