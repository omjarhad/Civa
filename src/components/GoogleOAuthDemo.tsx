import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import GoogleSignInButton from './GoogleSignInButton';
import GoogleSignOutButton from './GoogleSignOutButton';

interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture: string;
  access_token: string;
  id_token: string;
}

export default function GoogleOAuthDemo() {
  const [googleUser, setGoogleUser] = useState<GoogleUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already signed in
    const storedUser = localStorage.getItem('googleUser');
    if (storedUser) {
      try {
        setGoogleUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('googleUser');
      }
    }
    setIsLoading(false);
  }, []);

  const handleSignInSuccess = () => {
    // Refresh user data
    const storedUser = localStorage.getItem('googleUser');
    if (storedUser) {
      try {
        setGoogleUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to parse stored user:', error);
      }
    }
  };

  const handleSignOutSuccess = () => {
    setGoogleUser(null);
  };

  if (isLoading) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-6">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle>Google OAuth Demo</CardTitle>
        <CardDescription>
          Test the Google Sign-In integration
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {googleUser ? (
          <div className="space-y-4">
            <div className="text-center">
              <img
                src={googleUser.picture}
                alt={googleUser.name}
                className="w-16 h-16 rounded-full mx-auto mb-3"
              />
              <h3 className="font-semibold text-lg">{googleUser.name}</h3>
              <p className="text-sm text-muted-foreground">{googleUser.email}</p>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">User ID:</span>
                <Badge variant="secondary" className="font-mono text-xs">
                  {googleUser.id.substring(0, 8)}...
                </Badge>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Access Token:</span>
                <Badge variant="outline" className="font-mono text-xs">
                  {googleUser.access_token.substring(0, 8)}...
                </Badge>
              </div>
            </div>
            
            <GoogleSignOutButton 
              variant="destructive" 
              className="w-full"
              onSuccess={handleSignOutSuccess}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center text-muted-foreground">
              <p>You are not signed in with Google.</p>
              <p className="text-sm">Click the button below to sign in.</p>
            </div>
            
            <GoogleSignInButton 
              variant="outline"
              className="w-full"
              onSuccess={handleSignInSuccess}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

