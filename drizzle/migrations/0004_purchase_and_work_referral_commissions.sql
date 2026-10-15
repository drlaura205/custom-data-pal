alter table public.referral_earnings add column if not exists kind text not null default 'deposit';

create or replace function public.pay_referral_chain(_from uuid, _base numeric, _kind text)
returns void language plpgsql security definer set search_path = public as $$
declare
  cur uuid := _from; up record; i int; rates numeric[] := array[0.09,0.03,0.01]; lv text[] := array['A','B','C']; amt numeric;
begin
  if _base is null or _base <= 0 then return; end if;
  for i in 1..3 loop
    select p.* into up from public.profiles p where p.my_code = (select invitation_code from public.profiles where id = cur);
    exit when up.id is null;
    amt := round(_base * rates[i], 4);
    if amt > 0 then
      update public.profiles set balance = balance + amt, referral_rewards = referral_rewards + amt where id = up.id;
      insert into public.referral_earnings (user_id, from_user_id, level, amount, kind) values (up.id, _from, lv[i], amt, _kind);
    end if;
    cur := up.id;
  end loop;
end; $$;
revoke execute on function public.pay_referral_chain(uuid, numeric, text) from public, anon, authenticated;

create or replace function public.upgrade_tier(_tier text, _price numeric)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); bal numeric;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  select balance into bal from public.profiles where id = uid for update;
  if bal is null then raise exception 'Profile not found'; end if;
  if bal < _price then raise exception 'Insufficient balance'; end if;
  update public.profiles set balance = balance - _price, tier = _tier where id = uid;
  perform public.pay_referral_chain(uid, _price, 'purchase');
end; $$;

create or replace function public.complete_task(_reward numeric)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); today date := (now() at time zone 'utc')::date;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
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
  perform public.pay_referral_chain(uid, _reward, 'work');
end; $$;

create or replace function public.admin_approve_deposit(_deposit_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare d record;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  update public.deposits set status = 'Approved' where id = _deposit_id and status = 'Pending' returning * into d;
  if d is null then return; end if;
  update public.profiles set balance = balance + d.amount where id = d.user_id;
end; $$;

create or replace function public.get_my_team_report()
returns table (id uuid, phone text, tier text, level integer, deposits_total numeric, task_rewards_total numeric, commission_earned numeric, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare code text; me uuid := auth.uid();
begin
  select p.my_code into code from public.profiles p where p.id = me;
  if code is null then return; end if;
  return query
  with a as (select p.*, 1 as lvl from public.profiles p where p.invitation_code = code),
  b as (select p.*, 2 as lvl from public.profiles p join a on p.invitation_code = a.my_code),
  c as (select p.*, 3 as lvl from public.profiles p join b on p.invitation_code = b.my_code),
  allm as (select * from a union all select * from b union all select * from c)
  select m.id, m.phone, m.tier, m.lvl,
    coalesce((select sum(d.amount) from public.deposits d where d.user_id = m.id and d.status = 'Approved'), 0),
    m.task_rewards,
    coalesce((select sum(r.amount) from public.referral_earnings r where r.user_id = me and r.from_user_id = m.id), 0),
    m.created_at
  from allm m order by m.lvl, m.created_at;
end; $$;
grant execute on function public.get_my_team_report() to authenticated;

-- Backfill unpaid purchase and work commissions
do $$
declare p record; prices jsonb := '{"C1":20,"C2":45,"C3":70,"C4":110,"C5":250,"C6":500,"C7":1000,"C8":2000}';
  cur uuid; up record; i int; rates numeric[] := array[0.09,0.03,0.01]; lv text[] := array['A','B','C']; owed numeric; paid numeric;
begin
  for p in select * from public.profiles loop
    cur := p.id;
    for i in 1..3 loop
      select x.* into up from public.profiles x where x.my_code = (select invitation_code from public.profiles where id = cur);
      exit when up.id is null;
      owed := coalesce((prices->>p.tier)::numeric, 0) * rates[i];
      select coalesce(sum(amount),0) into paid from public.referral_earnings where user_id = up.id and from_user_id = p.id and kind in ('deposit','purchase');
      if owed - paid > 0 then
        update public.profiles set balance = balance + (owed - paid), referral_rewards = referral_rewards + (owed - paid) where id = up.id;
        insert into public.referral_earnings (user_id, from_user_id, level, amount, kind) values (up.id, p.id, lv[i], owed - paid, 'purchase');
      end if;
      owed := round(p.task_rewards * rates[i], 4);
      select coalesce(sum(amount),0) into paid from public.referral_earnings where user_id = up.id and from_user_id = p.id and kind = 'work';
      if owed - paid > 0 then
        update public.profiles set balance = balance + (owed - paid), referral_rewards = referral_rewards + (owed - paid) where id = up.id;
        insert into public.referral_earnings (user_id, from_user_id, level, amount, kind) values (up.id, p.id, lv[i], owed - paid, 'work');
      end if;
      cur := up.id;
    end loop;
  end loop;
end $$;