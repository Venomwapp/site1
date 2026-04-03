import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { projectId, message, userId, conversationHistory = [] } = await req.json();

    if (!projectId || !message) {
      throw new Error('projectId and message are required');
    }

    console.log(`Chat for project ${projectId}: ${message.substring(0, 100)}...`);

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');

    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get project details for context
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select(`
        *,
        partners (name, email, company),
        project_documents (name, ai_summary, ai_extracted_data, file_type)
      `)
      .eq('id', projectId)
      .single();

    if (projectError) {
      console.error('Error fetching project:', projectError);
      throw new Error('Project not found');
    }

    // Search for relevant embeddings using vector similarity
    let relevantContext = '';
    let sources: Array<{ document: string; excerpt: string }> = [];

    if (OPENAI_API_KEY) {
      try {
        // Generate embedding for the query
        const queryEmbeddingResponse = await fetch('https://api.openai.com/v1/embeddings', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'text-embedding-3-small',
            input: message,
          }),
        });

        if (queryEmbeddingResponse.ok) {
          const embeddingData = await queryEmbeddingResponse.json();
          const queryEmbedding = embeddingData.data[0]?.embedding;

          if (queryEmbedding) {
            // Search for similar embeddings
            const { data: matches, error: matchError } = await supabase
              .rpc('match_project_embeddings', {
                query_embedding: `[${queryEmbedding.join(',')}]`,
                match_project_id: projectId,
                match_threshold: 0.5,
                match_count: 5,
              });

            if (!matchError && matches && matches.length > 0) {
              relevantContext = matches.map((m: any) => m.content).join('\n\n---\n\n');
              
              // Get document names for sources
              for (const match of matches) {
                if (match.document_id) {
                  const { data: doc } = await supabase
                    .from('project_documents')
                    .select('name')
                    .eq('id', match.document_id)
                    .single();
                  
                  if (doc) {
                    sources.push({
                      document: doc.name,
                      excerpt: match.content.substring(0, 200) + '...',
                    });
                  }
                }
              }
            }
          }
        }
      } catch (embeddingError) {
        console.error('Embedding search error:', embeddingError);
      }
    }

    // Build context from project data
    const projectContext = `
INFORMAÇÕES DO PROJETO:
- Nome: ${project.name}
- Descrição: ${project.description || 'Não informada'}
- Tipo: ${project.type}
- Status: ${project.status}
- Valor do Contrato: ${project.contract_value ? `${project.contract_value}` : 'Não informado'}
- Data de Início: ${project.start_date || 'Não informada'}
- Deadline: ${project.deadline || 'Não informado'}
- Modelo de Parceria: ${project.partnership_model || 'Não informado'}

PARCEIRO:
- Nome: ${project.partners?.name || 'Não informado'}
- Empresa: ${project.partners?.company || 'Não informada'}
- Email: ${project.partners?.email || 'Não informado'}

DOCUMENTOS ANALISADOS:
${project.project_documents?.map((doc: any) => `
- ${doc.name} (${doc.file_type})
  Resumo: ${doc.ai_summary || 'Sem resumo'}
`).join('\n') || 'Nenhum documento'}

${relevantContext ? `\nCONTEÚDO RELEVANTE DOS DOCUMENTOS:\n${relevantContext}` : ''}
`;

    const systemPrompt = `Você é um assistente especializado em projetos de tecnologia e desenvolvimento de software. Você tem acesso completo às informações deste projeto específico, incluindo contrato, documentos, reuniões e outros materiais.

Suas responsabilidades:
1. Responder perguntas sobre o projeto com base nas informações disponíveis
2. Ajudar a esclarecer termos do contrato
3. Resumir informações de reuniões e apresentações
4. Identificar requisitos e funcionalidades do projeto
5. Alertar sobre prazos e cláusulas importantes

IMPORTANTE:
- Seja preciso e cite as fontes quando possível
- Se não tiver certeza de algo, diga claramente
- Mantenha um tom profissional mas acessível
- Responda em português

CONTEXTO DO PROJETO:
${projectContext}`;

    // Build messages array with conversation history
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.slice(-10).map((msg: any) => ({
        role: msg.role,
        content: msg.content,
      })),
      { role: 'user', content: message },
    ];

    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ 
          error: 'Rate limit exceeded. Please try again later.' 
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ 
          error: 'Payment required. Please add credits to continue.' 
        }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const assistantMessage = aiResponse.choices[0]?.message?.content;

    if (!assistantMessage) {
      throw new Error('No response from AI');
    }

    // Store the conversation in the database
    const messagesToStore = [
      {
        project_id: projectId,
        role: 'user',
        content: message,
        user_id: userId || null,
        sources: [],
      },
      {
        project_id: projectId,
        role: 'assistant',
        content: assistantMessage,
        user_id: null,
        sources: sources,
      },
    ];

    const { error: insertError } = await supabase
      .from('project_chat_messages')
      .insert(messagesToStore);

    if (insertError) {
      console.error('Error storing chat messages:', insertError);
    }

    return new Response(JSON.stringify({
      success: true,
      message: assistantMessage,
      sources: sources.length > 0 ? sources : undefined,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in project-chat:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
