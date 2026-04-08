export const GOOGLE_OAUTH_CONFIG = {
  client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
  project_id: import.meta.env.VITE_GOOGLE_PROJECT_ID,
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_secret: import.meta.env.VITE_GOOGLE_CLIENT_SECRET,
  redirect_uris: [import.meta.env.VITE_APP_URL || "http://localhost:8081"],
  javascript_origins: [import.meta.env.VITE_APP_URL || "http://localhost:8081"]
};

// Google OAuth scopes
export const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/userinfo.profile',
  'https://www.googleapis.com/auth/userinfo.email'
];

// Initialize Google OAuth
export const initializeGoogleOAuth = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (window.google && window.google.accounts && window.google.accounts.oauth2) {
      console.log('Google OAuth already initialized');
      resolve();
      return;
    }

    // Check if script is already loading or loaded
    const existingScript = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
    if (existingScript) {
      console.log('Google OAuth script already exists, waiting for initialization...');
      // Wait for script to load with timeout
      let attempts = 0;
      const maxAttempts = 100; // 10 seconds
      const checkLoaded = setInterval(() => {
        attempts++;
        if (window.google && window.google.accounts && window.google.accounts.oauth2) {
          clearInterval(checkLoaded);
          console.log('Google OAuth initialized successfully');
          resolve();
        } else if (attempts >= maxAttempts) {
          clearInterval(checkLoaded);
          reject(new Error('Timeout waiting for Google OAuth to load. Please refresh the page and try again.'));
        }
      }, 100);
      return;
    }

    console.log('Loading Google OAuth script...');
    // Load Google Identity Services script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      console.log('Google OAuth script loaded successfully');
      // Give it more time to initialize
      let attempts = 0;
      const maxAttempts = 50; // 5 seconds
      const checkInitialized = setInterval(() => {
        attempts++;
        if (window.google && window.google.accounts && window.google.accounts.oauth2) {
          clearInterval(checkInitialized);
          console.log('Google OAuth API fully initialized');
          resolve();
        } else if (attempts >= maxAttempts) {
          clearInterval(checkInitialized);
          reject(new Error('Google OAuth API not available after script load. Please check your internet connection and try again.'));
        }
      }, 100);
    };
    
    script.onerror = (error) => {
      console.error('Failed to load Google OAuth script:', error);
      reject(new Error('Failed to load Google OAuth script. Please check your internet connection and try again.'));
    };
    
    document.head.appendChild(script);
  });
};

// Sign in with Google
export const signInWithGoogle = async (): Promise<{
  access_token: string;
  id_token: string;
  user: {
    id: string;
    email: string;
    name: string;
    picture: string;
  };
}> => {
  if (!window.google || !window.google.accounts) {
    throw new Error('Google OAuth not initialized');
  }

  return new Promise((resolve, reject) => {
    try {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_OAUTH_CONFIG.client_id,
        scope: GOOGLE_SCOPES.join(' '),
        callback: async (response) => {
          if (response.error) {
            reject(new Error(response.error));
            return;
          }

          try {
            // Get user info using the access token
            const userInfoResponse = await fetch(
              `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${response.access_token}`
            );
            
            if (!userInfoResponse.ok) {
              throw new Error('Failed to fetch user info');
            }

            const userInfo = await userInfoResponse.json();

            resolve({
              access_token: response.access_token,
              id_token: response.id_token || '',
              user: {
                id: userInfo.id,
                email: userInfo.email,
                name: userInfo.name,
                picture: userInfo.picture
              }
            });
          } catch (error) {
            reject(error);
          }
        }
      });

      client.requestAccessToken();
    } catch (error) {
      reject(error);
    }
  });
};

// Sign out from Google
export const signOutFromGoogle = async (): Promise<void> => {
  // Google Identity Services handles sign out automatically
  // when the user signs out from the app
};

// Check if user is signed in to Google
export const isSignedInToGoogle = (): boolean => {
  // This is handled by the OAuth flow
  return false;
};

// Get current Google user
export const getCurrentGoogleUser = () => {
  // This would require additional implementation to track the current user
  return null;
};

// Type declarations for global Google API
declare global {
  interface Window {
    google: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: {
              access_token: string;
              id_token?: string;
              error?: string;
            }) => void;
          }) => {
            requestAccessToken: () => void;
          };
        };
      };
    };
  }
}
