import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useSubscription } from "@/hooks/useSubscription"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Lock, CreditCard } from "lucide-react"

export function SubscriptionRequiredModal() {
  const { isExpired, loading } = useSubscription()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && isExpired) {
      setOpen(true)
    }
  }, [isExpired, loading])

  const handleSubscribe = () => {
    setOpen(false)
    navigate('/subscription')
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <Lock className="w-6 h-6 text-red-600" />
          </div>
          <DialogTitle className="text-center">Trial Expired</DialogTitle>
          <DialogDescription className="text-center">
            Your 14-day free trial has ended. Subscribe now to continue using CIVA's AI-powered agents.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="font-medium mb-2">What you'll get:</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Access to all 5 AI agents
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Unlimited document generation
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Priority support
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                Regular updates & new features
              </li>
            </ul>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-col gap-2">
          <Button onClick={handleSubscribe} className="w-full">
            <CreditCard className="w-4 h-4 mr-2" />
            View Subscription Plans
          </Button>
          <Button variant="outline" onClick={() => setOpen(false)} className="w-full">
            Maybe Later
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
