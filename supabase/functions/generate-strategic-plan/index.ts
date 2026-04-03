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
    const { projectName, projectType, description, partnerName, questionnaireAnswers, contractValue, deadline } = await req.json();

    console.log('Generating strategic plan for:', { projectName, projectType });

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const systemPrompt = `Você é um consultor estratégico sênior de projetos de software da Venom.
Seu papel é criar planos estratégicos detalhados e profissionais para projetos de tecnologia.

O plano deve incluir:
1. Visão do Produto - O que é e qual problema resolve
2. Público-Alvo - Quem são os usuários principais
3. Proposta de Valor - Diferenciais competitivos
4. Features do MVP - 5-8 funcionalidades essenciais para o lançamento
5. Roadmap - Fases do projeto com marcos e entregas
6. Riscos Identificados - Possíveis desafios e mitigações
7. Recomendações - Sugestões estratégicas para o sucesso

Retorne um JSON estruturado:
{
  "vision": "Descrição da visão...",
  "targetAudience": "Descrição do público-alvo...",
  "valueProposition": "Proposta de valor...",
  "mvpFeatures": [
    { "name": "Feature 1", "description": "Descrição...", "priority": "high" }
  ],
  "roadmap": [
    { "phase": "Discovery", "duration": "5 dias", "deliverables": ["Entrega 1", "Entrega 2"] }
  ],
  "risks": [
    { "risk": "Risco identificado", "mitigation": "Como mitigar" }
  ],
  "recommendations": ["Recomendação 1", "Recomendação 2"]
}

Seja específico e prático. Use português brasileiro.`;

    const answersText = questionnaireAnswers 
      ? Object.entries(questionnaireAnswers).map(([q, a]) => `- ${q}: ${a}`).join('\n')
      : 'Nenhuma resposta adicional fornecida';

    const userPrompt = `Crie um plano estratégico para:

**Projeto:** ${projectName}
**Tipo:** ${projectType}
**Descrição:** ${description || 'Não informada'}
**Parceiro:** ${partnerName}
**Valor do Contrato:** ${contractValue ? `R$ ${contractValue.toLocaleString('pt-BR')}` : 'Não informado'}
**Prazo:** ${deadline || 'Não definido'}

**Respostas do Questionário Estratégico:**
${answersText}

Com base nessas informações, gere um plano estratégico completo e detalhado.`;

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
        max_tokens: 2000,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '{}';
    const strategicPlan = JSON.parse(content);

    console.log('Generated strategic plan successfully');

    return new Response(JSON.stringify(strategicPlan), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error generating strategic plan:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
