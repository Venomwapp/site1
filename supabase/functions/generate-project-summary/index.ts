import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { projectId, type = 'status' } = await req.json();

    if (!projectId) {
      return new Response(
        JSON.stringify({ error: 'Project ID is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Generating project summary for:', projectId, 'type:', type);

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch project data
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select(`
        *,
        partners(name, company),
        project_deliverables(name, status, due_date, completed_at),
        tasks(title, priority, column_id, completed_at)
      `)
      .eq('id', projectId)
      .single();

    if (projectError) {
      throw new Error(`Project not found: ${projectError.message}`);
    }

    // Calculate stats
    const deliverables = project.project_deliverables || [];
    const tasks = project.tasks || [];
    
    const completedDeliverables = deliverables.filter((d: any) => d.status === 'completed').length;
    const completedTasks = tasks.filter((t: any) => t.completed_at !== null).length;
    
    const stats = {
      totalDeliverables: deliverables.length,
      completedDeliverables,
      deliverableProgress: deliverables.length > 0 ? Math.round((completedDeliverables / deliverables.length) * 100) : 0,
      totalTasks: tasks.length,
      completedTasks,
      taskProgress: tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0,
    };

    const apiKey = Deno.env.get('OPENAI_API_KEY');
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY not configured');
    }

    const prompts: Record<string, string> = {
      status: `Gere um resumo executivo do status do projeto para apresentar ao cliente.

Projeto: ${project.name}
Parceiro: ${project.partners?.company || project.partners?.name || 'N/A'}
Fase Atual: ${project.current_phase || project.status}
Deadline: ${project.deadline || 'Não definido'}

Estatísticas:
- Entregas: ${stats.completedDeliverables}/${stats.totalDeliverables} concluídas (${stats.deliverableProgress}%)
- Tarefas: ${stats.completedTasks}/${stats.totalTasks} concluídas (${stats.taskProgress}%)

Gere um resumo profissional de 2-3 parágrafos incluindo:
1. Status geral do projeto
2. Progresso das entregas
3. Próximos passos ou pontos de atenção`,

      weekly: `Gere um relatório semanal do projeto para enviar ao cliente.

Projeto: ${project.name}
Semana: ${new Date().toLocaleDateString('pt-BR')}

Entregas:
${deliverables.map((d: any) => `- ${d.name}: ${d.status}`).join('\n')}

Tarefas recentes:
${tasks.slice(0, 5).map((t: any) => `- ${t.title} (${t.priority})`).join('\n')}

Gere um relatório semanal conciso e profissional.`,

      client_update: `Gere uma mensagem de atualização para enviar ao cliente sobre o andamento do projeto.

Projeto: ${project.name}
Progresso Geral: ${stats.deliverableProgress}%

A mensagem deve ser:
- Profissional mas amigável
- Concisa (máximo 3 parágrafos)
- Focada em resultados e próximos passos
- Em português brasileiro`
    };

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'Você é um gerente de projetos sênior especializado em comunicação com clientes. Seja profissional, claro e objetivo.'
          },
          {
            role: 'user',
            content: prompts[type] || prompts.status
          }
        ],
        temperature: 0.7,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI API error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const summary = aiResponse.choices[0]?.message?.content;

    return new Response(
      JSON.stringify({ 
        summary,
        stats,
        generatedAt: new Date().toISOString()
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error in generate-project-summary:', error);
    return new Response(
      JSON.stringify({ error: error?.message || 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
