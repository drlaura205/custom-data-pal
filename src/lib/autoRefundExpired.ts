import { supabase } from "@/integrations/supabase/client";

// Auto-refund any Pending withdrawal older than 72h for the given user.
// Refunds by: setting status = "Rejected" and crediting balance
// (and referral_rewards when wallet_type = "Commission").
export async function autoRefundExpired(userId: string): Promise<number> {
  try {
    const cutoff = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();
    const { data: rows, error } = await (supabase as any)
      .from("withdrawals")
      .select("id, amount, wallet_type, status, created_at")
      .eq("user_id", userId)
      .in("status", ["Pending", "pending", "Processing", "processing"])
      .lt("created_at", cutoff);
    if (error || !rows || rows.length === 0) return 0;

    let refunded = 0;
    for (const w of rows) {
      // Flip status first so we don't double-credit if this runs twice concurrently.
      const { data: updated, error: sErr } = await (supabase as any)
        .from("withdrawals")
        .update({ status: "Rejected" })
        .eq("id", w.id)
        .in("status", ["Pending", "pending", "Processing", "processing"])
        .select("id")
        .maybeSingle();
      if (sErr || !updated) continue;

      const { data: profile } = await (supabase as any)
        .from("profiles")
        .select("balance, referral_rewards")
        .eq("id", userId)
        .maybeSingle();
      if (!profile) continue;

      const amt = Number(w.amount || 0);
      const next: Record<string, number> = {
        balance: Number((Number(profile.balance || 0) + amt).toFixed(4)),
      };
      if (w.wallet_type === "Commission") {
        next.referral_rewards = Number((Number(profile.referral_rewards || 0) + amt).toFixed(4));
      }
      await (supabase as any).from("profiles").update(next).eq("id", userId);
      refunded += 1;
    }
    return refunded;
  } catch {
    return 0;
  }
}
