import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Task {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimated_hours: number;
  tags: string[];
  checklist: string[];
  dependencies?: string[];
}

interface Sprint {
  name: string;
  goal: string;
  duration_days: number;
  phase: string;
  tasks: Task[];
}

interface GeneratedPlan {
  phases: {
    name: string;
    description: string;
    order: number;
  }[];
  sprints: Sprint[];
  milestones: {
    name: string;
    description: string;
    target_date_offset_days: number;
  }[];
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      projectId,
      projectName,
      projectType,
      description,
      contractData,
      questionnaire,
      deliverables,
      features,
      startDate,
      deadline,
      additionalDocumentsContext
    } = await req.json();

    console.log('Generating tasks and sprints for:', projectName);

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    // Calculate project duration
    let durationDays = 90; // Default 3 months
    if (startDate && deadline) {
      const start = new Date(startDate);
      const end = new Date(deadline);
      durationDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    }

    const systemPrompt = `Você é um gerente de projetos especialista em desenvolvimento de software da Venom.
Sua tarefa é criar um plano de projeto completo com sprints e tarefas detalhadas.

FRAMEWORK DE FASES:
1. Discovery (1-2 semanas) - Pesquisa, entrevistas, definição de requisitos
2. Design (1-2 semanas) - Wireframes, protótipos, UI/UX
3. Build (4-8 semanas) - Desenvolvimento do MVP
4. Validate (2 semanas) - Testes, QA, ajustes
5. Launch (1 semana) - Deploy, monitoramento, ajustes finais

REGRAS:
- Sprints devem ter 1-2 semanas
- Cada sprint deve ter 5-15 tarefas
- Tarefas devem ter descrições claras e acionáveis
- Inclua checklists específicos para cada tarefa
- Priorize features essenciais no MVP
- Considere dependências entre tarefas
- Estimativas em horas devem ser realistas

FORMATO DE RESPOSTA (JSON):
{
  "phases": [
    { "name": "Discovery", "description": "Fase de descoberta e definição", "order": 1 }
  ],
  "sprints": [
    {
      "name": "Sprint 1 - Setup Inicial",
      "goal": "Configurar ambiente e estrutura base",
      "duration_days": 14,
      "phase": "Discovery",
      "tasks": [
        {
          "title": "Configurar repositório Git",
          "description": "Criar repo, branches, configurar CI/CD",
          "priority": "high",
          "estimated_hours": 4,
          "tags": ["setup", "devops"],
          "checklist": [
            "Criar repositório",
            "Configurar branches main/develop",
            "Adicionar .gitignore",
            "Configurar CI/CD básico"
          ],
          "dependencies": []
        }
      ]
    }
  ],
  "milestones": [
    { "name": "MVP Lançado", "description": "Primeira versão funcional", "target_date_offset_days": 30 }
  ]
}`;

    const projectContext = `
PROJETO: ${projectName}
TIPO: ${projectType}
DESCRIÇÃO: ${description || 'Não informada'}
DURAÇÃO TOTAL: ${durationDays} dias

${contractData ? `
DADOS DO CONTRATO:
- Cliente: ${contractData.client?.name || 'Não informado'}
- Valor: ${contractData.contract?.value || 'Não informado'} ${contractData.contract?.currency || ''}
- Entregáveis contratados: ${contractData.scope?.deliverables?.join(', ') || 'Não informados'}
- Features contratadas: ${contractData.scope?.features?.join(', ') || 'Não informadas'}
` : ''}

${questionnaire ? `
RESPOSTAS DO QUESTIONÁRIO:
- Objetivo: ${questionnaire.mainGoal || 'Não informado'}
- Público-alvo: ${questionnaire.targetAudience || 'Não informado'}
- Diferenciais: ${questionnaire.uniqueFeatures || 'Não informados'}
- Timeline esperado: ${questionnaire.timeline || 'Não informado'}
` : ''}

${deliverables?.length ? `ENTREGÁVEIS: ${deliverables.join(', ')}` : ''}
${features?.length ? `FEATURES: ${features.join(', ')}` : ''}

${additionalDocumentsContext ? `
DOCUMENTOS ADICIONAIS (apresentações, propostas, notas de reunião):
${additionalDocumentsContext}
` : ''}

DATA INÍCIO: ${startDate || 'A definir'}
DEADLINE: ${deadline || 'A definir'}`;

    const userPrompt = `Crie um plano de projeto completo com sprints e tarefas detalhadas para:

${projectContext}

Gere sprints organizados por fase, com tarefas específicas, prioridades, estimativas de horas e checklists detalhados.
O plano deve ser realista e executável pela equipe.`;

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
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'Payment required. Please add credits.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '{}';
    
    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    
    const plan: GeneratedPlan = JSON.parse(jsonMatch[0]);

    console.log(`Generated plan: ${plan.phases?.length || 0} phases, ${plan.sprints?.length || 0} sprints`);

    // If projectId is provided, save to database and create Kanban tasks
    if (projectId) {
      const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
      const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Update project with strategic plan
      const { error: updateError } = await supabase
        .from('projects')
        .update({
          ai_strategic_plan: plan,
          updated_at: new Date().toISOString(),
        })
        .eq('id', projectId);

      if (updateError) {
        console.error('Failed to update project:', updateError);
      } else {
        console.log('Project updated with strategic plan');
      }

      // Get the board and backlog column for this project
      const { data: board } = await supabase
        .from('boards')
        .select('id, board_columns(id, name)')
        .eq('project_id', projectId)
        .single();

      const backlogColumn = board?.board_columns?.find((c: any) => c.name === 'Backlog');
      
      // Create Kanban tasks from sprints
      if (backlogColumn) {
        let taskPosition = 0;
        
        // Get current max position in backlog
        const { data: existingTasks } = await supabase
          .from('tasks')
          .select('position')
          .eq('column_id', backlogColumn.id)
          .order('position', { ascending: false })
          .limit(1);
        
        if (existingTasks && existingTasks.length > 0) {
          taskPosition = (existingTasks[0].position || 0) + 1;
        }

        for (const [sprintIndex, sprint] of (plan.sprints || []).entries()) {
          for (const [taskIndex, task] of (sprint.tasks || []).entries()) {
            // Calculate due date based on sprint timing
            const sprintStartOffset = sprintIndex * 14; // 2 weeks per sprint
            const taskDueDate = startDate 
              ? new Date(new Date(startDate).getTime() + (sprintStartOffset + 14) * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
              : null;

            // Map priority
            const priorityMap: Record<string, string> = {
              'high': 'high',
              'urgent': 'urgent',
              'medium': 'medium',
              'low': 'low'
            };
            const taskPriority = priorityMap[task.priority] || 'medium';

            // Create checklist as JSON
            const checklist = task.checklist?.map((item: string) => ({
              text: item,
              checked: false
            })) || [];

            const { error: taskError } = await supabase
              .from('tasks')
              .insert({
                project_id: projectId,
                column_id: backlogColumn.id,
                title: task.title,
                description: task.description,
                ai_generated_description: task.description,
                priority: taskPriority,
                labels: [...(task.tags || []), sprint.phase],
                estimated_hours: task.estimated_hours || null,
                checklist: checklist,
                due_date: taskDueDate,
                position: taskPosition++,
              });

            if (taskError) {
              console.error('Failed to create Kanban task:', taskError);
            }
          }
        }
        console.log(`Created ${taskPosition} Kanban tasks from sprints`);
      } else {
        console.warn('No backlog column found for project, skipping Kanban task creation');
      }

      // Create deliverables from sprints
      let orderIndex = 0;
      
      for (const [sprintIndex, sprint] of (plan.sprints || []).entries()) {
        for (const [taskIndex, task] of (sprint.tasks || []).entries()) {
          // Calculate due date based on sprint timing
          const sprintStartOffset = sprintIndex * 14; // 2 weeks per sprint
          const taskDueDate = startDate 
            ? new Date(new Date(startDate).getTime() + (sprintStartOffset + 14) * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
            : null;
          
          const { error: deliverableError } = await supabase
            .from('project_deliverables')
            .insert({
              project_id: projectId,
              name: task.title,
              description: `${task.description}\n\nChecklist:\n${task.checklist?.map((c: string) => `- ${c}`).join('\n') || ''}`,
              phase: sprint.phase,
              status: 'not_started',
              order_index: orderIndex++,
              partner_visible: true,
              due_date: taskDueDate
            });

          if (deliverableError) {
            console.error('Failed to create deliverable:', deliverableError);
          }
        }
      }

      console.log(`Created ${orderIndex} deliverables from sprints`);
    }

    return new Response(JSON.stringify({ 
      success: true,
      data: plan 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error generating tasks and sprints:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ success: false, error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
