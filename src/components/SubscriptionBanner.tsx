import { useSubscription } from "@/hooks/useSubscription"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { AlertCircle, Clock, CreditCard } from "lucide-react"

export function SubscriptionBanner() {
  const { subscriptionStatus, isExpired, isTrial, daysLeft } = useSubscription()
  const navigate = useNavigate()

  if (!subscriptionStatus) return null

  // Show banner if trial is expiring soon (3 days or less) or expired
  const showBanner = (isTrial && daysLeft <= 3) || isExpired

  if (!showBanner) return null

  return (
    <div className={`${
      isExpired 
        ? 'bg-red-50 border-red-200' 
        : 'bg-yellow-50 border-yellow-200'
    } border-b px-4 py-3`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isExpired ? (
            <AlertCircle className="w-5 h-5 text-red-600" />
          ) : (
            <Clock className="w-5 h-5 text-yellow-600" />
          )}
          <div>
            <p className={`font-medium ${isExpired ? 'text-red-900' : 'text-yellow-900'}`}>
              {isExpired ? (
                'Your trial has expired'
              ) : (
                `Your trial expires in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}`
              )}
            </p>
            <p className={`text-sm ${isExpired ? 'text-red-700' : 'text-yellow-700'}`}>
              {isExpired ? (
                'Subscribe now to continue using CIVA agents'
              ) : (
                'Subscribe now to keep access to all features'
              )}
            </p>
          </div>
        </div>
        <Button
          onClick={() => navigate('/subscription')}
          className={isExpired ? 'bg-red-600 hover:bg-red-700' : 'bg-yellow-600 hover:bg-yellow-700'}
        >
          <CreditCard className="w-4 h-4 mr-2" />
          View Plans
        </Button>
      </div>
    </div>
  )
}
