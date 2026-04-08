import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { X, CheckCircle2, XCircle, HelpCircle, ArrowLeft, ClipboardCheck, Calendar, FileCheck, TrendingUp } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useLocalStorage } from "@/hooks/useLocalStorage"

interface ChecklistItem {
  id: string
  item: string
  description?: string
  category: string
  status?: "yes" | "no" | "maybe" | null
}

interface ChecklistCard {
  id: string
  name: string
  isoStandard: string
  items: ChecklistItem[]
  createdAt: string | Date
}

const isoStandards = [
  { value: "ISO 9001", label: "ISO 9001 - Quality Management", color: "bg-blue-500", gradient: "from-blue-500 to-blue-600" },
  { value: "ISO 14001", label: "ISO 14001 - Environmental Management", color: "bg-green-500", gradient: "from-green-500 to-green-600" },
  { value: "ISO 27001", label: "ISO 27001 - Information Security", color: "bg-purple-500", gradient: "from-purple-500 to-purple-600" },
  { value: "ISO 45001", label: "ISO 45001 - Health & Safety", color: "bg-red-500", gradient: "from-red-500 to-red-600" },
  { value: "ISO 50001", label: "ISO 50001 - Energy Management", color: "bg-yellow-500", gradient: "from-yellow-500 to-yellow-600" },
  { value: "ISO 31000", label: "ISO 31000 - Risk Management", color: "bg-orange-500", gradient: "from-orange-500 to-orange-600" },
  { value: "ISO 22301", label: "ISO 22301 - Business Continuity", color: "bg-indigo-500", gradient: "from-indigo-500 to-indigo-600" },
  { value: "ISO 22000", label: "ISO 22000 - Food Safety", color: "bg-emerald-500", gradient: "from-emerald-500 to-emerald-600" }
]

export default function AuditDetail() {
  const { cardId } = useParams<{ cardId: string }>()
  const navigate = useNavigate()
  const { toast } = useToast()
  const [checklistCardsRaw, setChecklistCardsRaw] = useLocalStorage<ChecklistCard[]>("audit_checklist_cards", [])
  const [card, setCard] = useState<ChecklistCard | null>(null)

  // Ensure checklistCards is always an array with valid structure
  const checklistCards: ChecklistCard[] = Array.isArray(checklistCardsRaw) 
    ? checklistCardsRaw.filter(card => card && card.items && Array.isArray(card.items))
    : []

  useEffect(() => {
    if (cardId) {
      const foundCard = checklistCards.find(c => c.id === cardId)
      if (foundCard) {
        setCard(foundCard)
      } else {
        toast({
          title: "Card Not Found",
          description: "The requested checklist card could not be found.",
          variant: "destructive"
        })
        navigate("/audit")
      }
    }
  }, [cardId, checklistCards, navigate, toast])

  // Update card in localStorage
  const updateCard = (updatedCard: ChecklistCard) => {
    const updated = checklistCards.map(c => 
      c.id === updatedCard.id ? updatedCard : c
    )
    setChecklistCardsRaw(updated)
    setCard(updatedCard)
  }

  // Remove an item from the card
  const removeChecklistItem = (itemId: string) => {
    if (!card) return
    
    const updatedCard = {
      ...card,
      items: card.items.filter(item => item.id !== itemId)
    }
    
    updateCard(updatedCard)
    
    toast({
      title: "Item Removed",
      description: "Checklist item removed from card",
    })
  }

  // Set status for an item
  const setChecklistItemStatus = (itemId: string, status: "yes" | "no" | "maybe" | null) => {
    if (!card) return
    
    const updatedCard = {
      ...card,
      items: card.items.map(item => 
        item.id === itemId ? { ...item, status: item.status === status ? null : status } : item
      )
    }
    
    updateCard(updatedCard)
  }

  if (!card) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <ClipboardCheck className="w-12 h-12 mx-auto mb-4 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">Loading checklist...</p>
        </div>
      </div>
    )
  }

  const isoStandard = isoStandards.find(iso => iso.value === card.isoStandard)
  const gradientClass = isoStandard?.gradient || "from-blue-500 to-blue-600"
  const completedCount = card.items.filter(item => item.status === "yes").length
  const completionPercentage = card.items.length > 0 
    ? Math.round((completedCount / card.items.length) * 100) 
    : 0

  return (
    <div className="space-y-6">
      {/* Back Button and Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/audit")}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Audit Buddy
        </Button>
      </div>

      {/* Card Header with Gradient */}
      <Card className="shadow-lg overflow-hidden border-0">
        <div className={`bg-gradient-to-r ${gradientClass} p-6 text-white`}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  {card.items.length} items
                </Badge>
              </div>
              <h1 className="text-2xl font-bold mb-1">{card.isoStandard}</h1>
              <p className="text-white/90">{card.name}</p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/90">Progress</span>
              <span className="font-semibold">{completionPercentage}%</span>
            </div>
            <div className="h-3 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white rounded-full transition-all duration-300"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card Stats */}
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Created</p>
                <p className="font-medium">{new Date(card.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="font-medium">{completedCount} of {card.items.length}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <FileCheck className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="font-medium">{card.items.length - completedCount}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Checklist Items List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5" />
          Checklist Items
        </h2>
        
        {card.items.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <ClipboardCheck className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-medium mb-2">No Items</h3>
              <p className="text-sm text-muted-foreground">
                This checklist card has no items.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {card.items.map((item, index) => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="outline" className="text-xs">{item.category}</Badge>
                        <span className="text-xs text-muted-foreground">#{index + 1}</span>
                        {item.status && (
                          <Badge 
                            variant={item.status === "yes" ? "default" : item.status === "no" ? "destructive" : "secondary"}
                            className={`text-xs ${
                              item.status === "yes" ? "bg-green-600" : 
                              item.status === "no" ? "bg-red-600" : 
                              "bg-yellow-600"
                            }`}
                          >
                            {item.status === "yes" ? "Yes" : item.status === "no" ? "No" : "Maybe"}
                          </Badge>
                        )}
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{item.item}</h3>
                      {item.description && (
                        <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 flex-shrink-0"
                      onClick={() => removeChecklistItem(item.id)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-4">
                    <Button
                      variant={item.status === "yes" ? "default" : "outline"}
                      size="sm"
                      className={`flex-1 ${
                        item.status === "yes" 
                          ? "bg-green-600 hover:bg-green-700 text-white" 
                          : "hover:bg-green-50"
                      }`}
                      onClick={() => setChecklistItemStatus(item.id, "yes")}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Yes
                    </Button>
                    <Button
                      variant={item.status === "no" ? "default" : "outline"}
                      size="sm"
                      className={`flex-1 ${
                        item.status === "no" 
                          ? "bg-red-600 hover:bg-red-700 text-white" 
                          : "hover:bg-red-50"
                      }`}
                      onClick={() => setChecklistItemStatus(item.id, "no")}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      No
                    </Button>
                    <Button
                      variant={item.status === "maybe" ? "default" : "outline"}
                      size="sm"
                      className={`flex-1 ${
                        item.status === "maybe" 
                          ? "bg-yellow-600 hover:bg-yellow-700 text-white" 
                          : "hover:bg-yellow-50"
                      }`}
                      onClick={() => setChecklistItemStatus(item.id, "maybe")}
                    >
                      <HelpCircle className="w-4 h-4 mr-2" />
                      Maybe
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

