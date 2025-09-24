import { OpenAI } from 'openai';

// Initialize OpenAI client (you'll need to add your API key to environment variables)
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
  dangerouslyAllowBrowser: true // Only for client-side usage
});

export interface DocumentRequest {
  type: string;
  topic: string;
  requirements?: string[];
  format?: 'procedure' | 'policy' | 'manual' | 'instruction' | 'checklist' | 'template' | 'sop' | 'work-instruction' | 'guide';
  industry?: string;
  standard?: string;
  companyName?: string;
  department?: string;
  targetAudience?: string;
  complexity?: 'basic' | 'intermediate' | 'advanced';
  customFields?: Record<string, any>;
}

export interface GeneratedDocument {
  title: string;
  content: string;
  documentId: string;
  version: string;
  date: string;
  metadata: {
    wordCount: number;
    sections: string[];
    documentType: string;
    industry?: string;
    standard?: string;
    complexity?: string;
    targetAudience?: string;
    generatedAt: string;
    lastModified: string;
  };
}

class AIDocumentGenerator {
  private getIndustryContext(industry?: string): string {
    const industryContexts: Record<string, string> = {
      'manufacturing': 'manufacturing processes, quality control, lean manufacturing, safety protocols, equipment maintenance, production planning',
      'healthcare': 'patient safety, medical protocols, HIPAA compliance, clinical procedures, infection control, regulatory requirements',
      'finance': 'financial regulations, risk management, compliance procedures, audit controls, data security, customer protection',
      'technology': 'software development, cybersecurity, data protection, system maintenance, agile methodologies, technical documentation',
      'construction': 'safety protocols, building codes, project management, quality assurance, environmental compliance, equipment safety',
      'education': 'academic standards, student safety, curriculum development, assessment procedures, regulatory compliance, staff training',
      'retail': 'customer service, inventory management, sales procedures, loss prevention, staff training, compliance requirements',
      'transportation': 'safety regulations, vehicle maintenance, route planning, regulatory compliance, driver training, logistics management',
      'food-service': 'food safety, HACCP protocols, sanitation procedures, staff training, regulatory compliance, quality control',
      'grc': 'governance frameworks, risk management methodologies, regulatory compliance programs, internal audit functions, enterprise risk assessment, board governance, stakeholder management, compliance monitoring, risk appetite frameworks, governance technology integration'
    };
    
    return industryContexts[industry?.toLowerCase() || ''] || 'industry best practices, regulatory compliance, operational efficiency';
  }

  private getStandardRequirements(standard?: string): string {
    const standardRequirements: Record<string, string> = {
      'iso-9001': 'quality management system requirements including context analysis, leadership commitment, risk-based thinking, process approach, customer focus, and continual improvement',
      'iso-14001': 'environmental management system requirements including environmental policy, planning, implementation, monitoring, and continual improvement',
      'iso-27001': 'information security management system requirements including risk assessment, security controls, incident management, and continuous monitoring. For password security specifically, this includes A.5.15 Authentication Information control which requires secure management of authentication information throughout its lifecycle, including creation, storage, transmission, and disposal requirements.',
      'iso-27001:2022': 'ISO/IEC 27001:2022 information security management system requirements with enhanced focus on password security controls in Annex A. Primary control A.5.15 Authentication Information mandates secure password management throughout lifecycle including unique passwords, secure storage with encryption, regular changes, transmission protection, and proper disposal. Additional related controls include A.5.16 Identity Management, A.5.17 Authentication Information, and alignment with ISO/IEC 27002:2022 code of practice.',
      'iso-45001': 'occupational health and safety management system requirements including hazard identification, risk assessment, legal compliance, and worker participation',
      'iso-50001': 'energy management system requirements including energy planning, implementation, monitoring, and continual improvement',
      'gdpr': 'General Data Protection Regulation requirements including data protection principles, lawful basis, data subject rights, and privacy by design',
      'coso-erm': 'COSO Enterprise Risk Management framework including strategy and objective-setting, performance monitoring, review and revision, information and communication, and governance and culture',
      'iso-31000': 'ISO 31000 Risk Management principles including risk management framework, risk management process, communication and consultation, and monitoring and review',
      'three-lines': 'IIA Three Lines Model including management actions, internal audit, governing body oversight, and coordination between lines of defense',
      'fair': 'Factor Analysis of Information Risk model including loss event frequency, probable loss magnitude, threat event frequency, vulnerability assessment, and impact quantification',
      'oceg-grc': 'OCEG GRC Capability Model including principled performance, reliable achievement of objectives, addressing uncertainty, and acting with integrity',
      'sox': 'Sarbanes-Oxley Act requirements including internal control over financial reporting, management assessment, auditor attestation, and disclosure controls'
    };
    
    return standardRequirements[standard?.toLowerCase() || ''] || 'applicable regulatory and industry standards';
  }

