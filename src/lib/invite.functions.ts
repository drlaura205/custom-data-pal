import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Public check: returns only whether an invite code is usable. No PII returned.
export const checkInviteCode = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z.object({ code: z.string().min(1).max(20).regex(/^[a-zA-Z0-9]+$/) }).parse(input)
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: owner } = await supabaseAdmin
      .from("profiles")
      .select("id, suspended, tier")
      .eq("my_code", data.code)
      .maybeSingle();
    // Only active (paid machine) members can invite.
    return { valid: !!owner && !owner.suspended && owner.tier !== "Intern" };
  });
