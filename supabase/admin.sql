-- Бозор дафтари: админ (дастур эгаси) учун функциялар.
-- Supabase -> SQL Editor га тўлиқ қўйиб, Run босинг. Қайта ишга туширса бўлади.

create table if not exists public.daftar_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.daftar_admins enable row level security; -- сиёсат йўқ: тўғридан-тўғри ўқиб бўлмайди
insert into public.daftar_admins (user_id) values ('50272120-3bf3-4061-bb16-0d8e8bdaf4d7') on conflict do nothing;

create or replace function public.daftar_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.daftar_admins where user_id = auth.uid())
$$;

-- Муддатни N ойга узайтириш (тугаган бўлса бугундан, тугамаган бўлса тугаш кунидан)
create or replace function public.daftar_admin_extend(p_merchant uuid, p_months int, p_note text default null) returns date
language plpgsql security definer set search_path = public as $$
declare d date;
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  if p_months is null or p_months < 1 or p_months > 60 then raise exception 'bad_months'; end if;
  update public.subscriptions
     set paid_until = (greatest(paid_until, public.daftar_today()) + make_interval(months => p_months))::date,
         note = coalesce(p_note, note)
   where merchant_id = p_merchant
  returning paid_until into d;
  return d;
end $$;

-- Тугаш кунини аниқ қўйиш (кечаги кун = блоклаш)
create or replace function public.daftar_admin_set_date(p_merchant uuid, p_date date, p_note text default null) returns date
language plpgsql security definer set search_path = public as $$
declare d date;
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  update public.subscriptions set paid_until = p_date, note = coalesce(p_note, note)
   where merchant_id = p_merchant returning paid_until into d;
  return d;
end $$;

-- Дўкон номини ўзгартириш
create or replace function public.daftar_admin_set_shop(p_merchant uuid, p_shop text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  update public.subscriptions set shop = nullif(trim(p_shop), '') where merchant_id = p_merchant;
end $$;

-- Бепул синов йўқ: Supabase панелидан қўшилган ҳисоб ҳам муддатсиз (ёпиқ) очилади
create or replace function public.daftar_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.subscriptions (merchant_id, phone, shop, paid_until)
  values (new.id, split_part(new.email, '@', 1), new.raw_user_meta_data->>'shop', public.daftar_today() - 1)
  on conflict (merchant_id) do nothing;
  return new;
end $$;

-- Янги ҳисоб очиш: телефон + парол + тўланган тариф (ой)
drop function if exists public.daftar_admin_create(text, text, text, int);
create or replace function public.daftar_admin_create(p_phone text, p_password text, p_shop text default null, p_months int default 2, p_note text default null) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare
  uid uuid := gen_random_uuid();
  ph text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  em text;
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  if length(ph) = 9 then ph := '998' || ph; end if;
  if length(ph) <> 12 then raise exception 'bad_phone'; end if;
  if length(coalesce(p_password, '')) < 6 then raise exception 'short_password'; end if;
  if p_months is null or p_months < 1 or p_months > 60 then raise exception 'bad_months'; end if;
  em := ph || '@users.bozordaftari.app';
  if exists (select 1 from auth.users where lower(email) = em) then raise exception 'phone_exists'; end if;

  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new, email_change_token_current,
    phone_change, phone_change_token, reauthentication_token)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', em,
    extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('phone', ph, 'shop', nullif(trim(coalesce(p_shop, '')), '')),
    now(), now(), '', '', '', '', '', '', '', '');

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text,
    jsonb_build_object('sub', uid::text, 'email', em, 'email_verified', true, 'phone_verified', false),
    'email', now(), now(), now());

  insert into public.subscriptions (merchant_id, phone, shop, paid_until, note)
  values (uid, ph, nullif(trim(coalesce(p_shop, '')), ''), (public.daftar_today() + make_interval(months => p_months))::date, p_note)
  on conflict (merchant_id) do update set phone = excluded.phone, shop = excluded.shop, paid_until = excluded.paid_until, note = excluded.note;
  return uid;
end $$;

