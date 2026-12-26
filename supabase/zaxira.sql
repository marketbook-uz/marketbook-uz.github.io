-- MarketBook: butun bazaning zaxira nusxasi (hamma mijoz, obuna va yozuvlar). Oxirgi 5 ta nusxa turadi.
-- Supabase -> SQL Editor ga toʻliq qoʻyib, Run bosing. Qayta ishga tushirsa boʻladi: eski nusxalar oʻchmaydi.

create schema if not exists zaxira;
revoke all on schema zaxira from public, anon, authenticated;
create table if not exists zaxira.nusxa (
  id        bigint generated always as identity primary key,
  olingan   timestamptz not null default clock_timestamp(),
  tekshirilgan timestamptz not null default clock_timestamp(), -- shu vaqtgacha oʻzgarish boʻlmagan
  sabab     text not null,
  mijozlar  int not null,
  yozuvlar  int not null,
  data      jsonb not null
);
alter table zaxira.nusxa enable row level security;
revoke all on zaxira.nusxa from public, anon, authenticated;

-- Nusxa olish. Oxirgisidan beri hech narsa oʻzgarmagan boʻlsa, yangisi olinmaydi (eskilari behuda oʻchmasin)
create or replace function zaxira.ol(p_sabab text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare d jsonb; oxirgi zaxira.nusxa; nid bigint;
begin
  perform pg_advisory_xact_lock(778812);
  select jsonb_build_object(
    'users', coalesce((select jsonb_agg(jsonb_build_object('id', u.id, 'email', u.email, 'pw', u.encrypted_password, 'meta', u.raw_user_meta_data, 'created_at', u.created_at) order by u.id)
                       from auth.users u where exists (select 1 from public.subscriptions s where s.merchant_id = u.id)), '[]'::jsonb),
    'subscriptions', coalesce((select jsonb_agg(to_jsonb(s) order by s.merchant_id) from public.subscriptions s), '[]'::jsonb),
    'records', coalesce((select jsonb_agg(to_jsonb(r) order by r.merchant_id, r.kind, r.id) from public.records r), '[]'::jsonb)) into d;
  select * into oxirgi from zaxira.nusxa order by id desc limit 1;
  if oxirgi.id is not null and oxirgi.data = d then
    update zaxira.nusxa set tekshirilgan = clock_timestamp() where id = oxirgi.id;
    return oxirgi.id;
  end if;
  insert into zaxira.nusxa (sabab, mijozlar, yozuvlar, data)
  values (p_sabab, jsonb_array_length(d->'subscriptions'), jsonb_array_length(d->'records'), d) returning id into nid;
  delete from zaxira.nusxa where id not in (select n.id from zaxira.nusxa n order by n.id desc limit 5);
  return nid;
end $$;
revoke all on function zaxira.ol(text) from public, anon, authenticated;

-- Admin tugmalari uchun
create or replace function public.daftar_admin_backup_now() returns bigint
language plpgsql security definer set search_path = '' as $$
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  return zaxira.ol('Qoʻlda');
end $$;

create or replace function public.daftar_admin_backup_list() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare avto boolean := false;
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  begin
    execute 'select exists (select 1 from cron.job where jobname = ''marketbook-zaxira'' and active)' into avto;
  exception when others then avto := false; end;
  return jsonb_build_object('auto', avto, 'items', coalesce((select jsonb_agg(jsonb_build_object(
    'id', n.id, 'at', n.olingan, 'checked', n.tekshirilgan, 'why', n.sabab, 'clients', n.mijozlar, 'records', n.yozuvlar) order by n.id desc) from zaxira.nusxa n), '[]'::jsonb));
end $$;

-- Bitta nusxani yuklab olish. Parollar (shifrlangani ham) berilmaydi
create or replace function public.daftar_admin_backup_get(p_id bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d jsonb; t timestamptz;
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  select n.data, n.olingan into d, t from zaxira.nusxa n where n.id = p_id;
  if d is null then raise exception 'no_backup'; end if;
  return jsonb_build_object('app', 'marketbook-hammasi', 'version', 1, 'at', t,
    'users', (select coalesce(jsonb_agg(x - 'pw'), '[]'::jsonb) from jsonb_array_elements(d->'users') x),
    'subscriptions', d->'subscriptions', 'records', d->'records');
end $$;

-- Nusxa ichidagi mijozlar (qaysi birini tiklashni tanlash uchun)
create or replace function public.daftar_admin_backup_clients(p_id bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id', s->>'merchant_id', 'phone', s->>'phone', 'shop', s->>'shop', 'app', s->>'app', 'records', coalesce(c.n, 0),
            'gone', not exists (select 1 from auth.users u where u.id = (s->>'merchant_id')::uuid)) order by s->>'shop', s->>'phone'), '[]'::jsonb)
    from zaxira.nusxa n cross join lateral jsonb_array_elements(n.data->'subscriptions') s
    left join lateral (select count(*) n from jsonb_array_elements(n.data->'records') r where r->>'merchant_id' = s->>'merchant_id') c on true
    where n.id = p_id);
