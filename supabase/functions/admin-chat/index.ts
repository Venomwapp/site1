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
    const { message, conversationHistory = [] } = await req.json();

    if (!message) {
      throw new Error('message is required');
    }

    console.log(`Admin chat query: ${message.substring(0, 100)}...`);

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');

    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // ============================================
    // 1. FETCH ALL PROJECTS WITH DETAILS
    // ============================================
    const { data: projects, error: projectsError } = await supabase
      .from('projects')
      .select(`
        id,
        name,
        description,
        type,
        status,
        current_phase,
        progress,
        contract_value,
        start_date,
        deadline,
        partnership_model,
        partners (id, name, email, company),
        project_documents (id, name, ai_summary, file_type),
        project_deliverables (id, name, phase, status, due_date),
        project_payments (id, installment_number, amount, due_date, status, paid_at, payment_method, currency, notes),
        project_members (id, user_id, role, can_view_financial, profiles:user_id (full_name, email))
      `)
      .neq('status', 'cancelled')
      .order('created_at', { ascending: false });

    if (projectsError) {
      console.error('Error fetching projects:', projectsError);
      throw new Error('Failed to fetch projects');
    }

    // ============================================
    // 2. FETCH LEADS WITH STAGES
    // ============================================
    const { data: leadStages } = await supabase
      .from('lead_stages')
      .select('id, name, position')
      .order('position');

    const { data: leads } = await supabase
      .from('leads')
      .select('id, name, email, phone, company, stage, stage_id, ai_qualification_score, ai_recommended_action, source, tags, notes, created_at')
      .order('created_at', { ascending: false });

    // ============================================
    // 3. FETCH TASKS (Kanban)
    // ============================================
    const { data: tasks } = await supabase
      .from('tasks')
      .select('id, project_id, title, priority, labels, due_date, completed_at, column_id, board_columns:column_id (name)')
      .order('created_at', { ascending: false });

    const { data: boardColumns } = await supabase
      .from('board_columns')
      .select('id, name, board_id, boards:board_id (project_id)')
      .order('position');

    // ============================================
    // 4. VECTOR SEARCH FOR RELEVANT DOCUMENTS
    // ============================================
    let relevantContext = '';
    let sources: Array<{ project: string; document: string; excerpt: string }> = [];

    try {
      const queryEmbeddingResponse = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'text-embedding-3-small',
          input: message,
        }),
      });

      if (queryEmbeddingResponse.ok) {
        const embeddingData = await queryEmbeddingResponse.json();
        const queryEmbedding = embeddingData.data[0]?.embedding;

        if (queryEmbedding) {
          const { data: matches, error: matchError } = await supabase
            .rpc('match_all_embeddings', {
              query_embedding: `[${queryEmbedding.join(',')}]`,
              match_threshold: 0.5,
              match_count: 10,
            });

          if (!matchError && matches && matches.length > 0) {
            relevantContext = matches.map((m: any) =>
              `[Projeto: ${m.project_name}]\n${m.content}`
            ).join('\n\n---\n\n');

            for (const match of matches) {
              sources.push({
                project: match.project_name,
                document: match.document_name || 'Conteúdo do projeto',
                excerpt: match.content.substring(0, 150) + '...',
              });
            }
          }
        }
      }
    } catch (embeddingError) {
      console.error('Embedding search error:', embeddingError);
    }

    // ============================================
    // BUILD PROJECTS CONTEXT (with payments & team)
    // ============================================
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const projectsContext = projects?.map(project => {
      const partner = Array.isArray(project.partners) ? project.partners[0] : project.partners;

      // Payments breakdown
      const payments = project.project_payments || [];
      const totalPaid = payments.filter((p: any) => p.status === 'paid').reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0);
      const totalPending = payments.filter((p: any) => p.status === 'pending').reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0);
      const totalOverdue = payments.filter((p: any) => {
        if (p.status !== 'pending') return false;
        return p.due_date && new Date(p.due_date) < now;
      }).reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0);
      const paidThisMonth = payments.filter((p: any) => {
        if (p.status !== 'paid' || !p.paid_at) return false;
        const d = new Date(p.paid_at);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      }).reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0);

      // Team members
      const members = project.project_members || [];
      const teamStr = members.map((m: any) => {
        const profile = m.profiles;
        return `${profile?.full_name || 'Sem nome'} (${m.role})`;
      }).join(', ') || 'Nenhum membro';

      // Project tasks
      const projectTasks = tasks?.filter((t: any) => t.project_id === project.id) || [];
      const completedTasks = projectTasks.filter((t: any) => t.completed_at).length;
      const pendingTasks = projectTasks.length - completedTasks;
      const overdueTasks = projectTasks.filter((t: any) => !t.completed_at && t.due_date && new Date(t.due_date) < now).length;

      return `
## ${project.name}
- **Status**: ${project.status}
- **Fase Atual**: ${project.current_phase || 'Não definida'}
- **Progresso**: ${project.progress || 0}%
- **Tipo**: ${project.type}
- **Valor do Contrato**: ${project.contract_value ? `R$ ${Number(project.contract_value).toLocaleString('pt-BR')}` : 'Não informado'}
- **Início**: ${project.start_date || 'Não definido'}
- **Deadline**: ${project.deadline || 'Não definido'}
- **Modelo de Parceria**: ${project.partnership_model || 'Não definido'}
- **Cliente**: ${partner?.company || partner?.name || 'Não informado'} (${partner?.email || ''})
- **Equipe**: ${teamStr}

### Financeiro:
- Total Pago: R$ ${totalPaid.toLocaleString('pt-BR')}
- Pendente: R$ ${totalPending.toLocaleString('pt-BR')}
- Vencido: R$ ${totalOverdue.toLocaleString('pt-BR')}
- Pago Este Mês: R$ ${paidThisMonth.toLocaleString('pt-BR')}
${payments.length > 0 ? '\nParcelas:\n' + payments.map((p: any) =>
  `- Parcela ${p.installment_number}: R$ ${Number(p.amount).toLocaleString('pt-BR')} | Status: ${p.status} | Vencimento: ${p.due_date || 'N/A'}${p.paid_at ? ` | Pago em: ${new Date(p.paid_at).toLocaleDateString('pt-BR')}` : ''}${p.payment_method ? ` | Método: ${p.payment_method}` : ''}`
).join('\n') : ''}

### Tarefas (Kanban):
- Total: ${projectTasks.length} | Concluídas: ${completedTasks} | Pendentes: ${pendingTasks}${overdueTasks > 0 ? ` | Atrasadas: ${overdueTasks}` : ''}

### Documentos:
${project.project_documents?.map((doc: any) =>
  `- ${doc.name}: ${doc.ai_summary || 'Sem resumo'}`
).join('\n') || 'Nenhum documento'}

### Entregas:
${project.project_deliverables?.map((del: any) =>
  `- [${del.status}] ${del.name} (${del.phase || 'Sem fase'}) - Prazo: ${del.due_date || 'Sem prazo'}`
).join('\n') || 'Nenhuma entrega cadastrada'}
`;
    }).join('\n\n---\n\n') || 'Nenhum projeto encontrado';

    // ============================================
    // BUILD LEADS CONTEXT
    // ============================================
    const totalLeads = leads?.length || 0;
    const leadsByStage: Record<string, number> = {};
    const stageMap: Record<string, string> = {};
    leadStages?.forEach((s: any) => { stageMap[s.id] = s.name; });
    leads?.forEach((l: any) => {
      const stageName = l.stage_id ? (stageMap[l.stage_id] || l.stage) : l.stage;
      leadsByStage[stageName] = (leadsByStage[stageName] || 0) + 1;
    });
    const avgLeadScore = totalLeads > 0
      ? Math.round((leads || []).reduce((sum: number, l: any) => sum + (l.ai_qualification_score || 0), 0) / totalLeads)
      : 0;
    const recentLeads = (leads || []).slice(0, 15);

    const leadsContext = `
## LEADS / CRM
- Total de Leads: ${totalLeads}
- Score Médio: ${avgLeadScore}

### Por Etapa:
${Object.entries(leadsByStage).map(([stage, count]) => `- ${stage}: ${count}`).join('\n')}

### Leads Recentes:
${recentLeads.map((l: any) => {
  const stageName = l.stage_id ? (stageMap[l.stage_id] || l.stage) : l.stage;
  return `- ${l.name} (${l.email})${l.company ? ` | ${l.company}` : ''} | Etapa: ${stageName} | Score: ${l.ai_qualification_score || 'N/A'} | Fonte: ${l.source || 'N/A'} | Data: ${new Date(l.created_at).toLocaleDateString('pt-BR')}`;
}).join('\n')}
`;

    // ============================================
    // BUILD GLOBAL STATISTICS
    // ============================================
    const totalProjects = projects?.length || 0;
    const activeProjects = projects?.filter(p => ['development', 'planning'].includes(p.status)).length || 0;
    const totalContractValue = projects?.reduce((sum, p) => sum + (Number(p.contract_value) || 0), 0) || 0;

    // Global payment stats
    const allPayments = projects?.flatMap(p => p.project_payments || []) || [];
    const globalPaid = allPayments.filter((p: any) => p.status === 'paid').reduce((s: number, p: any) => s + Number(p.amount || 0), 0);
    const globalPending = allPayments.filter((p: any) => p.status === 'pending').reduce((s: number, p: any) => s + Number(p.amount || 0), 0);
    const globalOverdue = allPayments.filter((p: any) => {
      if (p.status !== 'pending') return false;
      return p.due_date && new Date(p.due_date) < now;
    }).reduce((s: number, p: any) => s + Number(p.amount || 0), 0);
    const globalPaidThisMonth = allPayments.filter((p: any) => {
      if (p.status !== 'paid' || !p.paid_at) return false;
      const d = new Date(p.paid_at);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }).reduce((s: number, p: any) => s + Number(p.amount || 0), 0);

    const statusCounts: Record<string, number> = {};
    projects?.forEach(p => {
      statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
    });

    const phaseCounts: Record<string, number> = {};
    projects?.forEach(p => {
      if (p.current_phase) {
        phaseCounts[p.current_phase] = (phaseCounts[p.current_phase] || 0) + 1;
      }
    });

    // Global tasks stats
    const totalTasks = tasks?.length || 0;
    const completedTasksGlobal = tasks?.filter((t: any) => t.completed_at).length || 0;
    const overdueTasksGlobal = tasks?.filter((t: any) => !t.completed_at && t.due_date && new Date(t.due_date) < now).length || 0;

    const statsContext = `
## ESTATÍSTICAS GERAIS
- Total de Projetos: ${totalProjects}
- Projetos Ativos: ${activeProjects}
- Valor Total em Contratos: R$ ${totalContractValue.toLocaleString('pt-BR')}

### Financeiro Global:
- Total Recebido (todos os tempos): R$ ${globalPaid.toLocaleString('pt-BR')}
- Total Pendente: R$ ${globalPending.toLocaleString('pt-BR')}
- Total Vencido: R$ ${globalOverdue.toLocaleString('pt-BR')}
- Recebido Este Mês (${now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}): R$ ${globalPaidThisMonth.toLocaleString('pt-BR')}

### Tarefas (Global):
- Total: ${totalTasks} | Concluídas: ${completedTasksGlobal} | Atrasadas: ${overdueTasksGlobal}

### Por Status de Projeto:
${Object.entries(statusCounts).map(([status, count]) => `- ${status}: ${count}`).join('\n')}

### Por Fase:
${Object.entries(phaseCounts).map(([phase, count]) => `- ${phase}: ${count}`).join('\n')}
`;

    // ============================================
    // SYSTEM PROMPT
    // ============================================
    const systemPrompt = `Você é um assistente de IA especializado em gestão de projetos de tecnologia para a VenomW. Você tem acesso COMPLETO a todo o banco de dados da empresa, incluindo:

- Todos os projetos com contratos, valores, prazos e progresso
- Todos os pagamentos (parcelas pagas, pendentes, vencidas, métodos de pagamento)
- Pipeline de Leads / CRM (etapas, scores, origem)
- Tarefas do Kanban de cada projeto
- Documentos e análises de cada projeto
- Entregas e prazos
- Equipe de cada projeto (membros e funções)
- Informações de clientes/parceiros

Suas capacidades:
1. Responder perguntas sobre QUALQUER projeto específico
2. Informar valores pagos, pendentes, vencidos — global ou por projeto
3. Dizer quanto foi recebido em qualquer período (este mês, este ano, etc.)
4. Listar parcelas em atraso e próximas do vencimento
5. Consultar o pipeline de leads (quantos, em qual etapa, scores)
6. Informar status de tarefas (concluídas, pendentes, atrasadas)
7. Fazer comparações entre projetos
8. Analisar tendências e métricas
9. Buscar informações em documentos de qualquer projeto
10. Alertar sobre prazos próximos ou atrasados
11. Gerar relatórios e resumos consolidados

IMPORTANTE:
- Seja PRECISO e cite os projetos específicos nas respostas
- Quando possível, inclua dados concretos (valores, datas, percentuais)
- Para perguntas financeiras, sempre cite os valores exatos do banco
- Se não encontrar a informação, diga claramente
- Responda sempre em português brasileiro
- Mantenha um tom profissional mas acessível
- A data de hoje é: ${now.toLocaleDateString('pt-BR')}

${statsContext}

${leadsContext}

## PROJETOS CADASTRADOS:
${projectsContext}

${relevantContext ? `\n## CONTEÚDO RELEVANTE DOS DOCUMENTOS:\n${relevantContext}` : ''}
`;

    // Build messages array with conversation history
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.slice(-10).map((msg: any) => ({
        role: msg.role,
        content: msg.content,
      })),
      { role: 'user', content: message },
    ];

    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({
          error: 'Rate limit exceeded. Please try again later.'
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({
          error: 'Payment required. Please add credits to continue.'
        }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const assistantMessage = aiResponse.choices[0]?.message?.content;

    if (!assistantMessage) {
      throw new Error('No response from AI');
    }

    return new Response(JSON.stringify({
      success: true,
      message: assistantMessage,
      sources: sources.length > 0 ? sources : undefined,
      stats: {
        totalProjects,
        activeProjects,
        totalValue: totalContractValue,
        totalPaid: globalPaid,
        totalPending: globalPending,
        totalLeads,
      },
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in admin-chat:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
