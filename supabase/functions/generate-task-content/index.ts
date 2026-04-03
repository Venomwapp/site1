import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { title, projectId } = await req.json();

    if (!title) {
      return new Response(
        JSON.stringify({ error: 'Title is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Generating task content for:', title);

    const prompt = `Você é um gerente de projetos especializado. Gere conteúdo estruturado para a tarefa abaixo.

REGRAS CRÍTICAS para o campo "description":
- Escreva SOMENTE o texto descritivo: o que precisa ser feito e por quê
- NUNCA inclua prioridade, estimativa, tags, labels, checklist ou qualquer metadado na descrição
- NUNCA use markdown (**negrito**, ## títulos, - listas) na descrição
- Máximo 2 parágrafos curtos e objetivos em texto puro
- Priority, labels, estimatedHours e checklist já existem como campos separados no JSON

Título da tarefa: "${title}"

Responda SOMENTE com JSON válido (sem blocos de código, sem texto extra):
{
  "description": "texto descritivo limpo, sem metadados, sem markdown",
  "estimatedHours": 4,
  "priority": "medium",
  "labels": ["label1", "label2"],
  "checklist": ["item 1", "item 2", "item 3"]
}

priority deve ser: "low", "medium", "high" ou "urgent"
Máximo 3 labels curtas em português.
Checklist: 3 a 5 passos de ação concretos.`;

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'Você é um assistente de gestão de projetos. Responda SEMPRE em JSON puro válido, sem blocos de código markdown, sem texto fora do JSON. O campo "description" deve conter APENAS texto descritivo limpo, sem metadados como prioridade, estimativa, tags ou checklist — esses dados já existem nos outros campos do JSON.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.4,
        max_tokens: 800,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', errorText);
      throw new Error(`AI API error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices[0]?.message?.content;

    console.log('AI Response:', content);

    // Parse the JSON response
    let parsedContent;
    try {
      // Try to extract JSON from the response (it might be wrapped in markdown code blocks)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedContent = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      parsedContent = {
        description: `Implementar: ${title}. Definir escopo, desenvolver a solução e validar com a equipe.`,
        estimatedHours: 4,
        priority: 'medium',
        labels: ['desenvolvimento'],
        checklist: ['Analisar requisitos', 'Implementar solução', 'Testar e validar']
      };
    }

    // Safety net: remove any metadata lines the AI may have included in the description
    if (typeof parsedContent.description === 'string') {
      parsedContent.description = parsedContent.description
        // Remove lines like "**Prioridade:** high", "**Tags:** x", etc.
        .replace(/^\**\s*(prioridade|priority|tags?|labels?|estimativa|estimate|checklist|horas?|hours?)\s*:.*$/gim, '')
        // Remove standalone markdown bold markers
        .replace(/\*{2,}/g, '')
        // Collapse 3+ newlines to 2
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }

    return new Response(
      JSON.stringify(parsedContent),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error in generate-task-content:', error);
    return new Response(
      JSON.stringify({ error: error?.message || 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
