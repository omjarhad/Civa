import { useState, useMemo, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { X, Loader2, ClipboardCheck, CheckCircle2, XCircle, HelpCircle, Brain, Plus, CheckSquare, Square, Calendar, FileCheck, TrendingUp, Download, ChevronDown, Check, Clock } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { useLocalStorage } from "@/hooks/useLocalStorage"
import { useLoadingMessage } from "@/hooks/useLoadingMessage"
import { aiDocumentGenerator } from "@/services/aiDocumentGenerator"
import { allStandards } from "@/pages/ISOStandard"
import * as XLSX from "xlsx"
import { cn } from "@/lib/utils"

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
  createdAt: string | Date  // Allow string for localStorage serialization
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

export default function Audit() {
  const { toast } = useToast()
  const navigate = useNavigate()

  // Audit Checklist states
  const [selectedISO, setSelectedISO] = useState<string>("")
  const [otherISOOpen, setOtherISOOpen] = useState(false)
  const [otherISOSearch, setOtherISOSearch] = useState("")
  const [selectedOtherISO, setSelectedOtherISO] = useState<string>("")
  // Generated items (shown for selection)
  const [generatedChecklistItems, setGeneratedChecklistItems] = useState<ChecklistItem[]>([])
  // Selected item IDs for adding to card
  const [selectedChecklistIds, setSelectedChecklistIds] = useState<Set<string>>(new Set())
  // Multiple cards - each card contains selected items
  const [checklistCardsRaw, setChecklistCardsRaw] = useLocalStorage<ChecklistCard[]>("audit_checklist_cards", [])
  const [isGenerating, setIsGenerating] = useState(false)
  const [isLoadingApproved, setIsLoadingApproved] = useState(false)
  const [questionnaireStatus, setQuestionnaireStatus] = useState<{
    pending: any[]
    approved: any[]
    rejected: any[]
  }>({ pending: [], approved: [], rejected: [] })
  const [isLoadingStatus, setIsLoadingStatus] = useState(false)
  
  // Ensure checklistCards is always an array with valid structure
  const checklistCards: ChecklistCard[] = Array.isArray(checklistCardsRaw) 
    ? checklistCardsRaw.filter(card => card && card.items && Array.isArray(card.items))
    : []
  
  const setChecklistCards = (cards: ChecklistCard[] | ((prev: ChecklistCard[]) => ChecklistCard[])) => {
    if (typeof cards === 'function') {
      setChecklistCardsRaw(prev => {
        const safePrev = Array.isArray(prev) ? prev : []
        return cards(safePrev)
      })
    } else {
      setChecklistCardsRaw(Array.isArray(cards) ? cards : [])
    }
  }

  // Dynamic loading messages
  const loadingMessages = [
    "Thinking...",
    "Analyzing ISO requirements...",
    "Creating checklist items...",
    "Almost done! Just a few seconds left...",
    "Finalizing your checklist..."
  ]
  
  const { currentMessage, progress, reset, complete } = useLoadingMessage({
    messages: loadingMessages,
    interval: 2000,
    showProgress: true
  })

  // Get the actual ISO standard code to use for generation
  const getSelectedISOCode = (): string => {
    if (selectedISO === "other") {
      return selectedOtherISO || ""
    }
    return selectedISO
  }

  // Filter allStandards based on search query
  const filteredAllStandards = useMemo(() => {
    if (!otherISOSearch) return allStandards
    const searchLower = otherISOSearch.toLowerCase()
    return allStandards.filter(standard => 
      standard.code.toLowerCase().includes(searchLower) ||
      standard.title.toLowerCase().includes(searchLower) ||
      standard.description?.toLowerCase().includes(searchLower)
    )
  }, [otherISOSearch])

  // Generate checklist items (show for selection)
  const generateChecklist = async () => {
    const isoCode = getSelectedISOCode()
    if (!isoCode) {
      toast({
        title: "Please select an ISO standard",
        description: "Choose an ISO standard to generate checklist items",
        variant: "destructive"
      })
      return
    }

    setIsGenerating(true)
    reset() // Reset loading messages
    setSelectedChecklistIds(new Set()) // Clear previous selections
    
    try {
      // Generate checklist items using the backend API
      const { apiClient } = await import('@/services/api')
      const result = await apiClient.generateAuditChecklist({
        standard: isoCode,
        industry: undefined,
        scope: undefined
      })
      
      // Mark as almost complete
      complete()
      
      // Check if questionnaire needs VRM approval
      if (result.status === "pending") {
        toast({
          title: "Questionnaire Submitted for Review",
          description: "Your questionnaire has been sent to VRM for approval. You'll be able to use it once it's approved.",
          duration: 5000
        })
        
        // Reload status to show the new pending questionnaire
        loadQuestionnaireStatus()
        
        // Clear the form
        setGeneratedChecklistItems([])
        setSelectedISO("")
        setSelectedOtherISO("")
        return
      }
      
      // Transform to match ChecklistItem interface
      // Backend returns: clause, requirement, evidence
      const transformedItems: ChecklistItem[] = result.items.map((item: any, index: number) => ({
        id: item.id || `checklist-${Date.now()}-${index}`,
        item: `${item.clause}: ${item.requirement}`, // Combine clause and requirement
        description: item.evidence, // Use evidence as description
        category: isoCode,
        status: null
      }))

      // Store generated items for selection
      setGeneratedChecklistItems(transformedItems)
      
      toast({
        title: "Questions Generated",
        description: `Successfully generated ${transformedItems.length} checklist items. Select the ones you want to add to a card.`,
      })
    } catch (error: any) {
      console.error("Error generating checklist:", error)
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate checklist. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsGenerating(false)
    }
  }

  // Toggle selection of a checklist item
  const toggleChecklistSelection = (itemId: string) => {
    setSelectedChecklistIds(prev => {
      const newSet = new Set(prev)
      if (newSet.has(itemId)) {
        newSet.delete(itemId)
      } else {
        newSet.add(itemId)
      }
      return newSet
    })
  }

  // Select all items
  const selectAllItems = () => {
    if (selectedChecklistIds.size === generatedChecklistItems.length) {
      // Deselect all
      setSelectedChecklistIds(new Set())
    } else {
      // Select all
      setSelectedChecklistIds(new Set(generatedChecklistItems.map(item => item.id)))
    }
  }

  // Add selected items to a new card
  const addSelectedChecklistToCard = () => {
    if (selectedChecklistIds.size === 0) {
      toast({
        title: "No Items Selected",
        description: "Please select at least one item to add to a card",
        variant: "destructive"
      })
      return
    }

    const selectedItems = generatedChecklistItems.filter(item => selectedChecklistIds.has(item.id))
    
    // Create a new card with selected items
    const isoCode = getSelectedISOCode()
    const newCard: ChecklistCard = {
      id: `card-${Date.now()}`,
      name: `${isoCode} - ${new Date().toLocaleDateString()}`,
      isoStandard: isoCode,
      items: selectedItems,
      createdAt: new Date().toISOString()  // Store as ISO string for localStorage
    }

    // Add new card to the list
    setChecklistCards(prev => [...prev, newCard])
    
    // Clear the screen: remove generated questions and selections
    setGeneratedChecklistItems([])
    setSelectedChecklistIds(new Set())
    
    toast({
      title: "Card Created",
      description: `Successfully created a new card with ${selectedItems.length} items. Click the card to view questions.`,
    })
  }

  // Navigate to card detail page
  const openCardDetail = (cardId: string) => {
    navigate(`/audit/${cardId}`)
  }

  // Remove a specific card
  const removeChecklistCard = (cardId: string) => {
    const updated = checklistCards.filter(card => card.id !== cardId)
    setChecklistCards(updated)
    
    toast({
      title: "Card Removed",
      description: "Checklist card has been removed",
    })
  }

  // Remove an item from a specific card
  const removeChecklistItem = (cardId: string, itemId: string) => {
    const updated = checklistCards.map(card => 
      card.id === cardId 
        ? { ...card, items: card.items.filter(item => item.id !== itemId) }
        : card
    )
    setChecklistCards(updated)
    
    toast({
      title: "Item Removed",
      description: "Checklist item removed from card",
    })
  }

  // Set status for an item in a specific card
  const setChecklistItemStatus = (cardId: string, itemId: string, status: "yes" | "no" | "maybe" | null) => {
    const updated = checklistCards.map(card => 
      card.id === cardId
        ? {
            ...card,
            items: card.items.map(item => 
              item.id === itemId ? { ...item, status: item.status === status ? null : status } : item
            )
          }
        : card
    )
    setChecklistCards(updated)
  }

  // Get total items across all cards - with safety checks
  const totalItems = (checklistCards || []).reduce((sum, card) => {
    return sum + (card?.items?.length || 0)
  }, 0)

  // Load approved questionnaires from backend
  const loadApprovedQuestionnaires = async () => {
    setIsLoadingApproved(true)
    try {
      const { apiClient } = await import('@/services/api')
      const token = localStorage.getItem('token')
      
      if (!token) {
        toast({
          title: "Authentication Required",
          description: "Please log in to load your questionnaires",
          variant: "destructive"
        })
        return
      }

      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/audit/my-questionnaires`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to load questionnaires')
      }

      const data = await response.json()
      const questionnaires = data.questionnaires || []

      if (questionnaires.length === 0) {
        toast({
          title: "No Approved Questionnaires",
          description: "You don't have any approved questionnaires yet. Generate one and wait for VRM approval.",
        })
        return
      }

      // Convert questionnaires to cards
      const newCards: ChecklistCard[] = questionnaires.map((q: any) => ({
        id: q.id,
        name: q.title,
        isoStandard: q.standard,
        items: q.questions.map((question: any) => ({
          id: question.id,
          item: `${question.clause}: ${question.requirement}`,
          description: question.evidence,
          category: q.standard,
          status: null
        })),
        createdAt: q.created_at
      }))

      // Merge with existing cards (avoid duplicates)
      const existingIds = new Set(checklistCards.map(c => c.id))
      const uniqueNewCards = newCards.filter(c => !existingIds.has(c.id))

      if (uniqueNewCards.length > 0) {
        setChecklistCards([...checklistCards, ...uniqueNewCards])
        toast({
          title: "Questionnaires Loaded",
          description: `Successfully loaded ${uniqueNewCards.length} approved questionnaire(s)`,
        })
      } else {
        toast({
          title: "Already Loaded",
          description: "All approved questionnaires are already in your cards",
        })
      }

    } catch (error: any) {
      console.error("Error loading questionnaires:", error)
      toast({
        title: "Failed to Load",
        description: error.message || "Failed to load approved questionnaires",
        variant: "destructive"
      })
    } finally {
      setIsLoadingApproved(false)
    }
  }

  // Load questionnaire status (pending, approved, rejected)
  const loadQuestionnaireStatus = async () => {
    setIsLoadingStatus(true)
    try {
      const token = localStorage.getItem('token')
      
      if (!token) {
        return
      }

      // Fetch all questionnaires (we'll need a new endpoint for this)
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/audit/my-questionnaires-all`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        const questionnaires = data.questionnaires || []
        
        setQuestionnaireStatus({
          pending: questionnaires.filter((q: any) => q.status === 'pending'),
          approved: questionnaires.filter((q: any) => q.status === 'approved'),
          rejected: questionnaires.filter((q: any) => q.status === 'rejected')
        })
      }
    } catch (error) {
      console.error("Error loading status:", error)
    } finally {
      setIsLoadingStatus(false)
    }
  }

  // Load status on component mount
  useEffect(() => {
    loadQuestionnaireStatus()
  }, [])

  // Export checklist to Excel
  const exportToExcel = () => {
    if (checklistCards.length === 0) {
      toast({
        title: "No Cards to Export",
        description: "Please create at least one checklist card before exporting",
        variant: "destructive"
      })
      return
    }

    try {
      // Prepare data for Excel export
      const excelData: any[] = []

      checklistCards.forEach((card, cardIndex) => {
        // Add card header row
        excelData.push({
          "Card": `Card ${cardIndex + 1}: ${card.name}`,
          "ISO Standard": card.isoStandard,
          "Created Date": new Date(card.createdAt).toLocaleDateString(),
          "Total Items": card.items.length,
          "Status": "",
          "Question": "",
          "Description": ""
        })

        // Add items for this card
        card.items.forEach((item, itemIndex) => {
          const statusText = item.status === "yes" ? "Yes" : item.status === "no" ? "No" : item.status === "maybe" ? "Maybe" : "Not Answered"
          
          excelData.push({
            "Card": "",
            "ISO Standard": "",
            "Created Date": "",
            "Total Items": "",
            "Status": statusText,
            "Question": `${itemIndex + 1}. ${item.item}`,
            "Description": item.description || ""
          })
        })

        // Add empty row between cards
        if (cardIndex < checklistCards.length - 1) {
          excelData.push({
            "Card": "",
            "ISO Standard": "",
            "Created Date": "",
            "Total Items": "",
            "Status": "",
            "Question": "",
            "Description": ""
          })
        }
      })

      // Create workbook and worksheet
      const worksheet = XLSX.utils.json_to_sheet(excelData)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, "Audit Checklist")

      // Set column widths
      const columnWidths = [
        { wch: 25 }, // Card
        { wch: 20 }, // ISO Standard
        { wch: 15 }, // Created Date
        { wch: 12 }, // Total Items
        { wch: 15 }, // Status
        { wch: 50 }, // Question
        { wch: 60 }  // Description
      ]
      worksheet['!cols'] = columnWidths

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().split('T')[0]
      const filename = `Audit_Checklist_${timestamp}.xlsx`

      // Export to file
      XLSX.writeFile(workbook, filename)

      toast({
        title: "Export Successful",
        description: `Successfully exported ${checklistCards.length} card(s) to Excel`,
      })
    } catch (error: any) {
      console.error("Error exporting to Excel:", error)
      toast({
        title: "Export Failed",
        description: error.message || "Failed to export checklist. Please try again.",
        variant: "destructive"
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Generator Card */}
      <Card className="shadow-medium">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5" />
            Generate Audit Checklist
          </CardTitle>
          <CardDescription>
            Select an ISO standard and generate audit checklist items for your preparation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Select 
              value={selectedISO} 
              onValueChange={(value) => {
                setSelectedISO(value)
                if (value !== "other") {
                  setSelectedOtherISO("")
                  setOtherISOSearch("")
                }
              }} 
              disabled={isGenerating}
            >
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Select ISO Standard" />
              </SelectTrigger>
              <SelectContent>
                {isoStandards.map((iso) => (
                  <SelectItem key={iso.value} value={iso.value}>
                    {iso.label}
                  </SelectItem>
                ))}
                <SelectItem value="other">Other ISO Standard</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={generateChecklist}
              disabled={!getSelectedISOCode() || isGenerating}
              className="flex items-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {currentMessage}
                </>
              ) : (
                <>
                  <ClipboardCheck className="w-4 h-4" />
                  Generate Checklist
                </>
              )}
            </Button>
          </div>
          
          {/* Other ISO Standard Search */}
          {selectedISO === "other" && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Search for ISO Standard</label>
              <Popover open={otherISOOpen} onOpenChange={setOtherISOOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={otherISOOpen}
                    className="w-full justify-between"
                    disabled={isGenerating}
                  >
                    {selectedOtherISO
                      ? allStandards.find((standard) => standard.code === selectedOtherISO)?.code || selectedOtherISO
                      : "Search and select ISO Standard..."}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0" align="start">
                  <Command>
                    <CommandInput 
                      placeholder="Search ISO standards..." 
                      value={otherISOSearch}
                      onValueChange={setOtherISOSearch}
                    />
                    <CommandList>
                      <CommandEmpty>No ISO standard found.</CommandEmpty>
                      <CommandGroup>
                        {filteredAllStandards.map((standard) => (
                          <CommandItem
                            key={standard.code}
                            value={standard.code}
                            onSelect={() => {
                              setSelectedOtherISO(standard.code)
                              setOtherISOOpen(false)
                              setOtherISOSearch("")
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedOtherISO === standard.code ? "opacity-100" : "opacity-0"
                              )}
                            />
                            <div className="flex flex-col">
                              <span className="font-medium">{standard.code}</span>
                              <span className="text-xs text-muted-foreground">{standard.title}</span>
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {selectedOtherISO && (
                <p className="text-xs text-muted-foreground">
                  Selected: {allStandards.find((s) => s.code === selectedOtherISO)?.title}
                </p>
              )}
            </div>
          )}
          
          {/* Loading Progress */}
          {isGenerating && (
            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Brain className="w-4 h-4 animate-pulse" />
                <span>{currentMessage}</span>
              </div>
              <Progress value={progress || 0} className="h-2" />
              <p className="text-xs text-muted-foreground text-center">
                {(progress || 0) < 50 ? "Analyzing requirements..." : (progress || 0) < 80 ? "Creating checklist items..." : "Almost done! Just a few seconds left..."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Questionnaire Status Section */}
      {(questionnaireStatus.pending.length > 0 || questionnaireStatus.approved.length > 0 || questionnaireStatus.rejected.length > 0) && (
        <Card className="shadow-medium">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FileCheck className="w-5 h-5" />
                  My Questionnaires Status
                </CardTitle>
                <CardDescription>
                  Track your submitted questionnaires and their approval status
                </CardDescription>
              </div>
              <Button
                onClick={loadQuestionnaireStatus}
                disabled={isLoadingStatus}
                variant="outline"
                size="sm"
              >
                {isLoadingStatus ? <Loader2 className="w-4 h-4 animate-spin" /> : "Refresh"}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Pending */}
              <Card className="border-l-4 border-l-yellow-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-yellow-600" />
                      <h3 className="font-semibold">Pending Review</h3>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">
                      {questionnaireStatus.pending.length}
                    </Badge>
                  </div>
                  {questionnaireStatus.pending.length > 0 ? (
                    <div className="space-y-2">
                      {questionnaireStatus.pending.map((q: any) => (
                        <div key={q.id} className="text-sm p-2 bg-muted/50 rounded">
                          <p className="font-medium">{q.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(q.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No pending questionnaires</p>
                  )}
                </CardContent>
              </Card>

              {/* Approved */}
              <Card className="border-l-4 border-l-green-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <h3 className="font-semibold">Approved</h3>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      {questionnaireStatus.approved.length}
                    </Badge>
                  </div>
                  {questionnaireStatus.approved.length > 0 ? (
                    <div className="space-y-2">
                      {questionnaireStatus.approved.map((q: any) => (
                        <div key={q.id} className="text-sm p-2 bg-muted/50 rounded">
                          <p className="font-medium">{q.title}</p>
                          <p className="text-xs text-muted-foreground">
                            Approved: {new Date(q.reviewed_at).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                      <Button
                        onClick={loadApprovedQuestionnaires}
                        disabled={isLoadingApproved}
                        size="sm"
                        className="w-full mt-2"
                        variant="outline"
                      >
                        {isLoadingApproved ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Loading...
                          </>
                        ) : (
                          <>
                            <Download className="w-4 h-4 mr-2" />
                            Load to Cards
                          </>
                        )}
                      </Button>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No approved questionnaires</p>
                  )}
                </CardContent>
              </Card>

              {/* Rejected */}
              <Card className="border-l-4 border-l-red-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-600" />
                      <h3 className="font-semibold">Rejected</h3>
                    </div>
                    <Badge className="bg-red-100 text-red-800">
                      {questionnaireStatus.rejected.length}
                    </Badge>
                  </div>
                  {questionnaireStatus.rejected.length > 0 ? (
                    <div className="space-y-2">
                      {questionnaireStatus.rejected.map((q: any) => (
                        <div key={q.id} className="text-sm p-2 bg-muted/50 rounded">
                          <p className="font-medium">{q.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {q.review_comments || "No reason provided"}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No rejected questionnaires</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Compact Selection Interface - Don't show full list */}
      {generatedChecklistItems.length > 0 && (
        <Card className="shadow-medium">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CheckSquare className="w-5 h-5" />
                  Select Questions to Add
                  <Badge variant="outline" className="ml-2">
                    {selectedChecklistIds.size} of {generatedChecklistItems.length} selected
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Select questions and click "Create Card" to add them to a new card
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={selectAllItems}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  {selectedChecklistIds.size === generatedChecklistItems.length ? (
                    <>
                      <Square className="w-4 h-4" />
                      Deselect All
                    </>
                  ) : (
                    <>
                      <CheckSquare className="w-4 h-4" />
                      Select All
                    </>
                  )}
                </Button>
                <Button
                  onClick={addSelectedChecklistToCard}
                  disabled={selectedChecklistIds.size === 0}
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Create Card ({selectedChecklistIds.size})
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {generatedChecklistItems.map((item, index) => {
                const isSelected = selectedChecklistIds.has(item.id)
                return (
                  <div 
                    key={item.id} 
                    className={`border rounded-lg p-3 transition-all cursor-pointer flex items-center gap-3 ${
                      isSelected 
                        ? "border-primary bg-primary/5" 
                        : "border-border hover:border-primary/30"
                    }`}
                    onClick={() => toggleChecklistSelection(item.id)}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleChecklistSelection(item.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">{item.category}</Badge>
                        <span className="text-xs text-muted-foreground">#{index + 1}</span>
                      </div>
                      <h4 className="font-medium text-sm truncate">{item.item}</h4>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Multiple Checklist Cards - Modern Card Design */}
      {checklistCards.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5" />
              Your Audit Checklist Cards ({checklistCards.length} cards, {totalItems} items)
            </h2>
            <div className="flex gap-2">
              <Button
                onClick={loadApprovedQuestionnaires}
                disabled={isLoadingApproved}
                variant="outline"
                className="flex items-center gap-2"
              >
                {isLoadingApproved ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Load Approved Questionnaires
                  </>
                )}
              </Button>
              <Button
                onClick={exportToExcel}
                variant="default"
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export to Excel
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {checklistCards.map((card) => {
              const isoStandard = isoStandards.find(iso => iso.value === card.isoStandard)
              const gradientClass = isoStandard?.gradient || "from-blue-500 to-blue-600"
              const completedCount = card.items.filter(item => item.status === "yes").length
              const completionPercentage = card.items.length > 0 
                ? Math.round((completedCount / card.items.length) * 100) 
                : 0
              
              return (
                <Card 
                  key={card.id} 
                  className="shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border-0 cursor-pointer"
                  onClick={() => openCardDetail(card.id)}
                >
                  {/* Card Header with Gradient */}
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
                        <h3 className="text-xl font-bold mb-1">{card.isoStandard}</h3>
                        <p className="text-white/90 text-sm">{card.name.split(' - ')[0]}</p>
                      </div>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-white/90">Progress</span>
                        <span className="font-semibold">{completionPercentage}%</span>
                      </div>
                      <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-white rounded-full transition-all duration-300"
                          style={{ width: `${completionPercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>Created {new Date(card.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                          <span className="text-muted-foreground">{completedCount} Completed</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FileCheck className="w-4 h-4 text-blue-600" />
                          <span className="text-muted-foreground">{card.items.length - completedCount} Pending</span>
                        </div>
                      </div>
                      <p className="text-xs text-primary">
                        Click to view all questions →
                      </p>
                    </div>
                  </CardContent>
                  
                  {/* Remove Card Button */}
                  <div className="p-4 pt-0 border-t" onClick={(e) => e.stopPropagation()}>
                    <Button
                      onClick={(e) => {
                        e.stopPropagation()
                        removeChecklistCard(card.id)
                      }}
                      variant="outline"
                      size="sm"
                      className="w-full flex items-center gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <X className="w-4 h-4" />
                      Remove Card
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {generatedChecklistItems.length === 0 && checklistCards.length === 0 && (
        <Card className="shadow-medium">
          <CardContent>
            <div className="p-12 text-center">
              <ClipboardCheck className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-medium mb-2">Get Started with Audit Buddy</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Select an ISO standard and generate audit checklist items. Then select the questions you want and add them to cards.
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                Or load your previously approved questionnaires from VRM.
              </p>
              <Button
                onClick={loadApprovedQuestionnaires}
                disabled={isLoadingApproved}
                variant="outline"
                className="flex items-center gap-2 mx-auto"
              >
                {isLoadingApproved ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Load Approved Questionnaires
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}