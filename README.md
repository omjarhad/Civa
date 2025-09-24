# CIVA - AI-Powered ISO Compliance Platform

A comprehensive AI-powered platform for ISO compliance, governance, risk management, and document generation.

## Features

- 🤖 AI-powered document generation
- 📋 ISO compliance management
- 🔐 Secure authentication with Google OAuth
- 📊 Training and compliance tracking
- 💾 Document vault and management
- 🎯 GRC (Governance, Risk, Compliance) modules

## Quick Start

```bash
# Clone the repository
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

Create a `.env` file with:

```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_OPENAI_API_KEY=your_openai_api_key
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

## Deployment to Render

The project is pre-configured for Render deployment:

1. **Push to GitHub**: Ensure your code is in a GitHub repository
2. **Connect to Render**: Link your repository to Render
3. **Set Environment Variables**: Configure required variables in Render dashboard
4. **Deploy**: Use the included `render.yaml` for automatic deployment

For detailed deployment instructions, see [RENDER_DEPLOYMENT.md](./RENDER_DEPLOYMENT.md)

## Technologies

- **Frontend**: React 18, TypeScript, Vite
- **UI**: Tailwind CSS, Radix UI, shadcn/ui
- **Backend**: Supabase
- **AI**: OpenAI GPT-4
- **Auth**: Google OAuth, Supabase Auth
