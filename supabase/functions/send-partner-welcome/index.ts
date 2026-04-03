import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PartnerWelcomeRequest {
  projectId: string;
  projectName: string;
  projectDescription: string;
  partnerId: string;
  partnerName: string;
  partnerEmail: string;
  partnerCompany: string;
  contractType: string;
  contractValue: string;
  welcomeMessage: string;
}

function generatePassword(length = 12): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
  let password = "";
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  for (let i = 0; i < length; i++) password += chars[array[i] % chars.length];
  return password;
}

// ─── Shared branded email builder ────────────────────────────────────────────
function buildPartnerEmailHtml(opts: {
  partnerName: string;
  partnerEmail: string;
  projectName: string;
  contractType: string;
  aiBodyHtml: string;
  ctaUrl: string;
}): string {
  const year = new Date().getFullYear();
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background-color:#f2f2f2;margin:0;padding:40px 20px;">

  <!-- Logo lockup -->
  <div style="text-align:center;padding:0 0 28px 0;">
    <div style="display:inline-block;background:#000000;border-radius:10px;padding:14px 22px;line-height:1;">
      <span style="color:#37d47f;font-size:26px;font-weight:900;letter-spacing:-1px;">V</span><span style="color:#ffffff;font-size:18px;font-weight:700;letter-spacing:2px;">ENOMW</span>
    </div>
  </div>

  <!-- Card -->
  <div style="max-width:580px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 32px rgba(0,0,0,0.10);">

    <!-- Green accent bar -->
    <div style="height:4px;background:#37d47f;"></div>

    <!-- Body -->
    <div style="padding:44px 44px 36px 44px;">

      <h1 style="color:#0a0a0a;margin:0 0 6px 0;font-size:22px;font-weight:700;line-height:1.3;">Bem-vindo à Plataforma!</h1>
      <p style="color:#888;font-size:13px;margin:0 0 32px 0;text-transform:uppercase;letter-spacing:1px;">VenomW Platform</p>

      <!-- AI-generated content -->
      <div style="color:#444;font-size:15px;line-height:1.75;margin:0 0 32px 0;">
        ${opts.aiBodyHtml}
      </div>

      <!-- Credentials box -->
      <div style="background:#f7f7f7;border-left:3px solid #37d47f;border-radius:0 8px 8px 0;padding:20px 22px;margin:0 0 32px 0;">
        <p style="color:#0a0a0a;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;margin:0 0 14px 0;">🔐 Credenciais de Acesso</p>
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:4px 0;">
              <span style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">Email</span>
              <div style="background:#ffffff;border:1px solid #e5e5e5;border-radius:6px;padding:10px 14px;margin-top:4px;font-family:monospace;font-size:14px;color:#0a0a0a;">${opts.partnerEmail}</div>
            </td>
          </tr>
        </table>
        <p style="color:#37d47f;font-size:13px;font-weight:600;margin:14px 0 0 0;">
          ✓ Clique no botão abaixo para definir sua senha e acessar.
        </p>
      </div>

      <!-- CTA Button -->
      <div style="text-align:center;margin:0 0 32px 0;">
        <a href="${opts.ctaUrl}"
           style="display:inline-block;background:#37d47f;color:#000000;text-decoration:none;padding:16px 52px;border-radius:8px;font-weight:700;font-size:16px;letter-spacing:0.3px;">
          Definir Senha e Acessar →
        </a>
      </div>

      <!-- Project info -->
      <div style="border-top:1px solid #eeeeee;padding-top:24px;margin-top:8px;">
        <p style="color:#aaa;font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:0 0 10px 0;">Detalhes do Projeto</p>
        <p style="color:#0a0a0a;font-size:15px;font-weight:600;margin:0 0 4px 0;">${opts.projectName}</p>
        <p style="color:#888;font-size:13px;margin:0;">${opts.contractType}</p>
      </div>

      <!-- Fallback link -->
      <p style="color:#aaa;font-size:11px;text-align:center;line-height:1.6;margin:28px 0 0 0;word-break:break-all;">
        Se o botão não funcionar, copie e cole este link:<br>
        <a href="${opts.ctaUrl}" style="color:#37d47f;text-decoration:none;">${opts.ctaUrl}</a>
      </p>

    </div>

    <!-- Footer -->
    <div style="background:#0a0a0a;padding:20px 44px;text-align:center;">
      <p style="color:#555;font-size:12px;margin:0;line-height:1.6;">
        Em caso de dúvidas, responda este e-mail ou entre em contato conosco.<br>
        © ${year} VenomW. Todos os direitos reservados.
      </p>
    </div>

  </div>
</body>
</html>`;
}

async function generateEmailBodyHtml(data: PartnerWelcomeRequest): Promise<string> {
  const openaiApiKey = Deno.env.get("OPENAI_API_KEY");

  if (!openaiApiKey) {
    console.log("OpenAI API key not found, using default body");
    return getDefaultBodyHtml(data);
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `Você é um especialista em comunicação corporativa da VenomW.
Gere APENAS o conteúdo HTML do corpo do email (sem html, head, body — apenas tags inline como p, strong, ul, li).
Tom: cordial e profissional. Idioma: português brasileiro.
NÃO inclua credenciais — elas são adicionadas separadamente.
Foque em: saudação personalizada, boas-vindas ao projeto, o que esperar, encorajamento.
Máximo 150 palavras.`,
          },
          {
            role: "user",
            content: `Gere o corpo do email de boas-vindas:
- Parceiro: ${data.partnerName} (${data.partnerCompany})
- Projeto: ${data.projectName}
- Descrição: ${data.projectDescription}
- Contrato: ${data.contractType}
- Contexto: ${data.welcomeMessage || "Novo projeto iniciado"}`,
          },
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      console.error("OpenAI API error:", response.status);
      return getDefaultBodyHtml(data);
    }

    const result = await response.json();
    return result.choices[0]?.message?.content || getDefaultBodyHtml(data);
  } catch (err) {
    console.error("Error generating AI body:", err);
    return getDefaultBodyHtml(data);
  }
}

function getDefaultBodyHtml(data: PartnerWelcomeRequest): string {
  return `
    <p>Olá <strong>${data.partnerName}</strong>,</p>
    <p>É com grande satisfação que damos as boas-vindas à plataforma <strong>VenomW</strong>!</p>
    <p>Seu projeto <strong>"${data.projectName}"</strong> foi criado com sucesso. Você agora tem acesso para acompanhar todo o desenvolvimento.</p>
    <p>Na plataforma você poderá:</p>
    <ul>
      <li>Acompanhar o progresso do seu projeto</li>
      <li>Visualizar documentos e entregas</li>
      <li>Comunicar-se diretamente com nossa equipe</li>
      <li>Acessar relatórios e análises</li>
    </ul>
    <p>Estamos ansiosos para iniciar esta jornada juntos!</p>
  `;
}

const handler = async (req: Request): Promise<Response> => {
  console.log("=== send-partner-welcome started ===");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    if (!supabaseUrl || !supabaseServiceKey) throw new Error("Missing Supabase configuration");
    if (!resendApiKey) throw new Error("Missing Resend API key");

    console.log('[send-partner-welcome] RESEND_API_KEY prefix:', resendApiKey.slice(0, 8) + '...');

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const resend = new Resend(resendApiKey);
    const data: PartnerWelcomeRequest = await req.json();

    console.log("Request:", { projectId: data.projectId, partnerEmail: data.partnerEmail });

    // 1. Check if user already exists
    let userId: string;
    let isNewUser = false;

    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(
      (u) => u.email?.toLowerCase() === data.partnerEmail.toLowerCase()
    );

    if (existingUser) {
      // User already exists — reuse their account
      userId = existingUser.id;
      console.log("User already exists, reusing:", userId);
    } else {
      // 2. Create new user in Supabase Auth
      isNewUser = true;
      const password = generatePassword(12);
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: data.partnerEmail,
        password,
        email_confirm: true,
        user_metadata: { full_name: data.partnerName, company: data.partnerCompany, role: "parceiro" },
      });
      if (authError) throw new Error(`Erro ao criar usuário: ${authError.message}`);
      userId = authData.user.id;
      console.log("User created:", userId);
    }

    // 3. Assign 'parceiro' role (upsert to avoid duplicates)
    if (isNewUser) {
      const { error: roleError } = await supabase.from("user_roles").upsert(
        { user_id: userId, role: "parceiro" },
        { onConflict: "user_id,role" }
      );
      if (roleError) {
        console.error("Error assigning role:", roleError);
        if (isNewUser) {
          await supabase.auth.admin.deleteUser(userId);
          throw new Error(`Erro ao atribuir role: ${roleError.message}`);
        }
      }
    }

    // 4. Link partner record
    const { error: partnerError } = await supabase.from("partners").update({ user_id: userId }).eq("id", data.partnerId);
    if (partnerError) console.error("Error linking partner:", partnerError);

    // 4.5. must_change_password (only for new users)
    if (isNewUser) {
      const { error: profileError } = await supabase.from("profiles").update({ must_change_password: true }).eq("id", userId);
      if (profileError) console.error("Error setting must_change_password:", profileError);
    }

    // 5. Add as project member (ignore if already exists)
    const { error: memberError } = await supabase.from("project_members").upsert(
      { project_id: data.projectId, user_id: userId, role: "viewer" },
      { onConflict: "project_id,user_id" }
    );
    if (memberError) console.error("Error adding project member:", memberError);

    // 6. Generate password reset link
    const baseUrl = Deno.env.get("SITE_URL") || 'https://app.venomw.com';
    const { data: resetData, error: resetError } = await supabase.auth.admin.generateLink({
      type: "recovery",
      email: data.partnerEmail,
      options: { redirectTo: `${baseUrl}/change-password` },
    });
    const passwordResetUrl = resetError
      ? `${baseUrl}/auth`
      : (resetData?.properties?.action_link ?? `${baseUrl}/auth`);
    if (resetError) console.error("Error generating reset link:", resetError);

    // 7. Generate AI email body
    const aiBodyHtml = await generateEmailBodyHtml(data);

    // 8. Build final branded HTML
    const emailHtml = buildPartnerEmailHtml({
      partnerName: data.partnerName,
      partnerEmail: data.partnerEmail,
      projectName: data.projectName,
      contractType: data.contractType,
      aiBodyHtml,
      ctaUrl: passwordResetUrl,
    });

    // 9. Send via Resend — always check { data, error }
    const { data: emailData, error: emailError } = await resend.emails.send({
      from: "VenomW <contato@hello.venomw.com>",
      to: [data.partnerEmail],
      subject: `Bem-vindo ao projeto ${data.projectName} — VenomW`,
      html: emailHtml,
    });

    if (emailError) {
      console.error('[Resend] send failed:', JSON.stringify(emailError));
      throw new Error(`Resend error (${(emailError as any).statusCode ?? 'unknown'}): ${emailError.message}`);
    }

    const emailId = (emailData as any)?.id ?? 'no-id';
    console.log('[Resend] email accepted, id:', emailId, '→', data.partnerEmail);

    return new Response(
      JSON.stringify({ success: true, userId, emailSent: true, emailId, message: "Parceiro criado e email enviado com sucesso" }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } },
    );

  } catch (error: any) {
    console.error("Error in send-partner-welcome:", error.message);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } },
    );
  }
};

serve(handler);
