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
    const { projectName, partnerName, projectType, description } = await req.json();

    console.log('Generating welcome message for:', { projectName, partnerName, projectType });

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const systemPrompt = `Você é um assistente da Venom W, empresa de tecnologia especializada em desenvolvimento de software e soluções digitais.
Gere uma mensagem de boas-vindas calorosa, profissional e focada na parceria.
Cada parágrafo deve ser separado por uma linha em branco (dois caracteres de nova linha: \\n\\n).

A mensagem deve seguir esta ESTRUTURA (pode variar levemente as palavras, mas manter o tom e a quantidade de parágrafos):

1º parágrafo: Saudação calorosa e direta, usando "Olá, equipe da [nome da empresa]!" ou "Olá, [nome da empresa]!" — NUNCA usar "Prezados", "Prezada", "Caro" ou "Caros".

2º parágrafo: Comunicar o início do projeto com entusiasmo, mencionando o nome do projeto e o tipo de produto.
   Exemplo: "É com muita alegria que iniciamos o desenvolvimento do [nome do projeto]!"
   - Se souber o tipo do projeto, mencionar naturalmente (ex: "aplicativo mobile", "plataforma web", "sistema SaaS")

3º parágrafo: Transmitir empolgação com a parceria e compromisso da equipe.
   Exemplo: "Estamos empolgados em começar essa jornada juntos, com objetivos claros de sucesso. Nossa equipe estará totalmente dedicada a entregar uma solução incrível e alinhada às suas expectativas. 🚀"

4º parágrafo: Encerramento reforçando a parceria e disponibilidade.
   Exemplo: "Contamos com vocês nessa parceria e estamos à disposição para uma comunicação constante e produtiva. Vamos juntos! 🤝"

REGRAS OBRIGATÓRIAS:
- Manter EXATAMENTE 4 parágrafos (saudação + início + compromisso + encerramento)
- Separar SEMPRE cada parágrafo com uma linha em branco
- NUNCA iniciar com "Prezados", "Prezada", "Caro", "Caros" ou qualquer saudação formal desse tipo
- Usar saudações modernas e amigáveis como "Olá", "Ei", "Oi"
- JAMAIS mencionar valores, investimentos, preços, custos ou qualquer quantia monetária
- JAMAIS mencionar prazos, datas de entrega, períodos, deadlines ou cronogramas
- JAMAIS mencionar detalhes contratuais, cláusulas, pagamentos, parcelas ou modelos de parceria
- JAMAIS mencionar participação societária, equity ou divisão de lucros
- Focar 100% na PARCERIA, SATISFAÇÃO e COMPROMISSO com o projeto
- Tom próximo, caloroso, empolgante e profissional (mas NÃO excessivamente formal)
- Usar emojis 🚀 e 🤝 nos parágrafos apropriados
- Em português brasileiro
- Retornar APENAS o texto da mensagem, sem formatação extra`;

    const userPrompt = `Gere a mensagem de boas-vindas para:
- Empresa parceira: ${partnerName}
- Projeto: ${projectName}
- Tipo: ${projectType || 'aplicativo'}
- Descrição breve: ${description || 'Não informada'}`;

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
        temperature: 0.4,
        max_tokens: 400,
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
    const welcomeMessage = data.choices?.[0]?.message?.content || '';

    console.log('Generated welcome message successfully');

    return new Response(JSON.stringify({ welcomeMessage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error generating welcome message:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
