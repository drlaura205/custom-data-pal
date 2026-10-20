CREATE TABLE public.wallet_change_grants (user_id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.wallet_change_grants TO authenticated;
GRANT ALL ON public.wallet_change_grants TO service_role;
ALTER TABLE public.wallet_change_grants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own wallet grant" ON public.wallet_change_grants FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins read wallet grants" ON public.wallet_change_grants FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.consume_wallet_grant(_uid uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n int;
BEGIN
  DELETE FROM public.wallet_change_grants WHERE user_id=_uid;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n > 0;
END $$;
REVOKE EXECUTE ON FUNCTION public.consume_wallet_grant(uuid) FROM anon, public, authenticated;

CREATE OR REPLACE FUNCTION public.admin_toggle_wallet_change(_user_id uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Not authorized'; END IF;
  IF EXISTS (SELECT 1 FROM public.wallet_change_grants WHERE user_id=_user_id) THEN
    DELETE FROM public.wallet_change_grants WHERE user_id=_user_id; RETURN false;
  END IF;
  INSERT INTO public.wallet_change_grants(user_id) VALUES (_user_id); RETURN true;
END $$;
REVOKE EXECUTE ON FUNCTION public.admin_toggle_wallet_change(uuid) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.admin_toggle_wallet_change(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.guard_profile_update() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
  IF current_user = 'authenticated' AND NOT public.has_role(auth.uid(),'admin') THEN
    NEW.balance := OLD.balance; NEW.referral_rewards := OLD.referral_rewards;
    NEW.today_earnings := OLD.today_earnings; NEW.total_earnings := OLD.total_earnings;
    NEW.task_count := OLD.task_count; NEW.task_rewards := OLD.task_rewards;
    NEW.tasks_completed_today := OLD.tasks_completed_today; NEW.last_task_date := OLD.last_task_date;
    NEW.tier := OLD.tier; NEW.suspended := OLD.suspended; NEW.withdraw_enabled := OLD.withdraw_enabled;
    NEW.my_code := OLD.my_code; NEW.invitation_code := OLD.invitation_code; NEW.created_at := OLD.created_at;
    IF (coalesce(OLD.wallet_address,'') <> '' AND NEW.wallet_address IS DISTINCT FROM OLD.wallet_address)
       OR (coalesce(OLD.wallet_address_bep20,'') <> '' AND NEW.wallet_address_bep20 IS DISTINCT FROM OLD.wallet_address_bep20) THEN
      IF NOT public.consume_wallet_grant(OLD.id) THEN
        RAISE EXCEPTION 'Wallet address is locked. Please contact customer service to change it.';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END $$;