-- 038_khoa_nguoi_ban_giao.sql · Khoá người đã nghỉ và bàn giao căn, khách của họ (hàng 18a, hồ sơ khoa-nguoi-ban-giao;
-- quyết định 0081). Quản trị sàn khoá một người của sàn: dòng và lịch sử của họ còn nguyên, nhưng không cửa nào của sàn
-- ấy mở cho họ — sàn của phiên đọc ra trống (app.current_company_id), nên mọi luật theo dòng, app.allowed và các hàm
-- hẹp cùng đóng ở một chỗ; sàn khác của người ấy không đổi. Trưởng nhóm chuyển trọn căn và khách người đã khoá còn
-- giữ cho người đang làm, một giao dịch, ghi từng dòng đã chuyển để hoàn tác: hoàn tác chỉ trả dòng mà người giữ hiện
-- vẫn là người nhận. Bốn việc vào nhật ký quản trị. Hai bảng mới có company_id, luật theo dòng ép buộc (SP-1).

-- 1. Dấu khoá trên dòng thành viên. Không khoá ngoài tới người khoá: dòng còn lại khi người ấy rời sàn (như admin_events).
alter table company_members
  add column locked_at timestamptz,
  add column locked_by uuid,
  add constraint company_members_locked check ((locked_at is null) = (locked_by is null));

-- 2. Sàn của phiên: trống khi người của phiên bị khoá ở sàn ấy. Hàm chạy bằng quyền vai danh tính (vai ấy vượt luật theo
--    dòng, 001), vì luật đọc của company_members lại gọi chính hàm này. Phiên không có người (công cụ vận hành, hàm hẹp
--    trước khi chọn sàn) giữ nguyên giá trị đặt. So chuỗi để một người của phiên không phải uuid không làm lỗi câu đọc.
create or replace function app.current_company_id() returns uuid
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
  select case when not exists (
                select from public.company_members m
                 where m.company_id = s.company_id and (m.user_id)::text = s.user_id and m.locked_at is not null)
              then s.company_id end
    from (select nullif(current_setting('app.company_id', true), '')::uuid as company_id,
                 nullif(current_setting('app.user_id', true), '') as user_id) s;
$$;
-- Ngoài siêu vai, Postgres 16+ chỉ cho đổi chủ hàm khi vai mới có quyền CREATE trên schema (quyết định 0052, như 032).
grant create on schema app to quy_hang_identity;
alter function app.current_company_id() owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;

-- 2b. Vai của người trong sàn của phiên (003): đọc thẳng sàn đặt cho phiên và tự bỏ dòng đã khoá, không gọi
-- app.current_company_id(). app.allowed hỏi hàm này một lần cho mỗi dòng bảng quyền nó quét, nên gọi lồng một hàm chạy
-- bằng quyền vai khác ở đây làm đọc 2 000 căn chậm gần ba lần (ca current-company-mot-lan). Kết quả không đổi: người
-- bị khoá không có vai nào ở sàn ấy.
create or replace function app.member_roles()
  returns text[]
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
  select coalesce((select m.roles from public.company_members m
                    where m.company_id = nullif(current_setting('app.company_id', true), '')::uuid
                      and m.user_id = identity.session_user_id() and m.locked_at is null),
                  '{}'::text[]);
$$;

-- 3. Đăng nhập và phiên (002): chỉ dòng chưa khoá là một sàn của người. Thân hàm giữ nguyên ngoài điều kiện ấy.
create or replace function app.login_request_code(p_email text, p_code_hash text, p_ttl_sec integer, p_max integer,
                                                  p_window_sec integer)
  returns text
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_email text := lower(btrim(p_email));
  v_count integer;
begin
  perform pg_advisory_xact_lock(hashtext('dang-nhap:' || v_email));
  select count(*) into v_count from identity.code_requests r
   where r.email = v_email and r.at > now() - make_interval(secs => p_window_sec);
  if v_count >= p_max then
    return 'limited';
  end if;
  insert into identity.code_requests (email) values (v_email);
  if not exists (select 1 from identity.users u join public.company_members m on m.user_id = u.id
                  where u.email = v_email and m.locked_at is null) then
    return 'skip';
  end if;
  insert into identity.login_codes (email, code_hash, expires_at)
  values (v_email, p_code_hash, now() + make_interval(secs => p_ttl_sec))
  on conflict (email) do update
    set code_hash = excluded.code_hash, expires_at = excluded.expires_at, failed_attempts = 0, created_at = now();
  return 'send';
