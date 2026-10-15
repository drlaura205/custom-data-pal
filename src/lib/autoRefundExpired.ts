import { supabase } from "@/integrations/supabase/client";

// Auto-refund Pending withdrawals older than 36h; done safely in the backend.
export async function autoRefundExpired(_userId: string): Promise<number> {
  try {
    const { data, error } = await (supabase as any).rpc("refund_my_expired_withdrawals");
    if (error) return 0;
    return Number(data) || 0;
  } catch {
    return 0;
  }
}
