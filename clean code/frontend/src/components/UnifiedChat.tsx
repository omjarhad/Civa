import React, { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, FileText, Download, Save, Sparkles, Send, History, Archive, BookTemplate, ChevronDown, ChevronUp, Plus, MessageSquare, Edit, Trash2, Bot, User, Pencil, X } from 'lucide-react'
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/hooks/useLanguage"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useLocalStorage } from "@/hooks/useLocalStorage"
import { useDocuments } from "@/hooks/useDocuments"
import { useAIDocumentGenerator } from "@/hooks/useAIDocumentGenerator"
import { useLoadingMessage } from "@/hooks/useLoadingMessage"
import { Progress } from "@/components/ui/progress"
import { Document, Paragraph, TextRun, HeadingLevel, Packer } from 'docx'
import { saveAs } from 'file-saver'

export interface ChatMessage {
  id: string
  content: string
  type: 'user' | 'assistant'
  timestamp: Date
}

export interface ChatSession {
  id: string
  name: string
  messages: ChatMessage[]
  createdAt: Date
  lastActive: Date
}

export type AgentType = 'iso-standard' | 'document-first' | 'audit' | 'training' | 'vault'

interface UnifiedChatProps {
  agentType: AgentType
  agentName: string
  agentDescription: string
  agentIcon: React.ComponentType<{ className?: string }>
  agentColor?: string
  className?: string
  documents?: any[]
}

const isoStandardOptions = [
  { id: 'iso-9001', name: 'ISO 9001', description: 'Quality Management Systems' },
  { id: 'iso-14001', name: 'ISO 14001', description: 'Environmental Management' },
  { id: 'iso-27001', name: 'ISO 27001', description: 'Information Security' },
  { id: 'iso-45001', name: 'ISO 45001', description: 'Occupational Health & Safety' }
]

