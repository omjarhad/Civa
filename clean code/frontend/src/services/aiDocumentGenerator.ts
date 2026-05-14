import { OpenAI } from 'openai';
import { getLanguageNameForAI } from '@/hooks/useLanguage';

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
  language?: string; // Add language support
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

  private getISOStandardInfo(topic: string): string | null {
    // Try to match the topic with ISO standard codes
    const isoCode = topic.trim();
    
    // Import allStandards dynamically or use a simplified lookup
    // For now, we'll create a lookup based on common ISO standards
    const isoStandardsInfo: Record<string, string> = {
      'ISO 9001': 'ISO 9001:2015 - Quality Management Systems. Specifies requirements for a Quality Management System (QMS) to ensure consistent product/service quality, enhance customer satisfaction, and support continual improvement. Key areas: context analysis, leadership commitment, risk-based thinking, process approach, customer focus, planning, support, operation, performance evaluation, and improvement.',
      'ISO 9001:2015': 'ISO 9001:2015 - Quality Management Systems. Specifies requirements for a Quality Management System (QMS) to ensure consistent product/service quality, enhance customer satisfaction, and support continual improvement. Key areas: context analysis, leadership commitment, risk-based thinking, process approach, customer focus, planning, support, operation, performance evaluation, and improvement.',
      'ISO 14001': 'ISO 14001:2015 - Environmental Management Systems. Sets out criteria for an Environmental Management System (EMS) to help organizations minimize their environmental impact, comply with regulations, and improve environmental performance. Key areas: environmental policy, planning, implementation, operation, performance evaluation, and improvement.',
      'ISO 14001:2015': 'ISO 14001:2015 - Environmental Management Systems. Sets out criteria for an Environmental Management System (EMS) to help organizations minimize their environmental impact, comply with regulations, and improve environmental performance. Key areas: environmental policy, planning, implementation, operation, performance evaluation, and improvement.',
      'ISO 27001': 'ISO 27001:2022 - Information Security Management Systems. Specifies requirements for an Information Security Management System (ISMS) to protect sensitive data and manage information security risks. Key areas: risk assessment, security controls, incident management, continuous monitoring, access control, cryptography, and compliance.',
      'ISO 27001:2022': 'ISO 27001:2022 - Information Security Management Systems. Specifies requirements for an Information Security Management System (ISMS) to protect sensitive data and manage information security risks. Key areas: risk assessment, security controls, incident management, continuous monitoring, access control, cryptography, and compliance.',
      'ISO 45001': 'ISO 45001:2018 - Occupational Health & Safety Management Systems. Defines an Occupational Health and Safety Management System (OHSMS) to improve employee safety, reduce workplace risks, and create better working conditions. Key areas: hazard identification, risk assessment, legal compliance, worker participation, emergency preparedness, and continual improvement.',
      'ISO 45001:2018': 'ISO 45001:2018 - Occupational Health & Safety Management Systems. Defines an Occupational Health and Safety Management System (OHSMS) to improve employee safety, reduce workplace risks, and create better working conditions. Key areas: hazard identification, risk assessment, legal compliance, worker participation, emergency preparedness, and continual improvement.',
      'ISO 50001': 'ISO 50001 - Energy Management Systems. Specifies requirements for an Energy Management System (EnMS) to improve energy efficiency and reduce energy costs and environmental impact. Key areas: energy planning, implementation, monitoring, measurement, and continual improvement.',
      'ISO 31000': 'ISO 31000:2009 - Risk Management Guidelines. Provides principles and guidelines for risk management, helping organizations identify, assess, and mitigate risks to improve governance and resilience. Key areas: risk identification, risk analysis, risk evaluation, risk treatment, and risk monitoring.',
      'ISO 22301': 'ISO 22301:2012 - Business Continuity Management Systems. Specifies requirements for a Business Continuity Management System (BCMS) to ensure continued operations during disruptive incidents. Key areas: business impact analysis, risk assessment, continuity planning, testing, and continual improvement.',
      'ISO 22000': 'ISO 22000:2018 - Food Safety Management Systems. Specifies requirements for a Food Safety Management System (FSMS) to ensure food is safe throughout the supply chain, from farm to fork. Key areas: prerequisite programs, HACCP principles, food safety hazards, traceability, and emergency preparedness.',
    };
    
    // Try exact match first
    if (isoStandardsInfo[isoCode]) {
      return isoStandardsInfo[isoCode];
    }
    
    // Try case-insensitive match
    const isoCodeLower = isoCode.toLowerCase();
    for (const [key, value] of Object.entries(isoStandardsInfo)) {
      if (key.toLowerCase() === isoCodeLower) {
        return value;
      }
    }
    
    // Try partial match (e.g., "ISO 9001" matches "ISO 9001:2015")
    for (const [key, value] of Object.entries(isoStandardsInfo)) {
      if (isoCodeLower.includes(key.toLowerCase()) || key.toLowerCase().includes(isoCodeLower)) {
        return value;
      }
    }
    
    return null;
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
        model: 'gpt-4o-mini',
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
        max_tokens: isDocumentSpecialist ? 4000 : 5000, // Increased tokens for more comprehensive and detailed responses
        temperature: isDocumentSpecialist ? 0.95 : 0.9, // Higher creativity for more innovative and detailed content
        presence_penalty: 0.3, // Lower penalty to encourage more comprehensive coverage and more points
        frequency_penalty: 0.4, // Lower penalty to allow more diverse and detailed language
        top_p: 0.95 // Higher value for more creative and varied responses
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

  private async callOpenAIForQuiz(prompt: string, systemPrompt: string): Promise<string> {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    
    // Check if API key is available
    if (!apiKey || apiKey === '' || apiKey === 'your_openai_api_key_here') {
      throw new Error('OpenAI API key not configured. Please set VITE_OPENAI_API_KEY in your environment variables.');
    }
    
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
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
        response_format: { type: 'json_object' }, // Force JSON output
        max_tokens: 3000,
        temperature: 0.7, // Lower temperature for more consistent JSON output
        presence_penalty: 0.2,
        frequency_penalty: 0.3,
        top_p: 0.9
      });

      const content = response.choices[0]?.message?.content || '';
      
      // If using json_object format, the response should be a JSON object, but we need an array
      // Try to extract the array from the object if needed
      if (content.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(content);
          // If it's an object with a questions or data property, extract it
          if (parsed.questions && Array.isArray(parsed.questions)) {
            return JSON.stringify(parsed.questions);
          } else if (parsed.data && Array.isArray(parsed.data)) {
            return JSON.stringify(parsed.data);
          } else if (Array.isArray(parsed)) {
            return JSON.stringify(parsed);
          }
        } catch (e) {
          // If parsing fails, return as is and let the main parser handle it
        }
      }
      
      return content;
    } catch (error) {
      console.error('OpenAI API error for quiz:', error);
      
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
    const { format, industry, standard, complexity, targetAudience, language } = request;
    
    const languageInstruction = language ? `\n\nLANGUAGE REQUIREMENT: Generate all content in ${language}. This includes all text, headings, procedures, examples, and explanations. Ensure proper grammar, terminology, and cultural context for ${language} speakers.` : '';

    const basePrompt = `You are a senior GRC (Governance, Risk, and Compliance) consultant and document specialist with 15+ years of experience in enterprise risk management, regulatory compliance, and corporate governance. You have deep expertise in implementing complex GRC frameworks, leading organizational transformations, and creating strategic documentation that drives business value.${languageInstruction}

CRITICAL REQUIREMENTS:
- Create UNIQUE, ORIGINAL content - never use generic templates or placeholder text
- Write specific, actionable content that provides real value
- Include concrete examples, realistic scenarios, and practical guidance
- Use varied language and structure - avoid repetitive patterns
- Make every document distinctly different from others
- Focus on practical implementation rather than theoretical concepts
- GENERATE COMPREHENSIVE CONTENT: Include multiple detailed points, sub-points, and extensive coverage
- Be CREATIVE and THOROUGH: Expand on each topic with 5-10 detailed points where applicable
- Provide extensive bullet points, numbered lists, and detailed explanations
- Include multiple examples, scenarios, and use cases for each major section

Your documents must be:
- Immediately implementable in real business environments
- Rich with industry-specific details and terminology
- Filled with specific procedures, not general statements
- Tailored to the exact request with relevant context
- Professional yet engaging and easy to follow

CONTENT QUALITY STANDARDS:
1. NO generic placeholder text or boilerplate content
2. Include specific step-by-step procedures with realistic details (expand with 5-10 detailed steps)
3. Use concrete examples relevant to the industry/context (provide 3-5 examples per major point)
4. Provide measurable criteria and specific timelines (include multiple metrics and KPIs)
5. Include realistic roles, responsibilities, and accountability measures (list 5-8 specific roles)
6. Reference actual tools, systems, and methodologies where appropriate (mention 3-5 tools per section)
7. Add practical tips, best practices, and lessons learned (include 5-10 tips per relevant section)
8. Structure content in a logical, easy-to-follow manner with extensive subsections
9. Use professional but engaging language throughout
10. EXPAND EACH SECTION: Provide 8-12 detailed bullet points or numbered items per major section
11. INCLUDE MULTIPLE SUBSECTIONS: Break down each main section into 3-5 detailed subsections
12. ADD COMPREHENSIVE COVERAGE: Cover all aspects, edge cases, and variations of each topic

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
- End with support contact: Email: support@CARAgrc.com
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
    const currentDate = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'numeric', 
      day: 'numeric' 
    });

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
        prompt += `Create a professionally structured policy document following this EXACT format from the reference document:

**MANDATORY DOCUMENT STRUCTURE:**

1. **POLICY** (large header - use # **POLICY**)
2. **Generated on:** ${currentDate} (use this exact current date)
3. **Document Title** (bold, specific title - use ## format)
4. **Executive Summary** (single paragraph, 3-4 sentences explaining purpose and scope)
5. **Purpose and Scope** (single paragraph explaining applicability and objectives)
6. **Definitions** (bullet points with **bold terms** followed by definitions)
7. **Policy Statement** (single paragraph with organizational commitment)
8. **Procedures** (main section with subsections - EXPAND WITH 10-15 DETAILED POINTS):
   - **Preventive Measures** (8-12 bullet points with specific, detailed actions)
   - **Incident Response Procedures** (10-15 numbered steps with bold titles and detailed explanations)
   - **Additional Controls** (5-8 additional preventive measures)
   - **Monitoring and Detection** (6-10 monitoring points)
9. **Responsibilities** (detailed section with 8-12 specific roles and responsibilities)
10. **Compliance and Monitoring** (comprehensive section with 10-15 enforcement and monitoring points)
11. **Review and Updates** (detailed section with 5-8 review schedule points and update procedures)
12. **Contact Information** (simple contact details)

**EXACT FORMATTING REQUIREMENTS:**
- Use # **POLICY** for the main header
- Use ## for section headers (Executive Summary, Purpose and Scope, etc.)
- Use ### for subsection headers (Preventive Measures, Incident Response Procedures)
- Use • for bullet points in definitions and preventive measures
- Use numbered lists (1., 2., 3.) for incident response procedures
- Use **bold text** for key terms in definitions and procedure titles
- Keep content concise and professional
- Each main section should be 1-2 paragraphs maximum
- No tables or complex formatting - keep it simple and clean
- Ensure consistent spacing between sections

**CONTENT STYLE:**
- Write in clear, professional language
- Keep paragraphs concise (3-5 sentences each)
- Use specific, actionable language
- Include industry-relevant terminology
- Make content immediately implementable
- Focus on practical guidance rather than theoretical concepts

Ensure the document matches the reference format exactly - simple, clean, and professional.`;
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

✅ MUST INCLUDE (EXPAND EACH WITH 5-10 DETAILED POINTS):
- Specific, concrete examples relevant to the ${industry || 'business'} context (provide 5-8 examples per section)
- Real-world implementation details with actual timelines and resources (list 8-12 specific implementation steps)
- Industry-specific terminology and practices that professionals would recognize (include 10-15 industry terms)
- Measurable criteria with specific numbers, percentages, or timeframes (provide 5-10 metrics per section)
- Practical workflows with specific roles, tools, and decision points (detail 6-10 workflow steps)
- Realistic challenges and detailed solutions (list 5-8 challenges with 3-5 solutions each)
- Actual compliance requirements and audit considerations (include 8-12 compliance points)
- Specific risk scenarios and mitigation strategies (detail 5-10 risk scenarios with mitigation plans)

🎯 CONTENT DEPTH REQUIREMENTS (BE COMPREHENSIVE AND CREATIVE):
- Every section must provide immediate, actionable value with 8-15 detailed points
- Include specific step-by-step procedures with realistic details (expand to 10-15 steps per procedure)
- Provide concrete examples of forms, reports, or documentation (include 5-8 examples)
- Reference actual tools, systems, software, or methodologies (mention 8-12 tools per relevant section)
- Include realistic resource requirements and cost considerations (detail 5-10 resource items)
- Add specific training requirements and competency assessments (list 6-10 training points)
- Provide detailed monitoring and measurement procedures (include 8-12 monitoring points)
- CREATE EXTENSIVE SUBSECTIONS: Break each main section into 4-6 detailed subsections
- ADD MULTIPLE BULLET POINTS: Include 10-15 bullet points per major section
- EXPAND ON EACH TOPIC: Provide comprehensive coverage with multiple angles and perspectives

📝 WRITING STYLE (BE CREATIVE AND COMPREHENSIVE):
- Use varied sentence structure and professional vocabulary
- Write in active voice with specific, actionable language
- Include industry jargon and technical terms appropriately
- Provide specific numbers, dates, and measurable outcomes
- Create engaging, professional content that reads naturally
- BE CREATIVE: Think outside the box and include innovative approaches and solutions
- BE THOROUGH: Cover all aspects, variations, and edge cases of each topic
- EXPAND GENEROUSLY: Don't be brief - provide extensive detail and multiple perspectives

🎨 CREATIVITY AND COMPREHENSIVENESS REQUIREMENTS:
- Generate 2-3x more content than typical documents - be generous with details
- Include creative solutions, alternative approaches, and innovative methodologies
- Provide multiple examples, scenarios, and use cases for each concept
- Add "Additional Considerations" subsections with extra insights
- Include "Best Practices" and "Lessons Learned" sections with 8-12 points each
- Create "Common Pitfalls" and "How to Avoid" sections with detailed guidance
- Add "Advanced Topics" or "Further Reading" sections where relevant
- Include creative analogies, real-world case studies, and practical insights

Generate a document so specific, comprehensive, and creative that it appears to have been written by an expert specifically for this ${industry || 'business'} context and could be implemented immediately without modification. The document should be extensive, detailed, and cover all aspects thoroughly with multiple points and perspectives.

FOR POLICY DOCUMENTS - USE THIS EXACT REFERENCE STRUCTURE:

**MANDATORY SECTION ORDER (MATCH REFERENCE EXACTLY):**
1. **# **POLICY**** (large header)
2. **Generated on:** ${currentDate} (use this exact current date)
3. **## [Policy Title]** (specific, descriptive title)
4. **## Executive Summary** (single paragraph, 3-4 sentences)
5. **## Purpose and Scope** (single paragraph explaining applicability)
6. **## Definitions** (bullet points with **bold terms** and definitions)
7. **## Policy Statement** (single paragraph with commitment)
8. **## Procedures** (main section with multiple subsections - EXPAND WITH 15-20 DETAILED POINTS):
   - **### Preventive Measures** (10-15 detailed bullet points with specific actions)
   - **### Incident Response Procedures** (12-15 numbered steps with bold titles and detailed explanations)
   - **### Additional Controls** (8-10 additional preventive measures)
   - **### Monitoring and Detection** (8-12 monitoring and detection points)
9. **## Responsibilities** (comprehensive section with 10-15 specific roles, responsibilities, and accountability measures)
10. **## Compliance and Monitoring** (detailed section with 12-18 enforcement, monitoring, and audit points)
11. **## Review and Updates** (comprehensive section with 8-12 review schedule points, update procedures, and improvement mechanisms)
12. **## Contact Information** (simple contact details)
13. **Support Contact** (at the end: Email: support@CARAgrc.com)

**EXACT FORMATTING REQUIREMENTS (MATCH REFERENCE):**
- Use # **POLICY** for main header (exactly as shown)
- Use ## for all section headers
- Use ### for subsection headers only
- Use • for bullet points (definitions, preventive measures)
- Use numbered lists (1., 2., 3.) for procedures with **bold titles**
- Keep content concise - single paragraphs for most sections
- NO tables, NO complex formatting, NO document control sections
- Simple, clean, professional presentation
- Consistent spacing between sections
- End with support contact section: Email: support@CARAgrc.com

**CONTENT REQUIREMENTS (MATCH REFERENCE STYLE):**
- Write concise, professional content (3-5 sentences per paragraph)
- Use specific, actionable language
- Include industry-relevant terminology
- Focus on practical implementation
- Keep definitions clear and brief
- Make procedures specific and numbered
- Ensure immediate usability
- Professional but accessible tone`;

    return prompt;
  }

  private postProcessDocument(content: string, request: DocumentRequest): string {
    let processedContent = content;
    
    // Ensure proper document structure for policies
    if (request.format === 'policy') {
      processedContent = this.ensurePolicyStructure(processedContent, request);
    }
    
    // Clean up formatting issues
    processedContent = this.cleanupFormatting(processedContent);
    
    // Ensure consistent section numbering
    processedContent = this.ensureConsistentNumbering(processedContent);
    
    // Add support email at the end if not already present
    const supportEmail = 'support@CARAgrc.com';
    const supportFooter = `\n\n---\n\n**Support Contact**\n\nFor questions or assistance regarding this document, please contact:\n\nEmail: ${supportEmail}`;
    
    if (!processedContent.includes(supportEmail)) {
      processedContent += supportFooter;
    }
    
    return processedContent;
  }

  private ensurePolicyStructure(content: string, request: DocumentRequest): string {
    const currentDate = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'numeric', 
      day: 'numeric' 
    });
    
    // Check if content already has proper policy header
    if (!content.includes('**POLICY**') && !content.includes('# **POLICY**')) {
      // Add proper policy header if missing - matching reference format exactly
      const policyHeader = `# **POLICY**

Generated on: ${currentDate}

`;
      
      // Find the main title and insert header before it
      const titleMatch = content.match(/^#\s+(.+)$/m);
      if (titleMatch) {
        content = content.replace(titleMatch[0], policyHeader + '## ' + titleMatch[1]);
      } else {
        content = policyHeader + content;
      }
    }
    
    return content;
  }

  private cleanupFormatting(content: string): string {
    let cleaned = content;
    
    // Ensure proper spacing between sections
    cleaned = cleaned.replace(/\n##/g, '\n\n##');
    cleaned = cleaned.replace(/\n###/g, '\n\n###');
    
    // Ensure proper spacing after headers
    cleaned = cleaned.replace(/^(#{1,6}\s+.+)$/gm, '$1\n');
    
    // Clean up multiple consecutive newlines
    cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
    
    // Ensure proper bullet point formatting
    cleaned = cleaned.replace(/^-\s+/gm, '• ');
    
    // Ensure proper table formatting
    cleaned = cleaned.replace(/\|\s*\|\s*/g, '| |');
    
    return cleaned.trim();
  }

  private ensureConsistentNumbering(content: string): string {
    let processed = content;
    
    // Find all main sections (##) and ensure they're numbered
    const sections = processed.match(/^##\s+(.+)$/gm);
    if (sections) {
      let sectionNumber = 1;
      sections.forEach(section => {
        const sectionTitle = section.replace(/^##\s+/, '');
        // Only add numbers if not already numbered
        if (!/^\d+\./.test(sectionTitle)) {
          const numberedSection = `## ${sectionNumber}. ${sectionTitle}`;
          processed = processed.replace(section, numberedSection);
          sectionNumber++;
        }
      });
    }
    
    return processed;
  }

  async generateDocument(request: DocumentRequest): Promise<GeneratedDocument> {
    const systemPrompt = this.buildSystemPrompt(request);
    const userPrompt = this.buildDetailedPrompt(request);
    
    const rawContent = await this.callOpenAI(userPrompt, systemPrompt);
    
    // Post-process content to ensure proper structure
    const content = this.postProcessDocument(rawContent, request);
    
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





  async generateQuizQuestions(topic: string, numberOfQuestions: number = 5): Promise<any[]> {
    const systemPrompt = `You are an expert quiz creator for ISO standards and compliance training. Create unique, high-quality multiple-choice questions that test understanding and application of knowledge.

CRITICAL REQUIREMENTS:
- Generate UNIQUE questions every time - never repeat the same questions
- Create questions that test understanding, not just memorization
- Include realistic scenarios and practical applications
- Make wrong answers plausible but clearly incorrect
- Ensure questions are clear, concise, and unambiguous

QUESTION QUALITY STANDARDS:
1. Each question must test a specific concept or requirement
2. Include a mix of knowledge levels (remembering, understanding, applying)
3. Options should be roughly the same length
4. Avoid "all of the above" or "none of the above" when possible
5. One clearly correct answer, three plausible distractors

CRITICAL JSON FORMAT REQUIREMENTS:
- You MUST return ONLY valid JSON - no markdown, no code blocks, no explanations
- Use ONLY standard double quotes (") - never use smart quotes or curly quotes
- The response must be a valid JSON object with a "questions" array property
- Do NOT include any text before or after the JSON
- Escape all special characters properly in strings
- Use only ASCII characters for quotes and apostrophes

RESPONSE FORMAT (JSON):
Return a JSON object with this exact structure:
{
  "questions": [
  {
    "id": "1",
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0
  }
]
}

The correctAnswer field should be the index (0-3) of the correct option.
IMPORTANT: Return ONLY the JSON object, nothing else. No markdown, no code blocks, no explanations.`;

    let response: string = '';
    try {
      const userPrompt = `Generate ${numberOfQuestions} unique, high-quality multiple-choice questions about: "${topic}"

IMPORTANT:
- Make each question COMPLETELY UNIQUE and different from typical training questions
- Focus on practical application and real-world scenarios
- Test understanding, not just memorization
- Include specific details relevant to ${topic}
- Ensure all options are plausible but only one is clearly correct
- Vary question types and difficulty levels

CRITICAL: Return ONLY a valid JSON object with a "questions" array property. No markdown code blocks, no explanations, no additional text. Use only standard double quotes.`;

      // Use a specialized call for quiz questions that enforces JSON format
      response = await this.callOpenAIForQuiz(userPrompt, systemPrompt);
      
      // Helper function to clean and parse JSON with multiple strategies
      const parseJSONResponse = (rawResponse: string): any[] => {
        let cleanedResponse = rawResponse.trim();
        
        // Strategy 1: Remove markdown code blocks
        if (cleanedResponse.includes('```json')) {
          const jsonBlockMatch = cleanedResponse.match(/```json\s*([\s\S]*?)\s*```/);
          if (jsonBlockMatch) {
            cleanedResponse = jsonBlockMatch[1].trim();
          }
        } else if (cleanedResponse.includes('```')) {
          const codeBlockMatch = cleanedResponse.match(/```[a-z]*\s*([\s\S]*?)\s*```/);
          if (codeBlockMatch) {
            cleanedResponse = codeBlockMatch[1].trim();
          }
        }
        
        // Strategy 2: Replace smart quotes and other problematic characters
        cleanedResponse = cleanedResponse
          .replace(/[""]/g, '"')  // Replace left/right double quotes
          .replace(/['']/g, "'")   // Replace left/right single quotes
          .replace(/[\u2018\u2019]/g, "'") // Unicode single quotes
          .replace(/[\u201C\u201D]/g, '"') // Unicode double quotes
          .replace(/[\u2026]/g, '...') // Ellipsis
          .replace(/[\u2013\u2014]/g, '-') // En/em dashes
          .replace(/\n\s*\n/g, '\n') // Multiple newlines
          .trim();
        
        // Strategy 3: Try to fix common JSON issues
        // Fix trailing commas
        cleanedResponse = cleanedResponse.replace(/,(\s*[}\]])/g, '$1');
        
        // Try parsing with multiple attempts
        let parsed: any = null;
        let parseError: Error | null = null;
        
        // Attempt 1: Direct parse (could be object or array)
        try {
          parsed = JSON.parse(cleanedResponse);
          
          // If it's an array, return it
          if (Array.isArray(parsed)) {
            return parsed;
          }
          
          // If it's an object, try to extract questions array
          if (typeof parsed === 'object' && parsed !== null) {
            if (parsed.questions && Array.isArray(parsed.questions)) {
              return parsed.questions;
            }
            if (parsed.data && Array.isArray(parsed.data)) {
              return parsed.data;
            }
            // If object has array-like structure, try to convert
            const values = Object.values(parsed);
            if (values.length > 0 && Array.isArray(values[0])) {
              return values[0];
            }
          }
        } catch (e) {
          parseError = e instanceof Error ? e : new Error(String(e));
        }
        
        // Attempt 2: Extract JSON array from text
        const jsonArrayMatch = cleanedResponse.match(/\[[\s\S]*\]/);
        if (jsonArrayMatch) {
          try {
            parsed = JSON.parse(jsonArrayMatch[0]);
            if (Array.isArray(parsed)) {
              return parsed;
            }
          } catch (e) {
            // Continue to next attempt
          }
        }
        
        // Attempt 3: Extract JSON object and get questions array
        const jsonObjectMatch = cleanedResponse.match(/\{[\s\S]*\}/);
        if (jsonObjectMatch) {
          try {
            parsed = JSON.parse(jsonObjectMatch[0]);
            if (parsed.questions && Array.isArray(parsed.questions)) {
              return parsed.questions;
            }
            if (parsed.data && Array.isArray(parsed.data)) {
              return parsed.data;
            }
          } catch (e) {
            // Continue to next attempt
          }
        }
        
        // Attempt 4: Try to fix common issues and parse again
        try {
          // Try to find array or object boundaries
          let fixed = cleanedResponse;
          const firstBracket = Math.max(fixed.indexOf('['), fixed.indexOf('{'));
          const lastBracket = Math.max(fixed.lastIndexOf(']'), fixed.lastIndexOf('}'));
          
          if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
            fixed = fixed.substring(firstBracket, lastBracket + 1);
          }
          
          // Fix unescaped newlines in strings (but be careful not to break valid JSON)
          // Only fix if it's clearly a problem
          if (fixed.includes('\n') && !fixed.includes('\\n')) {
            // This is risky, so we'll skip it for now
          }
          
          parsed = JSON.parse(fixed);
          if (Array.isArray(parsed)) {
            return parsed;
          }
          if (parsed.questions && Array.isArray(parsed.questions)) {
            return parsed.questions;
          }
        } catch (e) {
          // Last attempt failed
        }
        
        // If all attempts failed, throw with helpful error
        console.error('Failed to parse JSON. Response preview:', cleanedResponse.substring(0, 500));
        throw new Error(`Failed to parse JSON: ${parseError?.message || 'Invalid JSON format'}`);
      };
      
      const questions = parseJSONResponse(response);
      
      // Validate the questions structure
      if (!Array.isArray(questions)) {
        throw new Error('Response is not an array');
      }
      
      if (questions.length === 0) {
        throw new Error('No questions generated');
      }
      
      // Validate and normalize each question
      const validatedQuestions = questions.map((q: any, index: number) => {
        // Ensure all required fields exist
        if (!q.question || typeof q.question !== 'string') {
          throw new Error(`Invalid question text at index ${index}`);
        }
        
        if (!Array.isArray(q.options) || q.options.length < 2) {
          throw new Error(`Invalid options array at index ${index}`);
        }
        
        // Ensure correctAnswer is a valid number
        let correctAnswer = q.correctAnswer;
        if (typeof correctAnswer !== 'number') {
          // Try to convert if it's a string number
          correctAnswer = parseInt(String(correctAnswer), 10);
          if (isNaN(correctAnswer)) {
            throw new Error(`Invalid correctAnswer at index ${index}`);
          }
        }
        
        // Ensure correctAnswer is within bounds
        if (correctAnswer < 0 || correctAnswer >= q.options.length) {
          throw new Error(`correctAnswer out of bounds at index ${index}`);
        }
        
        return {
          id: q.id || `q-${index + 1}`,
          question: q.question.trim(),
          options: q.options.map((opt: any) => String(opt).trim()),
          correctAnswer: correctAnswer
        };
      });
      
      return validatedQuestions;
    } catch (error) {
      console.error('Error generating quiz questions:', error);
      
      // Log the actual response for debugging
      if (response) {
        console.error('AI Response that failed to parse:', response.substring(0, 1000));
      }
      
      // Provide more specific error messages
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('401') || errorMessage.includes('Incorrect API key') || errorMessage.includes('Invalid API key')) {
        throw new Error('❌ Invalid OpenAI API Key. Please check your VITE_OPENAI_API_KEY in the .env file and make sure it\'s correct.');
      } else if (errorMessage.includes('429') || errorMessage.includes('rate limit') || errorMessage.includes('Rate limit')) {
        throw new Error('⏱️ OpenAI Rate Limit Reached. Please wait a moment and try again.');
      } else if (errorMessage.includes('quota') || errorMessage.includes('insufficient_quota')) {
        throw new Error('💳 OpenAI API Quota Exceeded. Please check your billing at https://platform.openai.com/account/billing');
      } else if (errorMessage.includes('API key not configured')) {
        throw new Error('🔑 OpenAI API Key Not Configured. Please add VITE_OPENAI_API_KEY to your .env file.');
      } else if (errorMessage.includes('JSON') || errorMessage.includes('Unexpected token') || errorMessage.includes('parse') || errorMessage.includes('Failed to parse')) {
        console.error('Full AI Response:', response);
        throw new Error('⚠️ Failed to parse AI response. The AI may have returned invalid JSON. Please try again or check the console for details.');
      } else {
        throw new Error(`❌ Quiz Generation Error: ${errorMessage}`);
      }
    }
  }

  async generateChecklistItems(topic: string, numberOfItems?: number): Promise<any[]> {
    // Get ISO standard details if available
    const isoStandardInfo = this.getISOStandardInfo(topic);
    
    const systemPrompt = `You are an expert audit consultant specializing in ISO standards and compliance. Create comprehensive, actionable audit checklist items that help organizations prepare for audits.

CRITICAL REQUIREMENTS FOR UNIQUENESS:
- Generate COMPLETELY DIFFERENT checklist items every time - never repeat items from previous generations
- Vary the focus areas, perspectives, and specific aspects covered in each generation
- Use different wording, angles, and verification approaches each time
- Rotate through different clauses, requirements, and implementation aspects
- Include a mix of different priority levels and audit focus areas
- Ensure maximum variation in question types and verification methods

QUESTION GENERATION STRATEGY:
- Analyze the ISO standard and determine the OPTIMAL NUMBER of questions based on:
  * The complexity and scope of the standard
  * Critical requirements that must be verified
  * Important implementation areas
  * Common audit focus points
  * Best practices and compliance verification needs
- Generate between 12-25 questions typically, but adjust based on standard importance
- Prioritize the MOST IMPORTANT and CRITICAL questions first
- Include questions that cover all essential aspects of the standard
- Form questions that auditors actually ask during real audits

CHECKLIST ITEM QUALITY STANDARDS:
1. Each item must be specific, verifiable, and actionable
2. Items should cover different aspects: documentation, processes, training, records, management commitment, risk management, corrective actions, internal audits, continuous improvement
3. Use clear, concise language that auditors would use
4. Focus on what auditors actually check during certification audits
5. Include both mandatory requirements and implementation verification points
6. Prioritize critical compliance areas and high-risk areas
7. Cover different clauses and requirements of the standard

VARIATION REQUIREMENTS:
- Each generation must be UNIQUE - vary the specific requirements, clauses, and aspects covered
- Rotate through different verification methods (document review, interviews, observation, records check)
- Include different priority areas in each generation
- Vary the depth and specificity of questions
- Cover different stakeholder perspectives (management, employees, auditors)

CRITICAL JSON FORMAT REQUIREMENTS:
- You MUST return ONLY valid JSON - no markdown, no code blocks, no explanations
- Use ONLY standard double quotes (") - never use smart quotes or curly quotes
- The response must be a valid JSON object with a "items" array property
- Do NOT include any text before or after the JSON
- Escape all special characters properly in strings
- Use only ASCII characters for quotes and apostrophes

RESPONSE FORMAT (JSON):
Return a JSON object with this exact structure:
{
  "items": [
    {
      "id": "1",
      "item": "Verify that the quality policy is documented and communicated to all personnel",
      "description": "Check that the policy is accessible and employees understand it"
    }
  ]
}

IMPORTANT: Return ONLY the JSON object, nothing else. No markdown, no code blocks, no explanations.`;

    let response: string = '';
    try {
      const numberInstruction = numberOfItems 
        ? `Generate approximately ${numberOfItems} questions, but prioritize the most important ones.`
        : `Determine the OPTIMAL NUMBER of questions yourself based on the importance, complexity, and scope of this ISO standard. Generate between 12-25 questions, focusing on the MOST CRITICAL and IMPORTANT audit verification points. The number should reflect the standard's complexity - more comprehensive standards may need more questions, while simpler ones may need fewer.`;
      
      // Add timestamp and variation seed to ensure uniqueness
      const timestamp = new Date().toISOString();
      const variationSeed = Math.random().toString(36).substring(7);
      
      const userPrompt = `Generate unique, comprehensive audit checklist items for: "${topic}"
${isoStandardInfo ? `\nISO Standard Context:\n${isoStandardInfo}\n` : ''}
Generation ID: ${timestamp}-${variationSeed}

CRITICAL INSTRUCTIONS:
${numberInstruction}
- Make each item COMPLETELY UNIQUE and DIFFERENT from any previous generation
- This is a NEW generation (ID: ${variationSeed}) - ensure maximum variation
- Focus on practical audit preparation and compliance verification
- Prioritize the MOST IMPORTANT questions that auditors focus on
- Include items covering: documentation, processes, training records, management reviews, corrective actions, risk management, internal audits, continuous improvement
- Make items specific and verifiable (not generic)
- Cover different aspects and clauses of the management system
- Include both mandatory requirements and implementation verification points
- Vary the verification methods and focus areas
- Form questions that reflect real audit scenarios

VARIATION REQUIREMENTS (CRITICAL):
- This generation MUST be COMPLETELY DIFFERENT from any previous generation
- Vary the specific requirements, clauses, and verification approaches
- Rotate through different priority areas and focus points
- Use different wording, perspectives, and question structures
- Focus on different aspects of the standard in this generation
- Vary the depth and specificity of questions
- Include different verification methods (document review, interviews, observation, records check)

QUESTION PRIORITIZATION:
- Prioritize questions based on audit importance and compliance criticality
- Include questions that cover the most frequently audited areas
- Focus on areas where non-compliance has the highest impact
- Ensure questions cover all critical clauses and requirements
- Balance between mandatory requirements and best practices

CRITICAL: Return ONLY a valid JSON object with an "items" array property. No markdown code blocks, no explanations, no additional text. Use only standard double quotes.`;

      // Use a specialized call for checklist items that enforces JSON format
      response = await this.callOpenAIForQuiz(userPrompt, systemPrompt);
      
      // Parse the JSON response using the same helper
      const parseJSONResponse = (rawResponse: string): any[] => {
        let cleanedResponse = rawResponse.trim();
        
        // Remove markdown code blocks
        if (cleanedResponse.includes('```json')) {
          const jsonBlockMatch = cleanedResponse.match(/```json\s*([\s\S]*?)\s*```/);
          if (jsonBlockMatch) {
            cleanedResponse = jsonBlockMatch[1].trim();
          }
        } else if (cleanedResponse.includes('```')) {
          const codeBlockMatch = cleanedResponse.match(/```[a-z]*\s*([\s\S]*?)\s*```/);
          if (codeBlockMatch) {
            cleanedResponse = codeBlockMatch[1].trim();
          }
        }
        
        // Replace smart quotes
        cleanedResponse = cleanedResponse
          .replace(/[""]/g, '"')
          .replace(/['']/g, "'")
          .replace(/[\u2018\u2019]/g, "'")
          .replace(/[\u201C\u201D]/g, '"')
          .trim();
        
        // Fix trailing commas
        cleanedResponse = cleanedResponse.replace(/,(\s*[}\]])/g, '$1');
        
        let parsed: any = null;
        let parseError: Error | null = null;
        
        // Attempt 1: Direct parse
        try {
          parsed = JSON.parse(cleanedResponse);
          if (Array.isArray(parsed)) {
            return parsed;
          }
          if (parsed.items && Array.isArray(parsed.items)) {
            return parsed.items;
          }
          if (parsed.data && Array.isArray(parsed.data)) {
            return parsed.data;
          }
        } catch (e) {
          parseError = e instanceof Error ? e : new Error(String(e));
        }
        
        // Attempt 2: Extract JSON array or object
        const jsonMatch = cleanedResponse.match(/(\[|\{)[\s\S]*(\]|\})/);
        if (jsonMatch) {
          try {
            parsed = JSON.parse(jsonMatch[0]);
            if (Array.isArray(parsed)) {
              return parsed;
            }
            if (parsed.items && Array.isArray(parsed.items)) {
              return parsed.items;
            }
          } catch (e) {
            // Continue
          }
        }
        
        console.error('Failed to parse checklist JSON. Response preview:', cleanedResponse.substring(0, 500));
        throw new Error(`Failed to parse JSON: ${parseError?.message || 'Invalid JSON format'}`);
      };
      
      const items = parseJSONResponse(response);
      
      // Validate the items structure
      if (!Array.isArray(items)) {
        throw new Error('Response is not an array');
      }
      
      if (items.length === 0) {
        throw new Error('No checklist items generated');
      }
      
      // Validate and normalize each item - filter out invalid items instead of throwing
      const validatedItems = items
        .map((item: any, index: number) => {
          // Skip items that don't have valid item text
          if (!item.item || typeof item.item !== 'string' || item.item.trim().length === 0) {
            console.warn(`Skipping invalid item at index ${index}:`, item);
            return null;
          }
          
          // Also check for alternative field names
          const itemText = item.item || item.text || item.question || item.title || '';
          if (typeof itemText !== 'string' || itemText.trim().length === 0) {
            console.warn(`Skipping item at index ${index} with no valid text field:`, item);
            return null;
          }
          
          return {
            id: item.id || `item-${index + 1}`,
            item: itemText.trim(),
            description: (item.description || item.desc || item.details) ? 
              String(item.description || item.desc || item.details).trim() : undefined
          };
        })
        .filter((item: any) => item !== null); // Remove null entries
      
      // Ensure we have at least some valid items
      if (validatedItems.length === 0) {
        console.error('No valid items after validation. Original items:', items);
        console.error('AI Response:', response?.substring(0, 1000));
        throw new Error('No valid checklist items were generated. The AI response may have an unexpected format. Please try again.');
      }
      
      // Log if some items were filtered out
      if (validatedItems.length < items.length) {
        console.warn(`Filtered out ${items.length - validatedItems.length} invalid items. Kept ${validatedItems.length} valid items.`);
      }
      
      return validatedItems;
    } catch (error) {
      console.error('Error generating checklist items:', error);
      
      if (response) {
        console.error('AI Response that failed to parse:', response.substring(0, 1000));
      }
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('401') || errorMessage.includes('Invalid API key')) {
        throw new Error('❌ Invalid OpenAI API Key. Please check your VITE_OPENAI_API_KEY in the .env file.');
      } else if (errorMessage.includes('429') || errorMessage.includes('rate limit')) {
        throw new Error('⏱️ OpenAI Rate Limit Reached. Please wait a moment and try again.');
      } else if (errorMessage.includes('quota')) {
        throw new Error('💳 OpenAI API Quota Exceeded. Please check your billing settings.');
      } else if (errorMessage.includes('API key not configured')) {
        throw new Error('🔑 OpenAI API Key Not Configured. Please add VITE_OPENAI_API_KEY to your .env file.');
      } else if (errorMessage.includes('JSON') || errorMessage.includes('parse') || errorMessage.includes('Invalid item text')) {
        console.error('Full AI Response:', response);
        throw new Error('⚠️ Failed to parse AI response. Some items may have invalid format. Please try again.');
      } else if (errorMessage.includes('No valid checklist items')) {
        throw new Error('⚠️ No valid checklist items were generated. Please try generating again.');
      } else {
        throw new Error(`❌ Checklist Generation Error: ${errorMessage}`);
      }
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
      requirements,
      language: getLanguageNameForAI('en') // Default to English for now
    };
  }
}

export const aiDocumentGenerator = new AIDocumentGenerator();
