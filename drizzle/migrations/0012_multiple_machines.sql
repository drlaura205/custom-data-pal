CREATE TABLE public.user_machines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tier text NOT NULL,
  purchased_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '250 days',
  UNIQUE (user_id, tier)
);
GRANT SELECT ON public.user_machines TO authenticated;
GRANT ALL ON public.user_machines TO service_role;
ALTER TABLE public.user_machines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own machines" ON public.user_machines FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins read all machines" ON public.user_machines FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.task_completions ADD COLUMN tier text;

INSERT INTO public.user_machines (user_id, tier, purchased_at, expires_at)
SELECT id, tier, now(), now() + interval '250 days' FROM public.profiles
WHERE tier IN ('C1','C2','C3','C4','C5','C6','C7','C8')
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.upgrade_tier(_tier text, _price numeric)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
declare uid uuid := auth.uid(); p public.profiles%rowtype; price numeric; best text;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  select * into p from public.profiles where id = uid for update;
  if not found then raise exception 'Profile not found'; end if;
  if p.suspended then raise exception 'Account suspended'; end if;
  price := case _tier when 'C1' then 20 when 'C2' then 45 when 'C3' then 70 when 'C4' then 110 else null end;
  if price is null then raise exception 'This level cannot be purchased'; end if;
  if exists (select 1 from public.user_machines where user_id = uid and tier = _tier and expires_at > now()) then
    raise exception 'You already own this machine';
  end if;
  if p.balance < price then raise exception 'Insufficient balance'; end if;
  delete from public.user_machines where user_id = uid and tier = _tier;
  insert into public.user_machines (user_id, tier) values (uid, _tier);
  select tier into best from public.user_machines where user_id = uid and expires_at > now() order by tier desc limit 1;
  update public.profiles set balance = balance - price, tier = coalesce(best, _tier) where id = uid;
  perform public.pay_referral_chain(uid, price, 'purchase');
end; $$;

CREATE OR REPLACE FUNCTION public.complete_task(_reward numeric, _tier text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  uid uuid := auth.uid();
  today date := (now() AT TIME ZONE 'utc')::date;
  p public.profiles%rowtype;
  done integer; run_limit integer; daily_cents integer; reward numeric; lifetime integer; total_today integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO p FROM public.profiles WHERE id = uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF p.suspended THEN RAISE EXCEPTION 'Account suspended'; END IF;
  IF _tier = 'Intern' THEN
    IF p.tier <> 'Intern' THEN RAISE EXCEPTION 'Intern work is not available'; END IF;
    SELECT count(*) INTO lifetime FROM public.task_completions WHERE user_id = uid;
    IF lifetime >= 2 THEN RAISE EXCEPTION 'Intern trial complete. Buy a machine to keep working.'; END IF;
    run_limit := 2; daily_cents := 200;
  ELSE
    IF NOT EXISTS (SELECT 1 FROM public.user_machines WHERE user_id = uid AND tier = _tier AND expires_at > now()) THEN
      RAISE EXCEPTION 'You do not own this machine';
    END IF;
    IF extract(isodow FROM now() AT TIME ZONE 'Europe/London') = 7 THEN
      RAISE EXCEPTION 'Paid machine work is only available Monday–Saturday.';
    END IF;
    run_limit := 3;
    daily_cents := CASE _tier
      WHEN 'C1' THEN 80 WHEN 'C2' THEN 180 WHEN 'C3' THEN 280 WHEN 'C4' THEN 440
      WHEN 'C5' THEN 1000 WHEN 'C6' THEN 2000 WHEN 'C7' THEN 4000 WHEN 'C8' THEN 8000
      ELSE NULL END;
    IF daily_cents IS NULL THEN RAISE EXCEPTION 'Machine level not found'; END IF;
  END IF;
  IF _tier = 'Intern' THEN
    done := CASE WHEN p.last_task_date = today THEN greatest(coalesce(p.tasks_completed_today, 0), 0) ELSE 0 END;
  ELSE
    SELECT count(*) INTO done FROM public.task_completions
      WHERE user_id = uid AND tier = _tier AND (completed_at AT TIME ZONE 'utc')::date = today;
  END IF;
  IF done >= run_limit THEN RAISE EXCEPTION 'Daily work limit reached. Come back tomorrow.'; END IF;
  reward := (round(daily_cents::numeric * (done + 1) / run_limit) - round(daily_cents::numeric * done / run_limit)) / 100;
  IF _reward IS NULL OR _reward <> reward THEN RAISE EXCEPTION 'Invalid work reward'; END IF;
  total_today := CASE WHEN p.last_task_date = today THEN coalesce(p.tasks_completed_today, 0) ELSE 0 END + 1;
  UPDATE public.profiles SET
    balance = balance + reward,
    today_earnings = CASE WHEN last_task_date = today THEN today_earnings + reward ELSE reward END,
    total_earnings = total_earnings + reward,
    task_rewards = task_rewards + reward,
    task_count = task_count + 1,
    tasks_completed_today = total_today,
    last_task_date = today
  WHERE id = uid;
  INSERT INTO public.task_completions (user_id, reward, tier) VALUES (uid, reward, _tier);
  IF _tier <> 'Intern' THEN PERFORM public.pay_referral_chain(uid, reward, 'work'); END IF;
END; $$;
REVOKE ALL ON FUNCTION public.complete_task(numeric, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.complete_task(numeric, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.complete_task(_reward numeric)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE t text;
BEGIN
  SELECT tier INTO t FROM public.profiles WHERE id = auth.uid();
  PERFORM public.complete_task(_reward, coalesce(t, 'Intern'));
END; $$;