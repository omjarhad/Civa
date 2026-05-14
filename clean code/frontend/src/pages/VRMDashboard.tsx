import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Shield, CheckCircle, XCircle, Clock, LogOut, Loader2, FileText } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface Questionnaire {
  id: string
  user_email: string
  title: string
  questions: any[]
  created_at: string
  status: string
  review_comments?: string
}

export default function VRMDashboard() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState<Questionnaire | null>(null)
  const [showReviewDialog, setShowReviewDialog] = useState(false)
  const [reviewComments, setReviewComments] = useState("")
  const [reviewAction, setReviewAction] = useState<"approve" | "reject">("approve")
  const [processing, setProcessing] = useState(false)
  const navigate = useNavigate()
  const { toast } = useToast()

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const token = localStorage.getItem('vrm_token')
      if (!token) {
        navigate('/vrm')
        return
      }

      const response = await fetch(`${API_URL}/api/vrm/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setStats(data)
      } else {
        throw new Error('Failed to load stats')
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleReview = (questionnaire: Questionnaire, action: "approve" | "reject") => {
    setSelectedQuestionnaire(questionnaire)
    setReviewAction(action)
    setReviewComments("")
    setShowReviewDialog(true)
  }

  const submitReview = async () => {
    if (!selectedQuestionnaire) return

    if (reviewAction === "reject" && !reviewComments.trim()) {
      toast({
        title: "Comments Required",
        description: "Please provide a reason for rejection",
        variant: "destructive"
      })
      return
    }

    setProcessing(true)

    try {
      const token = localStorage.getItem('vrm_token')
      const endpoint = reviewAction === "approve" ? "approve" : "reject"
      
      const response = await fetch(
        `${API_URL}/api/vrm/questionnaires/${selectedQuestionnaire.id}/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            questionnaire_id: selectedQuestionnaire.id,
            action: reviewAction,
            comments: reviewComments || undefined
          })
        }
      )

      if (response.ok) {
        toast({
          title: reviewAction === "approve" ? "Approved!" : "Rejected",
          description: `Questionnaire has been ${reviewAction}d`,
        })
        setShowReviewDialog(false)
        loadStats() // Reload data
      } else {
        throw new Error('Review failed')
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit review",
        variant: "destructive"
      })
    } finally {
      setProcessing(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('vrm_token')
    localStorage.removeItem('vrm_user')
    navigate('/vrm')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      {/* Header */}
      <header className="bg-card/50 backdrop-blur-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-purple-600" />
            <div>
              <h1 className="text-2xl font-bold">VRM Dashboard</h1>
              <p className="text-sm text-muted-foreground">Verification Review Manager</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-3xl font-bold text-yellow-600">{stats?.pending_count || 0}</p>
                </div>
                <Clock className="w-10 h-10 text-yellow-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Approved</p>
                  <p className="text-3xl font-bold text-green-600">{stats?.approved_count || 0}</p>
                </div>
                <CheckCircle className="w-10 h-10 text-green-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Rejected</p>
                  <p className="text-3xl font-bold text-red-600">{stats?.rejected_count || 0}</p>
                </div>
                <XCircle className="w-10 h-10 text-red-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-3xl font-bold">{stats?.total_count || 0}</p>
                </div>
                <FileText className="w-10 h-10 text-blue-500 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Questionnaires */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Questionnaires</CardTitle>
            <CardDescription>
              Review and approve or reject questionnaires
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats?.pending_questionnaires?.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No pending questionnaires</p>
                <p className="text-sm">All caught up!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stats?.pending_questionnaires?.map((q: Questionnaire) => (
                  <Card key={q.id} className="border-l-4 border-l-yellow-500">
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        {/* Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <h3 className="text-xl font-bold">{q.title}</h3>
                              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                                Pending Review
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <span className="text-muted-foreground">Submitted by:</span>
                                <p className="font-medium">{q.user_email}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Created:</span>
                                <p className="font-medium">{new Date(q.created_at).toLocaleString()}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Total Questions:</span>
                                <p className="font-medium">{q.questions?.length || 0}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Full Questions List */}
                        {q.questions && q.questions.length > 0 && (
                          <div className="border rounded-lg p-4 bg-muted/30 max-h-96 overflow-y-auto">
                            <h4 className="font-semibold mb-3 flex items-center gap-2">
                              <FileText className="w-4 h-4" />
                              All Questions ({q.questions.length})
                            </h4>
                            <div className="space-y-3">
                              {q.questions.map((question: any, idx: number) => (
                                <div key={idx} className="p-3 bg-background rounded border">
                                  <div className="flex items-start gap-3">
                                    <Badge variant="outline" className="mt-1 shrink-0">
                                      {idx + 1}
                                    </Badge>
                                    <div className="flex-1 space-y-1">
                                      <p className="font-medium text-sm">
                                        <span className="text-primary">{question.clause}:</span> {question.requirement}
                                      </p>
                                      {question.evidence && (
                                        <p className="text-xs text-muted-foreground">
                                          <span className="font-medium">Evidence:</span> {question.evidence}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-3 pt-2">
                          <Button
                            className="flex-1 bg-green-600 hover:bg-green-700"
                            onClick={() => handleReview(q, "approve")}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Approve Questionnaire
                          </Button>
                          <Button
                            className="flex-1"
                            variant="destructive"
                            onClick={() => handleReview(q, "reject")}
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Reject Questionnaire
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Review Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {reviewAction === "approve" ? "Approve Questionnaire" : "Reject Questionnaire"}
            </DialogTitle>
            <DialogDescription>
              {selectedQuestionnaire?.title} by {selectedQuestionnaire?.user_email}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">
                {reviewAction === "approve" ? "Comments (Optional)" : "Rejection Reason (Required)"}
              </label>
              <Textarea
                placeholder={
                  reviewAction === "approve"
                    ? "Add any comments..."
                    : "Please explain why this is being rejected..."
                }
                value={reviewComments}
                onChange={(e) => setReviewComments(e.target.value)}
                rows={4}
                className="mt-2"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReviewDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={submitReview}
              disabled={processing}
              className={reviewAction === "approve" ? "bg-green-600 hover:bg-green-700" : ""}
              variant={reviewAction === "reject" ? "destructive" : "default"}
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  {reviewAction === "approve" ? "Approve" : "Reject"}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
