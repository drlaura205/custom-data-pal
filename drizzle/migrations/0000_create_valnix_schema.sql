
-- Roles
create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text,
  full_name text,
  contact_email text,
  dial_code text,
  my_code text unique,
  invitation_code text,
  tier text not null default 'Intern',
  balance numeric not null default 0,
  referral_rewards numeric not null default 0,
  today_earnings numeric not null default 0,
  total_earnings numeric not null default 0,
  task_count integer not null default 0,
  task_rewards numeric not null default 0,
  tasks_completed_today integer not null default 0,
  last_task_date date,
  wallet_address text,
  wallet_address_bep20 text,
  fund_password text,
  suspended boolean not null default false,
  withdraw_enabled boolean not null default true,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create policy "Users read own profile" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update to authenticated using (auth.uid() = id);
create policy "Admins read all profiles" on public.profiles for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins update all profiles" on public.profiles for update to authenticated using (public.has_role(auth.uid(), 'admin'));

-- Sign-up trigger: create profile from auth metadata
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  new_code text;
begin
  loop
    new_code := lpad(floor(random() * 1000000000)::text, 9, '0');
    exit when not exists (select 1 from public.profiles where my_code = new_code);
  end loop;
  insert into public.profiles (id, phone, full_name, contact_email, dial_code, invitation_code, my_code)
  values (
    new.id,
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'contact_email',
    new.raw_user_meta_data ->> 'dial_code',
    nullif(new.raw_user_meta_data ->> 'invitation_code', ''),
    new_code
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Deposits
create table public.deposits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  amount numeric not null default 0,
  txid text,
  network text,
  screenshot_url text,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);
grant select, insert, update on public.deposits to authenticated;
grant all on public.deposits to service_role;
alter table public.deposits enable row level security;
create policy "Users read own deposits" on public.deposits for select to authenticated using (auth.uid() = user_id);
create policy "Users insert own deposits" on public.deposits for insert to authenticated with check (auth.uid() = user_id);
create policy "Admins read all deposits" on public.deposits for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins update all deposits" on public.deposits for update to authenticated using (public.has_role(auth.uid(), 'admin'));

-- Withdrawals
create table public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  amount numeric not null,
  fee numeric not null default 0,
  net_amount numeric not null default 0,
  address text,
  network text,
  wallet_type text not null default 'Main',
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);
grant select, insert, update on public.withdrawals to authenticated;
grant all on public.withdrawals to service_role;
alter table public.withdrawals enable row level security;
create policy "Users read own withdrawals" on public.withdrawals for select to authenticated using (auth.uid() = user_id);
create policy "Users insert own withdrawals" on public.withdrawals for insert to authenticated with check (auth.uid() = user_id);
create policy "Users update own withdrawals" on public.withdrawals for update to authenticated using (auth.uid() = user_id);
create policy "Admins read all withdrawals" on public.withdrawals for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins update all withdrawals" on public.withdrawals for update to authenticated using (public.has_role(auth.uid(), 'admin'));

-- Referral earnings
create table public.referral_earnings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  from_user_id uuid,
  level text,
  amount numeric not null default 0,
  created_at timestamptz not null default now()
);
grant select, insert on public.referral_earnings to authenticated;
grant all on public.referral_earnings to service_role;
alter table public.referral_earnings enable row level security;
create policy "Users read own referral earnings" on public.referral_earnings for select to authenticated using (auth.uid() = user_id);
create policy "Admins read all referral earnings" on public.referral_earnings for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- Task completions
create table public.task_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  reward numeric not null default 0,
  completed_at timestamptz not null default now()
);
grant select, insert on public.task_completions to authenticated;
grant all on public.task_completions to service_role;
alter table public.task_completions enable row level security;
create policy "Users read own task completions" on public.task_completions for select to authenticated using (auth.uid() = user_id);

-- Bonus / salary additions
create table public.bonus_additions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  amount numeric not null,
  kind text not null default 'bonus',
  note text,
  created_at timestamptz not null default now()
);
grant select on public.bonus_additions to authenticated;
grant all on public.bonus_additions to service_role;
alter table public.bonus_additions enable row level security;
create policy "Users read own additions" on public.bonus_additions for select to authenticated using (auth.uid() = user_id);

-- App settings
create table public.app_settings (
  id integer primary key,
  tier_rates jsonb,
  deposit_address text,
  min_withdrawal numeric not null default 5,
  withdrawal_fee_rate numeric not null default 0.08,
  updated_at timestamptz not null default now()
);
grant select on public.app_settings to authenticated;
grant all on public.app_settings to service_role;
alter table public.app_settings enable row level security;
create policy "Authenticated read settings" on public.app_settings for select to authenticated using (true);
insert into public.app_settings (id, deposit_address, min_withdrawal, withdrawal_fee_rate)
values (1, 'TJQWue5JDTkKtjthKzT5BkvF4weZXA8qBG', 5, 0.08);

-- Complete a work task: credit reward and bump counters
create or replace function public.complete_task(_reward numeric)
returns void language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  today date := (now() at time zone 'utc')::date;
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
end;
$$;
grant execute on function public.complete_task(numeric) to authenticated;

-- Purchase a machine tier
create or replace function public.upgrade_tier(_tier text, _price numeric)
returns void language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  bal numeric;
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  select balance into bal from public.profiles where id = uid for update;
  if bal is null then raise exception 'Profile not found'; end if;
  if bal < _price then raise exception 'Insufficient balance'; end if;
  update public.profiles set balance = balance - _price, tier = _tier where id = uid;