end $$;

create or replace function app.login_verify_code(p_email text, p_code_hash text, p_token_hash text,
                                                 p_session_ttl_sec integer, p_max_attempts integer)
  returns table (status text, company_count integer)
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_email text := lower(btrim(p_email));
  v_code  identity.login_codes;
  v_user  uuid;
  v_count integer;
  v_only  uuid;
begin
  select * into v_code from identity.login_codes c where c.email = v_email for update;
  if not found then
    return query select 'invalid'::text, 0;
    return;
  end if;
  if v_code.expires_at <= now() then
    delete from identity.login_codes c where c.email = v_email;
    return query select 'invalid'::text, 0;
    return;
  end if;
  if v_code.code_hash <> p_code_hash then
    update identity.login_codes c set failed_attempts = c.failed_attempts + 1 where c.email = v_email;
    delete from identity.login_codes c where c.email = v_email and c.failed_attempts >= p_max_attempts;
    return query select 'invalid'::text, 0;
    return;
  end if;
  delete from identity.login_codes c where c.email = v_email;
  select u.id into v_user from identity.users u where u.email = v_email;
  select count(*), (array_agg(m.company_id))[1] into v_count, v_only
    from public.company_members m where m.user_id = v_user and m.locked_at is null;
  if v_user is null or v_count = 0 then
    return query select 'no-company'::text, 0;
    return;
  end if;
  insert into identity.sessions (token_hash, user_id, company_id, expires_at)
  values (p_token_hash, v_user, case when v_count = 1 then v_only end,
          now() + make_interval(secs => p_session_ttl_sec));
  return query select 'ok'::text, v_count;
end $$;

create or replace function app.session_read(p_token_hash text, p_ttl_sec integer, p_refresh_after_sec integer)
  returns table (user_id uuid, email text, name text, company_id uuid, company_name text, company_count integer,
                 expires_at timestamptz)
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_s identity.sessions;
begin
  select * into v_s from identity.sessions s where s.token_hash = p_token_hash for update;
  if not found then
    return;
  end if;
  if v_s.expires_at <= now() then
    delete from identity.sessions s where s.token_hash = p_token_hash;
    return;
  end if;
  if v_s.company_id is not null and not exists (
       select 1 from public.company_members m
        where m.company_id = v_s.company_id and m.user_id = v_s.user_id and m.locked_at is null) then
    update identity.sessions s set company_id = null where s.token_hash = p_token_hash;
    v_s.company_id := null;
  end if;
  if v_s.refreshed_at < now() - make_interval(secs => p_refresh_after_sec) then
    update identity.sessions s set expires_at = now() + make_interval(secs => p_ttl_sec), refreshed_at = now()
     where s.token_hash = p_token_hash
    returning s.expires_at into v_s.expires_at;
  end if;
  return query
    select u.id, u.email, u.name, v_s.company_id, c.name,
           (select count(*)::integer from public.company_members m where m.user_id = u.id and m.locked_at is null),
           v_s.expires_at
      from identity.users u
      left join public.companies c on c.id = v_s.company_id
     where u.id = v_s.user_id;
end $$;

create or replace function app.session_companies(p_token_hash text)
  returns table (id uuid, name text)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
  select c.id, c.name
    from identity.sessions s
    join public.company_members m on m.user_id = s.user_id and m.locked_at is null
    join public.companies c on c.id = m.company_id
   where s.token_hash = p_token_hash and s.expires_at > now()
   order by c.name, c.id;
$$;

create or replace function app.session_set_company(p_token_hash text, p_company_id uuid)
  returns boolean
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
begin
  update identity.sessions s set company_id = p_company_id
   where s.token_hash = p_token_hash and s.expires_at > now()
     and exists (select 1 from public.company_members m
                  where m.user_id = s.user_id and m.company_id = p_company_id and m.locked_at is null);
  return found;
end $$;

-- 4. Quản trị người (006): danh sách thành viên trả thêm lúc khoá; «còn ít nhất một Quản trị sàn» đếm người đang làm.
drop function app.member_list();
create function app.member_list()
  returns table (user_id uuid, name text, email text, roles text[], invited_by_name text, invited_at timestamptz,
                 locked_at timestamptz)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
