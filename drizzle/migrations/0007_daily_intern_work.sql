CREATE OR REPLACE FUNCTION public.complete_task(_reward numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  uid uuid := auth.uid();
  today date := (now() AT TIME ZONE 'utc')::date;
  p public.profiles%rowtype;
  done integer;
  run_limit integer;
  daily_cents integer;
  reward numeric;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO p FROM public.profiles WHERE id = uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF p.suspended THEN RAISE EXCEPTION 'Account suspended'; END IF;
  IF p.tier = 'Intern' THEN
    run_limit := 2;
    daily_cents := 200;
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
  IF p.tier <> 'Intern' THEN
    PERFORM public.pay_referral_chain(uid, reward, 'work');
  END IF;
END; $function$;
REVOKE ALL ON FUNCTION public.complete_task(numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_task(numeric) TO authenticated, service_role;