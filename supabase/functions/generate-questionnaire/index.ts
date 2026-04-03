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
    const { projectType, projectName, description } = await req.json();

    console.log('Generating questionnaire for:', { projectType, projectName });

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const systemPrompt = `Você é um consultor estratégico de projetos de software da Venom. 
Seu papel é gerar perguntas personalizadas para entender melhor o projeto e criar um plano estratégico.

As perguntas devem:
- Ser específicas para o tipo de projeto
- Focar em: público-alvo, diferenciais, modelo de negócio, features essenciais, concorrência
- Ser objetivas e claras
- Ajudar a definir o MVP e roadmap
- Estar em português brasileiro

Retorne um JSON com a estrutura:
{
  "questions": [
    { "id": "q1", "text": "Pergunta aqui?", "type": "text", "placeholder": "Sugestão de resposta..." },
    { "id": "q2", "text": "Pergunta de seleção?", "type": "select", "options": ["Opção 1", "Opção 2", "Opção 3"] }
  ]
}

Gere entre 8-12 perguntas estratégicas.`;

    const userPrompt = `Gere perguntas estratégicas para:
- Tipo de Projeto: ${projectType}
- Nome do Projeto: ${projectName}
- Descrição Inicial: ${description || 'Não informada'}

Tipos de pergunta permitidos: "text" (resposta livre) ou "select" (múltipla escolha).`;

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
        max_tokens: 1500,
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
    const questionnaire = JSON.parse(content);

    console.log('Generated questionnaire successfully:', questionnaire.questions?.length, 'questions');

    return new Response(JSON.stringify(questionnaire), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error generating questionnaire:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
