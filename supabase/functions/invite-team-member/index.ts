import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { Resend } from 'https://esm.sh/resend@4.0.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface InviteRequest {
  email: string;
  name?: string;
  role: 'admin' | 'gestor' | 'desenvolvedor' | 'estrategista';
}

const roleLabels: Record<string, string> = {
  admin: 'Administrador',
  gestor: 'Gestor de Projetos',
  desenvolvedor: 'Desenvolvedor',
  estrategista: 'Estrategista',
};

function buildEmailHtml(opts: {
  title: string;
  greeting: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  footerNote?: string;
}): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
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

      <h1 style="color:#0a0a0a;margin:0 0 6px 0;font-size:22px;font-weight:700;line-height:1.3;">${opts.title}</h1>
      <p style="color:#888;font-size:13px;margin:0 0 32px 0;text-transform:uppercase;letter-spacing:1px;">VenomW Platform</p>

      <p style="color:#222;font-size:16px;line-height:1.6;margin:0 0 20px 0;">${opts.greeting}</p>

      ${opts.bodyHtml}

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
          ${opts.ctaLabel} →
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
        ${opts.footerNote ?? 'Se você não esperava este e-mail, pode ignorá-lo com segurança.'}
        <br>© ${new Date().getFullYear()} VenomW. Todos os direitos reservados.
      </p>
    </div>

  </div>
</body>
</html>`;
}

async function sendAccessEmail(
  resend: InstanceType<typeof Resend>,
  email: string,
  name: string | undefined,
  accessLink: string,
  roleLabel: string,
): Promise<string> {
  const html = buildEmailHtml({
    title: 'Bem-vindo à Equipe!',
    greeting: `Olá${name ? ` <strong>${name}</strong>` : ''},`,
    bodyHtml: `
      <p style="color:#444;font-size:15px;line-height:1.7;margin:0 0 24px 0;">
        Você foi adicionado à equipe <strong style="color:#0a0a0a;">VenomW</strong> como
        <span style="display:inline-block;background:#37d47f20;color:#1a7a4a;border:1px solid #37d47f55;border-radius:4px;padding:2px 10px;font-size:13px;font-weight:600;">${roleLabel}</span>.
      </p>
      <p style="color:#444;font-size:15px;line-height:1.7;margin:0 0 24px 0;">
        Clique no botão abaixo para acessar a plataforma diretamente, sem precisar de senha.
      </p>
    `,
    ctaLabel: 'Acessar Plataforma',
    ctaUrl: accessLink,
  });

  const { data, error } = await resend.emails.send({
    from: 'VenomW <contato@hello.venomw.com>',
    to: [email],
    subject: 'Seu acesso à plataforma VenomW',
    html,
  });

  if (error) {
    console.error('[Resend] send failed:', JSON.stringify(error));
    throw new Error(`Resend error (${(error as any).statusCode ?? 'unknown'}): ${error.message}`);
  }

  const emailId = (data as any)?.id ?? 'no-id';
  console.log('[Resend] email accepted, id:', emailId, '→', email);
  return emailId;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const resendApiKey = Deno.env.get('RESEND_API_KEY');

    console.log('[invite-team-member] RESEND_API_KEY present:', !!resendApiKey);
    if (resendApiKey) console.log('[invite-team-member] RESEND_API_KEY prefix:', resendApiKey.slice(0, 8) + '...');

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) throw new Error('Authorization header missing');

    const token = authHeader.replace('Bearer ', '');
    const { data: { user: callingUser }, error: authError } = await supabaseAdmin.auth.getUser(token);
    if (authError || !callingUser) throw new Error('Unauthorized');

    const { data: callerRoles, error: roleError } = await supabaseAdmin
      .from('user_roles').select('role').eq('user_id', callingUser.id).eq('role', 'admin').single();
    if (roleError || !callerRoles) throw new Error('Only admins can invite team members');

    const body: InviteRequest = await req.json();
    const { email, name, role } = body;
    if (!email || !role) throw new Error('Email and role are required');

    console.log(`[invite-team-member] inviting ${email} as ${role}`);

    const siteUrl = Deno.env.get('SITE_URL') || 'https://app.venomw.com';
    const resend = resendApiKey ? new Resend(resendApiKey) : null;

    // ─── Existing user branch ───────────────────────────────────────────────
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existingUser = existingUsers.users.find(u => u.email === email);

    if (existingUser) {
      // If user was previously banned (removed from team), lift the ban before re-inviting.
      // ban_duration 'none' re-activates the account and unblocks new logins immediately.
      const isBanned = existingUser.banned_until && new Date(existingUser.banned_until) > new Date();
      if (isBanned) {
        console.log('[invite-team-member] user was banned — lifting ban for re-invite:', existingUser.id);
        const { error: unbanError } = await supabaseAdmin.auth.admin.updateUser(existingUser.id, {
          ban_duration: 'none',
        });
        if (unbanError) console.error('[invite-team-member] unban error (non-fatal):', unbanError.message);
        else console.log('[invite-team-member] user unbanned successfully');
      }

      const { error: roleInsertError } = await supabaseAdmin
        .from('user_roles').upsert({ user_id: existingUser.id, role }, { onConflict: 'user_id,role' });
      if (roleInsertError) throw new Error('Failed to add role to existing user');

      let emailId: string | null = null;
      if (resend) {
        const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
          type: 'magiclink', email, options: { redirectTo: `${siteUrl}/dashboard` },
        });
        if (linkError) {
          console.error('[invite-team-member] magic link error:', linkError.message);
        } else {
          emailId = await sendAccessEmail(resend, email, name, linkData.properties?.action_link ?? '', roleLabels[role] ?? role);
        }
      } else {
        console.warn('[invite-team-member] RESEND_API_KEY not set — email skipped');
      }

      return new Response(
        JSON.stringify({ success: true, message: 'Role added and access email sent', emailId }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // ─── New user branch ────────────────────────────────────────────────────
    const { data: inviteData, error: inviteError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'invite', email,
      options: {
        data: { full_name: name ?? '', invited_as: role },
        redirectTo: `${siteUrl}/auth`,
      },
    });
    if (inviteError) throw new Error(`Failed to generate invite: ${inviteError.message}`);

    await supabaseAdmin.from('profiles').upsert({ id: inviteData.user.id, full_name: name ?? '', must_change_password: true });
    await supabaseAdmin.from('user_roles').insert({ user_id: inviteData.user.id, role });

    let emailId: string | null = null;
    if (resend) {
      emailId = await sendAccessEmail(resend, email, name, inviteData.properties?.action_link ?? '', roleLabels[role] ?? role);
    } else {
      console.warn('[invite-team-member] RESEND_API_KEY not set — email skipped');
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Team member invited successfully', userId: inviteData.user.id, emailId }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );

  } catch (error: any) {
    console.error('[invite-team-member] fatal error:', error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