const agentResponseGenerators = {
  'iso-standard': async (message: string, documents?: any[], getDocumentContent?: (doc: any) => Promise<string>, generateAIDocument?: (request: string) => Promise<string>, language?: string): Promise<string> => {
    // Use the FastAPI backend for chat
    const { apiClient } = await import('@/services/api')
    
    try {
      // Call the backend chat API with language support
      const result = await apiClient.sendChatMessage({
        message: message,
        conversationHistory: [],
        context: 'ISO Standards consultation',
        language: language || 'en'  // Pass the user's language
      })
      // Extract the response text from the API response
      return result.response || result
    } catch (error) {
      console.error('Error generating chat response:', error)
      throw new Error('Failed to generate response. Please ensure the backend server is running.')
    }
  },

  'document-first': async (message: string, documents?: any[], getDocumentContent?: (doc: any) => Promise<string>, generateAIDocument?: (request: string) => Promise<string>, language?: string): Promise<string> => {
    try {
      // Use specialized document specialist AI for comprehensive, ChatGPT-quality responses
      const { aiDocumentGenerator } = await import('@/services/aiDocumentGenerator')
      const response = await aiDocumentGenerator.generateDocumentSpecialistResponse(message)
      return response
    } catch (error) {
      console.error('Error in document-first agent:', error)
      
      // Show error message with instructions for API setup
      return `**📋 Document Specialist Service Error**

❌ I encountered an issue generating your comprehensive response. This might be due to:

• **🔑 API Configuration**: OpenAI API key may not be configured properly
• **🌐 Network Issues**: Connection problems with the AI service  
• **⚡ Service Limits**: API rate limits or quota exceeded
• **🔧 System Issues**: Temporary service unavailability

## 🛠️ **Resolution Steps:**

### **1. Configure API Service**
- Add your OpenAI API key to environment variables as \`VITE_OPENAI_API_KEY\`
- Ensure the key has proper permissions and billing is active
- Restart the application after configuration

### **2. Verify Connection**
- Check your internet connection
- Try refreshing the page
- Wait a moment and retry your request

### **3. Alternative Options**
- Try a simpler version of your question
- Break complex requests into smaller parts
- Contact support if issues persist

## 📝 **What I Can Help With (Once Configured):**

### **Document Creation & Management**
• Professional policies, procedures, and manuals
• ISO standards documentation (27001, 9001, 45001, etc.)
• Compliance and regulatory documentation
• Business process documentation and workflows

### **Expert Guidance**
• Document structure and formatting best practices
• Template design and standardization
• Document control and version management
• Industry-specific documentation requirements

### **Implementation Support**
• Step-by-step creation guidance
• Quality assurance and review processes
• Training materials and user guides
• Document lifecycle management

🔄 **Please configure the API service and try your question again for comprehensive, expert-level assistance!**`

      throw error
    }
  },

  'audit': async (message: string, documents?: any[], getDocumentContent?: (doc: any) => Promise<string>, generateAIDocument?: (request: string) => Promise<string>, language?: string): Promise<string> => {
    try {
      const { apiClient } = await import('@/services/api')
      const result = await apiClient.sendChatMessage({
        message: message,
        conversationHistory: [],
        context: 'Audit preparation and compliance',
        language: language || 'en'
      })
      return result.response || result
    } catch (error) {
      console.error('Error generating audit response:', error)
      throw new Error('Failed to generate response. Please ensure the backend server is running.')
    }
  },

  'training': async (message: string, documents?: any[], getDocumentContent?: (doc: any) => Promise<string>, generateAIDocument?: (request: string) => Promise<string>, language?: string): Promise<string> => {
    try {
      const { apiClient } = await import('@/services/api')
      const result = await apiClient.sendChatMessage({
        message: message,
        conversationHistory: [],
        context: 'ISO training and education',
        language: language || 'en'
      })
      return result.response || result
    } catch (error) {
      console.error('Error generating training response:', error)
      throw new Error('Failed to generate response. Please ensure the backend server is running.')
    }
  },

  'vault': async (message: string, documents?: any[], getDocumentContent?: (doc: any) => Promise<string>, generateAIDocument?: (request: string) => Promise<string>, language?: string): Promise<string> => {
    const query = message.toLowerCase()
    
    // If no documents are available
    if (!documents || documents.length === 0) {
      return `**Document Vault is Empty**

📚 **Your vault is currently empty!**

To get started:
• **Upload documents** using the "Choose Files" button
• **Generate documents** using the Document Generator
• **Save generated documents** to your vault

Once you have documents, I can help you with:
• Finding specific information across all documents
• Summarizing document content intelligently
• Answering detailed questions about your documents
• Document analysis and insights
• Cross-document comparisons and relationships

Upload or create your first document to begin!`
    }
    
    // Enhanced document analysis and categorization
    const aiGeneratedDocs = documents.filter(doc => doc.category?.includes('AI Generated'))
    const uploadedDocs = documents.filter(doc => !doc.category?.includes('AI Generated'))
    const totalDocs = documents.length

    // List documents with enhanced categorization
    if (query.includes('list') || query.includes('show') || query.includes('what documents') || query.includes('inventory')) {
      const docsByCategory = documents.reduce((acc, doc) => {
        const category = doc.category || 'Uncategorized'
        if (!acc[category]) acc[category] = []
        acc[category].push(doc)
        return acc
      }, {})

      let response = `**📚 Your Document Library Overview**

**📊 Summary:**
• **Total Documents:** ${totalDocs}
• **AI Generated:** ${aiGeneratedDocs.length}
• **Uploaded Files:** ${uploadedDocs.length}

**📁 Documents by Category:**\n`

      Object.entries(docsByCategory).forEach(([category, docs]: [string, any[]]) => {
        response += `\n**${category}:**\n`
        docs.forEach(doc => {
          const size = doc.size ? `(${(doc.size / 1024).toFixed(1)}KB)` : ''
          const date = doc.created_at ? new Date(doc.created_at).toLocaleDateString() : ''
          response += `  • **${doc.name}** ${size} ${date}\n`
        })
      })

      response += `\n💡 **What you can ask me:**
• "Analyze [document name]" - Get detailed insights
• "Compare [doc1] and [doc2]" - Find similarities/differences  
• "Search for [keyword]" - Find content across all documents
• "Summarize all [category] documents" - Category overview
• "What compliance standards do I have?" - Standards analysis`

      return response
    }

    // Enhanced document search and analysis
    if (getDocumentContent) {
      try {
        // Keyword-based search across all documents
        if (query.includes('search') || query.includes('find')) {
          const searchTerms = query.match(/(?:search|find)(?:\s+for)?\s+(.+)/)?.[1]?.split(/\s+/) || []
          const results = []

          for (const doc of documents) {
            try {
              const content = await getDocumentContent(doc)
              const matches = searchTerms.filter(term => 
                content.toLowerCase().includes(term.toLowerCase()) ||
                doc.name.toLowerCase().includes(term.toLowerCase())
              )
              
              if (matches.length > 0) {
                // Find relevant excerpts
                const excerpts = []
                searchTerms.forEach(term => {
                  const index = content.toLowerCase().indexOf(term.toLowerCase())
                  if (index !== -1) {
                    const start = Math.max(0, index - 100)
                    const end = Math.min(content.length, index + 200)
                    const excerpt = content.substring(start, end)
                    excerpts.push(`...${excerpt}...`)
                  }
                })

                results.push({
                  doc,
                  matches: matches.length,
                  excerpts: excerpts.slice(0, 2) // Limit to 2 excerpts per doc
                })
              }
            } catch (error) {
              console.error(`Error reading ${doc.name}:`, error)
            }
          }

          if (results.length > 0) {
            results.sort((a, b) => b.matches - a.matches)
            let response = `**🔍 Search Results for "${searchTerms.join(' ')}"**\n\nFound ${results.length} relevant document(s):\n\n`
            
            results.slice(0, 5).forEach((result, index) => {
              response += `**${index + 1}. ${result.doc.name}** (${result.matches} matches)\n`
              response += `*Category: ${result.doc.category || 'Uncategorized'}*\n`
              if (result.excerpts.length > 0) {
                response += `📝 **Key excerpts:**\n`
                result.excerpts.forEach(excerpt => {
                  response += `"${excerpt}"\n`
                })
              }
              response += `\n---\n\n`
            })

            response += `💡 **Need more details?** Ask me to "analyze [document name]" for deeper insights!`
            return response
          } else {
            return `**🔍 No Results Found**\n\nI couldn't find "${searchTerms.join(' ')}" in any of your documents.\n\n**Suggestions:**\n• Try different keywords\n• Check document names: ${documents.map(d => d.name).join(', ')}\n• Ask me to "list documents" to see what's available`
          }
        }

        // Document comparison
        if (query.includes('compare') && query.includes('and')) {
          const compareMatch = query.match(/compare\s+(.+?)\s+and\s+(.+)/)
          if (compareMatch) {
            const [, doc1Name, doc2Name] = compareMatch
            const doc1 = documents.find(d => d.name.toLowerCase().includes(doc1Name.toLowerCase()))
            const doc2 = documents.find(d => d.name.toLowerCase().includes(doc2Name.toLowerCase()))
            
            if (doc1 && doc2) {
              const content1 = await getDocumentContent(doc1)
              const content2 = await getDocumentContent(doc2)
              
              return `**📊 Document Comparison**

**Document 1:** ${doc1.name}
- **Size:** ${doc1.size ? `${(doc1.size / 1024).toFixed(1)}KB` : 'Unknown'}
- **Category:** ${doc1.category || 'Uncategorized'}
- **Length:** ${content1.length} characters

**Document 2:** ${doc2.name}
- **Size:** ${doc2.size ? `${(doc2.size / 1024).toFixed(1)}KB` : 'Unknown'} 
- **Category:** ${doc2.category || 'Uncategorized'}
- **Length:** ${content2.length} characters

**📋 Quick Analysis:**
• **Content Similarity:** ${content1.length > 0 && content2.length > 0 ? 'Both contain substantial content' : 'One or both documents may be empty'}
• **Type Comparison:** ${doc1.category === doc2.category ? 'Same category' : 'Different categories'}
• **Relative Size:** ${doc1.size && doc2.size ? (doc1.size > doc2.size ? `${doc1.name} is larger` : `${doc2.name} is larger`) : 'Size comparison unavailable'}

💡 **For detailed content analysis, ask me specific questions about what each document covers!**`
            }
          }
        }

        // Specific document analysis
        const mentionedDoc = documents.find(doc => 
          query.includes(doc.name.toLowerCase()) ||
          doc.name.toLowerCase().includes(query.replace(/analyze|summarize|what does|tell me about/g, '').trim())
        )

        if (mentionedDoc || query.includes('analyze') || query.includes('summarize')) {
          const targetDoc = mentionedDoc || documents[0] // Default to first doc if no specific match
          const content = await getDocumentContent(targetDoc)
          
          // Enhanced document analysis
          const wordCount = content.split(/\s+/).length
          const lines = content.split('\n').length
          const sections = content.match(/^#{1,6}\s+.+$/gm) || []
          const hasMetadata = content.includes('**Document Type:**') || content.includes('**Generated:**')
          
          // Analyze content structure
          let analysis = `**📄 Document Analysis: ${targetDoc.name}**

**📊 Document Statistics:**
• **Size:** ${targetDoc.size ? `${(targetDoc.size / 1024).toFixed(1)}KB` : 'Unknown'}
• **Word Count:** ${wordCount} words
• **Lines:** ${lines}
• **Sections:** ${sections.length} identified headings
• **Category:** ${targetDoc.category || 'Uncategorized'}
• **Type:** ${hasMetadata ? 'AI Generated Document' : 'Uploaded Document'}

**🔍 Content Structure:**`

          if (sections.length > 0) {
            analysis += `\n**📑 Section Headings:**\n`
            sections.slice(0, 10).forEach((section, index) => {
              analysis += `${index + 1}. ${section.replace(/^#+\s*/, '')}\n`
            })
            if (sections.length > 10) {
              analysis += `... and ${sections.length - 10} more sections\n`
            }
          }

          // Extract key content preview
          const preview = content.substring(0, 800)
          analysis += `\n**📝 Content Preview:**\n"${preview}${content.length > 800 ? '...' : ''}"\n\n`

          // Identify key topics
          const commonWords = content.toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 4)
            .filter(word => !['document', 'section', 'policy', 'procedure', 'shall', 'should', 'requirements'].includes(word))
          
          const wordFreq: Record<string, number> = {}
          commonWords.forEach(word => {
            wordFreq[word] = (wordFreq[word] || 0) + 1
          })
          
          const topWords = Object.entries(wordFreq)
            .sort(([,a], [,b]) => (b as number) - (a as number))
            .slice(0, 8)
            .map(([word]) => word)

          if (topWords.length > 0) {
            analysis += `**🏷️ Key Topics:** ${topWords.join(', ')}\n\n`
          }

          analysis += `💡 **Ask me specific questions about this document for detailed answers!**`
          
          return analysis
        }

        // Standards compliance analysis
        if (query.includes('compliance') || query.includes('standard') || query.includes('iso') || query.includes('regulation')) {
          const complianceDocs = documents.filter(doc => 
            doc.name.toLowerCase().includes('iso') ||
            doc.name.toLowerCase().includes('compliance') ||
            doc.name.toLowerCase().includes('standard') ||
            doc.category?.toLowerCase().includes('iso') ||
            doc.category?.toLowerCase().includes('compliance')
          )

          if (complianceDocs.length > 0) {
            let response = `**🏛️ Compliance & Standards Analysis**\n\n**📋 Compliance-Related Documents Found:** ${complianceDocs.length}\n\n`
            
            for (const doc of complianceDocs.slice(0, 5)) {
              try {
                const content = await getDocumentContent(doc)
                const standards = content.match(/ISO\s+\d+/g) || []
                const regulations = content.match(/GDPR|SOX|HIPAA|PCI-DSS|COSO/gi) || []
                
                response += `**${doc.name}**\n`
                response += `• Category: ${doc.category || 'Uncategorized'}\n`
                if (standards.length > 0) response += `• Standards: ${[...new Set(standards)].join(', ')}\n`
                if (regulations.length > 0) response += `• Regulations: ${[...new Set(regulations)].join(', ')}\n`
                response += `\n`
              } catch (error) {
                response += `**${doc.name}** (Content analysis unavailable)\n\n`
              }
            }

            response += `💡 **For detailed compliance analysis, ask me about specific standards or documents!**`
            return response
          }
        }

        // General document question answering
        if (query.includes('what') || query.includes('how') || query.includes('why') || query.includes('when')) {
          // Try to find the most relevant document
          const relevantDocs = documents.filter(doc => {
            const queryWords = query.split(' ').filter(word => word.length > 3)
            return queryWords.some(word => 
              doc.name.toLowerCase().includes(word.toLowerCase()) ||
              doc.category?.toLowerCase().includes(word.toLowerCase())
            )
          })
      
      if (relevantDocs.length > 0) {
        const doc = relevantDocs[0]
          const content = await getDocumentContent(doc)
            
            // Extract relevant sections based on query
            const sections = content.split(/\n#{1,6}\s+/g)
            const relevantSection = sections.find(section => 
              query.split(' ').some(word => 
                word.length > 3 && section.toLowerCase().includes(word.toLowerCase())
              )
            ) || sections[1] // Default to first section after title

            return `**💡 Answer from ${doc.name}**

${relevantSection ? relevantSection.substring(0, 1000) + (relevantSection.length > 1000 ? '...' : '') : 'No specific section found, but the document may contain relevant information.'}

---

*Source: ${doc.name} (${doc.category || 'Uncategorized'})*

**💬 For more specific information, try asking:**
• "Analyze ${doc.name}" for complete document overview
• "Search for [specific keyword]" to find exact content
• "What sections does ${doc.name} cover?" for structure details`
          }
        }

        } catch (error) {
        console.error('Error in vault agent:', error)
        return `**⚠️ Error Processing Documents**

I encountered an issue while analyzing your documents. This might be temporary.

**You can try:**
• Asking a simpler question
• Specifying a document name directly
• Listing your documents first to see what's available

Please try again or contact support if the issue persists.`
      }
    }
    
    // Enhanced default response with document context
    return `**🤖 Document Vault Assistant**

📚 **I have access to ${totalDocs} document(s) in your vault:**
• ${aiGeneratedDocs.length} AI generated documents
• ${uploadedDocs.length} uploaded files

**🔧 I can help you with:**
• **🔍 Smart Search** - "Find information about [topic]"
• **📊 Document Analysis** - "Analyze [document name]"  
• **📋 Content Summary** - "Summarize [document name]"
• **🔄 Comparison** - "Compare [doc1] and [doc2]"
• **✅ Compliance Check** - "What compliance standards do I have?"
• **📁 Organization** - "List all documents by category"

**💡 Try asking:**
• "What documents do I have?"
• "Search for ISO requirements"
• "Analyze my security policies"  
• "Compare quality procedures"

How can I help you explore your document vault today?`
  }
}

export function UnifiedChat({ 
  agentType, 
  agentName, 
  agentDescription, 
  agentIcon: AgentIcon,
  agentColor = "bg-primary",
  className = "",
  documents = []
}: UnifiedChatProps) {
  const { toast } = useToast()
  const { currentLanguage, t } = useLanguage()
  const { saveGeneratedDocument, getDocumentContent } = useDocuments()
  const [chatSessions, setChatSessions] = useLocalStorage<ChatSession[]>(`chat-sessions-${agentType}`, [])
  const [activeSessionId, setActiveSessionId] = useLocalStorage<string | null>(`active-session-${agentType}`, null)
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState("")
  const [deleteConfirmSession, setDeleteConfirmSession] = useState<string | null>(null)

  // Dynamic loading messages based on agent type
  const getLoadingMessages = () => {
    switch (agentType) {
      case 'audit':
        return [
          "Thinking...",
          "Analyzing audit requirements...",
          "Preparing audit guidance...",
          "Almost done! Just a few seconds left...",
          "Finalizing response..."
        ]
      case 'document':
        return [
          "Thinking...",
          "Analyzing document requirements...",
          "Creating document structure...",
          "Writing content...",
          "Almost done! Just a few seconds left...",
          "Finalizing your document..."
        ]
      case 'iso':
        return [
          "Thinking...",
          "Analyzing ISO standard requirements...",
          "Preparing compliance guidance...",
          "Almost done! Just a few seconds left...",
          "Finalizing response..."
        ]
      default:
        return [
          "Thinking...",
          "Processing your request...",
          "Almost done! Just a few seconds left...",
          "Finalizing response..."
        ]
    }
  }

  const { currentMessage: chatMessage, progress: chatProgress, reset: resetChatMessage, complete: completeChatMessage } = useLoadingMessage({
    messages: getLoadingMessages(),
    interval: 2000,
    showProgress: true
  })

  // AI Document generator function
  const generateAIDocument = async (request: string): Promise<string> => {
    try {
      const { aiDocumentGenerator } = await import('@/services/aiDocumentGenerator')
      const document = await aiDocumentGenerator.generateCustomDocument(request)
      return document.content
    } catch (error) {
      console.error('Error generating AI document:', error)
      throw error
    }
  }

  // Helper function to detect ISO standard from message and generate appropriate name
  const detectISOStandard = (message: string): string => {
    const lowerMessage = message.toLowerCase()
    if (lowerMessage.includes('9001') || lowerMessage.includes('quality')) return 'ISO 9001'
    if (lowerMessage.includes('14001') || lowerMessage.includes('environmental')) return 'ISO 14001'
    if (lowerMessage.includes('27001') || lowerMessage.includes('security') || lowerMessage.includes('information security')) return 'ISO 27001'
    if (lowerMessage.includes('45001') || lowerMessage.includes('safety') || lowerMessage.includes('health')) return 'ISO 45001'
    return 'Untitled'
  }

  // Create new chat session
  const createNewChatSession = (isoStandardId?: string) => {
    const isoOption = isoStandardOptions.find(opt => opt.id === isoStandardId)
    const newSession: ChatSession = {
      id: `session-${Date.now()}`,
      name: isoOption?.name || 'Untitled',
      messages: [],
      createdAt: new Date(),
      lastActive: new Date()
    }

    setChatSessions(prev => [...prev, newSession])
    setActiveSessionId(newSession.id)

    toast({
      title: "New Chat Created",
      description: `Started new conversation`,
    })
  }

  const startEditingSessionName = (sessionId: string, currentName: string) => {
    setEditingSessionId(sessionId)
    setEditingName(currentName)
  }

  const commitEditingSessionName = () => {
    if (!editingSessionId) return
    const newName = (editingName || "").trim() || "Untitled"
    setChatSessions(prev => prev.map(session =>
      session.id === editingSessionId ? { ...session, name: newName } : session
    ))
    setEditingSessionId(null)
  }

  const cancelEditingSessionName = () => {
    setEditingSessionId(null)
  }

  // Get active session
  const activeSession = chatSessions.find(session => session.id === activeSessionId)

  // Initialize with first session or create one if none exist
  React.useEffect(() => {
    if (chatSessions.length === 0) {
      // Create initial session
      const initialSession: ChatSession = {
        id: `session-${Date.now()}`,
        name: 'Untitled',
        messages: [],
        createdAt: new Date(),
        lastActive: new Date()
      }
      setChatSessions([initialSession])
      setActiveSessionId(initialSession.id)
    } else if (!activeSessionId && chatSessions.length > 0) {
      setActiveSessionId(chatSessions[0].id)
    }
  }, [chatSessions.length, activeSessionId, setChatSessions, setActiveSessionId])

  const generateResponse = async (message: string, documents?: any[]): Promise<string> => {
    const generator = agentResponseGenerators[agentType]
    const fallbackMessage = t('askMeAnything')
    
    if (agentType === 'vault') {
      return generator ? await generator(message, documents, getDocumentContent, undefined, currentLanguage) : fallbackMessage
    }
    if (agentType === 'document-first') {
      return generator ? await generator(message, documents, getDocumentContent, generateAIDocument, currentLanguage) : fallbackMessage
    }
    if (agentType === 'iso-standard') {
      return generator ? await generator(message, documents, getDocumentContent, undefined, currentLanguage) : fallbackMessage
    }
    if (agentType === 'audit') {
      return generator ? await generator(message, undefined, undefined, undefined, currentLanguage) : fallbackMessage
    }
    if (agentType === 'training') {
      return generator ? await generator(message, undefined, undefined, undefined, currentLanguage) : fallbackMessage
    }
    return generator ? generator(message, undefined, undefined, undefined, currentLanguage) : fallbackMessage
  }

  const sendMessage = async () => {
    if (!input.trim()) return

    let currentSession = activeSession
    
    // If no active session, create one based on the message content
    if (!currentSession) {
      const detectedISO = detectISOStandard(input)
      const isoOption = isoStandardOptions.find(opt => opt.name === detectedISO)
      createNewChatSession(isoOption?.id)
      // Wait for the session to be created
      setTimeout(() => sendMessage(), 100)
      return
    }

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      content: input.trim(),
      type: 'user',
      timestamp: new Date()
    }

    const messageToProcess = input.trim()
    setInput("")
    setIsLoading(true)
    resetChatMessage()

    // Add both user message and AI response in one state update to prevent race conditions
    setTimeout(async () => {
      try {
        const aiResponse = await generateResponse(messageToProcess, documents)
        completeChatMessage()
        
        // Ensure response is a string
        const responseContent = typeof aiResponse === 'string' ? aiResponse : JSON.stringify(aiResponse)
        
        const assistantMessage: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          content: responseContent,
          type: 'assistant',
          timestamp: new Date()
        }

        setChatSessions(prev => prev.map(session => 
          session.id === currentSession!.id 
            ? { 
                ...session, 
                messages: [...session.messages, userMessage, assistantMessage],
                lastActive: new Date(),
                // Auto-rename if this is the first message and it's untitled
                name: session.messages.length === 0 && (session.name === 'Untitled') 
                  ? detectISOStandard(messageToProcess).replace('ISO ', '').trim() 
                  : session.name
              }
            : session
        ))
      } catch (error) {
        console.error('Error generating response:', error)
        
        // Show error message in chat
        const errorMessage: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          content: `**Error**: ${error instanceof Error ? error.message : 'Unable to generate response. Please check your API configuration and try again.'}`,
          type: 'assistant',
          timestamp: new Date()
        }

        setChatSessions(prev => prev.map(session => 
          session.id === currentSession!.id 
            ? { 
                ...session, 
                messages: [...session.messages, userMessage, errorMessage],
                lastActive: new Date()
              }
            : session
        ))
        
        // Show toast notification
        toast({
          title: "Response Error",
          description: error instanceof Error ? error.message : "Please check your API configuration",
          variant: "destructive"
        })
      }
      setIsLoading(false)
    }, 1000)
  }

  const confirmDeleteSession = (sessionId: string) => {
    if (chatSessions.length <= 1) {
      toast({
        title: "Cannot Delete",
        description: "You must have at least one chat session",
        variant: "destructive"
      })
      return
    }
    setDeleteConfirmSession(sessionId)
  }

  const deleteSession = (sessionId: string) => {
    setChatSessions(prev => {
      const filtered = prev.filter(s => s.id !== sessionId)
      // If we deleted the active session, switch to the first remaining one
      if (activeSessionId === sessionId && filtered.length > 0) {
        setActiveSessionId(filtered[0].id)
      }
      return filtered
    })

    setDeleteConfirmSession(null)
    toast({
      title: "Chat Deleted",
      description: "Chat session has been removed",
    })
  }

  const clearActiveSession = () => {
    if (!activeSession) return

    setChatSessions(prev => prev.map(session => 
      session.id === activeSession.id 
        ? { ...session, messages: [] }
        : session
    ))

    toast({
      title: "Chat Cleared",
      description: "Chat messages have been cleared",
    })
  }

  // Don't render until we have sessions initialized
  if (chatSessions.length === 0) {
    return (
      <div className={`flex h-screen ${className}`}>
        <div className="w-64 bg-muted/20 border-r flex flex-col">
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 ${agentColor} rounded-lg flex items-center justify-center`}>
                <AgentIcon className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-foreground truncate">{agentName}</h2>
                <p className="text-xs text-muted-foreground truncate">Loading...</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <Bot className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
            <p className="text-lg font-medium mb-2">Initializing Chat...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`flex h-screen ${className}`}>
      {/* ChatGPT-style Vertical Sidebar */}
      <div className="w-64 bg-muted/20 border-r flex flex-col">
        {/* Agent Header */}
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 ${agentColor} rounded-lg flex items-center justify-center`}>
              <AgentIcon className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-foreground truncate">{agentName}</h2>
              <p className="text-xs text-muted-foreground truncate">{agentDescription}</p>
            </div>
          </div>
        </div>

        {/* New Chat Button */}
        <div className="p-3 border-b">
          <Button
            variant="outline"
            className="w-full justify-start gap-2 text-sm"
            onClick={() => createNewChatSession()}
          >
            <Plus className="w-4 h-4" />
            New Chat
          </Button>
        </div>

        {/* Chat Sessions List */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="p-2 space-y-1">
            {chatSessions.map((session) => (
              <div
                key={session.id}
                className={`group relative flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-all duration-200 ${
                  activeSessionId === session.id
                    ? 'bg-primary/10 border border-primary/20 text-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                }`}
                onClick={() => setActiveSessionId(session.id)}
              >
                {/* Chat Icon */}
                <MessageSquare className="w-4 h-4 flex-shrink-0" />
                
                {/* Session Name */}
                <div className="flex-1 min-w-0">
                  {editingSessionId === session.id ? (
                    <Input
                      autoFocus
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') { e.preventDefault(); commitEditingSessionName() }
                        if (e.key === 'Escape') { e.preventDefault(); cancelEditingSessionName() }
                      }}
                      onBlur={commitEditingSessionName}
                      className="h-6 px-2 py-0 text-xs bg-transparent border-none focus:ring-1 focus:ring-primary"
                    />
                  ) : (
                    <span
                      className="text-sm truncate block"
                      onDoubleClick={(e) => {
                        e.stopPropagation()
                        startEditingSessionName(session.id, session.name)
                      }}
                      title={session.name}
                    >
                      {session.name}
                    </span>
                  )}
                  
                  {/* Message count */}
                  <div className="text-xs text-muted-foreground">
                    {session.messages.length} messages
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {editingSessionId !== session.id && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-6 h-6 p-0 hover:bg-muted"
                      onClick={(e) => { e.stopPropagation(); startEditingSessionName(session.id, session.name) }}
                      title="Rename"
                    >
                      <Pencil className="w-3 h-3" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation()
                      confirmDeleteSession(session.id)
                    }}
                    title="Delete chat"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={clearActiveSession}
            className="w-full justify-start gap-2 text-sm text-muted-foreground hover:text-foreground"
            disabled={!activeSession}
            title="Clear current chat"
          >
            <Trash2 className="w-4 h-4" />
            Clear Chat
          </Button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="p-4 border-b bg-background">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            <h1 className="text-lg font-semibold">Chat with {agentName}</h1>
            {activeSession && (
              <Badge variant="secondary" className="text-xs">
                {activeSession.name}
              </Badge>
            )}
          </div>
        </div>

        {/* Chat Content */}
        <div className="flex-1 overflow-hidden">
          {activeSession ? (
            <div className="h-full flex flex-col p-6 space-y-4">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto space-y-4 p-4 border rounded-lg bg-muted/20">
                {activeSession.messages.length === 0 ? (
                  <div className="text-center text-muted-foreground py-12">
                    <Bot className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="text-lg font-medium mb-2">Start a conversation</p>
                    <p className="text-sm">Ask about {activeSession.name} or any ISO topic!</p>
                  </div>
                ) : (
                  activeSession.messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`flex gap-3 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                              message.type === 'user' ? 'bg-primary' : 'bg-muted'
                            }`}>
                              {message.type === 'user' ? (
                                <User className="w-4 h-4 text-primary-foreground" />
                              ) : (
                                <Bot className="w-4 h-4 text-muted-foreground" />
                              )}
                            </div>
                            <div className={`rounded-lg p-4 ${
                              message.type === 'user' 
                                ? 'bg-primary text-primary-foreground' 
                                : 'bg-background border text-foreground'
                            }`}>
                              <div className="text-sm leading-relaxed space-y-1 max-h-96 overflow-y-auto">
                                {String(message.content || '').split('\n').map((line, index) => {
                                  // Handle empty lines
                                  if (!line.trim()) {
                                    return <div key={index} className="h-2"></div>
                                  }
                                  
                                  // Handle horizontal rules ---
                                  if (line.trim() === '---') {
                                    return <hr key={index} className="my-3 border-border" />
                                  }
                                  
                                  // Handle main headers starting with emojis and **
                                  if (/^[🔐📄🧩📌]/u.test(line) && line.includes('**')) {
                                    const cleanLine = line.replace(/\*\*/g, '')
                                    return <h3 key={index} className="font-bold text-base mt-4 mb-2 text-blue-600 dark:text-blue-400">{cleanLine}</h3>
                                  }
                                  
                                  // Handle numbered items (1., 2., etc.)
                                  if (/^\d+\.\s/.test(line)) {
                                    const content = line.replace(/^\d+\.\s/, '')
                                    const parts = content.split(/(\*\*[^*]+\*\*)/g)
                                    return (
                                      <div key={index} className="mb-2 pl-2">
                                        <span className="font-medium text-blue-600 dark:text-blue-400">{line.match(/^\d+\./)[0]} </span>
                                        {parts.map((part, partIndex) => 
                                          part.startsWith('**') && part.endsWith('**')
                                            ? <strong key={partIndex} className="font-semibold">{part.slice(2, -2)}</strong>
                                            : <span key={partIndex}>{part}</span>
                                        )}
                                      </div>
                                    )
                                  }
                                  
                                  // Handle table headers (|---|---|) - hide them
                                  if (line.includes('|') && line.includes('-')) {
                                    return null
                                  }
                                  
                                  // Handle table rows
                                  if (line.includes('|') && !line.includes('-')) {
                                    const cells = line.split('|').map(cell => cell.trim()).filter(cell => cell)
                                    if (cells.length >= 2) {
                                      const gridCols = cells.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                                      return (
                                        <div key={index} className={`grid ${gridCols} gap-2 p-2 bg-muted/50 rounded text-xs mb-1`}>
                                          {cells.map((cell, cellIndex) => (
                                            <div key={cellIndex} className={cellIndex === 0 ? "font-medium" : ""}>
                                              {cell.includes('✅') || cell.includes('❌') ? (
                                                <span className="text-center block">{cell}</span>
                                              ) : (
                                                cell
                                              )}
                                            </div>
                                          ))}
                                        </div>
                                      )
                                    }
                                  }
                                  
                                  // Handle bullet points
                                  if (line.startsWith('• ') || line.startsWith('- ')) {
                                    const content = line.replace(/^[•-]\s*/, '')
                                    const parts = content.split(/(\*\*[^*]+\*\*)/g)
                                    return (
                                      <div key={index} className="mb-1 pl-4">
                                        <span className="text-blue-600 dark:text-blue-400 mr-2">•</span>
                                        {parts.map((part, partIndex) => 
                                          part.startsWith('**') && part.endsWith('**')
                                            ? <strong key={partIndex} className="font-semibold">{part.slice(2, -2)}</strong>
                                            : <span key={partIndex}>{part}</span>
                                        )}
                                      </div>
                                    )
                                  }
                                  
                                  // Handle bold text **text**
                                  if (line.includes('**')) {
                                    const parts = line.split(/(\*\*[^*]+\*\*)/g)
                                    return (
                                      <div key={index} className="mb-1">
                                        {parts.map((part, partIndex) => 
                                          part.startsWith('**') && part.endsWith('**')
                                            ? <strong key={partIndex} className="font-semibold">{part.slice(2, -2)}</strong>
                                            : <span key={partIndex}>{part}</span>
                                        )}
                                      </div>
                                    )
                                  }
                                  
                                  // Handle section headers with emojis (without **)
                                  if (/^[🎯📈🔧💼🚀✅🔒]/u.test(line)) {
                                    return <div key={index} className="mt-3 mb-2 font-medium text-blue-600 dark:text-blue-400">{line}</div>
                                  }
                                  
                                  // Regular text lines
                                  return <div key={index} className="mb-1">{line}</div>
                                })}
                              </div>
                              {message.type === 'assistant' && String(message.content || '').includes('I\'ve created your') && (
                                <div className="mt-3 flex gap-2">
                                  <button
                                    className="text-sm bg-primary text-primary-foreground px-3 py-2 rounded-md hover:bg-primary/90 inline-flex items-center gap-2"
                                    onClick={async () => {
                                      try {
                                        // Extract document content (skip the intro line)
                                        const lines = String(message.content || '').split('\n')
                                        const contentStart = lines.findIndex(line => line.includes('**') && line.includes('Document'))
                                        const documentContent = lines.slice(contentStart).join('\n')
                                        
                                        // Extract document name for filename
                                        const documentName = message.content.match(/\*\*(.+?)\*\*/)?.[1] || 'Generated Document'
                                        
                                        // Process content into Word document paragraphs
                                        const paragraphs: Paragraph[] = []
                                        const contentLines = documentContent.split('\n')
                                        
                                        // Document title
                                        paragraphs.push(
                                          new Paragraph({
                                            children: [
                                              new TextRun({
                                                text: documentName,
                                                bold: true,
                                                size: 32, // 16pt font
                                              }),
                                            ],
                                            heading: HeadingLevel.TITLE,
                                            spacing: { after: 200 },
                                          })
                                        )
                                        
                                        // Process each line
                                        for (const line of contentLines) {
                                          if (line.trim() === '') {
                                            paragraphs.push(new Paragraph({ children: [new TextRun({ text: '' })] }))
                                            continue
                                          }
                                          
                                          const isHeader = line.startsWith('##') || line.startsWith('**') && line.endsWith('**')
                                          
                                          if (isHeader) {
                                            const headerText = line.replace(/[#*]/g, '').trim()
                                            paragraphs.push(
                                              new Paragraph({
                                                children: [
                                                  new TextRun({
                                                    text: headerText,
                                                    bold: true,
                                                    size: 24, // 12pt font
                                                  }),
                                                ],
                                                heading: HeadingLevel.HEADING_2,
                                                spacing: { before: 200, after: 100 },
                                              })
                                            )
                                          } else {
                                            paragraphs.push(
                                              new Paragraph({
                                                children: [
                                                  new TextRun({
                                                    text: line,
                                                    size: 22, // 11pt font
                                                  }),
                                                ],
                                                spacing: { after: 100 },
                                              })
                                            )
                                          }
                                        }
                                        
                                        // Create and download Word document
                                        const doc = new Document({
                                          sections: [
                                            {
                                              properties: {},
                                              children: paragraphs,
                                            },
                                          ],
                                        })
                                        
                                        const blob = await Packer.toBlob(doc)
                                        const filename = documentName.replace(/[^a-zA-Z0-9]/g, '_') + '.docx'
                                        saveAs(blob, filename)
                                        
                                      } catch (error) {
                                        console.error('Error generating Word document:', error)
                                        toast({
                                          title: "Download Error",
                                          description: "Failed to generate Word document. Please try again.",
                                          variant: "destructive"
                                        })
                                      }
                                    }}
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    Download Word
                                  </button>
                                  
                                  <button
                                    className="text-sm bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 inline-flex items-center gap-2"
                                    onClick={async () => {
                                      try {
                                        // Extract document content (skip the intro line)
                                        const lines = message.content.split('\n')
                                        const contentStart = lines.findIndex(line => line.includes('**') && line.includes('Document'))
                                        const documentContent = lines.slice(contentStart).join('\n')
                                        
                                        // Extract document name for filename
                                        const documentName = message.content.match(/\*\*(.+?)\*\*/)?.[1] || 'Document'
                                        const filename = documentName.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_')
                                        
                                        await saveGeneratedDocument(documentContent, filename, 'AI Generated')
                                      } catch (error) {
                                        console.error('Error saving document:', error)
                                      }
                                    }}
                                  >
                                    <Save className="w-4 h-4" />
                                    Save to Vault
                                  </button>
                                </div>
                              )}
                              <div className="flex items-center justify-between mt-3">
                                <Badge variant={message.type === 'user' ? 'secondary' : 'outline'} className="text-xs">
                                  {message.type === 'user' ? 'You' : agentName}
                                </Badge>
                                <span className="text-xs opacity-70">
                                  {new Date(message.timestamp).toLocaleTimeString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                    
                
                {isLoading && (
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                      <Bot className="w-4 h-4 text-muted-foreground animate-pulse" />
                    </div>
                    <div className="bg-background border rounded-lg p-4 flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        <p className="text-sm font-medium">{chatMessage}</p>
                      </div>
                      <Progress value={chatProgress} className="h-1.5" />
                      <p className="text-xs text-muted-foreground">
                        {chatProgress < 30 ? "Processing your request..." : 
                         chatProgress < 70 ? "Generating response..." : 
                         "Almost done! Just a few seconds left..."}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="flex gap-2">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Ask about ${activeSession.name}...`}
                  className="min-h-[60px] resize-none flex-1"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      sendMessage()
                    }
                  }}
                  disabled={isLoading}
                />
                <Button 
                  onClick={sendMessage} 
                  disabled={!input.trim() || isLoading}
                  size="icon"
                  className="shrink-0 h-[60px] w-[60px]"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <Bot className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                <p className="text-lg font-medium mb-2">No Active Chat</p>
                <p className="text-sm">Select a chat from the sidebar or create a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmSession !== null} onOpenChange={() => setDeleteConfirmSession(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Chat Session</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this chat session? This action cannot be undone and all messages in this chat will be permanently lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deleteConfirmSession && deleteSession(deleteConfirmSession)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
