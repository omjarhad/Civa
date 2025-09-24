import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { signOutFromGoogle } from '@/lib/google-oauth';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface GoogleSignOutButtonProps {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export default function GoogleSignOutButton({
  variant = 'outline',
  size = 'default',
  className = '',
  onSuccess,
  onError
}: GoogleSignOutButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleGoogleSignOut = async () => {
    setIsLoading(true);
    try {
      // Sign out from Google
      await signOutFromGoogle();
      
      // Use the centralized signOut function from useAuth
      await signOut();
      
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out.",
      });

      onSuccess?.();
      navigate("/auth");
    } catch (error: any) {
      console.error('Google sign-out error:', error);
      
      const errorMessage = error.message || 'Failed to sign out';
      toast({
        title: "Sign-Out Failed",
        description: errorMessage,
        variant: "destructive"
      });

      onError?.(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={handleGoogleSignOut}
      disabled={isLoading}
    >
      {isLoading ? (
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
          <span>Signing out...</span>
        </div>
      ) : (
        <div className="flex items-center space-x-2">
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </div>
      )}
    </Button>
  );
}
