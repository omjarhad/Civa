import React, { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, FileText, Download, Save, Sparkles, Send, History, Archive, BookTemplate, ChevronDown, ChevronUp, Plus, MessageSquare, Edit, Trash2, Bot, User } from 'lucide-react'
import { useToast } from "@/hooks/use-toast"
import { Document, Paragraph, TextRun, HeadingLevel, Packer } from 'docx'
import { saveAs } from 'file-saver'
import { useChatHistory, ChatMessage } from '@/hooks/useChatHistory'
import { useDocuments } from '@/hooks/useDocuments'
import { useLanguage, getLanguageNameForAI } from '@/hooks/useLanguage'
import { useLoadingMessage } from '@/hooks/useLoadingMessage'
import { Progress } from '@/components/ui/progress'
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

interface DocumentGeneratorProps {
  className?: string
}



interface GeneratedDocument {
  content: string
  title: string
  type: string
  metadata?: {
    documentType?: string
    industry?: string
    standard?: string
    complexity?: string
    targetAudience?: string
    generatedAt?: string
    wordCount?: number
    sections?: string[]
  }
}

interface DocumentRequest {
  type: string
  topic: string
  requirements?: string[]
  format?: 'procedure' | 'policy' | 'manual' | 'instruction' | 'checklist' | 'template' | 'sop' | 'work-instruction' | 'guide'
  industry?: string
  standard?: string
  companyName?: string
  department?: string
  targetAudience?: string
  complexity?: 'basic' | 'intermediate' | 'advanced'
  customFields?: Record<string, any>
  language?: string
}

interface ChatSession {
  id: string
  name: string
  messages: ChatMessage[]
  createdAt: Date
  lastActive: Date
}

