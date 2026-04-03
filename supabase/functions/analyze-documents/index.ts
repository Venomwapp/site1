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
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const projectId = formData.get('projectId') as string;
    const documentId = formData.get('documentId') as string;
    const fileType = formData.get('fileType') as string || 'other';

    if (!file) {
      throw new Error('No file provided');
    }

    console.log(`Analyzing document: ${file.name}, type: ${fileType}, size: ${file.size} bytes`);

    // Read file content
    let textContent = '';
    
    if (file.type.includes('text') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      textContent = await file.text();
    } else {
      // For binary files, try to extract readable text
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      for (let i = 0; i < uint8Array.length; i++) {
        const char = uint8Array[i];
        if (char >= 32 && char <= 126) {
          textContent += String.fromCharCode(char);
        } else if (char === 10 || char === 13) {
          textContent += '\n';
        }
      }
      
      textContent = textContent
        .replace(/\s+/g, ' ')
        .replace(/(\w)\s+(\w)/g, '$1 $2')
        .trim();
    }

    console.log(`Extracted text length: ${textContent.length} characters`);

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const fileTypePrompts: Record<string, string> = {
      presentation: 'uma apresentação comercial de um projeto de tecnologia',
      meeting_script: 'uma transcrição ou notas de reunião sobre um projeto',
      proposal: 'uma proposta comercial para desenvolvimento de software',
      other: 'um documento relacionado a um projeto de tecnologia',
    };

    const systemPrompt = `Você é um especialista em análise de documentos empresariais focado em projetos de tecnologia e desenvolvimento de software.

Sua tarefa é analisar ${fileTypePrompts[fileType] || fileTypePrompts.other} e extrair as informações mais relevantes.

IMPORTANTE:
- Identifique os pontos-chave do documento
- Extraia informações sobre requisitos, funcionalidades, prazos, valores
- Identifique stakeholders e decisores mencionados
- Note qualquer informação importante para o sucesso do projeto
- Seja conciso mas completo`;

    const userPrompt = `Analise o seguinte documento e extraia as informações relevantes:

---DOCUMENTO---
${textContent.substring(0, 25000)}
---FIM DO DOCUMENTO---

Retorne as informações no seguinte formato JSON:
{
  "document_type": "tipo identificado do documento",
  "title": "título ou assunto principal",
  "summary": "resumo executivo em 3-4 frases",
  "key_points": ["lista de pontos-chave"],
  "requirements": ["requisitos ou funcionalidades mencionadas"],
  "stakeholders": ["pessoas ou empresas mencionadas"],
  "dates_mentioned": ["datas importantes mencionadas"],
  "values_mentioned": ["valores monetários mencionados"],
  "action_items": ["ações ou próximos passos identificados"],
  "risks_concerns": ["riscos ou preocupações identificadas"],
  "notes": ["observações adicionais importantes"]
}`;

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
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content in AI response');
    }

    // Extract JSON from the response
    let extractedData: any;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        extractedData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', parseError);
      extractedData = {
        summary: content,
        key_points: [],
        notes: ['Failed to parse structured data'],
      };
    }

    // Update the document in the database
    if (documentId) {
      const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
      const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      const { error: updateError } = await supabase
        .from('project_documents')
        .update({
          ai_extracted_data: extractedData,
          ai_summary: extractedData.summary,
          processing_status: 'completed',
          processed_at: new Date().toISOString(),
        })
        .eq('id', documentId);

      if (updateError) {
        console.error('Failed to update document:', updateError);
      }

      // Trigger embedding generation for RAG
      if (projectId) {
        console.log('Triggering embedding generation...');
        // Call generate-embeddings function
        const embeddingResponse = await fetch(
          `${Deno.env.get('SUPABASE_URL')}/functions/v1/generate-embeddings`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              projectId,
              documentId,
              content: textContent,
            }),
          }
        );
        
        if (!embeddingResponse.ok) {
          console.error('Failed to generate embeddings');
        }
      }
    }

    return new Response(JSON.stringify({
      success: true,
      data: extractedData,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in analyze-documents:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