begin
  if app.allowed('listMembers') is distinct from 'company' then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
    select m.user_id, m.name, u.email, m.roles, b.name, m.invited_at, m.locked_at
      from public.company_members m
      join identity.users u on u.id = m.user_id
      left join public.company_members b on b.company_id = m.company_id and b.user_id = m.invited_by
     where m.company_id = v_company
     order by m.invited_at desc nulls last, m.name, m.user_id;
end $$;

create or replace function app.member_set_roles(p_user_id uuid, p_roles text[])
  returns text
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
  v_roles   text[] := identity.canonical_roles(p_roles);
  v_row     public.company_members;
begin
  if v_company is null then
    return 'forbidden';
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('changeMemberRoles') is distinct from 'company' then
    return 'forbidden';
  end if;
  select * into v_row from public.company_members m
   where m.company_id = v_company and m.user_id = p_user_id for update;
  if not found then
    return 'not-member';
  end if;
  if 'CompanyAdmin' = any (v_row.roles) and not ('CompanyAdmin' = any (coalesce(v_roles, '{}')))
     and v_row.locked_at is null
     and not exists (select from public.company_members m
                      where m.company_id = v_company and m.user_id <> p_user_id and m.locked_at is null
                        and 'CompanyAdmin' = any (m.roles)) then
    return 'last-admin';
  end if;
  update public.company_members m set roles = v_roles where m.company_id = v_company and m.user_id = p_user_id;
  return 'ok';
end $$;

-- 5. Danh sách người chọn được ở hai màn có sẵn (019, 028) bỏ người đã khoá.
create or replace function app.import_list_agents()
  returns table (user_id uuid, name text)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
  v_scope text := app.allowed('importListings');
  v_user text := current_setting('app.user_id', true);
begin
  if v_company is null or v_scope is null then
    return;
  end if;
  return query
    select m.user_id, m.name
      from public.company_members m
     where m.company_id = v_company and 'ListAgent' = any (m.roles) and m.locked_at is null
       and (v_scope = 'company' or (v_scope = 'own' and (m.user_id)::text = v_user))
     order by m.name, m.user_id;
end $$;

create or replace function app.contact_members()
  returns table (user_id uuid, name text)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
begin
  if v_company is null or app.allowed('viewContacts') is null then
    return;
  end if;
  return query
    select m.user_id, m.name
      from public.company_members m
     where m.company_id = v_company and m.locked_at is null
     order by m.name, m.user_id;
end $$;

-- 6. Khoá và mở khoá (lockMember, unlockMember). Cùng ổ khoá với đổi vai, để «còn một Quản trị sàn đang làm» đứng vững
--    khi hai người làm cùng lúc.
create function app.member_lock(p_user_id uuid)
  returns text
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
  v_caller  uuid := identity.session_user_id();
  v_row     public.company_members;
begin
  if v_company is null then
    return 'forbidden';
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('lockMember') is distinct from 'company' then
    return 'forbidden';
  end if;
  select * into v_row from public.company_members m
   where m.company_id = v_company and m.user_id = p_user_id for update;
  if not found then
    return 'not-member';
  end if;
  if v_row.locked_at is not null then
    return 'already-locked';
  end if;
  -- Người gọi là một Quản trị sàn đang làm, nên chỉ khi tự khoá thì người bị khoá mới có thể là Quản trị sàn đang làm
  -- cuối cùng: kiểm điều ấy trước, để lời từ chối gọi đúng tên.
  if 'CompanyAdmin' = any (v_row.roles)
     and not exists (select from public.company_members m
                      where m.company_id = v_company and m.user_id <> p_user_id and m.locked_at is null
                        and 'CompanyAdmin' = any (m.roles)) then
    return 'last-admin';
  end if;
  if p_user_id = v_caller then
    return 'self';
  end if;
  update public.company_members m set locked_at = now(), locked_by = v_caller
   where m.company_id = v_company and m.user_id = p_user_id;
  return 'ok';
end $$;

create function app.member_unlock(p_user_id uuid)
  returns text
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
  v_row     public.company_members;
