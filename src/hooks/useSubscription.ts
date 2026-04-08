import { useState, useEffect } from 'react'
import { useAuth } from './useAuth'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface SubscriptionStatus {
  status: string
  valid: boolean
  is_trial: boolean
  days_left?: number
  trial_ends_at?: string
  subscription_plan?: string[]
  subscription_price?: number
  reason?: string
}

export function useSubscription() {
  const { user } = useAuth()
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkSubscription = async () => {
      if (!user) {
        setLoading(false)
        return
      }

      try {
        const token = localStorage.getItem('token')
        if (!token) {
          setLoading(false)
          return
        }

        const response = await fetch(`${API_URL}/api/subscription/status`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        })

        if (response.ok) {
          const data = await response.json()
          setSubscriptionStatus(data)
        }
      } catch (error) {
        console.error('Error checking subscription:', error)
      } finally {
        setLoading(false)
      }
    }

    checkSubscription()
  }, [user])

  return {
    subscriptionStatus,
    loading,
    isExpired: subscriptionStatus?.status === 'expired',
    isTrial: subscriptionStatus?.is_trial || false,
    daysLeft: subscriptionStatus?.days_left || 0,
    isActive: subscriptionStatus?.status === 'active',
  }
}
