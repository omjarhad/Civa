import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/hooks/useAuth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export function UserStatusChecker() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { user, signOut } = useAuth()

  useEffect(() => {
    const checkUserStatus = async () => {
      if (!user) return

      try {
        const token = localStorage.getItem('token')
        if (!token) return

        console.log('Checking user status...')

        // Check status with backend
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        })

        console.log('Status check response:', response.status)

        if (response.ok) {
          const userData = await response.json()

          // If user is suspended or inactive, log them out immediately
          if (userData.status === 'suspended') {
            console.log('User suspended, logging out...')
            await signOut()
            toast({
              title: "Account Suspended",
              description: "Your account has been suspended. Please contact support.",
              variant: "destructive",
            })
          } else if (userData.status === 'inactive') {
            console.log('User inactive, logging out...')
            await signOut()
            toast({
              title: "Account Inactive",
              description: "Your account is inactive. Please contact support.",
              variant: "destructive",
            })
          }
        } else if (response.status === 401) {
          // Token expired or invalid or force logged out
          const errorData = await response.json().catch(() => ({}))
          console.log('401 error:', errorData)
          
          await signOut()
          
          if (errorData.detail?.includes('invalidated')) {
            toast({
              title: "Session Expired",
              description: "Your permissions have been updated. Please login again.",
              variant: "destructive",
            })
          }
        }
      } catch (error) {
        console.error('Error checking user status:', error)
      }
    }

    // Check immediately on mount
    checkUserStatus()

    // Check every 3 seconds for faster response
    const interval = setInterval(checkUserStatus, 3000)

    return () => clearInterval(interval)
  }, [user, navigate, toast, signOut])

  return null // This component doesn't render anything
}