-- Мижоз паролини алмаштириш
create or replace function public.daftar_admin_password(p_merchant uuid, p_password text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  if length(coalesce(p_password, '')) < 6 then raise exception 'short_password'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now()
   where id = p_merchant;
end $$;

revoke all on function public.daftar_is_admin() from public, anon;
revoke all on function public.daftar_admin_extend(uuid, int, text) from public, anon;
revoke all on function public.daftar_admin_set_date(uuid, date, text) from public, anon;
revoke all on function public.daftar_admin_set_shop(uuid, text) from public, anon;
revoke all on function public.daftar_admin_create(text, text, text, int, text) from public, anon;
revoke all on function public.daftar_admin_password(uuid, text) from public, anon;
grant execute on function public.daftar_is_admin() to authenticated;
grant execute on function public.daftar_admin_extend(uuid, int, text) to authenticated;
grant execute on function public.daftar_admin_set_date(uuid, date, text) to authenticated;
grant execute on function public.daftar_admin_set_shop(uuid, text) to authenticated;
grant execute on function public.daftar_admin_create(text, text, text, int, text) to authenticated;
grant execute on function public.daftar_admin_password(uuid, text) to authenticated;

-- Ҳар бир мижознинг ўз иловаси: app бўш бўлса, ҳисоб очилган, лекин илова ҳали тайёр эмас
alter table public.subscriptions add column if not exists app text;
update public.subscriptions set app = 'qarz' where merchant_id = '50272120-3bf3-4061-bb16-0d8e8bdaf4d7' and app is null;
-- Янги иловалар ўз турдаги ёзувларини сақлай олиши учун
alter table public.records drop constraint if exists records_kind_check;
alter table public.records add constraint records_kind_check check (kind ~ '^[a-z0-9_]{1,40}$');

-- Prime (hisobotlar): har bir mijozning oʻz Prime muddati bor (prime_until gacha)
alter table public.subscriptions add column if not exists prime_until date;
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'subscriptions' and column_name = 'prime') then
    execute 'update public.subscriptions set prime_until = paid_until where prime and prime_until is null';
    execute 'alter table public.subscriptions drop column prime';
  end if;
end $$;
drop function if exists public.daftar_admin_set_prime(uuid, boolean);

drop function if exists public.daftar_admin_list();
create or replace function public.daftar_admin_list()
returns table (merchant_id uuid, phone text, shop text, paid_until date, note text, app text, prime_until date, created_at timestamptz, last_sign_in_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  return query
    select s.merchant_id, s.phone, s.shop, s.paid_until, s.note, s.app, s.prime_until, s.created_at, u.last_sign_in_at
    from public.subscriptions s left join auth.users u on u.id = s.merchant_id
    order by s.paid_until, s.created_at;
end $$;

create or replace function public.daftar_admin_set_app(p_merchant uuid, p_app text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  if p_app is not null and p_app !~ '^[a-z0-9_-]{1,40}$' then raise exception 'bad_app'; end if;
  update public.subscriptions set app = nullif(p_app, '') where merchant_id = p_merchant;
end $$;

-- Ҳисобни бутунлай ўчириш (ёзувлари ҳам ўчади). Ўзингизни ўчира олмайсиз.
create or replace function public.daftar_admin_delete(p_merchant uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  if p_merchant = auth.uid() or exists (select 1 from public.daftar_admins where user_id = p_merchant) then raise exception 'cannot_delete_admin'; end if;
  delete from public.records where merchant_id = p_merchant;
  delete from public.subscriptions where merchant_id = p_merchant;
  delete from auth.users where id = p_merchant;
end $$;

revoke all on function public.daftar_admin_list() from public, anon;
revoke all on function public.daftar_admin_set_app(uuid, text) from public, anon;
revoke all on function public.daftar_admin_delete(uuid) from public, anon;
grant execute on function public.daftar_admin_list() to authenticated;
grant execute on function public.daftar_admin_set_app(uuid, text) to authenticated;
grant execute on function public.daftar_admin_delete(uuid) to authenticated;

-- Prime toʻlovi: Prime muddatini N oyga uzaytiradi (asosiy muddat ham kamida shu kungacha boʻladi)
create or replace function public.daftar_admin_extend_prime(p_merchant uuid, p_months int, p_note text default null) returns date
language plpgsql security definer set search_path = public as $$
declare d date;
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  if p_months is null or p_months < 1 or p_months > 60 then raise exception 'bad_months'; end if;
  update public.subscriptions
     set prime_until = (greatest(coalesce(prime_until, public.daftar_today()), public.daftar_today()) + make_interval(months => p_months))::date,
         note = coalesce(p_note, note)
   where merchant_id = p_merchant
  returning prime_until into d;
  update public.subscriptions set paid_until = greatest(paid_until, d) where merchant_id = p_merchant;
  return d;
end $$;

-- Prime'ni toʻxtatish (asosiy muddat oʻzgarmaydi)
create or replace function public.daftar_admin_stop_prime(p_merchant uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  update public.subscriptions set prime_until = null where merchant_id = p_merchant;
end $$;

revoke all on function public.daftar_admin_extend_prime(uuid, int, text) from public, anon;
revoke all on function public.daftar_admin_stop_prime(uuid) from public, anon;
grant execute on function public.daftar_admin_extend_prime(uuid, int, text) to authenticated;
grant execute on function public.daftar_admin_stop_prime(uuid) to authenticated;