end;
$$;
grant execute on function public.upgrade_tier(text, numeric) to authenticated;

-- Team report: three levels of downline with approved deposit totals
create or replace function public.get_my_downline()
returns table (id uuid, phone text, tier text, level integer, deposits_total numeric, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare
  code text;
begin
  select p.my_code into code from public.profiles p where p.id = auth.uid();
  if code is null then return; end if;
  return query
  with a as (
    select p.*, 1 as lvl from public.profiles p where p.invitation_code = code
  ), b as (
    select p.*, 2 as lvl from public.profiles p join a on p.invitation_code = a.my_code
  ), c as (
    select p.*, 3 as lvl from public.profiles p join b on p.invitation_code = b.my_code
  ), allm as (select * from a union all select * from b union all select * from c)
  select m.id, m.phone, m.tier, m.lvl,
    coalesce((select sum(d.amount) from public.deposits d where d.user_id = m.id and d.status = 'Approved'), 0),
    m.created_at
  from allm m order by m.lvl, m.created_at;
end;
$$;
grant execute on function public.get_my_downline() to authenticated;

-- Admin: approve deposit, credit balance and referral commissions (A 9%, B 3%, C 1%)
create or replace function public.admin_approve_deposit(_deposit_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  d record;
  a record; b record; c record;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  update public.deposits set status = 'Approved' where id = _deposit_id and status = 'Pending' returning * into d;
  if d is null then return; end if;
  update public.profiles set balance = balance + d.amount where id = d.user_id;
  select * into a from public.profiles where my_code = (select invitation_code from public.profiles where id = d.user_id);
  if a.id is not null then
    update public.profiles set balance = balance + d.amount * 0.09, referral_rewards = referral_rewards + d.amount * 0.09 where id = a.id;
    insert into public.referral_earnings (user_id, from_user_id, level, amount) values (a.id, d.user_id, 'A', d.amount * 0.09);
    select * into b from public.profiles where my_code = a.invitation_code;
    if b.id is not null then
      update public.profiles set balance = balance + d.amount * 0.03, referral_rewards = referral_rewards + d.amount * 0.03 where id = b.id;
      insert into public.referral_earnings (user_id, from_user_id, level, amount) values (b.id, d.user_id, 'B', d.amount * 0.03);
      select * into c from public.profiles where my_code = b.invitation_code;
      if c.id is not null then
        update public.profiles set balance = balance + d.amount * 0.01, referral_rewards = referral_rewards + d.amount * 0.01 where id = c.id;
        insert into public.referral_earnings (user_id, from_user_id, level, amount) values (c.id, d.user_id, 'C', d.amount * 0.01);
      end if;
    end if;
  end if;
end;
$$;
grant execute on function public.admin_approve_deposit(uuid) to authenticated;

create or replace function public.admin_reject_deposit(_deposit_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  update public.deposits set status = 'Rejected' where id = _deposit_id and status = 'Pending';
end;
$$;
grant execute on function public.admin_reject_deposit(uuid) to authenticated;

create or replace function public.admin_pay_withdrawal(_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  update public.withdrawals set status = 'Paid' where id = _id and status in ('Pending', 'Processing');
end;
$$;
grant execute on function public.admin_pay_withdrawal(uuid) to authenticated;

create or replace function public.admin_reject_withdrawal(_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  w record;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  update public.withdrawals set status = 'Rejected' where id = _id and status in ('Pending', 'Processing') returning * into w;
  if w is null then return; end if;
  update public.profiles set
    balance = balance + w.amount,
    referral_rewards = referral_rewards + case when w.wallet_type = 'Commission' then w.amount else 0 end
  where id = w.user_id;
end;
$$;
grant execute on function public.admin_reject_withdrawal(uuid) to authenticated;

create or replace function public.admin_adjust_balance(_user_id uuid, _delta numeric)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  update public.profiles set balance = balance + _delta where id = _user_id;
end;
$$;
grant execute on function public.admin_adjust_balance(uuid, numeric) to authenticated;

create or replace function public.admin_adjust_commission(_user_id uuid, _delta numeric)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  update public.profiles set referral_rewards = referral_rewards + _delta, balance = balance + _delta where id = _user_id;
end;
$$;
grant execute on function public.admin_adjust_commission(uuid, numeric) to authenticated;

create or replace function public.admin_set_tier(_user_id uuid, _tier text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  update public.profiles set tier = _tier where id = _user_id;
end;
$$;
grant execute on function public.admin_set_tier(uuid, text) to authenticated;

create or replace function public.admin_toggle_suspend(_user_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  update public.profiles set suspended = not suspended where id = _user_id;
end;
$$;
grant execute on function public.admin_toggle_suspend(uuid) to authenticated;

create or replace function public.admin_toggle_withdraw(_user_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  update public.profiles set withdraw_enabled = not withdraw_enabled where id = _user_id;
end;
$$;
grant execute on function public.admin_toggle_withdraw(uuid) to authenticated;

-- Admin: add a bonus or salary addition and credit the balance
create or replace function public.admin_add_addition(_user_id uuid, _amount numeric, _kind text, _note text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Not authorized'; end if;
  if _amount <= 0 then raise exception 'Amount must be positive'; end if;
  if _kind not in ('bonus', 'salary') then raise exception 'Invalid kind'; end if;
  insert into public.bonus_additions (user_id, amount, kind, note) values (_user_id, _amount, _kind, _note);
  update public.profiles set balance = balance + _amount where id = _user_id;
end;
$$;
grant execute on function public.admin_add_addition(uuid, numeric, text, text) to authenticated;