begin
  if v_company is null then
    return 'forbidden';
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('unlockMember') is distinct from 'company' then
    return 'forbidden';
  end if;
  select * into v_row from public.company_members m
   where m.company_id = v_company and m.user_id = p_user_id for update;
  if not found then
    return 'not-member';
  end if;
  if v_row.locked_at is null then
    return 'not-locked';
  end if;
  update public.company_members m set locked_at = null, locked_by = null
   where m.company_id = v_company and m.user_id = p_user_id;
  return 'ok';
end $$;

-- 7. Lần bàn giao và từng dòng của nó. Chỉ đọc và ghi qua các hàm hẹp ở mục 8; vai API không có quyền trên hai bảng.
create table member_handovers (
  id                uuid primary key default gen_random_uuid(),
  company_id        uuid not null references companies (id),
  from_user         uuid not null,
  listings_to       uuid,
  contacts_to       uuid,
  listings_count    integer not null check (listings_count >= 0),
  contacts_count    integer not null check (contacts_count >= 0),
  by_user           uuid not null,
  at                timestamptz not null default now(),
  undone_by         uuid,
  undone_at         timestamptz,
  restored_listings integer check (restored_listings >= 0),
  restored_contacts integer check (restored_contacts >= 0),
  kept              integer check (kept >= 0),
  constraint member_handovers_id_company unique (id, company_id),
  constraint member_handovers_from foreign key (company_id, from_user) references company_members (company_id, user_id),
  constraint member_handovers_listings_to foreign key (company_id, listings_to)
    references company_members (company_id, user_id),
  constraint member_handovers_contacts_to foreign key (company_id, contacts_to)
    references company_members (company_id, user_id),
  constraint member_handovers_receivers check ((listings_count = 0 or listings_to is not null)
                                               and (contacts_count = 0 or contacts_to is not null)),
  constraint member_handovers_undone check (
    (undone_at is null) = (undone_by is null) and (undone_at is null) = (restored_listings is null)
    and (undone_at is null) = (restored_contacts is null) and (undone_at is null) = (kept is null))
);
create index member_handovers_company_idx on member_handovers (company_id, from_user, at desc);

create table member_handover_items (
  id          bigint generated always as identity primary key,
  company_id  uuid not null references companies (id),
  handover_id uuid not null,
  listing_id  uuid,
  contact_id  uuid,
  -- Kết quả hoàn tác của dòng: trả về người cũ, hay giữ vì người nhận đã đổi sau bàn giao.
  undo_result text check (undo_result in ('restored', 'kept')),
  constraint member_handover_items_one check ((listing_id is null) <> (contact_id is null)),
  constraint member_handover_items_handover foreign key (handover_id, company_id)
    references member_handovers (id, company_id),
  constraint member_handover_items_listing foreign key (listing_id, company_id) references listings (id, company_id),
  constraint member_handover_items_contact foreign key (contact_id, company_id) references contacts (id, company_id)
);
create index member_handover_items_handover_idx on member_handover_items (handover_id);
create index member_handover_items_company_idx on member_handover_items (company_id);

-- Luật theo sàn có cho đủ khuôn của bộ cách ly; vai API không có quyền trên hai bảng nên chỉ hàm hẹp đọc, ghi được.
alter table member_handovers enable row level security;
alter table member_handovers force row level security;
create policy member_handovers_read on member_handovers for select
  using (company_id = app.current_company_id());
create policy member_handovers_insert on member_handovers for insert
  with check (company_id = app.current_company_id());
create policy member_handovers_update on member_handovers for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());
alter table member_handover_items enable row level security;
alter table member_handover_items force row level security;
create policy member_handover_items_read on member_handover_items for select
  using (company_id = app.current_company_id());
create policy member_handover_items_insert on member_handover_items for insert
  with check (company_id = app.current_company_id());
create policy member_handover_items_update on member_handover_items for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());

revoke all on member_handovers, member_handover_items from public;
grant select, insert, update on member_handovers, member_handover_items to quy_hang_identity;
-- Các hàm bàn giao đổi người giữ căn và người phụ trách khách; trigger của contacts (028) vẫn đòi số lần sửa tăng 1 và
-- updateContact cả sàn của người làm.
grant select on listings, contacts to quy_hang_identity;
grant update (list_agent_user_id, list_agent_full_name, version, updated_at) on listings to quy_hang_identity;
grant update (owner_member, version, updated_at, updated_by) on contacts to quy_hang_identity;

