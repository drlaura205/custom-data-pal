CREATE TABLE public.early_withdrawal_grants (user_id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.early_withdrawal_grants TO authenticated;
GRANT ALL ON public.early_withdrawal_grants TO service_role;
ALTER TABLE public.early_withdrawal_grants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read grants" ON public.early_withdrawal_grants FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users read own grant" ON public.early_withdrawal_grants FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.admin_toggle_early_withdraw(_user_id uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  if exists (select 1 from public.early_withdrawal_grants where user_id = _user_id) then
    delete from public.early_withdrawal_grants where user_id = _user_id; return false;
  end if;
  insert into public.early_withdrawal_grants(user_id) values (_user_id); return true;
end; $$;

CREATE OR REPLACE FUNCTION public.upgrade_tier(_tier text, _price numeric) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
declare uid uuid := auth.uid(); p public.profiles%rowtype; price numeric;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  select * into p from public.profiles where id = uid for update;
  if not found then raise exception 'Profile not found'; end if;
  if p.suspended then raise exception 'Account suspended'; end if;
  price := case _tier when 'C1' then 20 when 'C2' then 45 when 'C3' then 70 when 'C4' then 110 else null end;
  if price is null then raise exception 'This level cannot be purchased'; end if;
  if p.tier = _tier then raise exception 'You already own this machine'; end if;
  if p.balance < price then raise exception 'Insufficient balance'; end if;
  update public.profiles set balance = balance - price, tier = _tier where id = uid;
  perform public.pay_referral_chain(uid, price, 'purchase');
end; $$;

CREATE OR REPLACE FUNCTION public.complete_task(_reward numeric) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE
  uid uuid := auth.uid();
  today date := (now() AT TIME ZONE 'utc')::date;
  p public.profiles%rowtype;
  done integer; run_limit integer; daily_cents integer; reward numeric; lifetime integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO p FROM public.profiles WHERE id = uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF p.suspended THEN RAISE EXCEPTION 'Account suspended'; END IF;
  IF p.tier = 'Intern' THEN
    SELECT count(*) INTO lifetime FROM public.task_completions WHERE user_id = uid;
    IF lifetime >= 2 THEN RAISE EXCEPTION 'Intern trial complete. Buy a machine to keep working.'; END IF;
    run_limit := 2; daily_cents := 200;
  ELSE
    IF extract(isodow FROM now() AT TIME ZONE 'Europe/London') = 7 THEN
      RAISE EXCEPTION 'Paid machine work is only available Monday–Saturday.';
    END IF;
    run_limit := 3;
    daily_cents := CASE p.tier
      WHEN 'C1' THEN 80 WHEN 'C2' THEN 180 WHEN 'C3' THEN 280 WHEN 'C4' THEN 440
      WHEN 'C5' THEN 1000 WHEN 'C6' THEN 2000 WHEN 'C7' THEN 4000 WHEN 'C8' THEN 8000
      ELSE NULL END;
    IF daily_cents IS NULL THEN RAISE EXCEPTION 'Machine level not found'; END IF;
  END IF;
  done := CASE WHEN p.last_task_date = today THEN greatest(coalesce(p.tasks_completed_today, 0), 0) ELSE 0 END;
  IF done >= run_limit THEN RAISE EXCEPTION 'Daily work limit reached. Come back tomorrow.'; END IF;
  reward := (round(daily_cents::numeric * (done + 1) / run_limit) - round(daily_cents::numeric * done / run_limit)) / 100;
  IF _reward IS NULL OR _reward <> reward THEN RAISE EXCEPTION 'Invalid work reward'; END IF;
  UPDATE public.profiles SET
    balance = balance + reward,
    today_earnings = CASE WHEN last_task_date = today THEN today_earnings + reward ELSE reward END,
    total_earnings = total_earnings + reward,
    task_rewards = task_rewards + reward,
    task_count = task_count + 1,
    tasks_completed_today = done + 1,
    last_task_date = today
  WHERE id = uid;
  INSERT INTO public.task_completions (user_id, reward) VALUES (uid, reward);
  IF p.tier <> 'Intern' THEN PERFORM public.pay_referral_chain(uid, reward, 'work'); END IF;
END; $function$;