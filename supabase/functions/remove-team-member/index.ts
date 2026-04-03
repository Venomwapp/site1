import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const STAFF_ROLES = ['admin', 'gestor', 'desenvolvedor', 'estrategista'];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // ─── Verify caller is admin ─────────────────────────────────────────────
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) throw new Error('Authorization header missing');

    const token = authHeader.replace('Bearer ', '');
    const { data: { user: callingUser }, error: authError } = await supabaseAdmin.auth.getUser(token);
    if (authError || !callingUser) throw new Error('Unauthorized');

    const { data: callerRoles } = await supabaseAdmin
      .from('user_roles').select('role').eq('user_id', callingUser.id).eq('role', 'admin').single();
    if (!callerRoles) throw new Error('Only admins can remove team members');

    // ─── Parse body ─────────────────────────────────────────────────────────
    const { userId } = await req.json();
    if (!userId) throw new Error('userId is required');

    // Prevent admins from removing themselves
    if (userId === callingUser.id) throw new Error('You cannot remove yourself');

    console.log('[remove-team-member] removing user:', userId);

    // ─── 1. Delete all staff roles ──────────────────────────────────────────
    const { error: roleDeleteError } = await supabaseAdmin
      .from('user_roles')
      .delete()
      .eq('user_id', userId)
      .in('role', STAFF_ROLES);

    if (roleDeleteError) {
      console.error('[remove-team-member] role delete error:', roleDeleteError);
      throw new Error(`Failed to remove roles: ${roleDeleteError.message}`);
    }
    console.log('[remove-team-member] roles deleted');

    // ─── 2. Ban user in Supabase Auth ───────────────────────────────────────
    // ban_duration '87600h' = 10 years (effectively permanent).
    // Banning:
    //   • Immediately invalidates ALL active sessions / refresh tokens
    //   • Blocks new logins (auth.signIn returns 400)
    //   • Preserves the auth.users record and all UUID-linked data
    //   • Reversible: set ban_duration 'none' to re-activate
    const { error: banError } = await supabaseAdmin.auth.admin.updateUser(userId, {
      ban_duration: '87600h',
    });

    if (banError) {
      console.error('[remove-team-member] ban error:', banError);
      // Non-fatal: roles are already deleted; log but return partial success
      return new Response(
        JSON.stringify({
          success: true,
          warning: `Roles removed but ban failed: ${banError.message}. User may still be able to log in.`,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    console.log('[remove-team-member] user banned successfully:', userId);

    return new Response(
      JSON.stringify({ success: true, message: 'Team member removed and access revoked' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );

  } catch (error: any) {
    console.error('[remove-team-member] fatal error:', error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
