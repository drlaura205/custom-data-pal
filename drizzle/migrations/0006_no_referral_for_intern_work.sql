CREATE OR REPLACE FUNCTION public.complete_task(_reward numeric)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); today date := (now() at time zone 'utc')::date; t text;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  select tier into t from public.profiles where id = uid;
  update public.profiles set
    balance = balance + _reward,
    today_earnings = case when last_task_date = today then today_earnings + _reward else _reward end,
    total_earnings = total_earnings + _reward,
    task_rewards = task_rewards + _reward,
    task_count = task_count + 1,
    tasks_completed_today = case when last_task_date = today then tasks_completed_today + 1 else 1 end,
    last_task_date = today
  where id = uid;
  insert into public.task_completions (user_id, reward) values (uid, _reward);
  if coalesce(t,'Intern') <> 'Intern' then
    perform public.pay_referral_chain(uid, _reward, 'work');
  end if;
end; $function$;