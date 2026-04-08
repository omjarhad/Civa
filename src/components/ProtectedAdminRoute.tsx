import { Navigate } from "react-router-dom"
import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"

interface ProtectedAdminRouteProps {
  children: React.ReactNode
}

export function ProtectedAdminRoute({ children }: ProtectedAdminRouteProps) {
  const [isVerifying, setIsVerifying] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const verifyAdmin = async () => {
      const adminToken = localStorage.getItem('admin_token')
      const isAdminFlag = localStorage.getItem('is_admin')

      if (!adminToken || isAdminFlag !== 'true') {
        setIsVerifying(false)
        return
      }

      try {
        // Verify admin token with backend
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/admin/verify`, {
          headers: {
            'Authorization': `Bearer ${adminToken}`,
          },
        })

        if (response.ok) {
          setIsAdmin(true)
        } else {
          // Token invalid, clear admin session
          localStorage.removeItem('admin_token')
          localStorage.removeItem('admin_email')
          localStorage.removeItem('is_admin')
        }
      } catch (error) {
        console.error('Admin verification failed:', error)
      } finally {
        setIsVerifying(false)
      }
    }

    verifyAdmin()
  }, [])

  if (isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
      </div>
    )
  }

  if (!isAdmin) {
    return <Navigate to="/admin" replace />
  }

  return <>{children}</>
}