-- 8. Bàn giao (handOverMember) và hoàn tác (undoHandover).
--    Người chọn được: thành viên đang làm của sàn; người nhận căn phải là Đầu chủ.
create function app.handover_recipients()
  returns table (user_id uuid, name text, is_list_agent boolean)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company uuid := app.current_company_id();
begin
  if v_company is null or app.allowed('handOverMember') is distinct from 'company' then
    return;
  end if;
  return query
    select m.user_id, m.name, 'ListAgent' = any (m.roles)
      from public.company_members m
     where m.company_id = v_company and m.locked_at is null
     order by m.name, m.user_id;
end $$;

--    Mỗi người đã khoá còn giữ căn hay khách, hoặc có lần bàn giao chưa hoàn tác; kèm lần bàn giao mới nhất chưa hoàn tác.
create function app.handover_list()
  returns table (user_id uuid, name text, listings integer, contacts integer, handover_id uuid,
                 handed_over_at timestamptz, listings_to_name text, contacts_to_name text, undone_at timestamptz)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company uuid := app.current_company_id();
begin
  if v_company is null or app.allowed('handOverMember') is distinct from 'company' then
    return;
  end if;
  return query
    select * from (
      select m.user_id, m.name,
             (select count(*)::integer from public.listings l
               where l.company_id = v_company and l.list_agent_user_id = m.user_id) as listings,
             (select count(*)::integer from public.contacts c
               where c.company_id = v_company and c.owner_member = m.user_id and c.removed_at is null
                 and c.merged_into is null) as contacts,
             h.id as handover_id, h.at as handed_over_at, lt.name as listings_to_name, ct.name as contacts_to_name,
             h.undone_at
        from public.company_members m
        left join lateral (
          select x.* from public.member_handovers x
           where x.company_id = v_company and x.from_user = m.user_id and x.undone_at is null
           order by x.at desc limit 1) h on true
        left join public.company_members lt on lt.company_id = v_company and lt.user_id = h.listings_to
        left join public.company_members ct on ct.company_id = v_company and ct.user_id = h.contacts_to
       where m.company_id = v_company and m.locked_at is not null) r
     where r.listings > 0 or r.contacts > 0 or r.handover_id is not null
     order by r.name, r.user_id;
end $$;

create function app.member_hand_over(p_from uuid, p_listings_to uuid, p_contacts_to uuid)
  returns table (status text, handover_id uuid, listings integer, contacts integer)
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company  uuid := app.current_company_id();
  v_caller   uuid := identity.session_user_id();
  v_from     public.company_members;
  v_lto      public.company_members;
  v_cto      public.company_members;
  v_listings integer;
  v_contacts integer;
  v_id       uuid;
