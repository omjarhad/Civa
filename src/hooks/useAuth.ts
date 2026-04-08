import { useState, useEffect } from "react"

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface User {
  id: string
  email: string
  role: string
  status: string
  email_verified: boolean
  allowed_agents?: string[]
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for existing token and user in localStorage
    const token = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    
    if (token && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        setUser(parsedUser)
      } catch (error) {
        console.error('Error parsing stored user:', error)
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }
    }
    
    setLoading(false)
  }, [])

  const signOut = async () => {
    try {
      // Call backend signout endpoint
      await fetch(`${API_URL}/api/auth/signout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
    } catch (error) {
      console.error('Error signing out:', error)
    } finally {
      // Clear local storage
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setUser(null)
      // Redirect to auth page
      window.location.href = '/auth'
    }
  }

  return {
    user,
    session: user ? { user } : null, // For backward compatibility
    loading,
    signOut,
    isGoogleUser: false // No longer using Google OAuth
  }
}