end $$;

-- Tiklash: p_merchant boʻsh boʻlsa, nusxadagi hamma mijoz.
-- Yozuvlar aynan nusxadagi holatga qaytadi. Oʻchirilgan hisob paroli va muddati bilan qayta ochiladi.
-- Turgan hisobning paroli va toʻlov muddati OʻZGARMAYDI; nusxadan keyin ochilgan hisoblarga tegilmaydi.
create or replace function public.daftar_admin_backup_restore(p_id bigint, p_merchant uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare d jsonb; x jsonb; mid uuid; nm int := 0; nr int := 0; k int;
begin
  if not public.daftar_is_admin() then raise exception 'not_admin'; end if;
  select n.data into d from zaxira.nusxa n where n.id = p_id;
  if d is null then raise exception 'no_backup'; end if;
  perform zaxira.ol('Tiklashdan oldin'); -- fikridan qaytsa, shu holatga qaytara oladi
  for x in select e from jsonb_array_elements(d->'users') e where p_merchant is null or (e->>'id')::uuid = p_merchant loop
    mid := (x->>'id')::uuid;
    if not exists (select 1 from auth.users u where u.id = mid) then
      if exists (select 1 from auth.users u where lower(u.email) = lower(x->>'email')) then raise exception 'phone_exists'; end if;
      insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, recovery_token, email_change, email_change_token_new, email_change_token_current,
        phone_change, phone_change_token, reauthentication_token)
      values ('00000000-0000-0000-0000-000000000000', mid, 'authenticated', 'authenticated', x->>'email', x->>'pw', now(),
        '{"provider":"email","providers":["email"]}'::jsonb, coalesce(x->'meta', '{}'::jsonb), (x->>'created_at')::timestamptz, now(), '', '', '', '', '', '', '', '');
      insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values (gen_random_uuid(), mid, mid::text, jsonb_build_object('sub', mid::text, 'email', x->>'email', 'email_verified', true, 'phone_verified', false), 'email', now(), now(), now());
      delete from public.subscriptions s where s.merchant_id = mid;
      insert into public.subscriptions select (jsonb_populate_record(null::public.subscriptions, e)).* from jsonb_array_elements(d->'subscriptions') e where (e->>'merchant_id')::uuid = mid;
    end if;
    delete from public.records r where r.merchant_id = mid;
    insert into public.records select (jsonb_populate_record(null::public.records, e)).* from jsonb_array_elements(d->'records') e where (e->>'merchant_id')::uuid = mid;
    get diagnostics k = row_count; nr := nr + k; nm := nm + 1;
  end loop;
  if nm = 0 then raise exception 'no_client'; end if;
  return jsonb_build_object('clients', nm, 'records', nr);
end $$;

revoke all on function public.daftar_admin_backup_now() from public, anon;
revoke all on function public.daftar_admin_backup_list() from public, anon;
revoke all on function public.daftar_admin_backup_get(bigint) from public, anon;
revoke all on function public.daftar_admin_backup_clients(bigint) from public, anon;
revoke all on function public.daftar_admin_backup_restore(bigint, uuid) from public, anon;
grant execute on function public.daftar_admin_backup_now() to authenticated;
grant execute on function public.daftar_admin_backup_list() to authenticated;
grant execute on function public.daftar_admin_backup_get(bigint) to authenticated;
grant execute on function public.daftar_admin_backup_clients(bigint) to authenticated;
grant execute on function public.daftar_admin_backup_restore(bigint, uuid) to authenticated;

-- Har kecha soat 02:30 da (Toshkent) oʻzi oladi
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('marketbook-zaxira', '30 21 * * *', 'select zaxira.ol(''Har kungi'')');
exception when others then raise notice 'Avtomatik vaqt yoqilmadi (%). Nusxa admin panel ochilganda olinadi.', sqlerrm; end $$;

-- Birinchi nusxa hoziroq
select zaxira.ol('Birinchi') as birinchi_nusxa;
notify pgrst, 'reload schema';
