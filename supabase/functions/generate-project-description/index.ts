import "https://deno.land/x/xhr@0.1.0/mod.ts";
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
    const {
      projectName,
      projectType,
      currentDescription,
      contractData,
      questionnaire,
      deliverables,
      features,
      additionalDocumentsContext,
    } = await req.json();

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const systemPrompt = `Você é um especialista em gestão de projetos de tecnologia da Venom W.
Sua tarefa é gerar um RESUMO DO PROJETO claro, profissional e descritivo.

REGRAS OBRIGATÓRIAS:
- O resumo deve descrever O QUE será desenvolvido, o OBJETIVO do produto/serviço, PARA QUEM é destinado e QUAL PROBLEMA resolve
- Use todas as informações disponíveis: contrato, documentos adicionais (apresentações, notas de reunião, propostas), questionário estratégico
- O resumo deve ter 3-5 frases descritivas
- Comece com "Projeto de desenvolvimento de..." ou "Projeto de criação de..." seguido do nome/tipo do produto
- Mencione as principais tecnologias, funcionalidades-chave e o diferencial do produto
- NUNCA mencione: valores monetários, parcelas, pagamentos, datas, prazos, deadlines, cláusulas contratuais, penalidades, participação societária, termos contratuais
- NUNCA mencione a palavra "contrato" ou qualquer referência a documentos contratuais
- Foque 100% no escopo técnico, propósito e valor do projeto
- Escreva em português brasileiro
- Retorne APENAS o texto do resumo, sem JSON, sem formatação extra`;

    // Build context from all sources
    let context = `PROJETO: ${projectName || 'Não informado'}\nTIPO: ${projectType || 'Não informado'}\n`;

    if (currentDescription) {
      context += `\nDESCRIÇÃO ATUAL (use como base para melhorar): ${currentDescription}\n`;
    }

    if (contractData) {
      context += `\nDADOS DO ESCOPO DO CONTRATO:`;
      if (contractData.scope?.project_type) context += `\n- Tipo: ${contractData.scope.project_type}`;
      if (contractData.scope?.deliverables?.length) context += `\n- Entregáveis: ${contractData.scope.deliverables.join(', ')}`;
      if (contractData.scope?.features?.length) context += `\n- Funcionalidades: ${contractData.scope.features.join(', ')}`;
      if (contractData.summary) context += `\n- Resumo extraído: ${contractData.summary}`;
      if (contractData.phases?.length) {
        context += `\n- Fases: ${contractData.phases.map((p: any) => p.name + (p.description ? ': ' + p.description : '')).join('; ')}`;
      }
    }

    if (questionnaire) {
      context += `\n\nQUESTIONÁRIO ESTRATÉGICO:`;
      if (questionnaire.mainGoal) context += `\n- Objetivo principal: ${questionnaire.mainGoal}`;
      if (questionnaire.targetAudience) context += `\n- Público-alvo: ${questionnaire.targetAudience}`;
      if (questionnaire.uniqueFeatures) context += `\n- Diferenciais: ${questionnaire.uniqueFeatures}`;
      if (questionnaire.competitors) context += `\n- Concorrentes: ${questionnaire.competitors}`;
      if (questionnaire.additionalNotes) context += `\n- Notas: ${questionnaire.additionalNotes}`;
    }

    if (deliverables?.length) {
      context += `\n\nENTREGÁVEIS: ${deliverables.join(', ')}`;
    }
    if (features?.length) {
      context += `\nFEATURES: ${features.join(', ')}`;
    }

    if (additionalDocumentsContext) {
      context += `\n\nDOCUMENTOS ADICIONAIS (apresentações, propostas, notas de reunião):\n${additionalDocumentsContext}`;
    }

    const userPrompt = `Com base em TODAS as informações abaixo, gere um resumo profissional do projeto:\n\n${context}`;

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
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const description = aiResponse.choices[0]?.message?.content?.trim();

    if (!description) {
      throw new Error('No description generated');
    }

    console.log('Generated project description:', description.substring(0, 100) + '...');

    return new Response(JSON.stringify({
      success: true,
      description,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error generating project description:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
