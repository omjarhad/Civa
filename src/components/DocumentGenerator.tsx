import React, { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, FileText, Download, Save, Sparkles, Send, History, Archive } from 'lucide-react'
import { useToast } from "@/hooks/use-toast"
import { Document, Paragraph, TextRun, HeadingLevel, Packer } from 'docx'
import { saveAs } from 'file-saver'
import { ChatHistorySidebar } from './ChatHistorySidebar'
import { useChatHistory, ChatMessage } from '@/hooks/useChatHistory'
import { useDocuments } from '@/hooks/useDocuments'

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
}

export function DocumentGenerator({ className = "" }: DocumentGeneratorProps) {
  const { toast } = useToast()
  const { saveGeneratedDocument } = useDocuments()
  const {
    messages,
    addMessage,
    updateMessage,
    currentSession
  } = useChatHistory()
  
  const [input, setInput] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)

  const [showHistorySidebar, setShowHistorySidebar] = useState(false)
  const [isSavingToVault, setIsSavingToVault] = useState(false)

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

${document.content}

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
    
    try {
      // Parse user request to extract enhanced context
      const documentRequest = parseEnhancedUserRequest(userRequest)
      
      console.log('Generating enhanced document:', { userRequest, documentRequest })
      
      // Use aiDocumentGenerator service directly for better reliability
      const { aiDocumentGenerator } = await import('@/services/aiDocumentGenerator')
      const generatedDoc = await aiDocumentGenerator.generateDocument(documentRequest)
      
      console.log('Generated document:', generatedDoc)
      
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
      
      // Check if it's an API key issue
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      if (errorMessage.includes('API key') || errorMessage.includes('401') || errorMessage.includes('authentication')) {
        toast({
          title: "API Configuration Required",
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

**Note**: This is an enhanced template generated based on your specific request. To enable full AI-powered document generation with industry-specific content and advanced customization, please configure your OpenAI API key in the environment variables.

**Status**: Template - Ready for customization and implementation
**Next Steps**: Review, customize, and implement according to organizational needs`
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
Approved by: [Approver Name]`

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
Approved by: [Approver Name]`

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
Review Date: ${new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString()}`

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
Status: Active`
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
      requirements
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

  const handleSendMessage = async () => {
    if (!input.trim() || isGenerating) return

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

  return (
    <>
      {/* Chat History Sidebar */}
      <ChatHistorySidebar 
        isOpen={showHistorySidebar} 
        onToggle={() => setShowHistorySidebar(!showHistorySidebar)} 
      />
      
      <div className={`flex flex-col h-full transition-all duration-300 ${className} ${showHistorySidebar ? 'ml-80' : ''}`}>
        {/* Header */}
        <div className="border-b p-4">
          <div className="flex items-center gap-3">
            {!showHistorySidebar && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHistorySidebar(true)}
              >
                <History className="w-4 h-4 mr-2" />
                History
              </Button>
            )}
            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-semibold">Document Generator</h1>
              <div className="flex items-center gap-2">
                <p className="text-sm text-muted-foreground">Create professional documents in PDF format</p>
                {currentSession && (
                  <Badge variant="outline" className="text-xs">
                    {currentSession.title}
                  </Badge>
                )}
              </div>
            </div>
            <Badge variant="secondary" className="ml-auto">
              <Sparkles className="w-3 h-3 mr-1" />
              AI Powered
            </Badge>
          </div>
        </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                AI Document Generator
              </CardTitle>
              <CardDescription>
                Create professional documents using AI and export them as PDF files.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-3 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-green-600" />
                    <span className="font-medium text-green-800">Enhanced AI Document Generator</span>
                  </div>
                  <p className="text-sm text-green-700">
                    🚀 <strong>Production-ready AI system</strong> that creates unique, professional documents tailored to your industry, standards, and specific requirements. No more generic templates!
                  </p>
                </div>
                
                <h4 className="font-medium">📝 Document Types I Can Create:</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• <strong>Policies</strong> - Organizational guidelines and compliance documents</li>
                  <li>• <strong>Procedures</strong> - Step-by-step process documentation</li>
                  <li>• <strong>Manuals</strong> - Comprehensive operational guides</li>
                  <li>• <strong>Work Instructions</strong> - Detailed task procedures</li>
                  <li>• <strong>Checklists</strong> - Verification and audit tools</li>
                  <li>• <strong>SOPs</strong> - Standard Operating Procedures</li>
                  <li>• <strong>Templates</strong> - Customizable document templates</li>
                  <li>• <strong>Any Business Document</strong> - Just describe what you need!</li>
                </ul>
                
                <h4 className="font-medium mt-4">🎯 Enhanced AI-Powered Examples:</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• "Create an ISO 27001 information security policy for healthcare technology company"</li>
                  <li>• "Write a comprehensive manufacturing safety procedure for chemical handling operations"</li>
                  <li>• "Generate a quality control checklist for pharmaceutical production targeting operators"</li>
                  <li>• "Create a GDPR data protection manual for financial services with employee training requirements"</li>
                  <li>• "Write advanced safety work instructions for construction site managers"</li>
                  <li>• "Generate ISO 45001 occupational health manual for manufacturing facility"</li>
                </ul>
                
                <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-blue-800 dark:text-blue-200">Enhanced Features</span>
                  </div>
                  <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                    <li>✨ <strong>Industry-Specific Content</strong> - Automatically detects your industry context</li>
                    <li>📋 <strong>Standards Compliance</strong> - Includes ISO, GDPR, and other regulatory requirements</li>
                    <li>🎯 <strong>Audience Targeting</strong> - Tailored for specific roles (managers, operators, etc.)</li>
                    <li>🏢 <strong>Company Integration</strong> - Mentions your company and department details</li>
                    <li>⚡ <strong>Smart Parsing</strong> - Extracts specific requirements from your natural language</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {messages.map((message) => (
          <div key={message.id} className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-lg p-3 ${
              message.type === 'user' 
                ? 'bg-blue-500 text-white' 
                : 'bg-muted text-foreground'
            }`}>
              <p className="text-sm font-medium">{message.content}</p>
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
        ))}

        {isGenerating && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-lg p-3 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Generating your document...</span>
            </div>
          </div>
        )}
      </div>



      {/* Input Area */}
      <div className="border-t p-4">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe the document you want me to create..."
            onKeyPress={(e) => e.key === 'Enter' && !isGenerating && handleSendMessage()}
            disabled={isGenerating}
          />
          <Button 
            onClick={handleSendMessage} 
            disabled={!input.trim() || isGenerating}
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
    </>
  )
}
