# CIVA Platform - Render Deployment Guide

This guide will help you deploy the CIVA platform to Render.

## Prerequisites

1. **GitHub Repository**: Ensure your code is pushed to a GitHub repository
2. **Render Account**: Create a free account at [render.com](https://render.com)
3. **Environment Variables**: Prepare your environment variables

## Required Environment Variables

Set these in your Render dashboard:

### Required Variables:
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anon key

### Optional Variables:
- `VITE_OPENAI_API_KEY` - OpenAI API key for AI document generation
- `VITE_GOOGLE_CLIENT_ID` - Google OAuth client ID

## Deployment Steps

### Method 1: Automatic Deployment (Recommended)

1. **Connect GitHub Repository**:
   - Go to [Render Dashboard](https://dashboard.render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub account
   - Select your CIVA repository

2. **Configure Service**:
   - **Name**: `civa-platform`
   - **Environment**: `Node`
   - **Region**: Choose closest to your users
   - **Branch**: `main` (or your default branch)
   - **Build Command**: `npm ci && npm run build`
   - **Start Command**: `npm run start`

3. **Set Environment Variables**:
   - In the Render dashboard, go to your service
   - Navigate to "Environment" tab
   - Add the required environment variables listed above

4. **Deploy**:
   - Click "Create Web Service"
   - Render will automatically build and deploy your application

### Method 2: Manual Deployment with render.yaml

1. **Push render.yaml**: The `render.yaml` file is already configured
2. **Connect Repository**: Link your GitHub repo to Render
3. **Auto-Deploy**: Render will use the render.yaml configuration

## Configuration Files Added

### 1. `render.yaml`
Blueprint for Render deployment with:
- Build and start commands
- Environment variable placeholders
- Health check configuration
- SPA routing support

### 2. Updated `package.json`
Added production-ready scripts:
- `start`: Production server with host binding
- `preview`: Preview build with port configuration

### 3. Updated `vite.config.ts`
Added production optimizations:
- Preview server configuration
- Build optimizations
- Code splitting for better performance

### 4. `.gitignore`
Added comprehensive ignore patterns for:
- Build artifacts
- Environment files
- IDE configurations
- System files

## Post-Deployment

1. **Verify Deployment**: Visit your Render URL to confirm the app is running
2. **Test Features**: Ensure all functionality works in production
3. **Set Custom Domain** (Optional): Configure custom domain in Render dashboard

## Troubleshooting

### Build Issues:
- Check build logs in Render dashboard
- Ensure all dependencies are in `dependencies` (not `devDependencies`)
- Verify Node.js version compatibility

### Runtime Issues:
- Check application logs in Render dashboard
- Ensure environment variables are set correctly
- Verify API endpoints are accessible

### Environment Variables:
```bash
# Example values (replace with your actual values)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_OPENAI_API_KEY=sk-your-openai-key
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

## Performance Optimization

The deployment includes:
- Code splitting for faster loading
- Optimized build configuration
- Static asset optimization
- Proper caching headers

## Support

For deployment issues:
1. Check Render documentation
2. Review build/runtime logs
3. Verify environment configuration
4. Test locally with production build: `npm run build && npm run preview`

---

**Note**: The free tier on Render may have limitations like:
- Service sleeps after 15 minutes of inactivity
- Limited bandwidth and build minutes
- Consider upgrading for production use