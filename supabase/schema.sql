-- Бозор дафтари: маълумотлар базаси
-- Supabase -> SQL Editor -> New query -> шу матнни тўлиқ қўйиб, Run тугмасини босинг.
-- Қайта ишга туширса бўлади: мавжуд маълумотлар ўчмайди.

-- 1. Обуна (тўлов муддати). Фақат дастур эгаси Table Editor орқали ўзгартиради.
create table if not exists public.subscriptions (
  merchant_id uuid primary key references auth.users(id) on delete cascade,
  phone       text,
  shop        text,
  paid_until  date not null,
  note        text,
  created_at  timestamptz not null default now()
);
alter table public.subscriptions enable row level security;
drop policy if exists "own_sub_select" on public.subscriptions;
create policy "own_sub_select" on public.subscriptions for select to authenticated using (auth.uid() = merchant_id);
-- insert/update/delete учун савдогарларга рухсат йўқ.

-- Тошкент вақти бўйича бугунги сана
create or replace function public.daftar_today() returns date
language sql stable as $$ select (now() at time zone 'Asia/Tashkent')::date $$;

-- Обуна амалдами?
create or replace function public.daftar_active() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.subscriptions s where s.merchant_id = auth.uid() and s.paid_until >= public.daftar_today())
$$;

-- Янги савдогар қўшилганда обуна ёзилади: бепул синов йўқ, эга муддатни тўловдан кейин қўяди
create or replace function public.daftar_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.subscriptions (merchant_id, phone, shop, paid_until)
  values (new.id, split_part(new.email, '@', 1), new.raw_user_meta_data->>'shop', public.daftar_today() - 1)
  on conflict (merchant_id) do nothing;
  return new;
end $$;
drop trigger if exists daftar_on_new_user on auth.users;
create trigger daftar_on_new_user after insert on auth.users for each row execute function public.daftar_new_user();

-- Олдин қўшилган фойдаланувчилар учун ҳам обуна қатори (7 кун)
insert into public.subscriptions (merchant_id, phone, shop, paid_until)
select u.id, split_part(u.email, '@', 1), u.raw_user_meta_data->>'shop', public.daftar_today() - 1
from auth.users u on conflict (merchant_id) do nothing;

-- 2. Дафтар ёзувлари
create table if not exists public.records (
  merchant_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind        text not null check (kind in ('clients','tx','shop','needs','products')),
  id          text not null,
  data        jsonb not null,
  updated_at  timestamptz not null default now(),
  primary key (merchant_id, kind, id)
);

-- Ҳар бир савдогар фақат ўз ёзувларини кўради, фақат обунаси амалда бўлса
alter table public.records enable row level security;
drop policy if exists "own_select" on public.records;
drop policy if exists "own_insert" on public.records;
drop policy if exists "own_update" on public.records;
drop policy if exists "own_delete" on public.records;
create policy "own_select" on public.records for select to authenticated using (auth.uid() = merchant_id and public.daftar_active());
create policy "own_insert" on public.records for insert to authenticated with check (auth.uid() = merchant_id and public.daftar_active());
create policy "own_update" on public.records for update to authenticated using (auth.uid() = merchant_id and public.daftar_active()) with check (auth.uid() = merchant_id and public.daftar_active());
create policy "own_delete" on public.records for delete to authenticated using (auth.uid() = merchant_id and public.daftar_active());

-- Бир нечта телефонда очилганда ўзгаришлар дарров кўриниши учун
alter table public.records replica identity full;
do $$ begin
  alter publication supabase_realtime add table public.records;
exception when duplicate_object then null; end $$;