begin
  if v_company is null then
    return query select 'forbidden'::text, null::uuid, 0, 0;
    return;
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('handOverMember') is distinct from 'company' then
    return query select 'forbidden'::text, null::uuid, 0, 0;
    return;
  end if;
  select * into v_from from public.company_members m
   where m.company_id = v_company and m.user_id = p_from for update;
  if not found then
    return query select 'not-member'::text, null::uuid, 0, 0;
    return;
  end if;
  if v_from.locked_at is null then
    return query select 'not-locked'::text, null::uuid, 0, 0;
    return;
  end if;
  select count(*) into v_listings from public.listings l
   where l.company_id = v_company and l.list_agent_user_id = p_from;
  select count(*) into v_contacts from public.contacts c
   where c.company_id = v_company and c.owner_member = p_from and c.removed_at is null and c.merged_into is null;

  if p_listings_to is not null or v_listings > 0 then
    select * into v_lto from public.company_members m where m.company_id = v_company and m.user_id = p_listings_to;
    if not found then
      return query select (case when p_listings_to is null then 'recipient-not-list-agent' else 'not-member' end),
                          null::uuid, 0, 0;
      return;
    end if;
    if v_lto.locked_at is not null then
      return query select 'recipient-locked'::text, null::uuid, 0, 0;
      return;
    end if;
    if not ('ListAgent' = any (v_lto.roles)) then
      return query select 'recipient-not-list-agent'::text, null::uuid, 0, 0;
      return;
    end if;
  end if;
  if p_contacts_to is not null or v_contacts > 0 then
    select * into v_cto from public.company_members m where m.company_id = v_company and m.user_id = p_contacts_to;
    if not found then
      return query select 'not-member'::text, null::uuid, 0, 0;
      return;
    end if;
    if v_cto.locked_at is not null then
      return query select 'recipient-locked'::text, null::uuid, 0, 0;
      return;
    end if;
  end if;

  insert into public.member_handovers (company_id, from_user, listings_to, contacts_to, listings_count, contacts_count,
                                       by_user)
  values (v_company, p_from, case when v_listings > 0 then p_listings_to end,
          case when v_contacts > 0 then p_contacts_to end, v_listings, v_contacts, v_caller)
  returning id into v_id;

  with moved as (
    update public.listings l
       set list_agent_user_id = v_lto.user_id, list_agent_full_name = v_lto.name, version = l.version + 1,
           updated_at = now()
     where l.company_id = v_company and l.list_agent_user_id = p_from
    returning l.id)
  insert into public.member_handover_items (company_id, handover_id, listing_id)
  select v_company, v_id, moved.id from moved;

  with moved as (
    update public.contacts c
       set owner_member = v_cto.user_id, version = c.version + 1
     where c.company_id = v_company and c.owner_member = p_from and c.removed_at is null and c.merged_into is null
    returning c.id)
  insert into public.member_handover_items (company_id, handover_id, contact_id)
  select v_company, v_id, moved.id from moved;

  return query select 'ok'::text, v_id, v_listings, v_contacts;
end $$;

--    Hoàn tác: chỉ dòng mà người giữ hiện vẫn là người nhận trở về người cũ; dòng đã đổi giữ nguyên và được đếm. Gọi lần
--    hai không đổi gì.
create function app.member_hand_over_undo(p_handover uuid)
  returns table (status text, restored_listings integer, restored_contacts integer, kept integer)
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company  uuid := app.current_company_id();
  v_caller   uuid := identity.session_user_id();
  v_h        public.member_handovers;
  v_from     public.company_members;
  v_listings integer;
  v_contacts integer;
  v_total    integer;
begin
  if v_company is null then
    return query select 'forbidden'::text, 0, 0, 0;
    return;
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('undoHandover') is distinct from 'company' then
    return query select 'forbidden'::text, 0, 0, 0;
    return;
  end if;
  select * into v_h from public.member_handovers h where h.id = p_handover and h.company_id = v_company for update;
  if not found then
    return query select 'not-handed-over'::text, 0, 0, 0;
    return;
  end if;
  if v_h.undone_at is not null then
    return query select 'ok'::text, 0, 0, 0;
    return;
  end if;
  select * into v_from from public.company_members m where m.company_id = v_company and m.user_id = v_h.from_user;

  with back as (
    update public.listings l
       set list_agent_user_id = v_from.user_id, list_agent_full_name = v_from.name, version = l.version + 1,
           updated_at = now()
      from public.member_handover_items i
     where i.handover_id = v_h.id and i.listing_id = l.id and l.company_id = v_company
       and l.list_agent_user_id = v_h.listings_to
    returning i.id)
  update public.member_handover_items i set undo_result = 'restored' from back where back.id = i.id;
  get diagnostics v_listings = row_count;

  with back as (
    update public.contacts c
       set owner_member = v_from.user_id, version = c.version + 1
      from public.member_handover_items i
     where i.handover_id = v_h.id and i.contact_id = c.id and c.company_id = v_company
       and c.owner_member = v_h.contacts_to and c.removed_at is null and c.merged_into is null
    returning i.id)
  update public.member_handover_items i set undo_result = 'restored' from back where back.id = i.id;
  get diagnostics v_contacts = row_count;

  update public.member_handover_items i set undo_result = 'kept'
   where i.handover_id = v_h.id and i.undo_result is null;
  get diagnostics v_total = row_count;

  update public.member_handovers h
     set undone_at = now(), undone_by = v_caller, restored_listings = v_listings, restored_contacts = v_contacts,
         kept = v_total
   where h.id = v_h.id;
  return query select 'ok'::text, v_listings, v_contacts, v_total;
end $$;

