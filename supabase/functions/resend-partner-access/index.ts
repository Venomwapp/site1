import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ResendAccessRequest {
  partnerId: string;
}

const generatePassword = (length: number = 12): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
  let password = '';
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  for (let i = 0; i < length; i++) {
    password += chars[array[i] % chars.length];
  }
  return password;
};

function buildEmailHtml(opts: {
  partnerName: string;
  partnerEmail: string;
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

      <h1 style="color:#0a0a0a;margin:0 0 6px 0;font-size:22px;font-weight:700;line-height:1.3;">Novo Link de Acesso</h1>
      <p style="color:#888;font-size:13px;margin:0 0 32px 0;text-transform:uppercase;letter-spacing:1px;">VenomW Platform</p>

      <p style="color:#222;font-size:16px;line-height:1.6;margin:0 0 20px 0;">Olá <strong>${opts.partnerName}</strong>,</p>

      <p style="color:#444;font-size:15px;line-height:1.75;margin:0 0 32px 0;">
        Você recebeu um novo link de acesso à plataforma <strong>VenomW</strong>.<br>
        Clique no botão abaixo para definir sua senha e acessar seus projetos.
      </p>

      <!-- Info box -->
      <div style="background:#f7f7f7;border-left:3px solid #37d47f;border-radius:0 8px 8px 0;padding:14px 18px;margin:0 0 32px 0;">
        <p style="color:#555;font-size:13px;line-height:1.6;margin:0;">
          Este link é válido por <strong style="color:#0a0a0a;">24 horas</strong> e pode ser usado <strong style="color:#0a0a0a;">apenas uma vez</strong>.
        </p>
      </div>

      <!-- CTA Button -->
      <div style="text-align:center;margin:0 0 32px 0;">
        <a href="${opts.ctaUrl}"
           style="display:inline-block;background:#37d47f;color:#000000;text-decoration:none;padding:16px 52px;border-radius:8px;font-weight:700;font-size:16px;letter-spacing:0.3px;">
          Definir Senha e Acessar →
        </a>
      </div>

      <!-- Fallback link -->
      <p style="color:#aaa;font-size:11px;text-align:center;line-height:1.6;margin:0;word-break:break-all;">
        Se o botão não funcionar, copie e cole este link:<br>
        <a href="${opts.ctaUrl}" style="color:#37d47f;text-decoration:none;">${opts.ctaUrl}</a>
      </p>

    </div>

    <!-- Footer -->
    <div style="background:#0a0a0a;padding:20px 44px;text-align:center;">
      <p style="color:#555;font-size:12px;margin:0;line-height:1.6;">
        Se você não solicitou este acesso, pode ignorar este e-mail com segurança.<br>
        © ${year} VenomW. Todos os direitos reservados.
      </p>
    </div>

  </div>
</body>
</html>`;
}

const handler = async (req: Request): Promise<Response> => {
  console.log("resend-partner-access function called");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    if (!supabaseUrl || !supabaseServiceKey) throw new Error("Missing Supabase environment variables");
    if (!resendApiKey) throw new Error("Missing RESEND_API_KEY");

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const resend = new Resend(resendApiKey);
    const { partnerId }: ResendAccessRequest = await req.json();

    if (!partnerId) throw new Error("Partner ID is required");

    console.log("Processing resend access for partner:", partnerId);

    // Fetch partner data
    const { data: partner, error: partnerError } = await supabase
      .from("partners")
      .select("*")
      .eq("id", partnerId)
      .single();

    if (partnerError || !partner) throw new Error("Partner not found");

    console.log("Partner found:", partner.name, partner.email);

    const baseUrl = Deno.env.get("SITE_URL") || 'https://app.venomw.com';

    let loginUrl: string;
    let userId: string | null = partner.user_id;

    // If partner has no user_id, check if user already exists in Auth
    if (!userId) {
      console.log("Partner has no user_id, checking if user exists in Auth...");
      const { data: existingUsers } = await supabase.auth.admin.listUsers();
      const existingUser = existingUsers?.users?.find(
        (u) => u.email?.toLowerCase() === partner.email.toLowerCase()
      );

      if (existingUser) {
        // User exists in Auth but wasn't linked to partner — link now
        userId = existingUser.id;
        console.log("Found existing user in Auth, linking:", userId);
        await supabase.from("partners").update({ user_id: userId }).eq("id", partnerId);
      } else {
        // Truly new user — create one
        console.log("No existing user found, creating new user...");
        const { data: userData, error: createUserError } = await supabase.auth.admin.createUser({
          email: partner.email,
          password: generatePassword(),
          email_confirm: true,
          user_metadata: { full_name: partner.name, company: partner.company },
        });
        if (createUserError) throw new Error(`Failed to create user: ${createUserError.message}`);

        userId = userData.user.id;

        await supabase.from("user_roles").upsert(
          { user_id: userId, role: "parceiro" },
          { onConflict: "user_id,role" }
        );
        await supabase.from("partners").update({ user_id: userId }).eq("id", partnerId);
        await supabase.from("profiles").update({ must_change_password: true }).eq("id", userId);
      }
    }

    // Generate recovery link for the user
    console.log("Generating recovery link for user:", userId);
    const { data: resetData, error: resetError } = await supabase.auth.admin.generateLink({
      type: "recovery",
      email: partner.email,
      options: { redirectTo: `${baseUrl}/change-password` },
    });

    if (resetError) {
      console.error("Error generating reset link:", resetError);
    }

    loginUrl = resetData?.properties?.action_link || `${baseUrl}/auth`;

    const html = buildEmailHtml({
      partnerName: partner.name,
      partnerEmail: partner.email,
      ctaUrl: loginUrl,
    });

    const { data: emailData, error: emailError } = await resend.emails.send({
      from: "VenomW <contato@hello.venomw.com>",
      to: [partner.email],
      subject: "Seu novo link de acesso — VenomW",
      html,
    });

    if (emailError) {
      console.error('[Resend] send failed:', JSON.stringify(emailError));
      throw new Error(`Resend error: ${emailError.message}`);
    }

    const emailId = (emailData as any)?.id ?? 'no-id';
    console.log('[Resend] email accepted, id:', emailId, '→', partner.email);

    return new Response(
      JSON.stringify({ success: true, message: "Access email sent successfully", email: partner.email, emailId }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error in resend-partner-access:", error.message);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
