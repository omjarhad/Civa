import { useState, useEffect } from "react"
import { supabase } from "@/integrations/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { buildMarkdownDoc } from "@/lib/document-generator"
import { useAuth } from "@/hooks/useAuth"
import type { Document } from "./useDocuments"

export interface ChatMessage {
  id: string
  content: string
  type: 'user' | 'assistant'
  created_at: string
  user_id: string
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)
  const [isResponding, setIsResponding] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  // Fetch chat messages for the current user (map from exchanges)
  const fetchMessages = async () => {
    if (!user) return

    try {
      setLoading(true)
      
      // Check if user is Google authenticated
      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
      
      console.log('Fetching chat messages for user:', user.id, 'isGoogleUser:', isGoogleUser)
      
      if (isGoogleUser) {
        // For Google users, use localStorage with email-based key for cross-auth compatibility
        const storedMessages = localStorage.getItem(`chat_messages_${user.email}`)
        console.log('Google user stored messages:', storedMessages)
        
        if (storedMessages) {
          try {
            const parsedMessages = JSON.parse(storedMessages)
            console.log('Parsed Google user messages:', parsedMessages)
            setMessages(parsedMessages)
          } catch (e) {
            console.error('Error parsing stored messages:', e)
            setMessages([])
          }
        } else {
          console.log('No stored messages for Google user, setting empty array')
          setMessages([])
        }
      } else {
        console.log('Fetching messages from Supabase for regular user')
        const { data, error } = await (supabase as any)
          .from("chat_messages")
          .select("id, user_id, message, response, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true })

        if (error) throw error

        const flattened: ChatMessage[] = []
        ;(data || []).forEach((row: any) => {
          flattened.push({ id: `${row.id}-u`, content: row.message, type: 'user', created_at: row.created_at, user_id: row.user_id })
          flattened.push({ id: `${row.id}-a`, content: row.response, type: 'assistant', created_at: row.created_at, user_id: row.user_id })
        })
        console.log('Supabase user messages:', flattened)
        setMessages(flattened)
      }
    } catch (error) {
      console.error("Error fetching messages:", error)
      // For Google users, just set empty array instead of showing error
      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
      if (isGoogleUser) {
        console.log('Error for Google user, setting empty array')
        setMessages([])
      } else {
        console.error('Error for Supabase user, showing toast')
        toast({
          title: "Error",
          description: "Failed to fetch chat history",
          variant: "destructive"
        })
      }
    } finally {
      setLoading(false)
    }
  }

  // Send message to AI and get response (store one row per exchange)
  const sendMessage = async (content: string, documents: Document[] = []) => {
    if (!user || !content.trim()) return

    try {
      setIsResponding(true)
      
      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'

      // Add user message to local state immediately
      const userMessage: ChatMessage = {
        id: `temp-${Date.now()}`,
        content: content.trim(),
        type: 'user',
        created_at: new Date().toISOString(),
        user_id: user.id
      }
      setMessages(prev => [...prev, userMessage])

      // Prepare document context for AI
      const documentContext = documents.map(doc => ({
        name: doc.name,
        category: doc.category ?? undefined,
        type: doc.mime_type ?? undefined
      }))

      // If the user asks to create a document, generate it locally and attach as markdown
      const isDocRequest = /\b(create|make|write)\b.*\b(manual|policy|procedure|sop|work instruction|document)\b/i.test(content)
      let aiResponse: any = null
      
      if (isDocRequest) {
        const doc = buildMarkdownDoc({ type: 'auto', company: user.email || 'Organization', preferences: content, prompt: content })
        aiResponse = { response: `I created your document. Click the download button to save it as PDF.\n\n${doc.markdown}`, documentRefs: [doc.filename], markdown: doc.markdown }
      } else if (isGoogleUser) {
        // For Google users, provide a simple response without calling external APIs
        aiResponse = { response: "I can help you with ISO compliance questions and document management. For more advanced AI features, please use a regular account or check your uploaded documents in the vault." }
      } else {
        // Call AI chat function for Supabase users only
        const res = await supabase.functions.invoke('chat', {
          body: { message: content, documents: documentContext }
        })
        aiResponse = res.data
        if (res.error) throw res.error
      }

      if (isGoogleUser) {
        // For Google users, store in localStorage
        const exchangeId = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        const timestamp = new Date().toISOString()
        
        const userMsg: ChatMessage = {
          id: `${exchangeId}-u`,
          content: content.trim(),
          type: 'user',
          created_at: timestamp,
          user_id: user.id
        }
        
        const assistantMsg: ChatMessage = {
          id: `${exchangeId}-a`,
          content: aiResponse.response || "I apologize, but I couldn't generate a response. Please try again.",
          type: 'assistant',
          created_at: timestamp,
          user_id: user.id
        }

        // Update localStorage
        const existingMessages = localStorage.getItem(`chat_messages_${user.email}`)
        const currentMessages = existingMessages ? JSON.parse(existingMessages) : []
        const updatedMessages = [...currentMessages, userMsg, assistantMsg]
        localStorage.setItem(`chat_messages_${user.email}`, JSON.stringify(updatedMessages))

        // Replace temp user message and append assistant reply
        setMessages(prev => {
          const withoutTemp = prev.filter(m => m.id !== userMessage.id)
          return [...withoutTemp, userMsg, assistantMsg]
        })
      } else {
        // Save exchange (message + response) to database for Supabase users
        const { data: savedExchange, error: saveError } = await (supabase as any)
          .from("chat_messages")
          .insert({
            user_id: user.id,
            message: content.trim(),
            response: aiResponse.response || "I apologize, but I couldn't generate a response. Please try again.",
            document_refs: aiResponse.documentRefs ?? null
          })
          .select('id, user_id, message, response, created_at')
          .single()

        if (saveError) throw saveError

        // Replace temp user message and append assistant reply
        setMessages(prev => {
          const withoutTemp = prev.filter(m => m.id !== userMessage.id)
          return [
            ...withoutTemp,
            { id: `${savedExchange.id}-u`, content: savedExchange.message, type: 'user', created_at: savedExchange.created_at, user_id: savedExchange.user_id },
            { id: `${savedExchange.id}-a`, content: savedExchange.response, type: 'assistant', created_at: savedExchange.created_at, user_id: savedExchange.user_id },
          ]
        })
      }

    } catch (error) {
      console.error("Error sending message:", error)
      
      // Add error message to chat
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        content: "I apologize, there was an error processing your request. Please try again.",
        type: 'assistant',
        created_at: new Date().toISOString(),
        user_id: user.id
      }
      setMessages(prev => [...prev, errorMessage])

      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
      if (!isGoogleUser) {
        toast({
          title: "Error",
          description: "Failed to send message. Please try again.",
          variant: "destructive"
        })
      }
    } finally {
      setIsResponding(false)
    }
  }

  // Clear chat history
  const clearChat = async () => {
    if (!user) return

    try {
      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
      
      if (isGoogleUser) {
        // For Google users, clear from localStorage
        localStorage.removeItem(`chat_messages_${user.email}`)
        setMessages([])
      } else {
        // For Supabase users, clear from database
        const { error } = await (supabase as any)
          .from("chat_messages")
          .delete()
          .eq("user_id", user.id)

        if (error) throw error
        setMessages([])
      }

      toast({
        title: "Chat Cleared",
        description: "Chat history has been cleared",
      })
    } catch (error) {
      console.error("Error clearing chat:", error)
      const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
      if (!isGoogleUser) {
        toast({
          title: "Error",
          description: "Failed to clear chat history",
          variant: "destructive"
        })
      }
    }
  }

  // Migration function to move chat messages from ID-based keys to email-based keys
  const migrateChatToEmailKey = () => {
    if (!user || !user.email) return
    
    const isGoogleUser = localStorage.getItem('isAuthenticated') === 'true'
    if (!isGoogleUser) return
    
    const oldKey = `chat_messages_${user.id}`
    const newKey = `chat_messages_${user.email}`
    
    // Check if old key exists and new key doesn't
    const oldData = localStorage.getItem(oldKey)
    const newData = localStorage.getItem(newKey)
    
    if (oldData && !newData) {
      console.log('Migrating chat messages from ID-based key to email-based key')
      localStorage.setItem(newKey, oldData)
      localStorage.removeItem(oldKey)
      console.log('Chat migration completed')
    }
  }

  useEffect(() => {
    if (user) {
      migrateChatToEmailKey()
      fetchMessages()
    }
  }, [user])

  return {
    messages,
    loading,
    isResponding,
    sendMessage,
    clearChat,
    refetch: fetchMessages
  }
}