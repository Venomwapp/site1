import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { contractData, projectName, projectType, description } = await req.json();

    console.log('Pre-filling questionnaire for:', projectName);

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const systemPrompt = `Você é um consultor estratégico de projetos de software da Venom. 
Sua tarefa é pré-preencher um questionário estratégico com base nas informações do contrato e projeto.

Analise os dados fornecidos e gere respostas inteligentes para cada pergunta do questionário.
As respostas devem ser:
- Baseadas nas informações disponíveis
- Claras e objetivas
- Em português brasileiro
- Focadas em ajudar a definir o MVP e roadmap

Se não houver informação suficiente para uma resposta, deixe o campo com uma sugestão genérica baseada no tipo de projeto.

Retorne um JSON com a estrutura:
{
  "mainGoal": "Objetivo principal do projeto baseado no contrato",
  "targetAudience": "Público-alvo inferido ou sugerido",
  "competitors": "Concorrentes mencionados ou sugeridos para pesquisa",
  "uniqueFeatures": "Diferenciais baseados nas features do contrato",
  "timeline": "Expectativa de prazo baseada no contrato",
  "additionalNotes": "Observações adicionais relevantes"
}

IMPORTANTE: NÃO inclua campo "budget" ou qualquer referência a orçamento/investimento/valores monetários.`;

    const contractContext = contractData ? `
DADOS DO CONTRATO:
- Cliente: ${contractData.client?.name || 'Não informado'}
- Tipo de Projeto: ${contractData.scope?.project_type || projectType || 'Não informado'}
- Valor: ${contractData.contract?.value || 'Não informado'} ${contractData.contract?.currency || ''}
- Prazo: ${contractData.contract?.deadline || 'Não informado'}
- Entregáveis: ${contractData.scope?.deliverables?.join(', ') || 'Não informados'}
- Features: ${contractData.scope?.features?.join(', ') || 'Não informadas'}
- Resumo: ${contractData.summary || description || 'Não informado'}
` : '';

    const userPrompt = `Com base nas seguintes informações, preencha o questionário estratégico:

PROJETO: ${projectName || 'Novo Projeto'}
TIPO: ${projectType || 'MVP'}
DESCRIÇÃO: ${description || 'Não informada'}
${contractContext}

Gere respostas inteligentes e úteis para o questionário estratégico.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'Payment required. Please add credits.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '{}';
    
    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    
    const questionnaire = JSON.parse(jsonMatch[0]);

    // Remove budget field if AI still includes it
    delete questionnaire.budget;

    console.log('Generated questionnaire pre-fill successfully');

    return new Response(JSON.stringify({ 
      success: true,
      data: questionnaire 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error pre-filling questionnaire:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ success: false, error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
