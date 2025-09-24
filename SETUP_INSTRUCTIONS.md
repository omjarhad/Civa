# Quick Setup Instructions for AI Document Generation

## 🚀 Enable AI-Powered Document Generation

To enable full AI capabilities, you need to configure your OpenAI API key:

### Step 1: Get OpenAI API Key
1. Visit [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign up or log in to your account
3. Create a new API key
4. Copy the key (starts with 'sk-')

### Step 2: Configure Environment Variables
1. Create a `.env` file in your project root directory (same level as package.json)
2. Add the following line:
```
VITE_OPENAI_API_KEY=sk-your-actual-api-key-here
```
3. Replace `sk-your-actual-api-key-here` with your actual OpenAI API key

### Step 3: Restart Development Server
1. Stop the current server (Ctrl+C in terminal)
2. Start it again: `npm run dev`

## 🔧 Alternative: Test with Enhanced Fallback

If you don't have an OpenAI API key yet, the system will use an enhanced fallback mode that:
- Parses your request intelligently
- Generates context-aware templates
- Includes industry and standard-specific content
- Provides professional document structure

## ✅ Features Available

### With OpenAI API Key:
- ✅ Unique, AI-generated content for each request
- ✅ Industry-specific terminology and examples
- ✅ Standard-compliant document structures
- ✅ Professional-grade documents ready for immediate use

### With Enhanced Fallback:
- ✅ Intelligent request parsing
- ✅ Context-aware templates
- ✅ Professional document structure
- ✅ Industry and standard recognition
- ⚠️ Template-based content (not unique)

## 📝 Example Usage

Try these commands:
```
"Create an ISO 27001 information security policy for healthcare"
"Write a manufacturing safety procedure for chemical handling"
"Generate a comprehensive training manual for new employees"
"Create a quality control checklist for pharmaceutical production"
```

## 🔒 Security Note

- Never commit your API key to version control
- Add `.env` to your `.gitignore` file
- Keep your API key secure and don't share it

## 💡 Need Help?

If you encounter any issues:
1. Check the browser console for error messages
2. Ensure your API key is correctly formatted
3. Verify the `.env` file is in the correct location
4. Restart the development server after making changes
