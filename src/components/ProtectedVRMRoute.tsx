import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"

export function ProtectedVRMRoute({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)

  useEffect(() => {
    const token = localStorage.getItem('vrm_token')
    const user = localStorage.getItem('vrm_user')
    
    if (token && user) {
      try {
        const userData = JSON.parse(user)
        if (userData.role === 'vrm') {
          setIsAuthenticated(true)
          return
        }
      } catch (error) {
        console.error('Error parsing VRM user:', error)
      }
    }
    
    setIsAuthenticated(false)
  }, [])

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/vrm" replace />
  }

  return <>{children}</>
}
