import { Navigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { useSubscription } from "@/hooks/useSubscription"
import { useToast } from "@/hooks/use-toast"
import { useEffect, useState } from "react"

interface ProtectedAgentRouteProps {
  children: React.ReactNode
  requiredAgent: string
}

export function ProtectedAgentRoute({ children, requiredAgent }: ProtectedAgentRouteProps) {
  const { user, loading } = useAuth()
  const { isExpired, loading: subLoading } = useSubscription()
  const { toast } = useToast()
  const [hasShownToast, setHasShownToast] = useState(false)

  useEffect(() => {
    if (!loading && !subLoading && user && !hasShownToast) {
      const allowedAgents = user.allowed_agents || []
      const isSuperAdmin = user.role === 'super_admin'
      
      if (!isSuperAdmin && !allowedAgents.includes(requiredAgent)) {
        toast({
          title: "Access Denied",
          description: "You don't have permission to access this agent.",
          variant: "destructive",
        })
        setHasShownToast(true)
      }
      
      if (isExpired && !isSuperAdmin) {
        toast({
          title: "Subscription Required",
          description: "Your trial has expired. Please subscribe to continue.",
          variant: "destructive",
        })
        setHasShownToast(true)
      }
    }
  }, [user, loading, subLoading, requiredAgent, isExpired, hasShownToast, toast])

  if (loading || subLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth" replace />
  }

  // Super admins have access to everything
  if (user.role === 'super_admin') {
    return <>{children}</>
  }

  // Check if trial expired - redirect to subscription page
  if (isExpired) {
    return <Navigate to="/subscription" replace />
  }

  // Check if user has access to this agent
  const allowedAgents = user.allowed_agents || []
  if (!allowedAgents.includes(requiredAgent)) {
    // Redirect to first available agent or subscription page
    const firstAgent = allowedAgents[0]
    if (firstAgent) {
      const agentRoutes: Record<string, string> = {
        'iso_standards': '/iso-standard',
        'document_first': '/document-first',
        'audit_buddy': '/audit',
        'training': '/training',
        'vault': '/vault'
      }
      return <Navigate to={agentRoutes[firstAgent] || '/subscription'} replace />
    }
    return <Navigate to="/subscription" replace />
  }

  return <>{children}</>
}
