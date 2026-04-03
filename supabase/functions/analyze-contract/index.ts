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
    const body = await req.json();
    const textContentRaw = typeof body?.text === 'string' ? body.text : '';
    const fileName = body?.fileName || 'contract';
    let textContent = textContentRaw;
    console.log(`Analyzing pre-extracted text: ${textContent.length} characters`);

    if (!textContent.trim()) {
      return new Response(JSON.stringify({
        success: false,
        error: 'empty_text',
        message: 'Texto do contrato vazio.',
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Clean up extracted text
    textContent = textContent
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    console.log(`Final text length: ${textContent.length} characters`);

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const systemPrompt = `Você é um especialista em análise de contratos empresariais. Sua tarefa é extrair todas as informações relevantes de um contrato de prestação de serviços de tecnologia/desenvolvimento de software.

IMPORTANTE:
- Extraia TODOS os dados que encontrar no contrato
- Se um campo não estiver presente, deixe como null ou array vazio
- Valores monetários devem ser números (sem símbolos de moeda)
- Datas devem estar no formato YYYY-MM-DD quando possível
- Identifique a moeda automaticamente (EUR, BRL, USD)
- Seja preciso e objetivo

DISTINÇÃO CRÍTICA DE VALORES:
- "total_value": É o valor TOTAL do projeto/contrato (custo total de desenvolvimento)
- "investment_value": É o valor que o CLIENTE/PARCEIRO vai INVESTIR (pagar em dinheiro)
  - Em contratos de parceria/equity, o cliente pode investir apenas uma parte do valor total
  - Procure por termos como: "investimento", "aporte", "valor a ser pago pelo cliente", "contrapartida financeira"
  - Se não houver distinção, use o mesmo valor para ambos

PARCELAS DE PAGAMENTO:
- Extraia TODAS as parcelas mencionadas no contrato
- Inclua a data específica de vencimento (due_date) quando disponível
- Calcule o valor (amount) de cada parcela baseado na porcentagem e no investment_value

DATA DE INÍCIO DO PROJETO (CRÍTICO):
- A data de início ("start_date") é a data em que o contrato foi ASSINADO
- Procure pela data de assinatura na seção "ASSINATURAS" do contrato (ex: "Cidade, DD de MES de AAAA")
- Se houver assinatura eletrônica (Autentique, DocuSign, etc.), use a data da ÚLTIMA assinatura como start_date
- Procure por padrões como: datas no histórico de assinatura eletrônica, "assinado em", "firmado em", timestamps de assinatura
- Se a data de assinatura tiver campos em branco (ex: "___ de __________ de 2026"), procure nas seções de assinatura eletrônica/histórico
- Se nenhuma data for encontrada, deixe start_date como null
- FORMATO OBRIGATÓRIO: YYYY-MM-DD

PRAZO DE ENTREGA / DEADLINE (CRÍTICO):
- Se houver uma data explícita de prazo/entrega, coloque em "deadline" (formato YYYY-MM-DD)
- Se o contrato mencionar prazo em DIAS (ex: "120 dias", "Dia 180"), coloque o MAIOR número de dias mencionado nas fases em "duration_days" e deixe "deadline" como null
  - Exemplo: Se as fases vão até "Dia 180", então duration_days = 180
  - Exemplo: Se o contrato diz "prazo de 120 dias a partir da assinatura", então duration_days = 120
- Se mencionar prazo em MESES, converta para "duration_months"
- Procure por: "prazo de entrega", "duração do projeto", "período de desenvolvimento", "vigência", "prazos indicativos", a última fase mencionada

FASES DO PROJETO (quando mencionadas):
- Procure por marcos/fases com prazos específicos em dias (ex: "Dia 14", "até o Dia 45", "Fase 1 - 30 dias", "Dias 1-14", "Dias 15-90")
- Extraia cada fase como um objeto com: nome, descrição, dia de entrega e tolerância
- O "due_day" deve ser o ÚLTIMO dia da fase (ex: "Dias 1-14" → due_day = 14, "Dias 15-90" → due_day = 90)
- Exemplos de fases comuns: Setup, MVP, Publicação, Marketing, Briefing/Onboarding, Desenvolvimento, Testes/Homologação, Entrega Final
- Se não houver fases explícitas, retorne array vazio

CLÁUSULAS IMPORTANTES:
- "penalty": Percentual e condições de multa por atraso ou descumprimento (ex: "multa de 2% ao mês")
- "warranty": Garantia pós-entrega, transferência de código-fonte, direito de reembolso
- "cancellation": Condições e custos de cancelamento, rescisão antecipada
- "intellectual_property": Quem detém os direitos do produto desenvolvido
- "equity": Participação societária, equity, percentual de participação na empresa
- "confidentiality": NDA, sigilo de informações

RESUMO DO PROJETO (MUITO IMPORTANTE):
- O campo "summary" deve ser um RESUMO DO PROJETO, NÃO do contrato
- Descreva O QUE será desenvolvido, qual o objetivo do produto/serviço, para quem é destinado e qual problema resolve
- Exemplo: "Projeto de desenvolvimento de aplicativo mobile voltado para medição de frequência energética, integrando IA, astrologia, geolocalização e audioterapia, com o objetivo de oferecer aos usuários uma experiência personalizada de autoconhecimento e bem-estar."
- NUNCA mencione no resumo: valores monetários, parcelas, pagamentos, datas, prazos, cláusulas contratuais, penalidades, participação societária
- Foque exclusivamente no escopo técnico e no propósito do projeto
- O resumo deve ter 2-4 frases descritivas sobre o projeto em si

Retorne os dados em formato JSON estruturado.`;

    const userPrompt = `Analise o seguinte contrato e extraia todas as informações relevantes:

---CONTRATO---
${textContent.substring(0, 30000)}
---FIM DO CONTRATO---

Extraia as informações no seguinte formato JSON:
{
  "client": {
    "name": "Nome da empresa/cliente (CONTRATANTE)",
    "cnpj": "CNPJ se disponível",
    "contact_name": "Nome do contato principal",
    "contact_email": "Email do contato (procure em assinaturas eletrônicas, histórico de assinatura)",
    "contact_phone": "Telefone",
    "address": "Endereço"
  },
  "contract": {
    "total_value": 0,
    "investment_value": 0,
    "currency": "EUR/BRL/USD",
    "payment_terms": [
      { "installment": 1, "percentage": 30, "due": "assinatura", "amount": 0, "due_date": "YYYY-MM-DD" }
    ],
    "start_date": "YYYY-MM-DD (data da última assinatura eletrônica ou data da assinatura no contrato)",
    "signing_date": "YYYY-MM-DD (mesma data - quando o contrato foi assinado por todas as partes)",
    "deadline": "YYYY-MM-DD ou null se prazo for em dias",
    "duration_months": 0,
    "duration_days": null
  },
  "phases": [
    {
      "name": "Nome da fase",
      "description": "Descrição do que é entregue nesta fase",
      "due_day": 14,
      "tolerance_days": 2
    }
  ],
  "scope": {
    "project_type": "MVP/Website/App/Sistema",
    "deliverables": ["Lista de entregáveis"],
    "features": ["Lista de funcionalidades"],
    "exclusions": ["O que não está incluído"]
  },
  "clauses": {
    "penalty": "Cláusula de penalidade com percentual",
    "warranty": "Cláusula de garantia e transferência de código",
    "cancellation": "Cláusula de cancelamento",
    "intellectual_property": "Propriedade intelectual",
    "confidentiality": "Confidencialidade",
    "equity": "Participação societária/equity se houver",
    "other": ["Outras cláusulas importantes"]
  },
  "notes": ["Observações e pontos de atenção"],
  "summary": "Resumo DO PROJETO (descreva o que será desenvolvido, o objetivo, público-alvo e tecnologias - SEM mencionar valores, pagamentos, datas ou cláusulas contratuais)"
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
      if (response.status === 429) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Rate limit exceeded. Please try again later.'
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content in AI response');
    }

    console.log('AI Response received, parsing JSON...');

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
      throw new Error('Failed to parse contract data');
    }

    // Post-processing: use signing_date as fallback for start_date
    if (!extractedData?.contract?.start_date && extractedData?.contract?.signing_date) {
      extractedData.contract.start_date = extractedData.contract.signing_date;
      console.log(`Using signing_date as start_date: ${extractedData.contract.start_date}`);
    }

    // Post-processing: calculate deadline from start_date + duration_days
    const startDate = extractedData?.contract?.start_date;
    const durationDays = extractedData?.contract?.duration_days;
    if (startDate && durationDays && !extractedData?.contract?.deadline) {
      try {
        const start = new Date(startDate);
        start.setDate(start.getDate() + Number(durationDays));
        extractedData.contract.deadline = start.toISOString().split('T')[0];
        console.log(`Calculated deadline from duration_days: ${extractedData.contract.deadline}`);
      } catch (e) {
        console.warn('Could not calculate deadline from duration_days:', e);
      }
    }

    // Post-processing: if we have phases but no duration_days, derive from last phase
    if (!durationDays && Array.isArray(extractedData?.phases) && extractedData.phases.length > 0) {
      const maxDueDay = Math.max(...extractedData.phases.map((p: any) => Number(p.due_day) || 0));
      if (maxDueDay > 0) {
        extractedData.contract.duration_days = maxDueDay;
        console.log(`Derived duration_days from phases: ${maxDueDay}`);
        // Now calculate deadline if we have start_date
        if (startDate && !extractedData?.contract?.deadline) {
          try {
            const start = new Date(startDate);
            start.setDate(start.getDate() + maxDueDay);
            extractedData.contract.deadline = start.toISOString().split('T')[0];
            console.log(`Calculated deadline from derived duration_days: ${extractedData.contract.deadline}`);
          } catch (e) {
            console.warn('Could not calculate deadline from derived duration_days:', e);
          }
        }
      }
    }

    // Post-processing: calculate due_date for each phase from start_date
    if (startDate && Array.isArray(extractedData?.phases)) {
      for (const phase of extractedData.phases) {
        if (phase.due_day != null && !phase.due_date) {
          try {
            const start = new Date(startDate);
            start.setDate(start.getDate() + Number(phase.due_day));
            phase.due_date = start.toISOString().split('T')[0];
          } catch (e) {
            console.warn('Could not calculate phase due_date:', e);
          }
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
    console.error('Error in analyze-contract:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
