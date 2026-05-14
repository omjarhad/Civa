import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/useAuth"

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export interface Document {
  id: string
  name: string
  mime_type: string | null
  size: number | null
  file_path: string
  category: string | null
  created_at: string
  updated_at: string
  user_id: string
}

export function useDocuments() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  // Fetch documents for the current user
  const fetchDocuments = async () => {
    if (!user) return

    try {
      setLoading(true)
      
      const token = localStorage.getItem('token')
      if (!token) return

      // Fetch from MongoDB backend
      const response = await fetch(`${API_URL}/api/vault/documents`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setDocuments(data.documents || [])
      }
    } catch (error) {
      console.error("Error fetching documents:", error)
    } finally {
      setLoading(false)
    }
  }

  // Upload document to backend
  const uploadDocument = async (file: File, category: string) => {
    if (!user) throw new Error("User not authenticated")

    try {
      setLoading(true)
      
      const token = localStorage.getItem('token')
      if (!token) throw new Error("Not authenticated")

      // Upload to RAG service
      const formData = new FormData()
      formData.append('file', file)
      formData.append('category', category)
      
      const response = await fetch(`${API_URL}/api/vault/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })
      
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Upload failed')
      }

      const data = await response.json()
      
      toast({
        title: "Document Uploaded & Indexed",
        description: `${file.name} has been uploaded and indexed for semantic search`,
      })
      
      // Refresh documents list
      await fetchDocuments()
      
      return data
    } catch (error: any) {
      console.error("Error uploading document:", error)
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload document. Please try again.",
        variant: "destructive"
      })
      throw error
    } finally {
      setLoading(false)
    }
  }

  // Download document
  const downloadDocument = async (document: Document) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error("Not authenticated")

      const response = await fetch(`${API_URL}/api/vault/download/${document.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) throw new Error('Download failed')

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = window.document.createElement('a')
      a.href = url
      a.download = document.name
      window.document.body.appendChild(a)
      a.click()
      window.document.body.removeChild(a)
      URL.revokeObjectURL(url)

      toast({
        title: "Download Started",
        description: `Downloading ${document.name}`,
      })
    } catch (error) {
      console.error("Error downloading document:", error)
      toast({
        title: "Download Failed",
        description: "Failed to download document. Please try again.",
        variant: "destructive"
      })
    }
  }

  // Delete document
  const deleteDocument = async (document: Document) => {
    try {
      setLoading(true)
      
      const token = localStorage.getItem('token')
      if (!token) throw new Error("Not authenticated")

      const response = await fetch(`${API_URL}/api/vault/documents/${document.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) throw new Error('Delete failed')

      setDocuments(prev => prev.filter(doc => doc.id !== document.id))

      toast({
        title: "Document Deleted",
        description: `${document.name} has been deleted`,
      })
    } catch (error) {
      console.error("Error deleting document:", error)
      toast({
        title: "Delete Failed",
        description: "Failed to delete document. Please try again.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Save AI-generated document
  const saveGeneratedDocument = async (content: string, fileName: string, category: string = 'AI Generated') => {
    if (!user) throw new Error("User not authenticated")

    try {
      setLoading(true)
      
      const finalFileName = fileName.endsWith('.md') ? fileName : `${fileName}.md`
      const blob = new Blob([content], { type: 'text/markdown' })
      const file = new File([blob], finalFileName, { type: 'text/markdown' })
      
      return await uploadDocument(file, category)
    } catch (error) {
      console.error("Error saving generated document:", error)
      toast({
        title: "Save Failed",
        description: "Failed to save document. Please try again.",
        variant: "destructive"
      })
      throw error
    } finally {
      setLoading(false)
    }
  }

  // Get document content
  const getDocumentContent = async (document: Document): Promise<string> => {
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error("Not authenticated")

      const response = await fetch(`${API_URL}/api/vault/content/${document.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) throw new Error('Failed to get content')

      const data = await response.json()
      return data.content || `Document: ${document.name} (Content could not be extracted)`
    } catch (error) {
      console.error("Error reading document content:", error)
      return `Document: ${document.name} (Content could not be extracted)`
    }
  }

  useEffect(() => {
    if (user) {
      fetchDocuments()
    }
  }, [user])

  return {
    documents,
    loading,
    uploadDocument,
    downloadDocument,
    deleteDocument,
    saveGeneratedDocument,
    getDocumentContent,
    refetch: fetchDocuments
  }
}
