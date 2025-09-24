import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
  Loader2
} from "lucide-react"
import { jsPDF } from "jspdf"
import { useDocuments } from "@/hooks/useDocuments"
import { useChat } from "@/hooks/useChat"
import { useAuth } from "@/hooks/useAuth"
import { UnifiedChat } from "@/components/UnifiedChat"

export default function Vault() {
  const { user } = useAuth()
  const { documents, loading: documentsLoading, uploadDocument, downloadDocument, deleteDocument, createTestDocument } = useDocuments()
  const { messages } = useChat()
  
  const [searchQuery, setSearchQuery] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
            <MessageCircle className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{messages.length}</div>
            <p className="text-sm text-muted-foreground">Chat Messages</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="documents" className="space-y-4">
        <TabsList className="grid w-full grid-cols-1">
          <TabsTrigger value="documents">Document Library</TabsTrigger>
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
                {/* Debug button for Google users */}
                {localStorage.getItem('isAuthenticated') === 'true' && (
                  <Button
                    onClick={createTestDocument}
                    variant="outline"
                    size="sm"
                  >
                    Create Test Doc (Debug)
                  </Button>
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


      </Tabs>
    </div>
  )
}