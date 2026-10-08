import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const emailSchema = z.string().trim().toLowerCase().email().max(255);

async function hash(email: string, code: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${email}:${code}`));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const sendEmailCode = createServerFn({ method: "POST" })
  .inputValidator((i) => z.object({ email: emailSchema }).parse(i))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const since = new Date(Date.now() - 60_000).toISOString();
    const { count } = await supabaseAdmin.from("email_verification_codes").select("id", { count: "exact", head: true }).eq("email", data.email).gte("created_at", since);
    if ((count ?? 0) > 0) return { ok: false, msg: "Please wait a minute before requesting another code" };
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, "0");
    const { data: row, error } = await supabaseAdmin.from("email_verification_codes")
      .insert({ email: data.email, code_hash: await hash(data.email, code), expires_at: new Date(Date.now() + 600_000).toISOString() })
      .select("id").single();
    if (error) return { ok: false, msg: "Could not create code" };
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    try {
      const r = await sendTemplateEmail("verification-code", data.email, { templateData: { code }, idempotencyKey: `verify-${row.id}` });
      if (!r.sent) return { ok: false, msg: "This email address cannot receive messages" };
    } catch (e) {
      console.error("verification email failed", e);
      return { ok: false, msg: "Could not send email. Try again." };
    }
    return { ok: true, msg: "Code sent" };
  });

export const checkEmailCode = createServerFn({ method: "POST" })
  .inputValidator((i) => z.object({ email: emailSchema, code: z.string().regex(/^\d{6}$/) }).parse(i))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin.from("email_verification_codes").select("id, code_hash, attempts, expires_at")
      .eq("email", data.email).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!row || new Date(row.expires_at) < new Date() || row.attempts >= 5) return { valid: false };
    const ok = row.code_hash === (await hash(data.email, data.code));
    if (!ok) await supabaseAdmin.from("email_verification_codes").update({ attempts: row.attempts + 1 }).eq("id", row.id);
    return { valid: ok };
  });
