create or replace function public.pay_referral_chain(_from uuid, _base numeric, _kind text)
returns void language plpgsql security definer set search_path = public as $$
declare
  cur uuid := _from; up record; i int; rates numeric[]; lv text[] := array['A','B','C']; amt numeric;
begin
  if _base is null or _base <= 0 then return; end if;
  rates := case when _kind = 'work' then array[0.05,0.02,0.01] else array[0.09,0.03,0.01] end;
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