export function DocumentGenerator({ className = "" }: DocumentGeneratorProps) {
  const { toast } = useToast()
  const { saveGeneratedDocument } = useDocuments()
  const { currentLanguage } = useLanguage()
  
  const [input, setInput] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSavingToVault, setIsSavingToVault] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)

  // Dynamic loading messages for document generation
  const documentLoadingMessages = [
    "Thinking...",
    "Analyzing your requirements...",
    "Creating document structure...",
    "Writing content...",
    "Almost done! Just a few seconds left...",
    "Finalizing your document..."
  ]
  
  const { currentMessage: docMessage, progress: docProgress, reset: resetDocMessage, complete: completeDocMessage } = useLoadingMessage({
    messages: documentLoadingMessages,
    interval: 2000,
    showProgress: true
  })
  
  // Chat session management
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([])
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null)
  const [deleteConfirmSession, setDeleteConfirmSession] = useState<string | null>(null)

  // Get active session
  const activeSession = chatSessions.find(session => session.id === activeSessionId)

  // Initialize with first session or create one if none exist
  React.useEffect(() => {
    if (chatSessions.length === 0) {
      // Create initial session
      const initialSession: ChatSession = {
        id: `session-${Date.now()}`,
        name: 'New Document',
        messages: [],
        createdAt: new Date(),
        lastActive: new Date()
      }
      setChatSessions([initialSession])
      setActiveSessionId(initialSession.id)
    } else if (!activeSessionId && chatSessions.length > 0) {
      setActiveSessionId(chatSessions[0].id)
    }
  }, [chatSessions.length, activeSessionId])

  const createNewChatSession = () => {
    const newSession: ChatSession = {
      id: `session-${Date.now()}`,
      name: 'New Document',
      messages: [],
      createdAt: new Date(),
      lastActive: new Date()
    }
    setChatSessions(prev => [newSession, ...prev])
    setActiveSessionId(newSession.id)
    
    toast({
      title: "New Chat Created",
      description: "Started a new document generation session",
    })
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

  const updateSessionName = (sessionId: string, newName: string) => {
    setChatSessions(prev => prev.map(session => 
      session.id === sessionId 
        ? { ...session, name: newName, lastActive: new Date() }
        : session
    ))
    setEditingSessionId(null)
  }

  const cancelEditingSessionName = () => {
    setEditingSessionId(null)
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

  // Comprehensive Policy Library Templates based on Policy Library.html
  const documentTemplates = [
    {
      category: "Governance & ISMS Core",
      templates: [
        {
          title: "Information Security Policy",
          prompt: "Create a comprehensive Information Security Policy for enterprise organizations covering data protection, access controls, incident response, employee responsibilities, and compliance with ISO 27001:2022 requirements",
          type: "Policy",
          icon: "🔒"
        },
        {
          title: "ISMS Scope & Governance Policy",
          prompt: "Generate an ISMS Scope & Governance Policy defining the information security management system boundaries, governance structure, roles and responsibilities, and management oversight",
          type: "Policy",
          icon: "🏛️"
        },
        {
          title: "Risk Management Policy",
          prompt: "Create a Risk Management Policy establishing enterprise-wide risk assessment procedures, risk appetite framework, mitigation strategies, and continuous monitoring processes",
          type: "Policy",
          icon: "⚠️"
        },
        {
          title: "Compliance & Regulatory Policy",
          prompt: "Write a Compliance & Regulatory Policy covering regulatory requirements, compliance monitoring, reporting obligations, and enforcement mechanisms",
          type: "Policy",
          icon: "📋"
        },
        {
          title: "Document & Records Management Policy",
          prompt: "Generate a Document & Records Management Policy for proper document lifecycle management, version control, retention schedules, and disposal procedures",
          type: "Policy",
          icon: "📄"
        },
        {
          title: "Roles, Responsibilities & Accountability Policy",
          prompt: "Create a Roles, Responsibilities & Accountability Policy defining clear organizational roles, decision-making authority, accountability frameworks, and performance expectations",
          type: "Policy",
          icon: "👥"
        },
        {
          title: "Third-Party / Supplier Security Policy",
          prompt: "Write a Third-Party / Supplier Security Policy covering vendor risk assessment, security requirements, contract management, and ongoing monitoring of external partners",
          type: "Policy",
          icon: "🤝"
        },
        {
          title: "Audit & Assurance Policy",
          prompt: "Generate an Audit & Assurance Policy establishing internal audit procedures, external audit coordination, audit findings management, and continuous improvement processes",
          type: "Policy",
          icon: "🔍"
        }
      ]
    },
    {
      category: "Access & Identity Management",
      templates: [
        {
          title: "Access Control Policy",
          prompt: "Create an Access Control Policy defining user access management, privilege escalation procedures, access review processes, and segregation of duties requirements",
          type: "Policy",
          icon: "🔐"
        },
        {
          title: "Password & Authentication Policy",
          prompt: "Generate a Password & Authentication Policy covering password complexity requirements, multi-factor authentication, password management, and authentication security controls",
          type: "Policy",
          icon: "🔑"
        },
        {
          title: "Privileged Access Management (PAM) Policy",
          prompt: "Write a Privileged Access Management Policy for administrative accounts, privileged user monitoring, just-in-time access, and privileged session management",
          type: "Policy",
          icon: "👑"
        },
        {
          title: "Remote Access Policy",
          prompt: "Create a Remote Access Policy covering VPN requirements, remote work security controls, endpoint security, and secure remote connectivity standards",
          type: "Policy",
          icon: "🏠"
        },
        {
          title: "User Account Management Policy (JML)",
          prompt: "Generate a User Account Management Policy for Joiners, Movers, Leavers (JML) processes, account provisioning, role changes, and account deactivation procedures",
          type: "Policy",
          icon: "🔄"
        },
        {
          title: "Identity Federation & SSO Policy",
          prompt: "Write an Identity Federation & SSO Policy covering single sign-on implementation, identity provider management, federation protocols, and cross-domain authentication",
          type: "Policy",
          icon: "🔗"
        }
      ]
    },
    {
      category: "Asset, Data & Information Handling",
      templates: [
        {
          title: "Asset Management Policy",
          prompt: "Create an Asset Management Policy covering IT asset inventory, asset classification, lifecycle management, disposal procedures, and asset security controls",
          type: "Policy",
          icon: "💻"
        },
        {
          title: "Data Classification & Handling Policy",
          prompt: "Generate a Data Classification & Handling Policy defining data sensitivity levels, classification criteria, handling requirements, and data protection measures",
          type: "Policy",
          icon: "📊"
        },
        {
          title: "Data Retention & Disposal Policy",
          prompt: "Write a Data Retention & Disposal Policy covering data lifecycle management, retention schedules, secure disposal methods, and legal hold procedures",
          type: "Policy",
          icon: "🗑️"
        },
        {
          title: "Data Encryption & Key Management Policy",
          prompt: "Create a Data Encryption & Key Management Policy covering encryption standards, key generation, key storage, key rotation, and cryptographic controls",
          type: "Policy",
          icon: "🔐"
        },
        {
          title: "Media Handling & Removable Media Policy",
          prompt: "Generate a Media Handling & Removable Media Policy covering removable media security, media encryption, media disposal, and portable device management",
          type: "Policy",
          icon: "💾"
        },
        {
          title: "Backup & Restoration Policy",
          prompt: "Write a Backup & Restoration Policy covering backup procedures, recovery testing, data integrity verification, and business continuity requirements",
          type: "Policy",
          icon: "💾"
        }
      ]
    },
    {
      category: "IT & Infrastructure Security",
      templates: [
        {
          title: "Network Security Policy",
          prompt: "Create a Network Security Policy covering network segmentation, firewall management, intrusion detection, network monitoring, and secure network architecture",
          type: "Policy",
          icon: "🌐"
        },
        {
          title: "Endpoint Security Policy",
          prompt: "Generate an Endpoint Security Policy covering device hardening, antivirus protection, patch management, device encryption, and endpoint monitoring",
          type: "Policy",
          icon: "💻"
        },
        {
          title: "Secure Configuration Policy",
          prompt: "Write a Secure Configuration Policy covering system hardening standards, configuration baselines, change management, and security configuration management",
          type: "Policy",
          icon: "⚙️"
        },
        {
          title: "Patch & Vulnerability Management Policy",
          prompt: "Create a Patch & Vulnerability Management Policy covering vulnerability assessment, patch deployment, security updates, and vulnerability remediation procedures",
          type: "Policy",
          icon: "🔧"
        },
        {
          title: "Change & Release Management Policy",
          prompt: "Generate a Change & Release Management Policy covering change control processes, release management, testing requirements, and rollback procedures",
          type: "Policy",
          icon: "🔄"
        },
        {
          title: "Logging & Monitoring Policy",
          prompt: "Write a Logging & Monitoring Policy covering log collection, log analysis, security monitoring, incident detection, and log retention requirements",
          type: "Policy",
          icon: "📊"
        },
        {
          title: "Anti-Malware / EDR Policy",
          prompt: "Create an Anti-Malware / EDR Policy covering malware protection, endpoint detection and response, threat hunting, and malware incident response",
          type: "Policy",
          icon: "🛡️"
        },
        {
          title: "Capacity & Availability Management Policy",
          prompt: "Generate a Capacity & Availability Management Policy covering resource planning, performance monitoring, availability targets, and capacity optimization",
          type: "Policy",
          icon: "📈"
        }
      ]
    },
    {
      category: "Cloud, DevOps & Applications",
      templates: [
        {
          title: "Cloud Security Policy",
          prompt: "Create a Cloud Security Policy covering cloud service selection, cloud security controls, data residency requirements, and cloud governance frameworks",
          type: "Policy",
          icon: "☁️"
        },
        {
          title: "DevSecOps / Secure SDLC Policy",
          prompt: "Generate a DevSecOps / Secure SDLC Policy covering secure development practices, security testing, code review processes, and continuous security integration",
          type: "Policy",
          icon: "🔒"
        },
        {
          title: "API Security Policy",
          prompt: "Write an API Security Policy covering API authentication, authorization, rate limiting, API monitoring, and secure API development practices",
          type: "Policy",
          icon: "🔌"
        },
        {
          title: "Infrastructure-as-Code (IaC) Security Policy",
          prompt: "Create an Infrastructure-as-Code Security Policy covering IaC security scanning, configuration management, deployment security, and infrastructure compliance",
          type: "Policy",
          icon: "🏗️"
        },
        {
          title: "Open Source & Third-Party Libraries Usage Policy",
          prompt: "Generate an Open Source & Third-Party Libraries Usage Policy covering license compliance, security assessment, vulnerability management, and usage guidelines",
          type: "Policy",
          icon: "📚"
        },
        {
          title: "Application Penetration Testing Policy",
          prompt: "Write an Application Penetration Testing Policy covering testing methodologies, testing schedules, vulnerability remediation, and security testing requirements",
          type: "Policy",
          icon: "🔍"
        }
      ]
    },
    {
      category: "Incident, Continuity & Recovery",
      templates: [
        {
          title: "Incident Response Policy",
          prompt: "Create an Incident Response Policy covering incident classification, response procedures, escalation processes, and post-incident review procedures",
          type: "Policy",
          icon: "🚨"
        },
        {
          title: "Incident Classification & Escalation SOP",
          prompt: "Generate an Incident Classification & Escalation SOP covering incident severity levels, escalation criteria, notification procedures, and response timelines",
          type: "SOP",
          icon: "📊"
        },
        {
          title: "Forensics & Evidence Handling Policy",
          prompt: "Write a Forensics & Evidence Handling Policy covering digital forensics procedures, evidence collection, chain of custody, and legal admissibility requirements",
          type: "Policy",
          icon: "🔬"
        },
        {
          title: "Business Continuity Policy",
          prompt: "Create a Business Continuity Policy covering business impact analysis, continuity planning, recovery procedures, and business resilience requirements",
          type: "Policy",
          icon: "🔄"
        },
        {
          title: "Disaster Recovery Policy",
          prompt: "Generate a Disaster Recovery Policy covering disaster recovery planning, recovery time objectives, backup strategies, and disaster recovery testing",
          type: "Policy",
          icon: "🌪️"
        },
        {
          title: "Crisis Communication Policy",
          prompt: "Write a Crisis Communication Policy covering communication protocols, stakeholder notification, media relations, and crisis communication procedures",
          type: "Policy",
          icon: "📢"
        }
      ]
    },
    {
      category: "People & HR Security",
      templates: [
        {
          title: "Human Resource Security Policy",
          prompt: "Create a Human Resource Security Policy covering background checks, security clearances, employee onboarding, and HR security procedures",
          type: "Policy",
          icon: "👥"
        },
        {
          title: "Onboarding & Termination Policy",
          prompt: "Generate an Onboarding & Termination Policy covering new employee security procedures, access provisioning, exit procedures, and knowledge transfer",
          type: "Policy",
          icon: "🚪"
        },
        {
          title: "Acceptable Use Policy (AUP)",
          prompt: "Write an Acceptable Use Policy covering IT resource usage guidelines, prohibited activities, monitoring procedures, and disciplinary actions",
          type: "Policy",
          icon: "📋"
        },
        {
          title: "BYOD / Mobile Device Policy",
          prompt: "Create a BYOD / Mobile Device Policy covering personal device usage, mobile device management, security requirements, and privacy considerations",
          type: "Policy",
          icon: "📱"
        },
        {
          title: "Remote Working Security Policy",
          prompt: "Generate a Remote Working Security Policy covering remote work security controls, home office security, secure communications, and remote access requirements",
          type: "Policy",
          icon: "🏠"
        },
        {
          title: "Security Awareness & Training Policy",
          prompt: "Write a Security Awareness & Training Policy covering security training requirements, awareness programs, competency assessment, and training effectiveness measurement",
          type: "Policy",
          icon: "🎓"
        },
        {
          title: "Background Verification & Screening Policy",
          prompt: "Create a Background Verification & Screening Policy covering pre-employment screening, ongoing verification, security clearance procedures, and screening requirements",
          type: "Policy",
          icon: "🔍"
        }
      ]
    },
    {
      category: "Physical & Environmental Security",
      templates: [
        {
          title: "Physical Security Policy",
          prompt: "Create a Physical Security Policy covering facility access controls, perimeter security, visitor management, and physical security monitoring",
          type: "Policy",
          icon: "🏢"
        },
        {
          title: "Clear Desk & Clear Screen Policy",
          prompt: "Generate a Clear Desk & Clear Screen Policy covering workspace security, document handling, screen lock requirements, and clean desk procedures",
          type: "Policy",
          icon: "🖥️"
        },
        {
          title: "Data Center Security Policy",
          prompt: "Write a Data Center Security Policy covering data center access controls, environmental monitoring, fire suppression, and data center security procedures",
          type: "Policy",
          icon: "🏗️"
        },
        {
          title: "Equipment Disposal & Reuse Policy",
          prompt: "Create an Equipment Disposal & Reuse Policy covering secure disposal procedures, data sanitization, equipment reuse guidelines, and disposal documentation",
          type: "Policy",
          icon: "♻️"
        }
      ]
    },
    {
      category: "Privacy, Legal & Compliance",
      templates: [
        {
          title: "Data Privacy Policy",
          prompt: "Create a Data Privacy Policy covering personal data protection, privacy rights, data processing principles, and GDPR compliance requirements",
          type: "Policy",
          icon: "🛡️"
        },
        {
          title: "Consent Management Policy",
          prompt: "Generate a Consent Management Policy covering consent collection, consent withdrawal, consent tracking, and consent management procedures",
          type: "Policy",
          icon: "✅"
        },
        {
          title: "Data Subject Rights Handling Policy",
          prompt: "Write a Data Subject Rights Handling Policy covering data subject requests, right to access, right to erasure, and data portability procedures",
          type: "Policy",
          icon: "👤"
        },
        {
          title: "Cross-Border Data Transfer Policy",
          prompt: "Create a Cross-Border Data Transfer Policy covering international data transfers, adequacy decisions, standard contractual clauses, and transfer impact assessments",
          type: "Policy",
          icon: "🌍"
        },
        {
          title: "Legal & Regulatory Compliance Policy",
          prompt: "Generate a Legal & Regulatory Compliance Policy covering regulatory requirements, compliance monitoring, legal obligations, and regulatory reporting",
          type: "Policy",
          icon: "⚖️"
        },
        {
          title: "Intellectual Property & Copyright Policy",
          prompt: "Write an Intellectual Property & Copyright Policy covering IP protection, copyright compliance, software licensing, and intellectual property management",
          type: "Policy",
          icon: "©️"
        }
      ]
    },
    {
      category: "Sector-Specific / Industry-Driven",
      templates: [
        {
          title: "PCI DSS Cardholder Data Security Policy",
          prompt: "Create a PCI DSS Cardholder Data Security Policy covering payment card data protection, PCI compliance requirements, and cardholder data security controls",
          type: "Policy",
          icon: "💳"
        },
        {
          title: "HIPAA Privacy & Security Policy",
          prompt: "Generate a HIPAA Privacy & Security Policy covering protected health information, HIPAA compliance requirements, and healthcare data security controls",
          type: "Policy",
          icon: "🏥"
        },
        {
          title: "SOX / Financial Reporting Security Policy",
          prompt: "Write a SOX / Financial Reporting Security Policy covering internal controls over financial reporting, SOX compliance, and financial data security",
          type: "Policy",
          icon: "💰"
        },
        {
          title: "Critical Infrastructure / OT Security Policy",
          prompt: "Create a Critical Infrastructure / OT Security Policy covering operational technology security, industrial control systems, and critical infrastructure protection",
          type: "Policy",
          icon: "🏭"
        },
        {
          title: "SCADA/ICS Security Policy",
          prompt: "Generate a SCADA/ICS Security Policy covering supervisory control and data acquisition systems, industrial control system security, and SCADA protection measures",
          type: "Policy",
          icon: "⚡"
        },
        {
          title: "Payment Security / Mobile Wallet Policy",
          prompt: "Write a Payment Security / Mobile Wallet Policy covering mobile payment security, digital wallet protection, and payment transaction security",
          type: "Policy",
          icon: "📱"
        },
        {
          title: "AML/CFT Security Policy",
          prompt: "Create an AML/CFT Security Policy covering anti-money laundering, counter-terrorism financing, suspicious activity monitoring, and AML compliance procedures",
          type: "Policy",
          icon: "🚫"
        },
        {
          title: "Cyber Resilience & National Security Policy",
          prompt: "Generate a Cyber Resilience & National Security Policy covering national security requirements, cyber resilience frameworks, and government compliance obligations",
          type: "Policy",
          icon: "🇺🇸"
        }
      ]
    },
    {
      category: "Specialized / Emerging Domains",
      templates: [
        {
          title: "AI/ML Security & Ethics Policy",
          prompt: "Create an AI/ML Security & Ethics Policy covering artificial intelligence security, machine learning governance, AI ethics, and algorithmic accountability",
          type: "Policy",
          icon: "🤖"
        },
        {
          title: "IoT/IIoT Security Policy",
          prompt: "Generate an IoT/IIoT Security Policy covering Internet of Things security, industrial IoT protection, device management, and IoT security controls",
          type: "Policy",
          icon: "🌐"
        },
        {
          title: "Blockchain & DLT Security Policy",
          prompt: "Write a Blockchain & DLT Security Policy covering distributed ledger technology security, blockchain governance, cryptocurrency security, and smart contract security",
          type: "Policy",
          icon: "⛓️"
        },
        {
          title: "Quantum-Safe Cryptography Policy",
          prompt: "Create a Quantum-Safe Cryptography Policy covering post-quantum cryptography, quantum-resistant algorithms, and quantum computing security preparation",
          type: "Policy",
          icon: "🔮"
        },
        {
          title: "Insider Threat Management Policy",
          prompt: "Generate an Insider Threat Management Policy covering insider threat detection, behavioral monitoring, insider risk assessment, and insider threat response",
          type: "Policy",
          icon: "👁️"
        },
        {
          title: "Zero Trust Architecture Policy",
          prompt: "Write a Zero Trust Architecture Policy covering zero trust principles, identity verification, device trust, and zero trust implementation strategies",
          type: "Policy",
          icon: "🔒"
        },
        {
          title: "Threat Intelligence Sharing Policy",
          prompt: "Create a Threat Intelligence Sharing Policy covering threat intelligence collection, sharing protocols, intelligence analysis, and collaborative security efforts",
          type: "Policy",
          icon: "📡"
        },
        {
          title: "Cyber Insurance Policy",
          prompt: "Generate a Cyber Insurance Policy covering cyber insurance coverage, risk transfer strategies, insurance requirements, and cyber risk management",
          type: "Policy",
          icon: "🛡️"
        }
      ]
    }
  ]

  const useTemplate = (template: any) => {
    setInput(template.prompt)
    setShowTemplates(false)
    toast({
      title: "Template Selected",
      description: `${template.title} template loaded. You can modify the prompt before generating.`,
    })
  }

  // Save generated document to vault
  const saveToVault = async (document: GeneratedDocument) => {
    try {
      setIsSavingToVault(true)
      
      // Determine category based on document type and metadata
      let category = 'AI Generated Documents'
      if (document.metadata?.industry) {
        category = `${document.metadata.industry} - AI Generated`
      } else if (document.metadata?.standard) {
        category = `${document.metadata.standard} - AI Generated`
      }
      
      // Ensure support email is included in document content
      const supportEmail = 'support@CARAgrc.com';
      let finalContent = document.content;
      if (!finalContent.includes(supportEmail)) {
        const supportFooter = `\n\n---\n\n**Support Contact**\n\nFor questions or assistance regarding this document, please contact:\n\nEmail: ${supportEmail}`;
        finalContent += supportFooter;
      }
      
      // Create a comprehensive document with metadata
      const documentContent = `# ${document.title}

**Document Type**: ${document.type}
**Generated**: ${document.metadata?.generatedAt || new Date().toISOString()}
**Industry**: ${document.metadata?.industry || 'General'}
**Standard**: ${document.metadata?.standard || 'N/A'}
**Complexity**: ${document.metadata?.complexity || 'Intermediate'}
**Target Audience**: ${document.metadata?.targetAudience || 'General'}
**Word Count**: ${document.metadata?.wordCount || 'N/A'}

---

${finalContent}

---

*This document was generated using AI and may require review and customization for your specific needs.*`

      // Save to vault with a clean filename
      const fileName = document.title.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '_')
      
      await saveGeneratedDocument(documentContent, fileName, category)
      
      toast({
        title: "Document Saved to Vault",
        description: `${document.title} has been saved to your document vault`,
      })
      
    } catch (error) {
      console.error('Error saving to vault:', error)
      toast({
        title: "Failed to Save",
        description: "Could not save document to vault. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsSavingToVault(false)
    }
  }

  // Enhanced AI-powered document generation using direct OpenAI API
  const generateDocument = async (userRequest: string): Promise<GeneratedDocument> => {
    setIsGenerating(true)
    resetDocMessage()
    
    try {
      // Parse user request to extract enhanced context
      const documentRequest = parseEnhancedUserRequest(userRequest)
      
      console.log('Generating enhanced document:', { userRequest, documentRequest })
      
      // Use the FastAPI backend for document generation
      const { apiClient } = await import('@/services/api')
      const generatedDoc = await apiClient.generateDocument(documentRequest)
      
      console.log('Generated document:', generatedDoc)
      
      completeDocMessage()
      setIsGenerating(false)
      return {
        content: generatedDoc.content,
        title: generatedDoc.title,
        type: documentRequest.format || 'Document',
        metadata: generatedDoc.metadata
      }
    } catch (error) {
      setIsGenerating(false)
      console.error('Document generation error:', error)
      
      // Check if it's a backend connection issue
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError')) {
        toast({
          title: "Backend Connection Error",
          description: "Please ensure the backend server is running on http://localhost:8000",
          description: "Please set your OpenAI API key in environment variables (VITE_OPENAI_API_KEY).",
          variant: "destructive"
        })
        
        // Show instructions to user
        return {
          content: `# API Configuration Required

To enable AI-powered document generation, you need to configure your OpenAI API key:

## Setup Instructions:

1. **Get an OpenAI API Key**:
   - Visit https://platform.openai.com/api-keys
   - Create a new API key
   - Copy the key (starts with 'sk-')

2. **Configure Environment Variables**:
   - Create a \`.env\` file in your project root
   - Add: \`VITE_OPENAI_API_KEY=your_api_key_here\`
   - Replace \`your_api_key_here\` with your actual API key

3. **Restart the Development Server**:
   - Stop the current dev server (Ctrl+C)
   - Run \`npm run dev\` again

## Example .env file:
\`\`\`
VITE_OPENAI_API_KEY=sk-your-actual-api-key-here
\`\`\`

Once configured, you'll be able to generate professional, AI-powered documents tailored to your specific requirements.

**Note**: Never commit your API key to version control. Add \`.env\` to your \`.gitignore\` file.`,
          title: "API Configuration Guide",
          type: "Configuration"
        }
      }
      
      // For other errors, use enhanced fallback
      const documentType = determineDocumentType(userRequest)
      const parsedRequest = parseEnhancedUserRequest(userRequest)
      const fallbackContent = generateEnhancedFallbackDocument(userRequest, parsedRequest)
      
      toast({
        title: "Using Enhanced Fallback",
        description: "AI service temporarily unavailable. Generated enhanced template.",
        variant: "default"
      })
      
      return {
        content: fallbackContent,
        title: `${documentType} - ${new Date().toLocaleDateString()}`,
        type: documentType
      }
    }
  }

  // Enhanced fallback document generation with parsed context
  const generateEnhancedFallbackDocument = (request: string, documentRequest: DocumentRequest): string => {
    const currentDate = new Date().toLocaleDateString()
    const timestamp = Date.now()
    
    const { topic, format, industry, standard, companyName, department, complexity } = documentRequest
    
    let documentId = `${format?.toUpperCase() || 'DOC'}-${timestamp}`
    let documentTitle = `${topic} ${format || 'Document'}`
    
    if (companyName) {
      documentTitle += ` - ${companyName}`
    }
    
    const industryContext = industry ? ` for ${industry} industry` : ''
    const standardContext = standard ? ` (${standard.toUpperCase()} compliant)` : ''
    const complexityLevel = complexity || 'intermediate'
    
    return `# ${documentTitle}

**Document ID**: ${documentId}  
**Version**: 1.0  
**Date**: ${currentDate}  
**Owner**: ${companyName || '[To be assigned]'}  
**Department**: ${department || '[To be assigned]'}  
**Approval**: ___________________

---

## Document Information
- **Subject**: ${topic}
- **Type**: ${format || 'Professional Document'}
- **Industry Context**: ${industry || 'General business'}${industryContext}
- **Compliance**: ${standard || 'Industry best practices'}${standardContext}
- **Complexity Level**: ${complexityLevel}
- **Target Audience**: ${documentRequest.targetAudience || 'All relevant stakeholders'}

---

## 1. Purpose & Objective

This ${format || 'document'} has been created based on your request: "${request}"

**Primary Objectives:**
- Establish clear guidelines and procedures
- Ensure compliance with applicable standards
- Provide actionable guidance for implementation
- Support organizational excellence and efficiency

---

## 2. Scope & Applicability

This ${format || 'document'} applies to:
- All relevant personnel within ${department || 'the organization'}
- ${industry ? `${industry} industry operations` : 'Business operations'}
- ${standard ? `${standard.toUpperCase()} compliance requirements` : 'Applicable regulatory requirements'}

---

## 3. Key Requirements & Guidelines

${documentRequest.requirements && documentRequest.requirements.length > 0 
  ? `### Specific Requirements Addressed:\n${documentRequest.requirements.map((req, i) => `${i + 1}. ${req}`).join('\n')}\n\n`
  : ''
}### General Guidelines:
1. **Compliance**: Ensure adherence to all applicable standards and regulations
2. **Documentation**: Maintain proper records and documentation
3. **Training**: Ensure all personnel are adequately trained
4. **Review**: Regular review and updates as required
5. **Continuous Improvement**: Implement feedback and lessons learned

---

## 4. Implementation Framework

### Phase 1: Planning & Preparation
- Review current state and requirements
- Identify stakeholders and responsibilities
- Develop implementation timeline
- Allocate necessary resources

### Phase 2: Execution
- Implement procedures and controls
- Conduct training and awareness sessions
- Establish monitoring and measurement systems
- Document processes and outcomes

### Phase 3: Monitoring & Review
- Regular performance assessments
- Compliance audits and reviews
- Stakeholder feedback collection
- Continuous improvement initiatives

---

## 5. Roles & Responsibilities

### Management Team
- Provide leadership and strategic direction
- Allocate resources and support
- Review performance and compliance
- Approve policy changes and updates

### ${department || 'Department'} Personnel
- Implement procedures and guidelines
- Maintain compliance requirements
- Report issues and improvement opportunities
- Participate in training and development

### Compliance Team
- Monitor adherence to requirements
- Conduct regular assessments
- Report compliance status
- Support improvement initiatives

---

## 6. Performance Measures & KPIs

### Key Performance Indicators:
- Compliance rate: Target 100%
- Training completion: Target 100%
- Incident reduction: Target continuous improvement
- Stakeholder satisfaction: Target >90%

### Monitoring Methods:
- Regular audits and assessments
- Performance metrics tracking
- Stakeholder feedback surveys
- Incident and non-conformance reporting

---

## 7. Documentation & Records

### Required Documentation:
- Implementation records
- Training completion records
- Audit and assessment reports
- Non-conformance and corrective action records
- Review and update documentation

### Record Retention:
- Minimum 3 years or as per regulatory requirements
- Electronic and physical record management
- Secure storage and access controls
- Regular backup and recovery procedures

---

## 8. Review & Updates

### Review Schedule:
- Annual comprehensive review
- Quarterly performance assessments
- Ad-hoc reviews as needed
- Post-incident reviews

### Update Process:
- Change request submission
- Impact assessment and approval
- Implementation and communication
- Training and awareness updates

---

## 9. Related Documents & References

### Internal References:
- Organizational policies and procedures
- Quality management system documentation
- Training and competency records
- Risk assessment and management procedures

### External References:
- ${standard ? `${standard.toUpperCase()} standard requirements` : 'Applicable industry standards'}
- Regulatory and legal requirements
- Industry best practices and guidelines
- Professional and technical standards

---

## 10. Contact Information

For questions or clarification regarding this ${format || 'document'}, contact:

**Document Owner**: ${department || 'Management Team'}  
**Contact**: [To be updated]  
**Email**: [To be updated]  
**Phone**: [To be updated]

---

**Support Contact**

For questions or assistance regarding this document, please contact:

Email: support@CARAgrc.com

---

**Note**: This is an enhanced template generated based on your specific request. To enable full AI-powered document generation with industry-specific content and advanced customization, please configure your OpenAI API key in the environment variables.

**Status**: Template - Ready for customization and implementation
**Next Steps**: Review, customize, and implement according to organizational needs

---

**Support Contact**

For questions or assistance regarding this document, please contact:

Email: support@CARAgrc.com`
  }

  // Fallback document generation
  const generateFallbackDocument = (request: string, documentType: string): string => {
    const currentDate = new Date().toLocaleDateString()
    
    switch (documentType) {
      case "Policy":
        return `${documentType.toUpperCase()}

Subject: ${request}
Document ID: POL-${Date.now()}
Version: 1.0
Effective Date: ${currentDate}

1. PURPOSE
This policy establishes guidelines and requirements for: "${request}"

2. SCOPE
This policy applies to all relevant stakeholders and organizational units.

3. POLICY STATEMENT
The organization is committed to maintaining high standards and compliance with applicable requirements related to this policy area.

4. RESPONSIBILITIES
- Management: Ensure policy implementation and compliance monitoring
- Employees: Follow established procedures and guidelines
- Compliance Team: Monitor adherence and report violations

5. PROCEDURES
5.1 Implementation
- All personnel must be trained on this policy
- Regular reviews will be conducted to ensure effectiveness
- Documentation must be maintained for all activities

5.2 Compliance Monitoring
- Periodic audits will be performed
- Non-compliance issues will be addressed promptly
- Corrective actions will be implemented as needed

6. REVIEW AND UPDATES
This policy will be reviewed annually and updated as necessary to ensure continued effectiveness.

7. EFFECTIVE DATE
This policy is effective immediately upon approval and supersedes all previous versions.

Document Control:
Version: 1.0
Last Updated: ${currentDate}
Next Review Date: ${new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString()}
Approved by: [Approver Name]

---

**Support Contact**

For questions or assistance regarding this document, please contact:

Email: support@CARAgrc.com`

      case "Procedure":
        return `${documentType.toUpperCase()}

Title: ${request}
Document ID: PROC-${Date.now()}
Version: 1.0
Effective Date: ${currentDate}

1. OBJECTIVE
To establish a standardized procedure for: "${request}"

2. SCOPE
This procedure applies to all relevant processes and personnel involved in this activity.

3. RESPONSIBILITIES
- Process Owner: Overall accountability for procedure execution
- Operators: Perform assigned tasks according to instructions
- Quality Assurance: Verify compliance and effectiveness

4. PROCEDURE STEPS

Step 1: Preparation
- Gather all necessary materials and resources
- Ensure proper authorization is obtained
- Review applicable requirements and standards
- Verify personnel qualifications

Step 2: Execution
- Follow the established sequence of activities
- Document all actions taken
- Monitor progress and quality throughout
- Report any deviations immediately

Step 3: Verification
- Check that all requirements have been met
- Validate results against established criteria
- Obtain necessary approvals
- Document completion status

Step 4: Documentation
- Complete all required records
- File documentation in appropriate locations
- Update tracking systems
- Notify relevant stakeholders

5. RECORDS
All activities under this procedure must be properly documented and retained according to organizational requirements.

6. TRAINING
Personnel involved in this procedure must receive appropriate training before performing assigned tasks.

Document Control:
Version: 1.0
Effective Date: ${currentDate}
Review Date: ${new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString()}
Approved by: [Approver Name]

---

**Support Contact**

For questions or assistance regarding this document, please contact:

Email: support@CARAgrc.com`

      case "Checklist":
        return `${documentType.toUpperCase()}

Title: ${request}
Date: ${currentDate}
Prepared by: Document Generator
Version: 1.0

INSTRUCTIONS:
- Check each item as completed (✓)
- Initial each section upon completion
- Note any deviations or issues in comments section

PRE-ACTIVITY CHECKLIST:
□ Review applicable procedures and requirements
□ Verify personnel qualifications and training
□ Ensure all necessary equipment is available
□ Check environmental and safety conditions
□ Obtain required authorizations and permits

ACTIVITY EXECUTION CHECKLIST:
□ Follow established sequence of steps
□ Monitor progress and quality continuously
□ Document all actions and observations
□ Address any deviations immediately
□ Maintain communication with relevant parties

POST-ACTIVITY CHECKLIST:
□ Verify all objectives have been met
□ Complete required documentation
□ Conduct final inspections
□ Secure equipment and materials
□ Submit reports and records

QUALITY VERIFICATION:
□ Review all completed work
□ Verify compliance with requirements
□ Obtain necessary approvals
□ File documentation appropriately

SIGN-OFF:
Completed by: _________________ Date: _________
Reviewed by: _________________ Date: _________
Approved by: _________________ Date: _________

COMMENTS/NOTES:
_________________________________________________
_________________________________________________
_________________________________________________

Document Control:
Checklist ID: CL-${Date.now()}
Effective Date: ${currentDate}
Review Date: ${new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString()}

---

**Support Contact**

For questions or assistance regarding this document, please contact:

Email: support@CARAgrc.com`

      default:
        return `${documentType.toUpperCase()}

Subject: ${request}
Document ID: DOC-${Date.now()}
Version: 1.0
Date: ${currentDate}

1. INTRODUCTION
This document addresses the following request: "${request}"

2. BACKGROUND
Relevant background information and context for this document.

3. OBJECTIVES
The primary objectives of this document are to:
- Provide clear guidance and information
- Establish consistent approaches
- Support organizational goals
- Ensure compliance with requirements

4. CONTENT

4.1 Overview
This section provides a comprehensive overview of the subject matter.

4.2 Key Points
- Important consideration 1
- Important consideration 2
- Important consideration 3
- Important consideration 4

4.3 Implementation
Guidelines for implementing the recommendations or requirements outlined in this document.

4.4 Monitoring and Review
Procedures for ongoing monitoring and periodic review of the subject matter.

5. RESPONSIBILITIES
Clear definition of roles and responsibilities for all stakeholders.

6. REFERENCES
- Applicable standards and regulations
- Related organizational documents
- External resources and guidelines

7. CONCLUSION
Summary of key points and next steps.

Document Information:
Created: ${currentDate}
Last Modified: ${currentDate}
Next Review: ${new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString()}
Status: Active

---

**Support Contact**

For questions or assistance regarding this document, please contact:

Email: support@CARAgrc.com`
    }
  }

  // Determine document type from user request
  // Enhanced request parsing for better document generation
  const parseEnhancedUserRequest = (userRequest: string): DocumentRequest => {
    const lowerRequest = userRequest.toLowerCase();
    
    // Determine document format with comprehensive patterns
    let format: DocumentRequest['format'] = 'procedure';
    
    if (lowerRequest.includes('policy') || lowerRequest.includes('governance')) {
      format = 'policy';
    } else if (lowerRequest.includes('manual') || lowerRequest.includes('handbook')) {
      format = 'manual';
    } else if (lowerRequest.includes('work instruction') || lowerRequest.includes('work guide')) {
      format = 'work-instruction';
    } else if (lowerRequest.includes('checklist') || lowerRequest.includes('check list')) {
      format = 'checklist';
    } else if (lowerRequest.includes('template')) {
      format = 'template';
    } else if (lowerRequest.includes('sop') || lowerRequest.includes('standard operating')) {
      format = 'sop';
    } else if (lowerRequest.includes('guide') || lowerRequest.includes('guideline')) {
      format = 'guide';
    } else if (lowerRequest.includes('procedure')) {
      format = 'procedure';
    }
    
    // Extract topic with improved regex patterns
    let topic = userRequest;
    const topicPatterns = [
      /(?:create|write|generate|make|develop|draft|build)\s+(?:a|an)?\s*(.+?)(?:\s+for|\s+document|\s+policy|\s+procedure|\s*$)/i,
      /(?:need|want|require)\s+(?:a|an)?\s*(.+?)(?:\s+for|\s+document|\s+policy|\s+procedure|\s*$)/i,
      /(.+?)(?:\s+policy|\s+procedure|\s+manual|\s+document|\s+checklist|\s+guide)(?:\s+for|\s*$)/i
    ];
    
    for (const pattern of topicPatterns) {
      const match = userRequest.match(pattern);
      if (match && match[1]) {
        topic = match[1].trim();
        break;
      }
    }
    
    // Clean up topic
    topic = topic.replace(/^(a|an|the)\s+/i, '').trim();
    
    // Determine industry
    let industry = '';
    const industryPatterns = {
      'manufacturing': ['manufacturing', 'production', 'factory', 'assembly'],
      'healthcare': ['healthcare', 'medical', 'hospital', 'clinical', 'patient'],
      'finance': ['finance', 'financial', 'banking', 'investment', 'accounting'],
      'technology': ['technology', 'software', 'IT', 'tech', 'development', 'programming'],
      'construction': ['construction', 'building', 'architecture', 'engineering'],
      'education': ['education', 'school', 'university', 'training', 'academic'],
      'retail': ['retail', 'store', 'sales', 'customer service', 'merchandise'],
      'transportation': ['transportation', 'logistics', 'shipping', 'delivery', 'fleet'],
      'food-service': ['food', 'restaurant', 'catering', 'kitchen', 'culinary']
    };
    
    for (const [industryKey, keywords] of Object.entries(industryPatterns)) {
      if (keywords.some(keyword => lowerRequest.includes(keyword))) {
        industry = industryKey;
        break;
      }
    }
    
    // Determine standard with more comprehensive patterns
    let standard = '';
    if (lowerRequest.includes('iso 9001') || lowerRequest.includes('9001')) {
      standard = 'iso-9001';
    } else if (lowerRequest.includes('iso 14001') || lowerRequest.includes('14001')) {
      standard = 'iso-14001';
    } else if (lowerRequest.includes('iso 27001') || lowerRequest.includes('27001')) {
      standard = 'iso-27001';
    } else if (lowerRequest.includes('iso 45001') || lowerRequest.includes('45001')) {
      standard = 'iso-45001';
    } else if (lowerRequest.includes('iso 50001') || lowerRequest.includes('50001')) {
      standard = 'iso-50001';
    } else if (lowerRequest.includes('gdpr') || lowerRequest.includes('data protection')) {
      standard = 'gdpr';
    }
    
    // Extract company name if mentioned
    let companyName = '';
    const companyMatch = userRequest.match(/(?:for|at)\s+([A-Z][a-zA-Z\s&.,]+?)(?:\s+(?:company|corp|corporation|inc|ltd|llc))/i);
    if (companyMatch) {
      companyName = companyMatch[1].trim();
    }
    
    // Extract department if mentioned
    let department = '';
    const departmentMatch = userRequest.match(/(?:for|in)\s+(?:the\s+)?([a-zA-Z\s]+?)(?:\s+department|\s+team|\s+division)/i);
    if (departmentMatch) {
      department = departmentMatch[1].trim();
    }
    
    // Determine complexity
    let complexity: DocumentRequest['complexity'] = 'intermediate';
    if (lowerRequest.includes('simple') || lowerRequest.includes('basic') || lowerRequest.includes('quick')) {
      complexity = 'basic';
    } else if (lowerRequest.includes('comprehensive') || lowerRequest.includes('detailed') || lowerRequest.includes('advanced')) {
      complexity = 'advanced';
    }
    
    // Extract specific requirements
    const requirements: string[] = [];
    const requirementPatterns = [
      /(?:must include|should include|requirements?:?)\s*(.+?)(?:\.|$)/gi,
      /(?:ensure|make sure|include)\s+(.+?)(?:\.|$)/gi
    ];
    
    for (const pattern of requirementPatterns) {
      const matches = userRequest.matchAll(pattern);
      for (const match of matches) {
        if (match[1] && match[1].length > 10) {
          requirements.push(match[1].trim());
        }
      }
    }
    
    // Determine target audience
    let targetAudience = '';
    const audiencePatterns = {
      'employees': ['employees', 'staff', 'workers', 'team members'],
      'managers': ['managers', 'supervisors', 'leadership', 'management'],
      'operators': ['operators', 'technicians', 'specialists'],
      'customers': ['customers', 'clients', 'users'],
      'auditors': ['auditors', 'inspectors', 'compliance']
    };
    
    for (const [audienceKey, keywords] of Object.entries(audiencePatterns)) {
      if (keywords.some(keyword => lowerRequest.includes(keyword))) {
        targetAudience = audienceKey;
        break;
      }
    }
    
    return {
      type: 'business process',
      topic,
      format,
      standard,
      industry,
      companyName,
      department,
      targetAudience,
      complexity,
      requirements,
      language: getLanguageNameForAI(currentLanguage)
    };
  }

  const determineDocumentType = (request: string): string => {
    const requestLower = request.toLowerCase()
    
    if (requestLower.includes("policy") || requestLower.includes("policies")) {
      return "Policy"
    } else if (requestLower.includes("procedure") || requestLower.includes("procedures")) {
      return "Procedure"
    } else if (requestLower.includes("manual") || requestLower.includes("guide")) {
      return "Manual"
    } else if (requestLower.includes("checklist")) {
      return "Checklist"
    } else if (requestLower.includes("instruction") || requestLower.includes("instructions")) {
      return "Work Instructions"
    } else if (requestLower.includes("sop") || requestLower.includes("standard operating")) {
      return "Standard Operating Procedure"
    } else if (requestLower.includes("template") || requestLower.includes("form")) {
      return "Template"
    } else {
      return "Document"
    }
  }



  // Word Document Generation Function
  const generateWord = async (document: GeneratedDocument): Promise<void> => {
    const lines = document.content.split('\n')
    const paragraphs: Paragraph[] = []

    // Document title
    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: document.title,
            bold: true,
            size: 32, // 16pt font
          }),
        ],
        heading: HeadingLevel.TITLE,
        spacing: { after: 200 },
      })
    )

    // Document metadata
    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Document Type: ${document.type}`,
            size: 20, // 10pt font
          }),
        ],
        spacing: { after: 100 },
      })
    )

    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Generated: ${new Date().toLocaleDateString()}`,
            size: 20, // 10pt font
          }),
        ],
        spacing: { after: 300 },
      })
    )

    // Process content lines
    for (const line of lines) {
      if (line.trim() === '') {
        // Empty line
        paragraphs.push(new Paragraph({ children: [new TextRun({ text: '' })] }))
        continue
      }

      // Check if line is a header (starts with # or is all caps with specific patterns)
      const isMainHeader = line.startsWith('# ') || line.startsWith('## ') || line.startsWith('### ')
      const isSectionHeader = (line === line.toUpperCase() && 
        line.length > 0 && 
        !line.startsWith('•') && 
        !line.startsWith('-') && 
        !line.includes(':')) || 
        line.match(/^\d+\./)

      if (isMainHeader) {
        // Handle markdown headers
        const headerText = line.replace(/^#+\s*/, '')
        const headerLevel = line.startsWith('### ') ? HeadingLevel.HEADING_3 :
                           line.startsWith('## ') ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_1
        
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: headerText,
                bold: true,
                size: headerLevel === HeadingLevel.HEADING_1 ? 28 : 
                      headerLevel === HeadingLevel.HEADING_2 ? 24 : 22,
              }),
            ],
            heading: headerLevel,
            spacing: { before: 200, after: 100 },
          })
        )
      } else if (isSectionHeader) {
        // Handle section headers
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: line,
                bold: true,
                size: 24, // 12pt font
              }),
            ],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 },
          })
        )
      } else {
        // Regular paragraph with bold/italic formatting
        const textRuns: TextRun[] = []
        
        // Simple markdown processing for **bold** and *italic*
        const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/)
        
        for (const part of parts) {
          if (part.startsWith('**') && part.endsWith('**')) {
            // Bold text
            textRuns.push(
              new TextRun({
                text: part.slice(2, -2),
                bold: true,
                size: 22, // 11pt font
              })
            )
          } else if (part.startsWith('*') && part.endsWith('*')) {
            // Italic text
            textRuns.push(
              new TextRun({
                text: part.slice(1, -1),
                italics: true,
                size: 22, // 11pt font
              })
            )
          } else if (part.trim()) {
            // Regular text
            textRuns.push(
              new TextRun({
                text: part,
                size: 22, // 11pt font
              })
            )
          }
        }
        
        if (textRuns.length > 0) {
          paragraphs.push(
            new Paragraph({
              children: textRuns,
              spacing: { after: 100 },
            })
          )
        }
      }
    }

    // Create the document
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: paragraphs,
        },
      ],
    })

    // Generate and download the Word document
    try {
      const blob = await Packer.toBlob(doc)
      const fileName = `${document.title.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.docx`
      saveAs(blob, fileName)
    } catch (error) {
      console.error('Error generating Word document:', error)
      throw error
    }
  }

  const addMessage = (message: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    if (!activeSession) return
    
    const newMessage: ChatMessage = {
      ...message,
      id: `msg-${Date.now()}-${Math.random()}`,
      timestamp: new Date()
    }
    
    setChatSessions(prev => prev.map(session => 
      session.id === activeSession.id 
        ? { 
            ...session, 
            messages: [...session.messages, newMessage],
            lastActive: new Date(),
            // Auto-update session name based on first user message
            name: session.messages.length === 0 && message.type === 'user' 
              ? message.content.slice(0, 30) + (message.content.length > 30 ? '...' : '')
              : session.name
          }
        : session
    ))
  }

  const handleSendMessage = async () => {
    if (!input.trim() || isGenerating || !activeSession) return

    // Add user message to chat history
    addMessage({
      content: input.trim(),
      type: 'user'
    })
    
    const userRequest = input.trim()
    setInput("")

    try {
      setIsGenerating(true)
      const generatedDoc = await generateDocument(userRequest)
      
      // Automatically save to vault
      await saveToVault(generatedDoc)
      
      // Add assistant message with document to chat history
      addMessage({
        content: `I've generated a professional ${generatedDoc.type.toLowerCase()} based on your request. The document has been automatically saved to your vault and includes proper structure, sections, and content tailored to your needs. You can download it as a Word document or access it from your vault.`,
        type: 'assistant',
        documentContent: generatedDoc.content,
        documentTitle: generatedDoc.title,
        documentType: generatedDoc.type,
        metadata: generatedDoc.metadata
      })
      
      toast({
        title: "Document Generated & Saved!",
        description: `Created ${generatedDoc.type}: ${generatedDoc.title} and saved to vault`,
      })
    } catch (error) {
      console.error('Error generating document:', error)
      
      // Add error message to chat history
      addMessage({
        content: "I apologize, but I encountered an error generating your document. Please try again with a more specific request.",
        type: 'assistant'
      })
      
      toast({
        title: "Generation Error",
        description: "Failed to generate document. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownloadDocument = async (message?: ChatMessage) => {
    if (!message?.documentContent) return
    
    const docContent = message.documentContent
    const docTitle = message.documentTitle || 'Generated Document'
    const docType = message.documentType || 'Document'

    const document: GeneratedDocument = {
      content: docContent,
      title: docTitle,
      type: docType
    }
    
    try {
      await generateWord(document)
      
      toast({
        title: "Word Document Downloaded!",
        description: "Your document has been downloaded as a Word file (.docx).",
      })
    } catch (error) {
      console.error('Error generating Word document:', error)
      toast({
        title: "Download Error",
        description: "Failed to generate Word document. Please try again.",
        variant: "destructive"
      })
    }
  }

  // Don't render until we have sessions initialized
  if (chatSessions.length === 0) {
    return (
      <div className={`flex h-screen ${className}`}>
        <div className="w-64 bg-muted/20 border-r flex flex-col">
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-foreground truncate">Document Generator</h2>
                <p className="text-xs text-muted-foreground truncate">Loading...</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
            <p className="text-lg font-medium mb-2">Initializing Document Generator...</p>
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
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-foreground truncate">Document Generator</h2>
              <p className="text-xs text-muted-foreground truncate">Create professional documents</p>
            </div>
          </div>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <Button
            onClick={createNewChatSession}
            variant="outline"
            className="w-full justify-start gap-2 h-10"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </Button>
        </div>

        {/* Chat Sessions List */}
        <div className="flex-1 overflow-y-auto px-3">
          <div className="space-y-1">
            {chatSessions.map((session) => (
              <div
                key={session.id}
                className={`group relative flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all duration-200 ${
                  activeSessionId === session.id
                    ? 'bg-primary/10 border border-primary/20'
                    : 'hover:bg-muted/50'
                }`}
                onClick={() => setActiveSessionId(session.id)}
              >
                <MessageSquare className="w-4 h-4 text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  {editingSessionId === session.id ? (
                    <Input
                      defaultValue={session.name}
                      className="h-6 text-xs p-1"
                      autoFocus
                      onBlur={(e) => {
                        const newName = e.target.value.trim()
                        if (newName) {
                          updateSessionName(session.id, newName)
                        } else {
                          cancelEditingSessionName()
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const newName = e.currentTarget.value.trim()
                          if (newName) {
                            updateSessionName(session.id, newName)
                          } else {
                            cancelEditingSessionName()
                          }
                        } else if (e.key === 'Escape') {
                          cancelEditingSessionName()
                        }
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <div className="text-xs font-medium text-foreground truncate">
                      {session.name}
                    </div>
                  )}
                  <div className="text-xs text-muted-foreground">
                    {session.messages.length} message{session.messages.length !== 1 ? 's' : ''}
                  </div>
                </div>
                
                {/* Action buttons - only show on hover or active */}
                <div className={`flex gap-1 ${
                  activeSessionId === session.id || editingSessionId === session.id
                    ? 'opacity-100' 
                    : 'opacity-0 group-hover:opacity-100'
                } transition-opacity`}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={(e) => {
                      e.stopPropagation()
                      setEditingSessionId(session.id)
                    }}
                    title="Rename chat"
                  >
                    <Edit className="w-3 h-3" />
                  </Button>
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
            <FileText className="w-5 h-5 text-primary" />
            <h1 className="text-lg font-semibold">Document Generator</h1>
            {activeSession && (
              <Badge variant="secondary" className="text-xs">
                {activeSession.name}
              </Badge>
            )}
            <Badge variant="secondary" className="ml-auto">
              <Sparkles className="w-3 h-3 mr-1" />
              AI Powered
            </Badge>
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
                    <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="text-lg font-medium mb-2">Start creating policies and documents</p>
                    <p className="text-sm">Describe the policy you want to generate or select from our comprehensive policy library below</p>
                  </div>
                ) : (
                  activeSession.messages.map((message) => (
                    <div key={message.id} className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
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
                          <div className="text-sm leading-relaxed">
                            {message.content}
                          </div>
                          {message.documentContent && (
                            <div className="mt-3 pt-3 border-t border-border/50">
                              <div className="flex gap-2 mb-2">
                                <Button size="sm" onClick={() => handleDownloadDocument(message)}>
                                  <Download className="w-4 h-4 mr-1" />
                                  Download Word
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => {
                                    if (message.documentContent && message.documentTitle && message.documentType) {
                                      saveToVault({
                                        content: message.documentContent,
                                        title: message.documentTitle,
                                        type: message.documentType,
                                        metadata: message.metadata
                                      })
                                    }
                                  }}
                                  disabled={isSavingToVault}
                                >
                                  {isSavingToVault ? (
                                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                                  ) : (
                                    <Archive className="w-4 h-4 mr-1" />
                                  )}
                                  Save to Vault
                                </Button>
                              </div>
                              <div className="bg-background rounded p-3">
                                <div className="flex items-center gap-2 mb-3">
                                  <FileText className="w-4 h-4" />
                                  <span className="font-medium">{message.documentTitle}</span>
                                  <Badge variant="secondary" className="text-xs">{message.documentType}</Badge>
                                </div>
                                <div className="max-h-96 overflow-y-auto prose prose-sm max-w-none">
                                  <div 
                                    className="whitespace-pre-wrap text-sm leading-relaxed"
                                    dangerouslySetInnerHTML={{
                                      __html: message.documentContent
                                        .replace(/^# (.+)$/gm, '<h1 class="text-lg font-bold mb-2 mt-4">$1</h1>')
                                        .replace(/^## (.+)$/gm, '<h2 class="text-base font-semibold mb-2 mt-3">$1</h2>')
                                        .replace(/^### (.+)$/gm, '<h3 class="text-sm font-medium mb-1 mt-2">$1</h3>')
                                        .replace(/^\* (.+)$/gm, '<li class="ml-4">$1</li>')
                                        .replace(/^- (.+)$/gm, '<li class="ml-4">$1</li>')
                                        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                                        .replace(/\n\n/g, '<br><br>')
                                        .replace(/(<li.*?>.*?<\/li>)/gs, '<ul class="list-disc ml-4 mb-2">$1</ul>')
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {isGenerating && (
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                      <Bot className="w-4 h-4 text-muted-foreground animate-pulse" />
                    </div>
                    <div className="bg-background border rounded-lg p-4 flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        <p className="text-sm font-medium">{docMessage}</p>
                      </div>
                      <Progress value={docProgress} className="h-1.5" />
                      <p className="text-xs text-muted-foreground">
                        {docProgress < 30 ? "Analyzing requirements..." : 
                         docProgress < 60 ? "Creating document structure..." : 
                         docProgress < 85 ? "Writing content..." : 
                         "Almost done! Just a few seconds left..."}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Templates Section */}
              <div className="border-t">
                <div className="p-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowTemplates(!showTemplates)}
                    className="w-full justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <BookTemplate className="w-4 h-4" />
                      <span>Use Predefined Templates</span>
                      <Badge variant="secondary" className="text-xs">
                        {documentTemplates.reduce((acc, cat) => acc + cat.templates.length, 0)} Policy Templates
                      </Badge>
                    </div>
                    {showTemplates ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </Button>
                  
                  {showTemplates && (
                    <div className="mt-4 space-y-4 max-h-96 overflow-y-auto">
                      {documentTemplates.map((category, categoryIndex) => (
                        <div key={categoryIndex} className="space-y-3">
                          <h4 className="font-medium text-sm text-muted-foreground">{category.category}</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {category.templates.map((template, templateIndex) => (
                              <Card 
                                key={templateIndex} 
                                className="cursor-pointer hover:shadow-md transition-all duration-200 hover:border-primary/50"
                                onClick={() => useTemplate(template)}
                              >
                                <CardContent className="p-3">
                                  <div className="flex items-start gap-3">
                                    <span className="text-lg">{template.icon}</span>
                                    <div className="flex-1 min-w-0">
                                      <h5 className="font-medium text-sm truncate">{template.title}</h5>
                                      <div className="flex items-center gap-2 mt-1">
                                        <Badge variant="outline" className="text-xs">
                                          {template.type}
                                        </Badge>
                                      </div>
                                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                                        {template.prompt.substring(0, 100)}...
                                      </p>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </div>
                      ))}
                      
                      <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                        <p className="text-xs text-muted-foreground text-center">
                          💡 <strong>Policy Library:</strong> Click any policy template to generate a professional, industry-standard document. All templates are based on comprehensive policy frameworks and best practices.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Input Area */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Describe the policy or document you want me to create, or select from our comprehensive policy library above..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        if (!isGenerating) handleSendMessage()
                      }
                    }}
                    disabled={isGenerating}
                    className="min-h-[80px] resize-none"
                  />
                  <Button 
                    onClick={handleSendMessage} 
                    disabled={!input.trim() || isGenerating}
                    size="lg"
                    className="px-6"
                  >
                    {isGenerating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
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