-- 9. Nhật ký quản trị (032): bốn loại mới. Khoá và mở khoá mang người bị khoá; bàn giao và hoàn tác mang thêm lần bàn
--    giao, hai người nhận (chỉ bàn giao) và số căn, số khách (bàn giao: đã chuyển; hoàn tác: đã trả về).
alter table admin_events
  add column handover_id    uuid,
  add column listings_to    uuid,
  add column contacts_to    uuid,
  add column listings_count integer check (listings_count >= 0),
  add column contacts_count integer check (contacts_count >= 0),
  drop constraint admin_events_kind_check,
  add constraint admin_events_kind_check check (kind in ('member-invited', 'member-roles', 'config', 'phone-reveal',
                                                         'member-locked', 'member-unlocked', 'handover',
                                                         'handover-undone')),
  drop constraint admin_events_member,
  add constraint admin_events_member check (
    (kind in ('member-invited', 'member-roles', 'member-locked', 'member-unlocked', 'handover', 'handover-undone'))
      = (subject_user is not null)
    and (kind in ('member-invited', 'member-roles')) = (roles_after is not null)
    and (kind = 'member-roles') = (roles_before is not null)),
  add constraint admin_events_handover check (
    (kind in ('handover', 'handover-undone')) = (handover_id is not null)
    and (kind in ('handover', 'handover-undone')) = (listings_count is not null)
    and (kind in ('handover', 'handover-undone')) = (contacts_count is not null)
    and (kind = 'handover' or (listings_to is null and contacts_to is null)));

create or replace function app.admin_event_record() returns trigger language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_actor uuid;
  v_roles text[];
  v_change text;
  v_item text;
  v_part text;
begin
  if tg_table_name = 'owner_phone_reveals' or tg_table_name = 'contact_phone_reveals' then
    v_actor := new.user_id;
  else
    v_actor := identity.session_user_id();
  end if;
  if v_actor is not null then
    select coalesce(m.roles, '{}') into v_roles
      from public.company_members m where m.company_id = new.company_id and m.user_id = v_actor;
    v_roles := coalesce(v_roles, '{}');
  end if;

  if tg_table_name = 'company_members' then
    if tg_op = 'INSERT' then
      insert into public.admin_events (company_id, actor, actor_roles, kind, subject_user, roles_after)
      values (new.company_id, v_actor, v_roles, 'member-invited', new.user_id, new.roles);
      return null;
    end if;
    if not (old.roles @> new.roles and old.roles <@ new.roles) then
      insert into public.admin_events (company_id, actor, actor_roles, kind, subject_user, roles_before, roles_after)
      values (new.company_id, v_actor, v_roles, 'member-roles', new.user_id, old.roles, new.roles);
    end if;
    if old.locked_at is null and new.locked_at is not null then
      insert into public.admin_events (company_id, actor, actor_roles, kind, subject_user)
      values (new.company_id, v_actor, v_roles, 'member-locked', new.user_id);
    elsif old.locked_at is not null and new.locked_at is null then
      insert into public.admin_events (company_id, actor, actor_roles, kind, subject_user)
      values (new.company_id, v_actor, v_roles, 'member-unlocked', new.user_id);
    end if;
    return null;
  end if;

  if tg_table_name = 'member_handovers' then
    if tg_op = 'INSERT' then
      insert into public.admin_events (company_id, actor, actor_roles, kind, subject_user, handover_id, listings_to,
                                       contacts_to, listings_count, contacts_count)
      values (new.company_id, v_actor, v_roles, 'handover', new.from_user, new.id, new.listings_to, new.contacts_to,
              new.listings_count, new.contacts_count);
    elsif old.undone_at is null and new.undone_at is not null then
      insert into public.admin_events (company_id, actor, actor_roles, kind, subject_user, handover_id,
                                       listings_count, contacts_count)
      values (new.company_id, v_actor, v_roles, 'handover-undone', new.from_user, new.id, new.restored_listings,
              new.restored_contacts);
    end if;
    return null;
  end if;

  if tg_table_name = 'owner_phone_reveals' then
    insert into public.admin_events (company_id, at, actor, actor_roles, kind, reveal_from, listing_id)
    values (new.company_id, new.revealed_at, v_actor, v_roles, 'phone-reveal', 'unit-record', new.listing_id);
    return null;
  end if;
  if tg_table_name = 'contact_phone_reveals' then
    insert into public.admin_events (company_id, at, actor, actor_roles, kind, reveal_from, contact_id)
    values (new.company_id, new.revealed_at, v_actor, v_roles, 'phone-reveal', 'contacts', new.contact_id);
    return null;
  end if;

  if tg_table_name = 'company_fee_schedule_versions' then
    -- Lần Lưu đầu của một sàn ghi hai bản (mức trước đó, rồi mức mới) trong cùng giao dịch: một việc, một dòng.
    if new.valid_from is null or exists (
         select from public.admin_events e
          where e.company_id = new.company_id and e.part = 'fees' and e.at = now()) then
      return null;
    end if;
    v_part := 'fees';
    v_change := 'set';
    v_item := to_char(new.valid_from at time zone 'Asia/Ho_Chi_Minh', 'YYYY-MM-DD');
  else
    if tg_op = 'UPDATE' and old is not distinct from new then
      return null;
    end if;
    v_part := case tg_table_name
                when 'company_labels' then 'labels'
                when 'company_fields' then 'fields'
                when 'company_value_aliases' then 'aliases'
                when 'company_import_templates' then 'templates'
              end;
    v_item := case tg_table_name
                when 'company_labels' then (to_jsonb(new) ->> 'concept')
                when 'company_fields' then (to_jsonb(new) ->> 'code')
                when 'company_value_aliases' then (to_jsonb(new) ->> 'field')
                when 'company_import_templates' then (to_jsonb(new) ->> 'id')
              end;
    v_change := case
                  when tg_op = 'INSERT' then 'add'
                  when (to_jsonb(old) ->> 'retired_at') is null and (to_jsonb(new) ->> 'retired_at') is not null
                    then 'retire'
                  else 'edit'
                end;
  end if;
  insert into public.admin_events (company_id, actor, actor_roles, kind, part, change, item)
  values (new.company_id, v_actor, v_roles, 'config', v_part, v_change, v_item);
  return null;
