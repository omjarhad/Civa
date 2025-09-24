import { useState, useEffect } from "react"
import { supabase } from "@/integrations/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/useAuth"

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
      
      // Simplify Google user detection
      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
      
      console.log('Fetching documents for user:', user.id, 'isGoogleUser:', isGoogleUser)
      console.log('User object:', user)
      console.log('localStorage isAuthenticated:', localStorage.getItem('isAuthenticated'))
      console.log('localStorage googleUser:', localStorage.getItem('googleUser'))
      
      if (isGoogleUser) {
        // For Google users, use email-based key for cross-auth compatibility
        const storageKey = `documents_${user.email}`
        console.log('Looking for documents with key:', storageKey)
        console.log('User email:', user.email, 'User ID:', user.id)
        const storedDocs = localStorage.getItem(storageKey)
        console.log('Google user stored docs:', storedDocs)
        
        // List all localStorage keys for debugging
        console.log('All localStorage keys:', Object.keys(localStorage))
        const allKeys = Object.keys(localStorage)
        const docKeys = allKeys.filter(key => key.startsWith('documents_'))
        console.log('Document-related keys:', docKeys)
        
        if (storedDocs) {
          try {
            const parsedDocs = JSON.parse(storedDocs)
            console.log('Parsed Google user docs:', parsedDocs)
            setDocuments(parsedDocs)
          } catch (e) {
            console.error('Error parsing stored docs:', e)
            setDocuments([])
          }
        } else {
          console.log('No stored docs for Google user, setting empty array')
          setDocuments([])
        }
      } else {
        console.log('Fetching from Supabase for regular user')
        // For Supabase users, fetch from database
        const { data, error } = await (supabase as any)
          .from("documents")
          .select("id, name, mime_type, size, file_path, category, created_at, updated_at, user_id")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })

        if (error) throw error
        console.log('Supabase user docs:', data)
        setDocuments(data || [])
      }
    } catch (error) {
      console.error("Error fetching documents:", error)
      // For Google users, just set empty array instead of showing error
      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
      if (isGoogleUser) {
        console.log('Error for Google user, setting empty array')
        setDocuments([])
      } else {
        console.error('Error for Supabase user, showing toast')
        toast({
          title: "Error",
          description: "Failed to fetch documents",
          variant: "destructive"
        })
      }
    } finally {
      setLoading(false)
    }
  }

  // Upload document to Supabase Storage and save metadata
  const uploadDocument = async (file: File, category: string) => {
    if (!user) throw new Error("User not authenticated")

    try {
      setLoading(true)
      
      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'

      if (isGoogleUser) {
        // For Google users, store documents in localStorage
        const fileReader = new FileReader()
        const fileContent = await new Promise<string>((resolve, reject) => {
          fileReader.onload = (e) => resolve(e.target?.result as string)
          fileReader.onerror = reject
          fileReader.readAsDataURL(file)
        })

        const documentData: Document = {
          id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: file.name,
          mime_type: file.type,
          size: file.size,
          file_path: fileContent, // Store base64 content for Google users
          category,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          user_id: user.id
        }

        // Get existing documents from localStorage using email-based key
        const storageKey = `documents_${user.email}`
        const existingDocs = localStorage.getItem(storageKey)
        const currentDocs = existingDocs ? JSON.parse(existingDocs) : []
        
        // Add new document
        const updatedDocs = [documentData, ...currentDocs]
        localStorage.setItem(storageKey, JSON.stringify(updatedDocs))

        // Update local state
        setDocuments(updatedDocs)

        toast({
          title: "Document Uploaded",
          description: `${file.name} has been uploaded successfully`,
        })

        return documentData
      } else {
        // For Supabase users, use original logic
        const fileName = `${user.id}/${Date.now()}_${file.name}`

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("documents")
          .upload(fileName, file)

        if (uploadError) throw uploadError

        const { data, error } = await (supabase as any)
          .from("documents")
          .insert({
            name: file.name,
            mime_type: file.type,
            size: file.size,
            file_path: uploadData.path,
            category,
            user_id: user.id
          })
          .select()
          .single()

        if (error) throw error

        setDocuments(prev => [data, ...prev])

        toast({
          title: "Document Uploaded",
          description: `${file.name} has been uploaded successfully`,
        })

        return data
      }
    } catch (error) {
      console.error("Error uploading document:", error)
      toast({
        title: "Upload Failed",
        description: "Failed to upload document. Please try again.",
        variant: "destructive"
      })
      throw error
    } finally {
      setLoading(false)
    }
  }

  // Download document from Supabase Storage or localStorage
  const downloadDocument = async (document: Document) => {
    try {
      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
      
      if (isGoogleUser && document.file_path.startsWith('data:')) {
        // For Google users with base64 content
        const a = window.document.createElement('a')
        a.href = document.file_path
        a.download = document.name
        window.document.body.appendChild(a)
        a.click()
        window.document.body.removeChild(a)
        
        toast({
          title: "Download Started",
          description: `Downloading ${document.name}`,
        })
      } else {
        // For Supabase users
        const { data, error } = await supabase.storage
          .from("documents")
          .download(document.file_path)

        if (error) throw error

        const url = URL.createObjectURL(data)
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
      }
    } catch (error) {
      console.error("Error downloading document:", error)
      toast({
        title: "Download Failed",
        description: "Failed to download document. Please try again.",
        variant: "destructive"
      })
    }
  }

  // Delete document from storage and database
  const deleteDocument = async (document: Document) => {
    try {
      setLoading(true)
      
      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'

      if (isGoogleUser) {
        // For Google users, remove from localStorage using email-based key
        const storageKey = `documents_${user?.email}`
        const existingDocs = localStorage.getItem(storageKey)
        if (existingDocs) {
          const currentDocs = JSON.parse(existingDocs)
          const updatedDocs = currentDocs.filter((doc: Document) => doc.id !== document.id)
          localStorage.setItem(storageKey, JSON.stringify(updatedDocs))
          setDocuments(updatedDocs)
        }
      } else {
        // For Supabase users, delete from storage and database
        const { error: storageError } = await supabase.storage
          .from("documents")
          .remove([document.file_path])

        if (storageError) throw storageError

        const { error: dbError } = await (supabase as any)
          .from("documents")
          .delete()
          .eq("id", document.id)

        if (dbError) throw dbError

        setDocuments(prev => prev.filter(doc => doc.id !== document.id))
      }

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

  // Save AI-generated document as text file
  const saveGeneratedDocument = async (content: string, fileName: string, category: string = 'AI Generated') => {
    if (!user) throw new Error("User not authenticated")

    try {
      setLoading(true)
      
      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
      const finalFileName = fileName.endsWith('.md') ? fileName : `${fileName}.md`

      if (isGoogleUser) {
        // For Google users, store in localStorage
        const blob = new Blob([content], { type: 'text/markdown' })
        const fileReader = new FileReader()
        const fileContent = await new Promise<string>((resolve, reject) => {
          fileReader.onload = (e) => resolve(e.target?.result as string)
          fileReader.onerror = reject
          fileReader.readAsDataURL(blob)
        })

        const documentData: Document = {
          id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: finalFileName,
          mime_type: 'text/markdown',
          size: blob.size,
          file_path: fileContent,
          category,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          user_id: user.id
        }

        const storageKey = `documents_${user.email}`
        const existingDocs = localStorage.getItem(storageKey)
        const currentDocs = existingDocs ? JSON.parse(existingDocs) : []
        const updatedDocs = [documentData, ...currentDocs]
        localStorage.setItem(storageKey, JSON.stringify(updatedDocs))

        setDocuments(updatedDocs)

        toast({
          title: "Document Saved",
          description: `${finalFileName} has been saved to your vault`,
        })

        return documentData
      } else {
        // For Supabase users, use original logic
        const blob = new Blob([content], { type: 'text/markdown' })
        const file = new File([blob], finalFileName, { type: 'text/markdown' })
        const filePath = `${user.id}/${Date.now()}_${file.name}`

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("documents")
          .upload(filePath, file)

        if (uploadError) throw uploadError

        const { data, error } = await (supabase as any)
          .from("documents")
          .insert({
            name: file.name,
            mime_type: file.type,
            size: file.size,
            file_path: uploadData.path,
            category,
            user_id: user.id
          })
          .select()
          .single()

        if (error) throw error

        setDocuments(prev => [data, ...prev])

        toast({
          title: "Document Saved",
          description: `${file.name} has been saved to your vault`,
        })

        return data
      }
    } catch (error) {
      console.error("Error saving generated document:", error)
      toast({
        title: "Save Failed",
        description: "Failed to save document to vault. Please try again.",
        variant: "destructive"
      })
      throw error
    } finally {
      setLoading(false)
    }
  }

  // Get document content for AI processing
  const getDocumentContent = async (document: Document): Promise<string> => {
    try {
      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
      
      if (isGoogleUser && document.file_path.startsWith('data:')) {
        // For Google users with base64 content
        if (document.mime_type?.includes('text') || document.name.endsWith('.txt') || document.name.endsWith('.md')) {
          // Decode base64 content
          const response = await fetch(document.file_path)
          const blob = await response.blob()
          return await blob.text()
        }
        
        return `Document: ${document.name}\nType: ${document.mime_type ?? 'unknown'}\nCategory: ${document.category ?? 'Uncategorized'}\nSize: ${((document.size ?? 0) / 1024 / 1024).toFixed(2)} MB`
      } else {
        // For Supabase users
        const { data, error } = await supabase.storage
          .from("documents")
          .download(document.file_path)

        if (error) throw error

        if ((document.mime_type?.includes('text') ?? false) || document.name.endsWith('.txt') || document.name.endsWith('.md')) {
          return await data.text()
        }

        return `Document: ${document.name}\nType: ${document.mime_type ?? 'unknown'}\nCategory: ${document.category ?? 'Uncategorized'}\nSize: ${((document.size ?? 0) / 1024 / 1024).toFixed(2)} MB`
      }
    } catch (error) {
      console.error("Error reading document content:", error)
      return `Document: ${document.name} (Content could not be extracted)`
    }
  }

  // Test function to create sample documents for debugging
  const createTestDocument = () => {
    if (!user) return
    
    const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
    if (!isGoogleUser) return
    
    const testDoc: Document = {
      id: `test_${Date.now()}`,
      name: 'Test Document.pdf',
      mime_type: 'application/pdf',
      size: 1024,
      file_path: 'data:application/pdf;base64,test-content',
      category: 'Test',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user_id: user.id
    }
    
    const storageKey = `documents_${user.email}`
    const existingDocs = localStorage.getItem(storageKey)
    const currentDocs = existingDocs ? JSON.parse(existingDocs) : []
    const updatedDocs = [testDoc, ...currentDocs]
    
    localStorage.setItem(storageKey, JSON.stringify(updatedDocs))
    setDocuments(updatedDocs)
    
    console.log('Created test document:', testDoc)
    console.log('Updated documents in localStorage:', updatedDocs)
    
    toast({
      title: "Test Document Created",
      description: "A test document has been added for debugging",
    })
  }

  // Migration function to move documents from ID-based keys to email-based keys
  const migrateDocumentsToEmailKey = () => {
    if (!user || !user.email) return
    
    const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
    if (!isGoogleUser) return
    
    const oldKey = `documents_${user.id}`
    const newKey = `documents_${user.email}`
    
    // Check if old key exists and new key doesn't
    const oldData = localStorage.getItem(oldKey)
    const newData = localStorage.getItem(newKey)
    
    if (oldData && !newData) {
      console.log('Migrating documents from ID-based key to email-based key')
      localStorage.setItem(newKey, oldData)
      localStorage.removeItem(oldKey)
      console.log('Migration completed')
    }
  }

  useEffect(() => {
    if (user) {
      migrateDocumentsToEmailKey()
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
    refetch: fetchDocuments,
    createTestDocument // Add this for debugging
  }
}