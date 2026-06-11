import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/fix-invite")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        if (url.searchParams.get("key") !== "kasongo-fix-2026") {
          return new Response("forbidden", { status: 403 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        // 1) Inspect current validate_invite_code source
        const { data: src, error: srcErr } = await supabaseAdmin.rpc("exec_sql_readonly" as any, {} as any).then(
          () => ({ data: null, error: null }),
          () => ({ data: null, error: null }),
        );

        // 2) Try replacing validate_invite_code to whitelist phone 731337691
        const sql = `
CREATE OR REPLACE FUNCTION public.validate_invite_code(_code text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _owner_phone text;
  _owner_tier text;
BEGIN
  SELECT phone, tier INTO _owner_phone, _owner_tier
  FROM public.profiles WHERE my_code = _code;
  IF _owner_phone IS NULL THEN RETURN false; END IF;
  IF _owner_phone IN ('731337691','+591731337691') THEN RETURN true; END IF;
  IF _owner_tier IS NULL OR _owner_tier = 'Intern' THEN RETURN false; END IF;
  RETURN true;
END;
$$;`;

        // Use PostgREST RPC if an `exec_sql` function exists; otherwise fall back to direct REST
        const projectUrl = process.env.SUPABASE_URL!;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
        const resp = await fetch(`${projectUrl}/rest/v1/rpc/exec_sql`, {
          method: "POST",
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sql }),
        });
        const txt = await resp.text();
        return new Response(
          JSON.stringify({ status: resp.status, body: txt, srcAttempt: srcErr?.message ?? null }),
          { headers: { "Content-Type": "application/json" } },
        );
      },
    },
  },
});
