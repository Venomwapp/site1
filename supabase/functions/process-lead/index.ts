import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, quizResponses } = await req.json();

    if (!email || !quizResponses) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    if (!OPENAI_API_KEY) {
      console.error("OPENAI_API_KEY not configured");
      return new Response(
        JSON.stringify({ error: "AI service not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Build the prompt for AI analysis
    const nicheLabels: Record<string, string> = {
      infoprodutos: "Infoprodutos",
      ecommerce: "E-commerce",
      servicos: "Serviços",
      saas_b2b: "SaaS B2B",
      saas_b2c: "SaaS B2C",
      outro: "Outro",
    };

    const revenueLabels: Record<string, string> = {
      ate_10k: "Até R$ 10 mil",
      "10k_50k": "R$ 10 mil - R$ 50 mil",
      "50k_100k": "R$ 50 mil - R$ 100 mil",
      "100k_500k": "R$ 100 mil - R$ 500 mil",
      mais_500k: "Mais de R$ 500 mil",
    };

    const audienceLabels: Record<string, string> = {
      mais_10k: "Mais de 10 mil",
      "1k_10k": "Entre 1 mil e 10 mil",
      menos_1k: "Menos de 1 mil",
      nao: "Ainda não tem audiência",
    };

    const prompt = `Você é um especialista em qualificação de leads para uma empresa que desenvolve MVPs de SaaS em 30 dias.

Analise as respostas do quiz de qualificação e gere uma análise estruturada.

RESPOSTAS DO LEAD:
- Nicho: ${nicheLabels[quizResponses.niche] || quizResponses.niche}
- Faturamento mensal: ${revenueLabels[quizResponses.revenue] || quizResponses.revenue}
- Audiência: ${audienceLabels[quizResponses.audience] || quizResponses.audience}
- Problema/Ideia: ${quizResponses.problem || "Não informado"}

CRITÉRIOS DE PONTUAÇÃO:
- Faturamento (+30 pts se > R$50k, +20 se > R$10k, +10 se até R$10k)
- Audiência (+25 pts se > 10k, +15 se > 1k, +5 se < 1k)
- Clareza do problema (+25 pts se bem descrito)
- Nicho tech-friendly (+20 pts se SaaS B2B/B2C ou E-commerce)

Responda APENAS com JSON válido no formato:
{
  "summary": "Resumo de 2-3 frases sobre o perfil do lead",
  "score": 75,
  "recommended_action": "agendar_call" | "enviar_material" | "nurturing"
}

REGRAS PARA AÇÃO:
- "agendar_call": Score >= 70
- "enviar_material": Score 40-69
- "nurturing": Score < 40`;

    console.log("Calling OpenAI for lead analysis...");

    const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "Você é um especialista em qualificação de leads. Responda apenas com JSON válido." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI API error:", aiResponse.status, errorText);
      
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded, please try again later" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted" }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error(`AI API error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    console.log("AI response:", content);

    // Parse the JSON response
    let analysis;
    try {
      // Extract JSON from the response (in case it has markdown code blocks)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("Error parsing AI response:", parseError);
      // Fallback analysis
      analysis = {
        summary: "Lead submeteu formulário de qualificação. Análise pendente.",
        score: 50,
        recommended_action: "enviar_material",
      };
    }

    // Update the lead with AI analysis
    const { error: updateError } = await supabase
      .from("leads")
      .update({
        ai_summary: analysis.summary,
        ai_qualification_score: analysis.score,
        ai_recommended_action: analysis.recommended_action,
        updated_at: new Date().toISOString(),
      })
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(1);

    if (updateError) {
      console.error("Error updating lead:", updateError);
      throw updateError;
    }

    console.log("Lead updated successfully with AI analysis");

    return new Response(
      JSON.stringify({ success: true, analysis }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error processing lead:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
