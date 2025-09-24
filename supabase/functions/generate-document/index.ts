import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface DocumentRequest {
  type: string;
  topic: string;
  requirements?: string[];
  format?: string;
  industry?: string;
  standard?: string;
  companyName?: string;
  department?: string;
  targetAudience?: string;
  complexity?: 'basic' | 'intermediate' | 'advanced';
  customFields?: Record<string, any>;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { request, documentType, documentRequest } = await req.json()
    
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY')
    if (!openaiApiKey) {
      throw new Error('OpenAI API key not found')
    }

    // Helper functions for enhanced document generation
    const getIndustryContext = (industry?: string): string => {
      const industryContexts: Record<string, string> = {
        'manufacturing': 'manufacturing processes, quality control, lean manufacturing, safety protocols, equipment maintenance, production planning',
        'healthcare': 'patient safety, medical protocols, HIPAA compliance, clinical procedures, infection control, regulatory requirements',
        'finance': 'financial regulations, risk management, compliance procedures, audit controls, data security, customer protection',
        'technology': 'software development, cybersecurity, data protection, system maintenance, agile methodologies, technical documentation',
        'construction': 'safety protocols, building codes, project management, quality assurance, environmental compliance, equipment safety',
        'education': 'academic standards, student safety, curriculum development, assessment procedures, regulatory compliance, staff training',
        'retail': 'customer service, inventory management, sales procedures, loss prevention, staff training, compliance requirements',
        'transportation': 'safety regulations, vehicle maintenance, route planning, regulatory compliance, driver training, logistics management',
        'food-service': 'food safety, HACCP protocols, sanitation procedures, staff training, regulatory compliance, quality control'
      };
      
      return industryContexts[industry?.toLowerCase() || ''] || 'industry best practices, regulatory compliance, operational efficiency';
    }

    const getStandardRequirements = (standard?: string): string => {
      const standardRequirements: Record<string, string> = {
        'iso-9001': 'quality management system requirements including context analysis, leadership commitment, risk-based thinking, process approach, customer focus, and continual improvement',
        'iso-14001': 'environmental management system requirements including environmental policy, planning, implementation, monitoring, and continual improvement',
        'iso-27001': 'information security management system requirements including risk assessment, security controls, incident management, and continuous monitoring',
        'iso-45001': 'occupational health and safety management system requirements including hazard identification, risk assessment, legal compliance, and worker participation',
        'iso-50001': 'energy management system requirements including energy planning, implementation, monitoring, and continual improvement',
        'gdpr': 'General Data Protection Regulation requirements including data protection principles, lawful basis, data subject rights, and privacy by design'
      };
      
      return standardRequirements[standard?.toLowerCase() || ''] || 'applicable regulatory and industry standards';
    }

    const parseUserRequest = (userRequest: string): DocumentRequest => {
      const lowerRequest = userRequest.toLowerCase();
      
      // Determine document format with comprehensive patterns
      let format = 'procedure';
      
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
      }
      
      // Extract topic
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
      
      // Determine standard
      let standard = '';
      if (lowerRequest.includes('iso 9001') || lowerRequest.includes('9001')) {
        standard = 'iso-9001';
      } else if (lowerRequest.includes('iso 14001') || lowerRequest.includes('14001')) {
        standard = 'iso-14001';
      } else if (lowerRequest.includes('iso 27001') || lowerRequest.includes('27001')) {
        standard = 'iso-27001';
      } else if (lowerRequest.includes('iso 45001') || lowerRequest.includes('45001')) {
        standard = 'iso-45001';
      } else if (lowerRequest.includes('gdpr') || lowerRequest.includes('data protection')) {
        standard = 'gdpr';
      }
      
      // Determine complexity
      let complexity: 'basic' | 'intermediate' | 'advanced' = 'intermediate';
      if (lowerRequest.includes('simple') || lowerRequest.includes('basic') || lowerRequest.includes('quick')) {
        complexity = 'basic';
      } else if (lowerRequest.includes('comprehensive') || lowerRequest.includes('detailed') || lowerRequest.includes('advanced')) {
        complexity = 'advanced';
      }
      
      return {
        type: 'business process',
        topic,
        format,
        standard,
        industry,
        complexity
      };
    }

    // Use enhanced document request or parse from simple request
    const docRequest = documentRequest || parseUserRequest(request)
    
    const buildSystemPrompt = (docRequest: DocumentRequest): string => {
      const basePrompt = `You are an expert document creation specialist with extensive experience in creating professional business documents, policies, procedures, and compliance documentation. You have deep knowledge of industry standards, regulatory requirements, and best practices across various sectors.

Your role is to create comprehensive, professional-grade documents that are:
- Immediately usable in professional environments
- Compliant with relevant standards and regulations
- Tailored to specific industry contexts and requirements
- Structured for clarity and actionability
- Rich in specific, practical content

Document Creation Guidelines:
1. Always include proper document control elements (ID, version, dates, approval signatures)
2. Use clear, professional language appropriate for the target audience
3. Structure content logically with numbered sections and subsections
4. Include specific, actionable procedures and guidelines
5. Incorporate relevant compliance and regulatory requirements
6. Add measurable performance indicators where applicable
7. Include roles, responsibilities, and accountability measures
8. Provide practical examples and scenarios where helpful
9. Format using markdown for professional presentation`;

      if (docRequest.industry) {
        const industryContext = getIndustryContext(docRequest.industry);
        return basePrompt + `\n\nINDUSTRY SPECIALIZATION: This document is for the ${docRequest.industry} industry. Incorporate relevant context including: ${industryContext}. Use industry-specific terminology and address sector-specific challenges and requirements.`;
      }

      if (docRequest.standard) {
        const standardReqs = getStandardRequirements(docRequest.standard);
        return basePrompt + `\n\nSTANDARD COMPLIANCE: This document must comply with ${docRequest.standard}. Ensure alignment with: ${standardReqs}. Reference specific clauses and requirements where applicable.`;
      }

      return basePrompt + `\n\nCreate professional, comprehensive documentation that follows industry best practices and regulatory requirements.`;
    }

    const buildDetailedPrompt = (docRequest: DocumentRequest): string => {
      let prompt = `Create a comprehensive ${docRequest.format || 'document'} titled "${docRequest.topic}"`;
      
      if (docRequest.companyName) {
        prompt += ` for ${docRequest.companyName}`;
      }
      
      if (docRequest.department) {
        prompt += ` (${docRequest.department} department)`;
      }
      
      if (docRequest.targetAudience) {
        prompt += ` targeting ${docRequest.targetAudience}`;
      }

      prompt += `.\n\n`;

      // Document specifications
      prompt += `DOCUMENT SPECIFICATIONS:\n`;
      prompt += `- Type: ${docRequest.format || 'Professional Document'}\n`;
      prompt += `- Subject: ${docRequest.topic}\n`;
      prompt += `- Context: ${docRequest.type || 'Business Operations'}\n`;
      
      if (docRequest.industry) {
        prompt += `- Industry: ${docRequest.industry}\n`;
      }
      
      if (docRequest.standard) {
        prompt += `- Standards Compliance: ${docRequest.standard}\n`;
      }
      
      if (docRequest.complexity) {
        prompt += `- Complexity Level: ${docRequest.complexity}\n`;
      }

      // Specific requirements
      if (docRequest.requirements && docRequest.requirements.length > 0) {
        prompt += `\nSPECIFIC REQUIREMENTS TO ADDRESS:\n`;
        docRequest.requirements.forEach((req, index) => {
          prompt += `${index + 1}. ${req}\n`;
        });
      }

      // Document structure requirements based on format
      prompt += `\nDOCUMENT STRUCTURE REQUIREMENTS:\n`;
      
      switch (docRequest.format) {
        case 'policy':
          prompt += `1. Document Control Header (ID: POL-${Date.now()}, Version: 1.0, Date: ${new Date().toLocaleDateString()}, Owner: [To be assigned], Approval: _________________)
2. Purpose and Objective
3. Scope and Applicability
4. Policy Statement
5. Roles and Responsibilities
6. Implementation Guidelines
7. Compliance and Monitoring
8. Training Requirements
9. Review and Update Process
10. Related Documents and References`;
          break;
          
        case 'procedure':
        case 'sop':
          prompt += `1. Document Control Header (ID: PROC-${Date.now()}, Version: 1.0, Date: ${new Date().toLocaleDateString()}, Owner: [To be assigned], Approval: _________________)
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
          prompt += `1. Document Control Header (ID: MAN-${Date.now()}, Version: 1.0, Date: ${new Date().toLocaleDateString()}, Owner: [To be assigned], Approval: _________________)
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
          prompt += `1. Document Control Header (ID: WI-${Date.now()}, Version: 1.0, Date: ${new Date().toLocaleDateString()}, Owner: [To be assigned], Approval: _________________)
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
          prompt += `1. Document Control Header (ID: CHK-${Date.now()}, Version: 1.0, Date: ${new Date().toLocaleDateString()}, Owner: [To be assigned], Approval: _________________)
2. Instructions for Use
3. Prerequisites and Preparation
4. Detailed Checklist Items (with checkboxes □)
5. Verification and Sign-off Areas
6. Exception Handling
7. Documentation Requirements
8. Related Documents`;
          break;
        
        default:
          prompt += `1. Document Control Header (ID: DOC-${Date.now()}, Version: 1.0, Date: ${new Date().toLocaleDateString()}, Owner: [To be assigned], Approval: _________________)
2. Purpose and Scope
3. Overview and Context
4. Detailed Content Sections
5. Implementation Guidelines
6. Responsibilities and Accountability
7. Performance Measures
8. Review and Update Process
9. Related Documents and References`;
      }

      prompt += `\n\nCONTENT QUALITY REQUIREMENTS:
- Include specific, actionable content (avoid generic statements)
- Provide real-world examples and scenarios where appropriate
- Include measurable criteria and performance indicators
- Address potential risks and mitigation strategies
- Incorporate lessons learned and best practices
- Use clear, unambiguous language
- Include decision trees or flowcharts where helpful (described in text)
- Provide templates or forms where applicable
- Reference specific tools, systems, or resources
- Include validation and verification steps

Generate a professional, comprehensive document that serves as a complete reference for the intended users.`;

      return prompt;
    }

    const systemPrompt = buildSystemPrompt(docRequest)
    const userPrompt = buildDetailedPrompt(docRequest)

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 4000,
        presence_penalty: 0.1,
        frequency_penalty: 0.1
      }),
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to get response from OpenAI')
    }

    const content = data.choices[0]?.message?.content || 'Failed to generate document content.'
    
    // Extract title from generated content
    const extractTitle = (content: string, docRequest: DocumentRequest): string => {
      const lines = content.split('\n')
      const firstLine = lines[0]?.trim()
      
      if (firstLine && firstLine.length > 0 && firstLine.length < 100) {
        return firstLine.replace(/^#+\s*/, '') // Remove markdown headers
      }
      
      const { format, topic, companyName, department } = docRequest;
      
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

    const title = extractTitle(content, docRequest)

    // Generate enhanced metadata
    const wordCount = content.split(/\s+/).length;
    const sections = content.match(/^##\s+(.+)$/gm)?.map(s => s.replace(/^##\s+/, '')) || [];

    return new Response(
      JSON.stringify({ 
        content,
        title,
        type: docRequest.format || documentType || 'Document',
        metadata: {
          documentType: docRequest.format || documentType || 'document',
          industry: docRequest.industry,
          standard: docRequest.standard,
          complexity: docRequest.complexity,
          targetAudience: docRequest.targetAudience,
          generatedAt: new Date().toISOString(),
          wordCount,
          sections
        }
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )
  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})