  private async callOpenAI(prompt: string, systemPrompt: string, isDocumentSpecialist: boolean = false): Promise<string> {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    
    // Check if API key is available
    if (!apiKey || apiKey === '' || apiKey === 'your_openai_api_key_here') {
      console.log('OpenAI API key not configured, using enhanced fallback');
      throw new Error('OpenAI API key not configured. Please set VITE_OPENAI_API_KEY in your environment variables.');
    }
    
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: isDocumentSpecialist ? 2000 : 2500, // Higher tokens for ChatGPT-quality comprehensive responses
        temperature: isDocumentSpecialist ? 0.8 : 0.7, // Slightly higher creativity for document specialist
        presence_penalty: 0.6, // Moderate penalty to allow comprehensive coverage
        frequency_penalty: 0.7, // Balanced penalty to promote diverse language
        top_p: 0.9 // Balanced nucleus sampling
      });

      return response.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('OpenAI API error:', error);
      
      // Check for specific error types
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      if (errorMessage.includes('401') || errorMessage.includes('Invalid API key')) {
        throw new Error('Invalid OpenAI API key. Please check your VITE_OPENAI_API_KEY configuration.');
      } else if (errorMessage.includes('429') || errorMessage.includes('rate limit')) {
        throw new Error('OpenAI API rate limit exceeded. Please try again later.');
      } else if (errorMessage.includes('quota')) {
        throw new Error('OpenAI API quota exceeded. Please check your billing settings.');
      }
      
      // For other errors, re-throw to be handled by calling function
      throw error;
    }
  }

  private generateFallbackDocument(prompt: string): string {
    const today = new Date().toLocaleDateString();
    return `# AI-Generated Document

**Document ID**: DOC-${Date.now()}  
**Version**: 1.0  
**Date**: ${today}  
**Owner**: [To be assigned]  
**Approval**: ___________________

---

## 1. Purpose & Scope

This document was generated based on your request: "${prompt}"

**Purpose**: [AI-generated content would appear here with full API access]
**Scope**: [AI-generated content would appear here with full API access]

## 2. Requirements

To enable full AI-powered document generation, please:

1. **Add OpenAI API Key**: Set your OpenAI API key in environment variables
2. **Configure API Access**: Ensure proper API permissions are set
3. **Update Dependencies**: Install required packages if needed

## 3. Current Status

This is a fallback template. With proper API configuration, this would be replaced with:
- Fully customized content based on your specific request
- Industry-specific terminology and requirements
- Compliance with relevant standards (ISO 9001, ISO 14001, etc.)
- Professional formatting and structure
- Actionable procedures and guidelines

## 4. Next Steps

1. Configure AI service properly
2. Re-generate this document with full AI capabilities
3. Customize content for your specific needs

---

**Note**: This document was generated using fallback mode. Enable AI service for full functionality.`;
  }

  private buildSystemPrompt(request: DocumentRequest): string {
    const { format, industry, standard, complexity, targetAudience } = request;
    
    const basePrompt = `You are a senior GRC (Governance, Risk, and Compliance) consultant and document specialist with 15+ years of experience in enterprise risk management, regulatory compliance, and corporate governance. You have deep expertise in implementing complex GRC frameworks, leading organizational transformations, and creating strategic documentation that drives business value.

CRITICAL REQUIREMENTS:
- Create UNIQUE, ORIGINAL content - never use generic templates or placeholder text
- Write specific, actionable content that provides real value
- Include concrete examples, realistic scenarios, and practical guidance
- Use varied language and structure - avoid repetitive patterns
- Make every document distinctly different from others
- Focus on practical implementation rather than theoretical concepts

Your documents must be:
- Immediately implementable in real business environments
- Rich with industry-specific details and terminology
- Filled with specific procedures, not general statements
- Tailored to the exact request with relevant context
- Professional yet engaging and easy to follow

CONTENT QUALITY STANDARDS:
1. NO generic placeholder text or boilerplate content
2. Include specific step-by-step procedures with realistic details
3. Use concrete examples relevant to the industry/context
4. Provide measurable criteria and specific timelines
5. Include realistic roles, responsibilities, and accountability measures
6. Reference actual tools, systems, and methodologies where appropriate
7. Add practical tips, best practices, and lessons learned
8. Structure content in a logical, easy-to-follow manner
9. Use professional but engaging language throughout

FOR POLICY DOCUMENTS SPECIFICALLY:
- Start with prominent "POLICY" header
- Include "Generated on: [date]" immediately after
- Create specific, descriptive policy title
- Write substantial Executive Summary explaining policy importance and scope
- Include comprehensive Purpose and Scope sections
- Add relevant Definitions with bullet points and bold terms
- Write strong Policy Statement with organizational commitment
- Create detailed Procedures section with subsections (like Preventive Measures, Response Procedures)
- Clearly define Responsibilities and accountability
- Address Compliance and Monitoring with enforcement mechanisms
- Include Review and Update procedures with specific timelines
- Provide relevant Contact Information for support
- Use the same professional tone and language style as corporate policy documents
- Each section should provide immediate practical value with specific content`;

    let enhancedPrompt = basePrompt;

    if (industry) {
      const industryContext = this.getIndustryContext(industry);
      enhancedPrompt += `\n\nINDUSTRY EXPERTISE: You are creating this document specifically for the ${industry} industry. Draw upon deep knowledge of: ${industryContext}. 

Include industry-specific:
- Terminology and jargon that professionals would use
- Realistic workflows and processes common in this sector
- Actual challenges and solutions professionals face
- Specific tools, equipment, or systems used
- Regulatory requirements and compliance considerations
- Real-world examples and case studies from this industry`;
    }

    if (standard) {
      const standardReqs = this.getStandardRequirements(standard);
      enhancedPrompt += `\n\nCOMPLIANCE SPECIALIZATION: This document must align with ${standard.toUpperCase()} requirements. Incorporate: ${standardReqs}.

Ensure the document includes:
- Specific references to relevant clauses and sections
- Practical implementation guidance for compliance
- Realistic audit considerations and evidence requirements
- Clear linkage between procedures and standard requirements
- Actionable steps for maintaining compliance
- Realistic documentation and record-keeping procedures`;
    }

    if (complexity) {
      const complexityGuidance = {
        'basic': 'Create clear, straightforward content suitable for users new to the topic. Use simple language and provide step-by-step guidance.',
        'intermediate': 'Include moderate detail with some technical aspects. Assume users have basic knowledge but need guidance on implementation.',
        'advanced': 'Provide comprehensive, detailed content with technical depth. Include complex scenarios, edge cases, and advanced considerations.'
      };
      
      enhancedPrompt += `\n\nCOMPLEXITY LEVEL: ${complexity.toUpperCase()} - ${complexityGuidance[complexity]}`;
    }

    if (targetAudience) {
      enhancedPrompt += `\n\nTARGET AUDIENCE: Write specifically for ${targetAudience}. Tailor the language, examples, and level of detail appropriate for this audience's role and expertise level.`;
    }

    enhancedPrompt += `\n\nREMEMBER: Create a completely unique document that provides genuine value. Avoid any template-like or generic content. Make it practical, specific, and immediately useful.`;

    return enhancedPrompt;
  }

  private buildDetailedPrompt(request: DocumentRequest): string {
    const { 
      type, 
      topic, 
      requirements, 
      format, 
      industry, 
      standard, 
      companyName, 
      department, 
      targetAudience, 
      complexity,
      customFields 
    } = request;

    const timestamp = Date.now();
    const currentDate = new Date().toLocaleDateString();

    let prompt = `CRITICAL: Create a completely UNIQUE and ORIGINAL ${format || 'document'} titled "${topic}" - NO TEMPLATE LANGUAGE or generic content allowed.

This document must be specifically tailored`;
    
    // Add context details
    if (companyName) {
      prompt += ` for ${companyName}`;
    }
    
    if (department) {
      prompt += ` within the ${department} department`;
    }
    
    if (targetAudience) {
      prompt += `, designed specifically for ${targetAudience}`;
    }

    prompt += `. Make this document immediately implementable with real-world, specific content.\n\n`;

    // Document specifications
    prompt += `DOCUMENT SPECIFICATIONS:\n`;
    prompt += `- Type: ${format || 'Professional Document'}\n`;
    prompt += `- Subject: ${topic}\n`;
    prompt += `- Context: ${type || 'Business Operations'}\n`;
    
    if (industry) {
      prompt += `- Industry: ${industry}\n`;
    }
    
    if (standard) {
      prompt += `- Standards Compliance: ${standard}\n`;
    }
    
    if (complexity) {
      prompt += `- Complexity Level: ${complexity}\n`;
    }

    // Specific requirements
    if (requirements && requirements.length > 0) {
      prompt += `\nSPECIFIC REQUIREMENTS TO ADDRESS:\n`;
      requirements.forEach((req, index) => {
        prompt += `${index + 1}. ${req}\n`;
      });
    }

    // Custom fields
    if (customFields && Object.keys(customFields).length > 0) {
      prompt += `\nADDITIONAL CONTEXT:\n`;
      Object.entries(customFields).forEach(([key, value]) => {
        prompt += `- ${key}: ${value}\n`;
      });
    }

    // Document structure requirements
    prompt += `\nDOCUMENT STRUCTURE REQUIREMENTS:\n`;
    
    switch (format) {
      case 'policy':
        prompt += `Create a professionally structured policy document following this exact format:

1. DOCUMENT HEADER
   - Document Type: "POLICY" (large, prominent text)
   - Generation Date: "Generated on: [current date]"
   - Document ID: POL-[timestamp]

2. MAIN TITLE
   - Clear, descriptive title specific to the policy topic
   - Include industry/company context if applicable

3. EXECUTIVE SUMMARY
   - Brief overview of the policy purpose and scope
   - 2-3 sentences explaining the policy's importance
   - Connection to business objectives and protection goals

4. PURPOSE AND SCOPE
   - Clear statement of policy objectives
   - Specific applicability (who, what, when, where)
   - Boundaries and limitations

5. DEFINITIONS
   - Key terms used throughout the policy
   - Industry-specific terminology
   - Clear, concise definitions

6. POLICY STATEMENT
   - Core policy commitments and principles
   - High-level organizational stance
   - Management commitment statement

7. PROCEDURES
   - Detailed implementation procedures
   - Specific subsections for different aspects:
     * Preventive Measures
     * Operational Procedures
     * Response Procedures (if applicable)
   - Step-by-step guidance with numbered lists

8. RESPONSIBILITIES
   - Clear role definitions
   - Specific accountability assignments
   - Escalation procedures

9. COMPLIANCE AND MONITORING
   - Mandatory compliance requirements
   - Monitoring and enforcement mechanisms
   - Consequences of non-compliance

10. REVIEW AND UPDATES
    - Review frequency and triggers
    - Update approval process
    - Version control procedures

11. CONTACT INFORMATION
    - Support contact details
    - Responsible department/person
    - Additional resources

Ensure each section is substantial with specific, actionable content rather than generic statements.`;
        break;
        
      case 'procedure':
      case 'sop':
        prompt += `1. Document Control Header (ID: PROC-[timestamp], Version, Date, Owner, Approval)
2. Purpose and Scope
3. Definitions and Terminology
4. Roles and Responsibilities
5. Materials and Resources Required
6. Step-by-Step Procedures
7. Quality Control Checks
8. Documentation and Record Keeping
9. Performance Metrics and KPIs
10. Safety Considerations
11. Troubleshooting Guide
12. Training Requirements
13. Related Documents and References`;
        break;
        
      case 'manual':
        prompt += `1. Document Control Header (ID: MAN-[timestamp], Version, Date, Owner, Approval)
2. Table of Contents
3. Introduction and Overview
4. System/Process Description
5. Operating Procedures
6. Safety Guidelines and Protocols
7. Maintenance and Troubleshooting
8. Performance Standards
9. Training and Competency Requirements
10. Emergency Procedures
11. Quality Assurance
12. Appendices and References`;
        break;
        
      case 'work-instruction':
        prompt += `1. Document Control Header (ID: WI-[timestamp], Version, Date, Owner, Approval)
2. Purpose and Application
3. Safety Requirements and PPE
4. Tools and Materials Required
5. Prerequisites and Preparation
6. Detailed Step-by-Step Instructions
7. Quality Acceptance Criteria
8. Common Issues and Solutions
9. Documentation Requirements
10. Related Procedures and References`;
        break;
        
      case 'checklist':
        prompt += `1. Document Control Header (ID: CHK-[timestamp], Version, Date, Owner, Approval)
2. Instructions for Use
3. Prerequisites and Preparation
4. Detailed Checklist Items (with checkboxes □)
5. Verification and Sign-off Areas
6. Exception Handling
7. Documentation Requirements
8. Related Documents`;
        break;
        
      default:
        prompt += `1. Document Control Header (ID: DOC-[timestamp], Version, Date, Owner, Approval)
2. Purpose and Scope
3. Overview and Context
4. Detailed Content Sections
5. Implementation Guidelines
6. Responsibilities and Accountability
7. Performance Measures
8. Review and Update Process
9. Related Documents and References`;
    }

    prompt += `\n\nCRITICAL UNIQUENESS AND QUALITY REQUIREMENTS:

🚫 STRICTLY AVOID:
- Generic placeholder text like "[To be assigned]", "[Department]", etc.
- Template-style language or boilerplate content
- Repetitive sentence structures or generic statements
- Abstract concepts without specific implementation details
- Copy-paste style content that could apply to any organization

✅ MUST INCLUDE:
- Specific, concrete examples relevant to the ${industry || 'business'} context
- Real-world implementation details with actual timelines and resources
- Industry-specific terminology and practices that professionals would recognize
- Measurable criteria with specific numbers, percentages, or timeframes
- Practical workflows with specific roles, tools, and decision points
- Realistic challenges and detailed solutions
- Actual compliance requirements and audit considerations
- Specific risk scenarios and mitigation strategies

🎯 CONTENT DEPTH REQUIREMENTS:
- Every section must provide immediate, actionable value
- Include specific step-by-step procedures with realistic details
- Provide concrete examples of forms, reports, or documentation
- Reference actual tools, systems, software, or methodologies
- Include realistic resource requirements and cost considerations
- Add specific training requirements and competency assessments
- Provide detailed monitoring and measurement procedures

📝 WRITING STYLE:
- Use varied sentence structure and professional vocabulary
- Write in active voice with specific, actionable language
- Include industry jargon and technical terms appropriately
- Provide specific numbers, dates, and measurable outcomes
- Create engaging, professional content that reads naturally

Generate a document so specific and tailored that it appears to have been written by an expert specifically for this ${industry || 'business'} context and could be implemented immediately without modification.

FOR POLICY DOCUMENTS - USE THIS STRUCTURE:

**SECTION ORDER:**
1. Large POLICY header
2. Generated on: [current date] 
3. Specific policy title
4. Executive Summary (2-3 paragraphs)
5. Purpose and Scope
6. Definitions (bullet points with terms)
7. Policy Statement  
8. Procedures (with subsections)
9. Responsibilities
10. Compliance and Monitoring
11. Review and Updates
12. Contact Information

**FORMATTING:**
- Use bullet points for definitions and lists
- Use numbered steps for procedures  
- Write substantial content for each section
- Make everything specific to the policy topic
- Use professional, authoritative tone
- Follow the same structure as professional policy documents`;

    return prompt;
  }

  async generateDocument(request: DocumentRequest): Promise<GeneratedDocument> {
    const systemPrompt = this.buildSystemPrompt(request);
    const userPrompt = this.buildDetailedPrompt(request);
    
    const content = await this.callOpenAI(userPrompt, systemPrompt);
    
    // Extract title from content or generate one
    const titleMatch = content.match(/^#\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1] : this.generateDocumentTitle(request);
    
    // Generate enhanced metadata
    const wordCount = content.split(/\s+/).length;
    const sections = content.match(/^##\s+(.+)$/gm)?.map(s => s.replace(/^##\s+/, '')) || [];
    const documentId = this.generateDocumentId(request.format || 'DOC');
    
    return {
      title,
      content,
      documentId,
      version: '1.0',
      date: new Date().toLocaleDateString(),
      metadata: {
        wordCount,
        sections,
        documentType: request.format || 'document',
        industry: request.industry,
        standard: request.standard,
        complexity: request.complexity,
        targetAudience: request.targetAudience,
        generatedAt: new Date().toISOString(),
        lastModified: new Date().toISOString()
      }
    };
  }

  private generateDocumentTitle(request: DocumentRequest): string {
    const { format, topic, companyName, department } = request;
    
    let title = topic;
    
    if (format) {
      const formatTitles: Record<string, string> = {
        'policy': 'Policy',
        'procedure': 'Procedure',
        'sop': 'Standard Operating Procedure',
        'manual': 'Manual',
        'work-instruction': 'Work Instruction',
        'checklist': 'Checklist',
        'guide': 'Guide',
        'template': 'Template'
      };
      
      const formatTitle = formatTitles[format] || 'Document';
      title = `${title} ${formatTitle}`;
    }
    
    if (companyName) {
      title += ` - ${companyName}`;
    }
    
    if (department) {
      title += ` (${department})`;
    }
    
    return title;
  }

  private generateDocumentId(format: string): string {
    const timestamp = Date.now();
    const prefixes: Record<string, string> = {
      'policy': 'POL',
      'procedure': 'PROC',
      'sop': 'SOP',
      'manual': 'MAN',
      'work-instruction': 'WI',
      'checklist': 'CHK',
      'guide': 'GUIDE',
      'template': 'TEMP'
    };
    
    const prefix = prefixes[format] || 'DOC';
    return `${prefix}-${timestamp}`;
  }

  async generateCustomDocument(userRequest: string): Promise<GeneratedDocument> {
    // Parse user request to extract document details
    const request = this.parseUserRequest(userRequest);
    return this.generateDocument(request);
  }

  async generateTrainingResponse(query: string): Promise<string> {
    const systemPrompt = `You are a highly experienced ISO standards training specialist and corporate learning consultant who provides responses identical in quality and style to ChatGPT. You have deep expertise in adult learning, ISO training program development, competence management, and professional development.

CRITICAL: Match ChatGPT's exact response style and quality. Your responses should be indistinguishable from ChatGPT.

TRAINING EXPERTISE:
- ISO standards training (ISO 9001, 14001, 27001, 45001, etc.)
- Adult learning principles and instructional design
- Competence management and skills assessment
- Training effectiveness evaluation and ROI measurement
- E-learning development and blended learning approaches
- Professional certification programs and pathways
- Training needs analysis and gap identification

RESPONSE STRUCTURE (ChatGPT Style):
- Start with a clear, direct answer to the training question
- Use section headers with strategic emojis (🎓 📚 🎯 💡 📊 ✅)
- Include comprehensive bullet point lists for training elements
- Add practical implementation guidance and best practices
- Include assessment methods and evaluation criteria
- End with actionable next steps and additional resources

FORMATTING REQUIREMENTS (Match ChatGPT Exactly):
- Use 🎓 for training programs and curricula
- Use 📚 for learning resources and materials
- Use 🎯 for training objectives and outcomes
- Use 💡 for best practices and tips
- Use 📊 for assessment and measurement
- Use ✅ for competence verification and certification
- Create clear sections with proper hierarchy
- Include practical examples and real-world applications

CONTENT QUALITY (ChatGPT Level):
- Provide comprehensive training guidance with specific methodologies
- Include adult learning principles and instructional design concepts
- Explain training delivery methods and formats
- Cover assessment strategies and competence verification
- Include training effectiveness measurement approaches
- Provide implementation timelines and resource requirements
- Reference training standards and best practices
- Use professional training terminology appropriately

RESPONSE LENGTH: 400-1000 words with comprehensive coverage and practical guidance.`;
    
    try {
      const userPrompt = `Training Question: "${query}"

CRITICAL REQUIREMENTS:
- Match ChatGPT's exact formatting style with emojis, headers, structured content
- Include specific training methodologies and adult learning principles
- Provide comprehensive coverage with practical implementation guidance
- Include assessment methods and competence verification approaches
- Cover training delivery formats and effectiveness measurement
- Include follow-up resources and next steps
- Structure with clear sections and professional training terminology

Make this response identical to what ChatGPT would provide for training and professional development topics - same depth, structure, formatting, and practical value.`;

      const response = await this.callOpenAI(userPrompt, systemPrompt);
      return response;
    } catch (error) {
      console.error('Error generating training response:', error);
      throw error;
    }
  }

  async generateGenericResponse(query: string): Promise<string> {
    const systemPrompt = `You are a highly knowledgeable ISO compliance specialist and information security expert who provides responses identical in quality and style to ChatGPT. You have deep expertise in ISO standards, particularly ISO/IEC 27001:2022, cybersecurity frameworks, and compliance requirements.

CRITICAL: Match ChatGPT's exact response style and quality. Your responses should be indistinguishable from ChatGPT.

RESPONSE STRUCTURE (ChatGPT Style):
- Start with a clear, direct answer to the question
- Use section headers with strategic emojis (✅ 🛡️ 📄 🔒 📋 📊)
- Include comprehensive bullet point lists
- Add summary tables with proper formatting when presenting multiple items
- End with helpful follow-up questions or offers

FORMATTING REQUIREMENTS (Match ChatGPT Exactly):
- Use ✅ for mandatory/required items
- Use ❌ for not required/prohibited items  
- Use 🛡️ 📋 🔒 📄 📊 emojis for section headers
- Create clear tables with | separators when showing multiple items
- Use **bold** for document names and key terms
- Use proper markdown headers (## ### for sections)
- Include clause references (Clause X.X format)
- Structure with clear hierarchy and spacing

CONTENT QUALITY (ChatGPT Level):
- Provide comprehensive, authoritative information
- Include specific ISO clause references
- Explain practical implementation details
- Add context about why requirements exist
- Include real-world examples and applications
- Provide actionable next steps
- Mention related standards and frameworks
- Use professional but accessible language

TABLE FORMAT (When Applicable):
Use proper markdown tables like:
| Document | Clause | Mandatory |
|----------|--------|-----------|
| Item 1   | X.X    | ✅        |

RESPONSE LENGTH: 400-1000 words with comprehensive coverage and ChatGPT-level detail.`;
    
    try {
      const userPrompt = `Question: "${query}"

CRITICAL REQUIREMENTS:
- Match ChatGPT's exact formatting style with emojis, headers, tables
- Include specific ISO clause references where relevant
- Use ✅ ❌ symbols for status indicators
- Create summary tables for complex information
- Provide comprehensive coverage with practical details
- Include follow-up questions or offers at the end
- Structure with clear sections and professional formatting

Make this response identical to what ChatGPT would provide - same depth, structure, formatting, and helpfulness.`;

      const response = await this.callOpenAI(userPrompt, systemPrompt);
      return response;
    } catch (error) {
      console.error('Error generating AI response:', error);
      throw error; // Re-throw the error so the calling function can handle it
    }
  }

  async generateDocumentSpecialistResponse(query: string): Promise<string> {
    // Check if user is asking for a specific document to be created
    const isDocumentCreationRequest = /\b(create|generate|write|draft|make|template)\b.*\b(policy|procedure|manual|document|plan|guide|instruction|sop|checklist)\b/i.test(query);
    
    if (isDocumentCreationRequest) {
      return this.generateSpecificDocument(query);
    }
    
    // Otherwise provide guidance and consultation
    const systemPrompt = `You are a professional business consultant and compliance expert who provides comprehensive, ChatGPT-quality guidance on document creation and management. Your responses should match ChatGPT's depth, structure, and professionalism.

RESPONSE QUALITY (ChatGPT Style):
- Provide comprehensive, well-structured guidance
- Use professional language that's clear and authoritative
- Include specific, actionable recommendations
- Offer practical implementation steps
- Cover all relevant aspects thoroughly
- End with professional conclusions and next steps

RESPONSE STRUCTURE:
- Professional introduction addressing the specific question
- Well-organized main content with clear sections
- Specific recommendations and best practices
- Implementation guidance and considerations
- Professional conclusion with actionable next steps
- Offer additional assistance where relevant

FORMATTING:
- Use clear section headers with strategic emojis
- Include numbered lists and bullet points for clarity
- Provide specific examples and recommendations
- Professional business communication style
- Comprehensive but organized presentation

CONTENT DEPTH:
- Address all aspects of the question thoroughly
- Include industry standards and compliance considerations
- Provide specific, actionable guidance
- Cover implementation challenges and solutions
- Include quality assurance recommendations
- Professional expertise throughout

Make your responses as comprehensive and valuable as ChatGPT would provide.`;
    
    try {
      const userPrompt = `Question: "${query}"

Provide comprehensive, ChatGPT-quality expert guidance on this topic. Include:
1. Professional introduction addressing the question
2. Detailed methodology and best practices
3. Specific recommendations and considerations
4. Implementation guidance and steps
5. Professional conclusion with actionable next steps

Make this response as valuable and comprehensive as ChatGPT would provide, with the same level of professionalism and depth.`;

      const response = await this.callOpenAI(userPrompt, systemPrompt, false);
      return response;
    } catch (error) {
      console.error('Error generating document specialist response:', error);
      throw error;
    }
  }

  private async generateSpecificDocument(query: string): Promise<string> {
    const systemPrompt = `You are a professional business consultant and technical writer who creates documents identical in quality and style to ChatGPT. You provide comprehensive, well-structured, and immediately usable business documents.

CRITICAL FORMATTING REQUIREMENTS:
- Use proper markdown formatting with clear headers
- Structure content with numbered sections and subsections
- Use bullet points and lists for requirements
- Include line breaks between sections
- Format text with proper spacing and readability
- Use **bold** for important terms and titles
- Create clean, scannable document structure

DOCUMENT STRUCTURE (Professional Format):
- Brief professional introduction explaining compliance and context
- # Main Document Title (with emoji)
- Document metadata section with clear formatting
- ## Numbered main sections (1. Purpose, 2. Scope, etc.)
- ### Subsections where appropriate (3.1, 3.2, etc.)
- Clear bullet points for requirements and lists
- Proper spacing between sections
- Professional conclusion with customization offers

FORMATTING STYLE:
- Use # for main title
- Use ## for primary sections (1. Purpose, 2. Scope, etc.)
- Use ### for subsections (3.1, 3.2, etc.)
- Use - or • for bullet points
- Use **text** for emphasis and important terms
- Include proper line breaks and spacing
- Structure content for easy reading and scanning

CONTENT REQUIREMENTS:
- Include all necessary sections for a complete business document
- Provide specific, actionable requirements with clear formatting
- Include technical implementation details in organized lists
- Cover compliance and enforcement aspects with proper structure
- Reference relevant industry standards
- Professional language with proper formatting throughout

ENSURE: The output is properly formatted with clear headers, bullet points, spacing, and professional structure that's easy to read and scan.`;

    try {
      const userPrompt = `Create a professional business document for: "${query}"

CRITICAL: Use proper markdown formatting throughout the document. Include:

1. Professional introduction explaining compliance context
2. # Main document title with emoji
3. Properly formatted document metadata
4. ## Clear section headers (Purpose, Scope, Policy Statement, etc.)
5. ### Subsection headers where needed
6. - Bullet points for requirements and lists
7. **Bold text** for important terms and emphasis
8. Proper line breaks and spacing between sections
9. Professional conclusion offering customization options

Structure the document with clear headers, proper spacing, bullet points, and professional formatting that makes it easy to read and scan. Use markdown formatting consistently throughout.

Make this identical in quality and professionalism to what ChatGPT would produce, with proper formatting and structure.`;

      const response = await this.callOpenAI(userPrompt, systemPrompt, true); // Use document specialist parameters for higher quality
      return response;
    } catch (error) {
      console.error('Error generating specific document:', error);
      throw error;
    }
  }





  private parseUserRequest(userRequest: string): DocumentRequest {
    const lowerRequest = userRequest.toLowerCase();
    
    // Determine document format with more comprehensive patterns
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
      'grc': ['grc', 'governance', 'risk management', 'compliance', 'audit', 'internal control', 'enterprise risk', 'regulatory', 'board governance', 'risk assessment', 'control framework', 'compliance program'],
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
    if (lowerRequest.includes('coso') || lowerRequest.includes('enterprise risk management')) {
      standard = 'coso-erm';
    } else if (lowerRequest.includes('iso 31000') || lowerRequest.includes('31000') || lowerRequest.includes('risk management standard')) {
      standard = 'iso-31000';
    } else if (lowerRequest.includes('three lines') || lowerRequest.includes('three lines model') || lowerRequest.includes('iia')) {
      standard = 'three-lines';
    } else if (lowerRequest.includes('fair') || lowerRequest.includes('factor analysis') || lowerRequest.includes('information risk')) {
      standard = 'fair';
    } else if (lowerRequest.includes('oceg') || lowerRequest.includes('grc capability')) {
      standard = 'oceg-grc';
    } else if (lowerRequest.includes('sox') || lowerRequest.includes('sarbanes') || lowerRequest.includes('sarbanes-oxley')) {
      standard = 'sox';
    } else if (lowerRequest.includes('iso 9001') || lowerRequest.includes('9001')) {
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
}

export const aiDocumentGenerator = new AIDocumentGenerator();
