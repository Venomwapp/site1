import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface TestUser {
  email: string;
  password: string;
  fullName: string;
  role: 'admin' | 'gestor' | 'desenvolvedor' | 'estrategista' | 'parceiro';
}

const testUsers: TestUser[] = [
  { email: 'admin@venomw.com', password: 'admin123', fullName: 'Admin VenomW', role: 'admin' },
  { email: 'gestor@venomw.com', password: 'gestor123', fullName: 'Gestor de Projetos', role: 'gestor' },
  { email: 'dev@venomw.com', password: 'dev123456', fullName: 'Desenvolvedor Senior', role: 'desenvolvedor' },
  { email: 'estrategista@venomw.com', password: 'estrategia123', fullName: 'Estrategista de Produto', role: 'estrategista' },
  { email: 'parceiro@venomw.com', password: 'parceiro123', fullName: 'Cliente Parceiro', role: 'parceiro' },
];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const results: { email: string; status: string; error?: string }[] = [];

    for (const user of testUsers) {
      try {
        // Check if user already exists
        const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
        const existingUser = existingUsers?.users?.find(u => u.email === user.email);

        let userId: string;

        if (existingUser) {
          userId = existingUser.id;
          results.push({ email: user.email, status: 'already_exists' });
        } else {
          // Create the user
          const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
            email: user.email,
            password: user.password,
            email_confirm: true,
            user_metadata: {
              full_name: user.fullName,
            },
          });

          if (createError) {
            results.push({ email: user.email, status: 'error', error: createError.message });
            continue;
          }

          userId = newUser.user.id;
          results.push({ email: user.email, status: 'created' });
        }

        // Add role if not already assigned
        const { data: existingRole } = await supabaseAdmin
          .from('user_roles')
          .select('id')
          .eq('user_id', userId)
          .eq('role', user.role)
          .single();

        if (!existingRole) {
          const { error: roleError } = await supabaseAdmin
            .from('user_roles')
            .insert({ user_id: userId, role: user.role });

          if (roleError) {
            console.error(`Error adding role for ${user.email}:`, roleError);
          }
        }

      } catch (err) {
        results.push({ email: user.email, status: 'error', error: String(err) });
      }
    }

    return new Response(
      JSON.stringify({ success: true, results }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error seeding users:', error);
    return new Response(
      JSON.stringify({ success: false, error: String(error) }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
