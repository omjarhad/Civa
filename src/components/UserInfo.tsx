import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { LogOut, User, Mail, Calendar } from 'lucide-react';
import GoogleSignOutButton from './GoogleSignOutButton';

export default function UserInfo() {
  const { user, loading, isGoogleUser, signOut } = useAuth();

  if (loading) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-6">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <CardTitle>Not Authenticated</CardTitle>
          <CardDescription>Please sign in to view your profile</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle>User Profile</CardTitle>
        <CardDescription>
          {isGoogleUser ? 'Google Account' : 'Supabase Account'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          {isGoogleUser && (user as any).picture && (
            <img
              src={(user as any).picture}
              alt={(user as any).name || 'User'}
              className="w-16 h-16 rounded-full mx-auto mb-3"
            />
          )}
          <h3 className="font-semibold text-lg">
            {isGoogleUser ? (user as any).name : user.email}
          </h3>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <Badge variant={isGoogleUser ? "default" : "secondary"} className="mt-2">
            {isGoogleUser ? "Google User" : "Supabase User"}
          </Badge>
        </div>
        
        <Separator />
        
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-sm">
            <User className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">User ID:</span>
            <Badge variant="secondary" className="font-mono text-xs">
              {user.id.substring(0, 8)}...
            </Badge>
          </div>
          
          <div className="flex items-center space-x-2 text-sm">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">Email:</span>
            <span className="font-medium">{user.email}</span>
          </div>
          
          {isGoogleUser && (user as any).signedInAt && (
            <div className="flex items-center space-x-2 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Signed in:</span>
              <span className="font-medium">
                {new Date((user as any).signedInAt).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>
        
        <div className="pt-4">
          <Button 
            variant="destructive" 
            className="w-full"
            onClick={signOut}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

