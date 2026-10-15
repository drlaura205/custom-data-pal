-- Deposits: users can only create Pending deposits
CREATE OR REPLACE FUNCTION public.guard_deposit_insert() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
  IF current_user = 'authenticated' AND NOT public.has_role(auth.uid(),'admin') THEN
    NEW.status := 'Pending';
    NEW.created_at := now();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_guard_deposit_insert ON public.deposits;
CREATE TRIGGER trg_guard_deposit_insert BEFORE INSERT ON public.deposits FOR EACH ROW EXECUTE FUNCTION public.guard_deposit_insert();

-- Profiles: users cannot change money, tier, counters or flags
CREATE OR REPLACE FUNCTION public.guard_profile_update() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
  IF current_user = 'authenticated' AND NOT public.has_role(auth.uid(),'admin') THEN
    NEW.balance := OLD.balance; NEW.referral_rewards := OLD.referral_rewards;
    NEW.today_earnings := OLD.today_earnings; NEW.total_earnings := OLD.total_earnings;
    NEW.task_count := OLD.task_count; NEW.task_rewards := OLD.task_rewards;
    NEW.tasks_completed_today := OLD.tasks_completed_today; NEW.last_task_date := OLD.last_task_date;
    NEW.tier := OLD.tier; NEW.suspended := OLD.suspended; NEW.withdraw_enabled := OLD.withdraw_enabled;
    NEW.my_code := OLD.my_code; NEW.invitation_code := OLD.invitation_code; NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_guard_profile_update ON public.profiles;
CREATE TRIGGER trg_guard_profile_update BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.guard_profile_update();

-- Withdrawals: users may no longer insert/update directly
DROP POLICY IF EXISTS "Users update own withdrawals" ON public.withdrawals;
DROP POLICY IF EXISTS "Users insert own withdrawals" ON public.withdrawals;

-- Safe server-side auto refund
CREATE OR REPLACE FUNCTION public.refund_my_expired_withdrawals() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; n int := 0;
BEGIN
  FOR w IN UPDATE public.withdrawals SET status='Rejected'
    WHERE user_id=auth.uid() AND status IN ('Pending','pending','Processing','processing')
      AND created_at < now() - interval '36 hours'
    RETURNING amount, wallet_type
  LOOP
    UPDATE public.profiles SET balance = balance + w.amount,
      referral_rewards = referral_rewards + CASE WHEN w.wallet_type='Commission' THEN w.amount ELSE 0 END
      WHERE id=auth.uid();
    n := n+1;
  END LOOP;
  RETURN n;
END $$;
REVOKE EXECUTE ON FUNCTION public.refund_my_expired_withdrawals() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.refund_my_expired_withdrawals() TO authenticated;