import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const NEW_PASSWORD = "admin123";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing Supabase env vars" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const results: { id: string; email: string | undefined; status: string; error?: string }[] = [];
    let page = 1;
    const perPage = 100;

    while (true) {
      const { data, error: listError } = await supabaseAdmin.auth.admin.listUsers({
        page,
        perPage,
      });

      if (listError) {
        return new Response(
          JSON.stringify({ success: false, error: listError.message }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const users = data?.users ?? [];
      if (users.length === 0) break;

      for (const user of users) {
        const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
          password: NEW_PASSWORD,
        });
        results.push({
          id: user.id,
          email: user.email,
          status: updateError ? "error" : "updated",
          error: updateError?.message,
        });
      }

      if (users.length < perPage) break;
      page++;
    }

    const updated = results.filter((r) => r.status === "updated");
    const failed = results.filter((r) => r.status === "error");

    return new Response(
      JSON.stringify({
        success: true,
        message: `Senhas atualizadas para "${NEW_PASSWORD}"`,
        total: results.length,
        updated: updated.length,
        failed: failed.length,
        details: results,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ success: false, error: err?.message ?? "Internal error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
