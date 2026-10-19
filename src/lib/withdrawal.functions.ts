import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { MIN_WITHDRAWAL, EARLY_MIN_WITHDRAWAL, minWithdrawalFor } from "@/lib/withdrawWindow";

// Minimum withdrawal for a user: $2 for interns among the first 4 registrations
// through an invite link; anyone who has upgraded to a machine (C1–C8) always
// withdraws from $5.
async function computeMinWithdrawal(supabaseAdmin: any, userId: string): Promise<number> {
  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("invitation_code, created_at, tier")
    .eq("id", userId)
    .maybeSingle();
  if (!profile) return MIN_WITHDRAWAL;
  if (String(profile.tier || "Intern") === "Intern") {
    const { data: grant } = await supabaseAdmin.from("early_withdrawal_grants").select("user_id").eq("user_id", userId).maybeSingle();
    if (grant) return EARLY_MIN_WITHDRAWAL;
  }
  if (!profile.invitation_code) return MIN_WITHDRAWAL;
  const { count } = await supabaseAdmin
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("invitation_code", profile.invitation_code)
    .lte("created_at", profile.created_at);
  return minWithdrawalFor(String(profile.tier || "Intern"), count || 0);
}

export const getMinWithdrawal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return { min: await computeMinWithdrawal(supabaseAdmin, context.userId) };
  });

const withdrawalInput = z.object({
  amount: z.number().min(EARLY_MIN_WITHDRAWAL, `Minimum withdrawal is $${EARLY_MIN_WITHDRAWAL}`),
  fundPwd: z.string().regex(/^\d{6}$/, "Fund password must be 6 digits"),
  walletType: z.enum(["Main", "Commission"]),
  network: z.enum(["TRC-20", "BEP-20"]),
});

export const requestWithdrawal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => withdrawalInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const userId = context.userId;

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("id, balance, referral_rewards, wallet_address, wallet_address_bep20, fund_password, withdraw_enabled")
      .eq("id", userId)
      .maybeSingle();

    if (profileError) throw new Error(profileError.message);
    if (!profile) throw new Error("Profile not found");
    if (!profile.withdraw_enabled) throw new Error("Please contact the hiring manager");
    if (profile.fund_password !== data.fundPwd) throw new Error("Incorrect fund password");

    const minWithdrawal = await computeMinWithdrawal(supabaseAdmin, userId);
    if (data.amount < minWithdrawal) throw new Error(`Minimum withdrawal is $${minWithdrawal}`);

    const walletAddress = data.network === "BEP-20" ? profile.wallet_address_bep20 : profile.wallet_address;
    if (!walletAddress) throw new Error(`Please set your ${data.network} wallet address first`);

    const balance = Number(profile.balance || 0);
    const commission = Number(profile.referral_rewards || 0);
    // Unified wallet: the full balance is withdrawable.
    const available = data.walletType === "Commission" ? commission : balance;
    if (data.amount - available > 0.001) throw new Error("Insufficient balance");

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const { count: todayCount, error: countError } = await supabaseAdmin
      .from("withdrawals")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", startOfDay.toISOString())
      .not("status", "in", "(Rejected,rejected,Failed,failed,Cancelled,cancelled)");

    if (countError) throw new Error(countError.message);
    if ((todayCount || 0) >= 2) {
      throw new Error("Withdrawal failed. Please try again later.");
    }

    const { data: settings } = await supabaseAdmin
      .from("app_settings")
      .select("withdrawal_fee_rate")
      .eq("id", 1)
      .maybeSingle();

    const feeRate = Number(settings?.withdrawal_fee_rate ?? 0.08);
    const fee = Number((data.amount * feeRate).toFixed(2));
    const netAmount = Number((data.amount - fee).toFixed(2));

    const nextProfile: Record<string, number> = {
      balance: Number((balance - data.amount).toFixed(4)),
    };
    if (data.walletType === "Commission") {
      nextProfile.referral_rewards = Number((commission - data.amount).toFixed(4));
    }

    const { error: updateError } = await supabaseAdmin
      .from("profiles")
      .update(nextProfile)
      .eq("id", userId);

    if (updateError) throw new Error(updateError.message);

    const { error: insertError } = await supabaseAdmin.from("withdrawals").insert({
      user_id: userId,
      amount: data.amount,
      fee,
      net_amount: netAmount,
      address: walletAddress,
      network: data.network,
      wallet_type: data.walletType,
      status: "Pending",
    });

    if (insertError) {
      await supabaseAdmin.from("profiles").update({
        balance,
        referral_rewards: commission,
      }).eq("id", userId);
      throw new Error(insertError.message);
    }

    return { ok: true };
  });