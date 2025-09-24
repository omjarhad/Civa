import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { message, documents } = await req.json()
    
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY')
    if (!openaiApiKey) {
      throw new Error('OpenAI API key not found')
    }

    // Create context from documents
    const documentContext = documents?.length > 0 
      ? `Context from uploaded documents:\n${documents.map((doc: any) => `- ${doc.name}: ${doc.category}`).join('\n')}\n\n`
      : ''

    const systemPrompt = `You are an expert ISO compliance assistant for the Civa platform. You specialize in ISO standards (9001, 14001, 27001, 45001, etc.), quality management systems, auditing, and compliance requirements. 

${documentContext}

Provide detailed, accurate, and professional responses about:
- ISO standard requirements and implementation
- Quality management best practices  
- Audit preparation and processes
- Compliance frameworks and procedures
- Document control and management
- Risk assessment and management
- Continuous improvement methodologies

Always reference specific ISO clauses when relevant and provide actionable guidance.`

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-2025-04-14',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to get response from OpenAI')
    }

    const aiResponse = data.choices[0]?.message?.content || 'Sorry, I could not generate a response.'

    return new Response(
      JSON.stringify({ 
        response: aiResponse,
        documentRefs: documents?.slice(0, 2).map((doc: any) => doc.name) || []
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