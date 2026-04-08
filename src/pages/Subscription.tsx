import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { useSubscription } from "@/hooks/useSubscription"
import { useToast } from "@/hooks/use-toast"
import { Check, CreditCard, Loader2 } from "lucide-react"

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const agents = [
  { id: "iso_standards", name: "ISO Standards", icon: "📋", price: 29.99 },
  { id: "document_first", name: "Document First", icon: "📄", price: 39.99 },
  { id: "audit_buddy", name: "Audit Buddy", icon: "✅", price: 34.99 },
  { id: "training", name: "Training", icon: "🎓", price: 24.99 },
  { id: "vault", name: "Vault", icon: "🔐", price: 44.99 }
]

export default function Subscription() {
  const { subscriptionStatus, daysLeft, isTrial, isActive } = useSubscription()
  const { toast } = useToast()
  const [selectedAgents, setSelectedAgents] = useState<string[]>([])
  const [pricing, setPricing] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  // Pre-select current subscription agents
  useEffect(() => {
    if (subscriptionStatus?.subscription_plan) {
      setSelectedAgents(subscriptionStatus.subscription_plan)
    }
  }, [subscriptionStatus])

  useEffect(() => {
    calculatePrice()
  }, [selectedAgents])

  const calculatePrice = async () => {
    if (selectedAgents.length === 0) {
      setPricing(null)
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_URL}/api/subscription/calculate-price`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ agent_ids: selectedAgents })
      })

      if (response.ok) {
        const data = await response.json()
        setPricing(data)
      }
    } catch (error) {
      console.error('Error calculating price:', error)
    }
  }

  const handleSubscribe = async () => {
    if (selectedAgents.length === 0) {
      toast({
        title: "No agents selected",
        description: "Please select at least one agent to subscribe",
        variant: "destructive"
      })
      return
    }

    setLoading(true)

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`${API_URL}/api/subscription/subscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          agent_ids: selectedAgents,
          payment_method: "card"
        })
      })

      if (response.ok) {
        const isUpgrade = isActive && subscriptionStatus?.subscription_plan
        
        toast({
          title: isUpgrade ? "Subscription Updated!" : "Subscription Activated!",
          description: isUpgrade 
            ? "Your subscription has been updated successfully" 
            : "Your subscription has been activated successfully",
        })
        
        // Clear localStorage and force re-login to get updated permissions
        localStorage.removeItem('user')
        
        // Reload page to update subscription status
        setTimeout(() => window.location.href = '/auth', 1500)
      } else {
        throw new Error('Subscription failed')
      }
    } catch (error) {
      toast({
        title: "Subscription Failed",
        description: "Please try again or contact support",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">
          {isActive ? 'Manage Your Subscription' : 'Choose Your Plan'}
        </h1>
        <p className="text-xl text-muted-foreground">
          {isActive 
            ? 'Add or remove agents from your subscription' 
            : 'Select the AI agents you need. Pay only for what you use.'}
        </p>
        {isTrial && (
          <Badge className="bg-blue-100 text-blue-800 text-lg px-4 py-2">
            {daysLeft} days left in trial
          </Badge>
        )}
        {isActive && subscriptionStatus?.subscription_price && (
          <Badge className="bg-green-100 text-green-800 text-lg px-4 py-2">
            Current: ${subscriptionStatus.subscription_price}/month
          </Badge>
        )}
      </div>

      {/* Agent Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select AI Agents</CardTitle>
          <CardDescription>
            {isActive 
              ? 'Add or remove agents from your subscription. Changes will take effect immediately.' 
              : 'Choose which agents you want to include in your subscription'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent) => (
              <Card
                key={agent.id}
                className={`cursor-pointer transition-all ${
                  selectedAgents.includes(agent.id)
                    ? 'border-primary bg-primary/5'
                    : 'hover:border-primary/50'
                }`}
                onClick={() => {
                  if (selectedAgents.includes(agent.id)) {
                    setSelectedAgents(selectedAgents.filter(id => id !== agent.id))
                  } else {
                    setSelectedAgents([...selectedAgents, agent.id])
                  }
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{agent.icon}</span>
                      <div>
                        <h3 className="font-semibold">{agent.name}</h3>
                        <p className="text-2xl font-bold text-primary">
                          ${agent.price}
                          <span className="text-sm text-muted-foreground">/mo</span>
                        </p>
                      </div>
                    </div>
                    <Checkbox
                      checked={selectedAgents.includes(agent.id)}
                      onCheckedChange={() => {}}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pricing Summary */}
      {pricing && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle>Pricing Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-lg">
              <span>Subtotal ({selectedAgents.length} agents)</span>
              <span>${pricing.subtotal}</span>
            </div>
            {pricing.discount > 0 && (
              <div className="flex justify-between text-lg text-green-600">
                <span>Bundle Discount ({pricing.discount_percent}%)</span>
                <span>-${pricing.discount}</span>
              </div>
            )}
            <div className="border-t pt-4 flex justify-between text-2xl font-bold">
              <span>Total</span>
              <span className="text-primary">${pricing.total}/month</span>
            </div>
            <Button
              onClick={handleSubscribe}
              disabled={loading}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : isActive ? (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Update Subscription
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Subscribe Now
                </>
              )}
            </Button>
            <p className="text-sm text-center text-muted-foreground">
              Note: This is a demo. No actual payment will be processed.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Features */}
      <Card>
        <CardHeader>
          <CardTitle>What's Included</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              "Unlimited document generation",
              "24/7 AI agent access",
              "Priority support",
              "Regular updates",
              "Data security & privacy",
              "Cancel anytime"
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-2">
                <Check className="w-5 h-5 text-green-600" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
