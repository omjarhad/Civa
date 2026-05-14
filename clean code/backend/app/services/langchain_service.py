from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import PydanticOutputParser
from app.config import settings
from app.models.document import DocumentRequest
from typing import Dict, Any, Optional
import json

class LangChainService:
    def __init__(self):
        # Lazy initialization - only create LLMs when needed
        self._llm: Optional[ChatOpenAI] = None
        self._chat_llm: Optional[ChatOpenAI] = None
        self._quiz_llm: Optional[ChatOpenAI] = None
    
    @property
    def llm(self) -> ChatOpenAI:
        """Lazy load the main LLM for document generation"""
        if self._llm is None:
            self._llm = ChatOpenAI(
                model=settings.OPENAI_MODEL,
                temperature=0.9,
                max_tokens=5000,
                openai_api_key=settings.OPENAI_API_KEY
            )
        return self._llm
    
    @property
    def chat_llm(self) -> ChatOpenAI:
        """Lazy load the chat LLM - OPTIMIZED FOR FAST ISO CHATBOT ONLY"""
        if self._chat_llm is None:
            self._chat_llm = ChatOpenAI(
                model="gpt-3.5-turbo",  # Faster model for chat
                temperature=0.3,  # Lower temperature for faster, more focused responses
                max_tokens=150,  # Reduced tokens for much faster responses
                openai_api_key=settings.OPENAI_API_KEY,
                request_timeout=8,  # 8 second timeout for faster responses
                streaming=False  # Disable streaming for faster completion
            )
        return self._chat_llm
    
    @property
    def quiz_llm(self) -> ChatOpenAI:
        """Lazy load the quiz LLM for quiz generation"""
        if self._quiz_llm is None:
            self._quiz_llm = ChatOpenAI(
                model=settings.OPENAI_MODEL,
                temperature=0.7,
                max_tokens=3000,
                openai_api_key=settings.OPENAI_API_KEY
            )
        return self._quiz_llm
    
    def get_industry_context(self, industry: str = None) -> str:
        industry_contexts = {
            'manufacturing': 'manufacturing processes, quality control, lean manufacturing, safety protocols, equipment maintenance, production planning',
            'healthcare': 'patient safety, medical protocols, HIPAA compliance, clinical procedures, infection control, regulatory requirements',
            'finance': 'financial regulations, risk management, compliance procedures, audit controls, data security, customer protection',
            'technology': 'software development, cybersecurity, data protection, system maintenance, agile methodologies, technical documentation',
            'construction': 'safety protocols, building codes, project management, quality assurance, environmental compliance, equipment safety',
            'education': 'academic standards, student safety, curriculum development, assessment procedures, regulatory compliance, staff training',
            'retail': 'customer service, inventory management, sales procedures, loss prevention, staff training, compliance requirements',
            'transportation': 'safety regulations, vehicle maintenance, route planning, regulatory compliance, driver training, logistics management',
            'food-service': 'food safety, HACCP protocols, sanitation procedures, staff training, regulatory compliance, quality control',
            'grc': 'governance frameworks, risk management methodologies, regulatory compliance programs, internal audit functions, enterprise risk assessment'
        }
        return industry_contexts.get(industry.lower() if industry else '', 'industry best practices, regulatory compliance, operational efficiency')
    
    def get_standard_requirements(self, standard: str = None) -> str:
        standard_requirements = {
            'iso-9001': 'quality management system requirements including context analysis, leadership commitment, risk-based thinking, process approach',
            'iso-14001': 'environmental management system requirements including environmental policy, planning, implementation, monitoring',
            'iso-27001': 'information security management system requirements including risk assessment, security controls, incident management',
            'iso-45001': 'occupational health and safety management system requirements including hazard identification, risk assessment, legal compliance',
            'iso-50001': 'energy management system requirements including energy planning, implementation, monitoring, continual improvement'
        }
        return standard_requirements.get(standard.lower() if standard else '', 'applicable regulatory and industry standards')
    
    def build_system_prompt(self, request: DocumentRequest) -> str:
        language_instruction = f"\n\nLANGUAGE REQUIREMENT: Generate all content in {request.language}." if request.language else ""
        
        base_prompt = f"""You are a senior GRC consultant and document specialist with 15+ years of experience.{language_instruction}

CRITICAL REQUIREMENTS:
- Create UNIQUE, ORIGINAL content - never use generic templates
- Write specific, actionable content that provides real value
- Include concrete examples and practical guidance
- GENERATE COMPREHENSIVE CONTENT with 8-12 detailed points per section
- Be CREATIVE and THOROUGH with extensive coverage

Your documents must be immediately implementable in real business environments."""
        
        if request.industry:
            industry_context = self.get_industry_context(request.industry)
            base_prompt += f"\n\nINDUSTRY EXPERTISE: Creating for {request.industry} industry. Include: {industry_context}"
        
        if request.standard:
            standard_reqs = self.get_standard_requirements(request.standard)
            base_prompt += f"\n\nCOMPLIANCE: Align with {request.standard.upper()} requirements: {standard_reqs}"
        
        return base_prompt
    
    def build_document_prompt(self, request: DocumentRequest) -> str:
        prompt = f"""Create a {request.format} document titled "{request.topic}".

SPECIFICATIONS:
- Type: {request.format}
- Topic: {request.topic}
- Industry: {request.industry or 'General'}
- Standard: {request.standard or 'Best Practices'}
- Complexity: {request.complexity}
- Target Audience: {request.targetAudience or 'All Staff'}
"""
        
        if request.requirements:
            prompt += "\nREQUIREMENTS:\n"
            for i, req in enumerate(request.requirements, 1):
                prompt += f"{i}. {req}\n"
        
        if request.format == 'policy':
            prompt += """
STRUCTURE:
1. **POLICY** header
2. Generated on: [current date]
3. Document Title
4. Executive Summary
5. Purpose and Scope
6. Definitions
7. Policy Statement
8. Procedures (with 10-15 detailed points)
9. Responsibilities
10. Compliance and Monitoring
11. Review and Updates
12. Contact Information

Use professional formatting with ## for sections, ### for subsections, bullet points, and bold text for emphasis."""
        
        return prompt
    
    async def generate_document(self, request: DocumentRequest) -> str:
        system_prompt = self.build_system_prompt(request)
        user_prompt = self.build_document_prompt(request)
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("user", user_prompt)
        ])
        
        chain = prompt | self.llm
        result = await chain.ainvoke({})
        
        return result.content
    
    async def generate_chat_response(self, message: str, history: list = None, context: str = None) -> str:
        """Generate chat response - OPTIMIZED FOR FAST ISO CHATBOT ONLY"""
        system_prompt = """You are an ISO compliance expert. Give brief, direct answers in 1-2 sentences."""
        
        if context:
            # Minimal context for speed
            context = context[:200] if len(context) > 200 else context
            system_prompt += f"\n\nContext: {context}"
        
        messages = [("system", system_prompt)]
        
        # Use minimal history for speed - only last exchange
        if history:
            for msg in history[-1:]:
                messages.append((msg['role'], msg['content'][:200]))
        
        # Limit user message for speed
        user_message = message[:200] if len(message) > 200 else message
        messages.append(("user", user_message))
        
        prompt = ChatPromptTemplate.from_messages(messages)
        chain = prompt | self.chat_llm  # Uses fast chat_llm
        result = await chain.ainvoke({})
        
        return result.content
    
    async def generate_quiz(self, topic: str, num_questions: int, difficulty: str, standard: str) -> str:
        system_prompt = """You are an expert ISO compliance trainer. Generate quiz questions in valid JSON format.
        
Return ONLY a JSON object with this structure:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "correctAnswer": 0,
      "explanation": "Explanation text"
    }
  ]
}"""
        
        user_prompt = f"""Generate {num_questions} {difficulty} level quiz questions about {topic} related to {standard}.
        
Each question should:
- Test practical knowledge
- Have 4 options
- Include detailed explanation
- Be relevant to {standard} compliance

Return valid JSON only."""
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("user", user_prompt)
        ])
        
        chain = prompt | self.quiz_llm
        result = await chain.ainvoke({})
        
        return result.content
    
    async def generate_audit_checklist(self, standard: str, industry: str = None, scope: str = None) -> str:
        system_prompt = """You are an expert ISO auditor. Generate audit checklists in valid JSON format.
        
Return ONLY a JSON object with this exact structure:
{{
  "items": [
    {{
      "id": "unique_id",
      "clause": "Clause number",
      "requirement": "Requirement description",
      "evidence": "Evidence needed"
    }}
  ]
}}"""
        
        user_prompt = f"""Generate a comprehensive audit checklist for {standard}.
Industry: {industry or 'General'}
Scope: {scope or 'Full standard'}

Include 15-20 audit items covering key clauses and requirements.
Return valid JSON only."""
        
        # Use direct messages instead of template to avoid variable parsing issues
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        result = await self.quiz_llm.ainvoke(messages)
        
        return result.content

langchain_service = LangChainService()
