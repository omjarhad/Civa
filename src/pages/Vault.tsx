import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { 
  Archive, 
  Upload, 
  MessageCircle, 
  File, 
  Search, 
  Download, 
  Trash2,
  FileText,
  Image,
  Database,
  Loader2,
  Sparkles,
  Brain,
  FileSearch
} from "lucide-react"
import { jsPDF } from "jspdf"
import { useDocuments } from "@/hooks/useDocuments"
import { useChat } from "@/hooks/useChat"
import { useAuth } from "@/hooks/useAuth"
import { UnifiedChat } from "@/components/UnifiedChat"
import { apiClient } from "@/services/api"
import { useToast } from "@/hooks/use-toast"

export default function Vault() {
  const { user } = useAuth()
  const { documents, loading: documentsLoading, uploadDocument, downloadDocument, deleteDocument, createTestDocument, cleanupUserDocuments, refetch } = useDocuments()
  const { messages } = useChat()
  const { toast } = useToast()
  
  const [searchQuery, setSearchQuery] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // RAG Features State
  const [ragStats, setRagStats] = useState<any>(null)
  const [semanticQuery, setSemanticQuery] = useState("")
  const [semanticResults, setSemanticResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedDocForSummary, setSelectedDocForSummary] = useState<string | null>(null)
  const [documentSummary, setDocumentSummary] = useState<string>("")
  const [isSummarizing, setIsSummarizing] = useState(false)
  
  // Load RAG stats on mount
  useEffect(() => {
    loadRagStats()
  }, [documents])
  
  const loadRagStats = async () => {
    try {
      const stats = await apiClient.getVaultStats()
      setRagStats(stats)
    } catch (error) {
      console.error('Failed to load RAG stats:', error)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    
    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        const category = determineCategory(file.name)
        return await uploadDocument(file, category)
      })

      await Promise.all(uploadPromises)
    } finally {
      setIsUploading(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const determineCategory = (fileName: string): string => {
    const name = fileName.toLowerCase()
    if (name.includes('quality') || name.includes('manual')) return 'Quality Management'
    if (name.includes('security') || name.includes('info')) return 'Information Security'
    if (name.includes('environment') || name.includes('env')) return 'Environmental'
    if (name.includes('safety') || name.includes('health')) return 'Health & Safety'
    if (name.includes('audit') || name.includes('compliance')) return 'Audit & Compliance'
    return 'General'
  }
  
  const handleSemanticSearch = async () => {
    if (!semanticQuery.trim()) return
    
    setIsSearching(true)
    try {
      const results = await apiClient.semanticSearch(semanticQuery, 5)
      setSemanticResults(results.results || [])
      toast({
        title: "Search Complete",
        description: `Found ${results.results?.length || 0} relevant documents`,
      })
    } catch (error: any) {
      toast({
        title: "Search Failed",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setIsSearching(false)
    }
  }
  
  const handleSummarizeDocument = async (docId: string) => {
    setSelectedDocForSummary(docId)
    setIsSummarizing(true)
    setDocumentSummary("")
    
    try {
      const result = await apiClient.summarizeDocument(docId)
      setDocumentSummary(result.summary)
      toast({
        title: "Summary Generated",
        description: "Document summary created successfully",
      })
    } catch (error: any) {
      toast({
        title: "Summarization Failed",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setIsSummarizing(false)
    }
  }



  const filteredDocuments = documents.filter(doc =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getFileIcon = (type: string | null) => {
    const safeType = (type || '').toLowerCase()
    switch (safeType) {
      case 'application/pdf': return <FileText className="w-8 h-8 text-red-500" />
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      case 'application/msword': return <FileText className="w-8 h-8 text-blue-500" />
      case 'image/jpeg':
      case 'image/jpg':
      case 'image/png': return <Image className="w-8 h-8 text-green-500" />
      default: return <File className="w-8 h-8 text-gray-500" />
    }
  }

  const formatFileSize = (bytes: number | null) => {
    const value = bytes ?? 0
    return (value / (1024 * 1024)).toFixed(2) + ' MB'
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      {/* Unified Chat Interface */}
      <UnifiedChat
        agentType="vault"
        agentName="Document Vault"
        agentDescription="Secure document storage with AI-powered chat assistance"
        agentIcon={Archive}
        agentColor="bg-gray-500"
        documents={documents}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="shadow-soft">
          <CardContent className="p-4 text-center">
            <Database className="w-8 h-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold">{documents.length}</div>
            <p className="text-sm text-muted-foreground">Total Documents</p>
          </CardContent>
        </Card>
        <Card className="shadow-soft">
          <CardContent className="p-4 text-center">
            <Upload className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{documents.filter(doc => !doc.category?.includes('AI Generated')).length}</div>
            <p className="text-sm text-muted-foreground">Uploaded Files</p>
          </CardContent>
        </Card>
        <Card className="shadow-soft">
          <CardContent className="p-4 text-center">
            <FileText className="w-8 h-8 text-purple-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{documents.filter(doc => doc.category?.includes('AI Generated')).length}</div>
            <p className="text-sm text-muted-foreground">AI Generated</p>
          </CardContent>
        </Card>
        <Card className="shadow-soft">
          <CardContent className="p-4 text-center">
            <Brain className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{ragStats?.total_documents || 0}</div>
            <p className="text-sm text-muted-foreground">RAG Indexed</p>
          </CardContent>
        </Card>
        <Card className="shadow-soft">
          <CardContent className="p-4 text-center">
            <Sparkles className="w-8 h-8 text-amber-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{ragStats?.total_chunks || 0}</div>
            <p className="text-sm text-muted-foreground">Vector Chunks</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="documents" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="documents">Document Library</TabsTrigger>
          <TabsTrigger value="semantic">
            <FileSearch className="w-4 h-4 mr-2" />
            Semantic Search
          </TabsTrigger>
          <TabsTrigger value="summaries">
            <Sparkles className="w-4 h-4 mr-2" />
            AI Summaries
          </TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="space-y-4">
          {/* Upload Section */}
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Upload Documents
              </CardTitle>
              <CardDescription>
                Upload documents to make them searchable and accessible via AI chat
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  variant="gradient"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    "Choose Files"
                  )}
                </Button>
                {/* Debug buttons for Google users */}
                {localStorage.getItem('isAuthenticated') === 'true' && (
                  <div className="flex gap-2">
                    <Button
                      onClick={createTestDocument}
                      variant="outline"
                      size="sm"
                    >
                      Create Test Doc (Debug)
                    </Button>
                    <Button
                      onClick={cleanupUserDocuments}
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                    >
                      Clean User Docs (Debug)
                    </Button>
                    <Button
                      onClick={() => {
                        console.log('=== DETAILED DEBUG INFO ===')
                        console.log('Current user:', user)
                        console.log('User ID:', user?.id)
                        console.log('User email:', user?.email)
                        console.log('Documents:', documents)
                        console.log('Documents length:', documents.length)
                        
                        // Group documents by user_id
                        const userGroups = documents.reduce((acc, doc) => {
                          if (!acc[doc.user_id]) acc[doc.user_id] = []
                          acc[doc.user_id].push(doc.name)
                          return acc
                        }, {} as Record<string, string[]>)
                        
                        console.log('Documents grouped by user_id:', userGroups)
                        
                        // Check which user_ids exist
                        const uniqueUserIds = [...new Set(documents.map(doc => doc.user_id))]
                        console.log('Unique user_ids in documents:', uniqueUserIds)
                        console.log('Current user matches any?', uniqueUserIds.includes(user?.id || ''))
                        
                        documents.forEach((doc, index) => {
                          console.log(`Doc ${index}:`, {
                            id: doc.id,
                            name: doc.name,
                            user_id: doc.user_id,
                            matches_current: doc.user_id === user?.id,
                            category: doc.category
                          })
                        })
                        console.log('=== END DEBUG ===')
                      }}
                      variant="outline"
                      size="sm"
                      className="text-blue-600 hover:text-blue-700"
                    >
                      Debug Info
                    </Button>
                    <Button
                      onClick={() => {
                        console.log('Manually refreshing documents...')
                        refetch()
                      }}
                      variant="outline"
                      size="sm"
                      className="text-green-600 hover:text-green-700"
                    >
                      Refresh Docs
                    </Button>
                  </div>
                )}
                <span className="text-sm text-muted-foreground">
                  Supports PDF, DOCX, TXT, and image files
                </span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.docx,.doc,.txt,.jpg,.jpeg,.png"
                onChange={handleFileUpload}
                className="hidden"
              />
            </CardContent>
          </Card>

          {/* Search and Documents */}
          <Card className="shadow-soft">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Document Library</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search documents..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {documentsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
              ) : filteredDocuments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {documents.length === 0 ? (
                    <p>No documents uploaded yet. Upload your first document to get started!</p>
                  ) : (
                    <p>No documents match your search.</p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredDocuments.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        {getFileIcon(doc.mime_type)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{doc.name}</h4>
                            {doc.category?.includes('AI Generated') && (
                              <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-800">
                                AI Generated
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {doc.category}
                            </Badge>
                            <span className="text-xs text-muted-foreground">{formatFileSize(doc.size)}</span>
                            <span className="text-xs text-muted-foreground">{formatDate(doc.created_at)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="ghost" onClick={() => downloadDocument(doc)}>
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-red-500 hover:text-red-700"
                          onClick={() => deleteDocument(doc)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Semantic Search Tab */}
        <TabsContent value="semantic" className="space-y-4">
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSearch className="w-5 h-5" />
                Semantic Search
              </CardTitle>
              <CardDescription>
                Search documents by meaning, not just keywords. Find relevant content even if exact words don't match.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="e.g., 'password security policies' or 'quality control procedures'"
                  value={semanticQuery}
                  onChange={(e) => setSemanticQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSemanticSearch()}
                  className="flex-1"
                />
                <Button 
                  onClick={handleSemanticSearch}
                  disabled={isSearching || !semanticQuery.trim()}
                  variant="gradient"
                >
                  {isSearching ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 mr-2" />
                      Search
                    </>
                  )}
                </Button>
              </div>

              {semanticResults.length > 0 && (
                <div className="space-y-4 mt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm text-muted-foreground">
                      Found {semanticResults.length} relevant chunks from {new Set(semanticResults.map(r => r.metadata?.document_id)).size} document(s)
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      Search Complete
                    </span>
                  </div>
                  
                  {/* Group results by document */}
                  {(() => {
                    const groupedResults = semanticResults.reduce((acc, result) => {
                      const docId = result.metadata?.document_id || 'unknown';
                      if (!acc[docId]) acc[docId] = [];
                      acc[docId].push(result);
                      return acc;
                    }, {} as Record<string, typeof semanticResults>);
                    
                    return Object.entries(groupedResults).map(([docId, results]) => (
                      <div key={docId} className="space-y-2">
                        <div className="flex items-center gap-2 px-2">
                          <FileText className="w-4 h-4 text-blue-500" />
                          <span className="font-semibold text-sm">
                            {results[0]?.metadata?.filename || 'Unknown Document'}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {results[0]?.metadata?.category || 'General'}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            ({results.length} matching chunk{results.length > 1 ? 's' : ''})
                          </span>
                        </div>
                        
                        {results.map((result, index) => {
                          // Clean the content for display
                          let displayContent = result.content || '';
                          displayContent = displayContent.replace(/\*\*([^*]+)\*\*/g, '$1');
                          displayContent = displayContent.replace(/###\s*/g, '');
                          displayContent = displayContent.replace(/##\s*/g, '');
                          displayContent = displayContent.replace(/#\s*/g, '');
                          displayContent = displayContent.replace(/---+/g, '');
                          
                          return (
                            <Card key={index} className="ml-6 p-3 border-l-4 border-l-blue-500 hover:shadow-md transition-shadow">
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-muted-foreground">
                                    Chunk {result.metadata?.chunk_index !== undefined ? result.metadata.chunk_index + 1 : '?'}
                                  </span>
                                  <Badge variant="secondary" className="text-xs">
                                    {(result.score * 100).toFixed(1)}% match
                                  </Badge>
                                </div>
                                
                                <div className="bg-muted/50 p-3 rounded-md border max-h-48 overflow-y-auto">
                                  <p className="text-sm leading-relaxed whitespace-pre-line break-words">
                                    {displayContent}
                                  </p>
                                </div>
                              </div>
                            </Card>
                          );
                        })}
                      </div>
                    ));
                  })()}
                </div>
              )}

              {semanticResults.length === 0 && semanticQuery && !isSearching && (
                <div className="text-center py-8 text-muted-foreground">
                  <FileSearch className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No results found. Try a different search query.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Summaries Tab */}
        <TabsContent value="summaries" className="space-y-4">
          <Card className="shadow-medium">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                AI Document Summaries
              </CardTitle>
              <CardDescription>
                Generate AI-powered summaries of your documents to quickly understand their content
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {documents.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No documents available. Upload documents to generate summaries.</p>
                  </div>
                ) : (
                  documents.map((doc) => (
                    <Card key={doc.id} className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {getFileIcon(doc.mime_type)}
                            <div>
                              <h4 className="font-medium">{doc.name}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  {doc.category}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {formatDate(doc.created_at)}
                                </span>
                              </div>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleSummarizeDocument(doc.id)}
                            disabled={isSummarizing && selectedDocForSummary === doc.id}
                            variant="gradient"
                          >
                            {isSummarizing && selectedDocForSummary === doc.id ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Summarizing...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4 mr-2" />
                                Summarize
                              </>
                            )}
                          </Button>
                        </div>

                        {selectedDocForSummary === doc.id && documentSummary && (
                          <div className="mt-3 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                            <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                              <Brain className="w-4 h-4" />
                              AI Summary
                            </h5>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">
                              {documentSummary}
                            </p>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>


      </Tabs>
    </div>
  )
}