end $f$;

drop trigger company_members_admin_event on company_members;
create trigger company_members_admin_event after insert or update of roles, locked_at on company_members
  for each row execute function app.admin_event_record();
create trigger member_handovers_admin_event after insert or update of undone_at on member_handovers
  for each row execute function app.admin_event_record();

-- 10. Bốn ô của bảng quyền (sinh từ ontology/actions.yaml): khoá, mở khoá cho Quản trị sàn; bàn giao, hoàn tác cho
--     Trưởng nhóm, cả sàn.
insert into app.permissions (action, role, scope) values
  ('lockMember', 'CompanyAdmin', 'company'),
  ('unlockMember', 'CompanyAdmin', 'company'),
  ('handOverMember', 'TeamLead', 'company'),
  ('undoHandover', 'TeamLead', 'company')
on conflict do nothing;

-- 11. Chủ và quyền gọi của các hàm hẹp: vai danh tính làm chủ, chỉ vai API được gọi.
grant create on schema app to quy_hang_identity;
alter function app.member_list() owner to quy_hang_identity;
alter function app.member_lock(uuid) owner to quy_hang_identity;
alter function app.member_unlock(uuid) owner to quy_hang_identity;
alter function app.handover_recipients() owner to quy_hang_identity;
alter function app.handover_list() owner to quy_hang_identity;
alter function app.member_hand_over(uuid, uuid, uuid) owner to quy_hang_identity;
alter function app.member_hand_over_undo(uuid) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.member_list(), app.member_lock(uuid), app.member_unlock(uuid), app.handover_recipients(),
  app.handover_list(), app.member_hand_over(uuid, uuid, uuid), app.member_hand_over_undo(uuid) from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.member_list(), app.member_lock(uuid), app.member_unlock(uuid), '
                     'app.handover_recipients(), app.handover_list(), app.member_hand_over(uuid, uuid, uuid), '
                     'app.member_hand_over_undo(uuid) from %I', r);
      execute format('revoke all on member_handovers, member_handover_items from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.member_list(), app.member_lock(uuid), app.member_unlock(uuid),
  app.handover_recipients(), app.handover_list(), app.member_hand_over(uuid, uuid, uuid),
  app.member_hand_over_undo(uuid) to quy_hang_app;
