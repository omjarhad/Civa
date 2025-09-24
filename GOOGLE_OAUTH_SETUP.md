# Google OAuth Setup for Civa ISO Assist

This project now includes Google Sign-In functionality using Google OAuth 2.0.

## Configuration

The Google OAuth configuration is already set up with the following credentials:

- **Client ID**: `679137019997-4602hamamc70b4d1335d3tn0ne2bdov6.apps.googleusercontent.com`
- **Project ID**: `civa-469312`
- **Redirect URIs**: `http://localhost:8081`
- **JavaScript Origins**: `http://localhost:8081`

## How It Works

### 1. Google OAuth Flow
- Users can click the "Continue with Google" button on both sign-in and sign-up forms
- The app uses Google Identity Services for secure authentication
- After successful Google authentication, user information is retrieved and stored

### 2. Integration with Supabase
- The app creates a Supabase user account using the Google user's email
- A temporary password is generated for Supabase authentication
- User metadata (first name, last name, avatar) is stored in Supabase
- Google user information is also stored locally for immediate access

### 3. User Experience
- Google Sign-In buttons are available on both authentication tabs
- Loading states and error handling are implemented
- Success notifications and automatic navigation after sign-in

## Files Added/Modified

### New Files
- `src/lib/google-oauth.ts` - Google OAuth configuration and helper functions
- `src/components/GoogleSignInButton.tsx` - Reusable Google Sign-In button component
- `src/components/GoogleSignOutButton.tsx` - Google Sign-Out button component
- `src/components/GoogleOAuthDemo.tsx` - Demo component showing the integration
- `src/components/UserInfo.tsx` - User profile display component
- `GOOGLE_OAUTH_SETUP.md` - This documentation file

### Modified Files
- `src/pages/Auth.tsx` - Added Google Sign-In buttons to both forms
- `index.html` - Added Google OAuth meta tag and script

## Usage

### For Users
1. Navigate to the `/auth` page
2. Choose either "Sign In" or "Sign Up" tab
3. Click the "Continue with Google" button
4. Complete Google authentication
5. Get redirected to the home page upon success

### Testing the Integration
You can test the Google OAuth integration using several components:

#### 1. Google OAuth Demo Component
```tsx
import GoogleOAuthDemo from "@/components/GoogleOAuthDemo";

// Add this to any page to test the Google OAuth flow
<GoogleOAuthDemo />
```

#### 2. User Info Component
```tsx
import UserInfo from "@/components/UserInfo";

// Display current user information and authentication status
<UserInfo />
```

These components show:
- Current sign-in status
- User profile information
- Authentication type (Google vs Supabase)
- Sign-in and sign-out functionality

### For Developers
The Google Sign-In and Sign-Out buttons can be reused in other components:

```tsx
import GoogleSignInButton from "@/components/GoogleSignInButton";
import GoogleSignOutButton from "@/components/GoogleSignOutButton";

// Sign In Button
<GoogleSignInButton 
  variant="outline"
  onSuccess={() => console.log('Google sign-in successful')}
  onError={(error) => console.error('Google sign-in failed:', error)}
/>

// Sign Out Button
<GoogleSignOutButton 
  variant="destructive"
  onSuccess={() => console.log('Google sign-out successful')}
  onError={(error) => console.error('Google sign-out failed:', error)}
/>
```

## Security Considerations

- Client secret is included in the configuration but should not be exposed in production
- OAuth tokens are handled securely through Google's official libraries
- User data is validated before processing
- Error handling prevents sensitive information leakage

## Troubleshooting

### Common Issues

1. **"Google OAuth not initialized"**
   - Check if the Google script is loading properly
   - Verify the client ID is correct
   - Check browser console for script loading errors

2. **"Failed to fetch user info"**
   - Verify OAuth scopes are properly configured
   - Check if the access token is valid
   - Ensure Google APIs are enabled in the Google Cloud Console

3. **Supabase integration issues**
   - Verify Supabase configuration
   - Check if user creation and authentication are working properly
   - The app creates users with temporary passwords for Supabase integration

4. **Authentication state not updating after Google Sign-In**
   - Ensure Google Cloud Console redirect URIs match your development port
   - Check browser console for any JavaScript errors
   - Verify that localStorage is being updated with user data
   - The app now uses a centralized authentication system that handles both Google and Supabase users

### Development Tips

- Use browser developer tools to monitor network requests
- Check the Google Cloud Console for OAuth consent screen configuration
- Verify redirect URIs match exactly (including protocol and port)
- Test with different Google accounts to ensure proper scoping

## Production Deployment

Before deploying to production:

1. Update the OAuth configuration with production URLs
2. Remove or secure the client secret
3. Configure proper redirect URIs in Google Cloud Console
4. Set up proper error monitoring and logging
5. Test the OAuth flow in production environment
6. Consider implementing additional security measures like CSRF protection

## Support

For issues related to:
- Google OAuth: Check Google Cloud Console and OAuth documentation
- Supabase integration: Refer to Supabase Auth documentation
- React implementation: Check the component implementation and error logs
