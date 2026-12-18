-- 050_go_thanh_vien.sql · Gỡ một thành viên khỏi sàn (hàng 18c, hồ sơ go-thanh-vien; số do giám sát giữ trước).
-- Quản trị sàn gỡ một người đã khoá, không còn căn chưa xoá hay liên hệ chưa gỡ nào đứng tên: dòng thành viên ở lại
-- (căn, nạp tệp, liên hệ, bàn giao trỏ khoá ngoại tới nó; tên người cũ còn đúng trên lịch sử), mang lúc gỡ và người gỡ.
-- Người đã gỡ luôn đã khoá, nên mọi cửa đã đóng cho người bị khoá từ 038 (sàn của phiên, vai, đăng nhập, phiên, danh sách
-- chọn người) đóng sẵn cho họ. Mục mới: hàm gỡ; mở khoá, khoá, đổi vai trả «không phải thành viên»; hoàn tác bàn giao từ
-- người đã gỡ bị từ chối; màn Thành viên và màn Bàn giao bỏ người đã gỡ; mời lại cùng email làm sống lại dòng ấy; một chốt
-- ở cơ sở dữ liệu từ chối gán căn hay khách cho người đã gỡ, ở mọi cửa ghi; một loại mới của nhật ký quản trị; một ô của
-- bảng quyền. Không bảng mới (SP-1: hàm mới chỉ chạm sàn của phiên).

-- 1. Dấu gỡ trên dòng thành viên. Như locked_by, không khoá ngoài tới người gỡ: dòng còn lại khi người ấy rời sàn.
--    Gỡ chỉ sau khoá, và mời lại xoá cả hai dấu một lượt: dòng đã gỡ luôn còn dấu khoá.
alter table company_members
  add column removed_at timestamptz,
  add column removed_by uuid,
  add constraint company_members_removed check ((removed_at is null) = (removed_by is null)),
  add constraint company_members_removed_locked check (removed_at is null or locked_at is not null);

-- 2. Gỡ (removeMember). Khuôn của app.member_lock (039): hỏi quyền trước khi giữ khoá của sàn và hỏi lại sau khi giữ.
--    Đếm căn chưa xoá và liên hệ chưa gỡ, đúng như bàn giao (048) đếm, để người bàn giao xong luôn gỡ được.
create function app.member_remove(p_user_id uuid)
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
  if app.allowed('removeMember') is distinct from 'company' then
    return 'forbidden';
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('removeMember') is distinct from 'company' then
    return 'forbidden';
  end if;
  select * into v_row from public.company_members m
   where m.company_id = v_company and m.user_id = p_user_id for update;
  if not found or v_row.removed_at is not null then
    return 'not-member';
  end if;
  if p_user_id = v_caller then
    return 'self';
  end if;
  if v_row.locked_at is null then
    return 'not-locked';
  end if;
  if exists (select from public.listings l
              where l.company_id = v_company and l.list_agent_user_id = p_user_id and l.removed_at is null)
     or exists (select from public.contacts c
                 where c.company_id = v_company and c.owner_member = p_user_id and c.removed_at is null
                   and c.merged_into is null) then
    return 'still-holds';
  end if;
  update public.company_members m set removed_at = now(), removed_by = v_caller
   where m.company_id = v_company and m.user_id = p_user_id;
  return 'ok';
end $$;

-- 3. Khoá, mở khoá, đổi vai (039): người đã gỡ không còn là thành viên. Mở khoá không đưa người đã gỡ về; đường về là
--    mời lại. Thân hàm chép nguyên từ 039 ngoài điều kiện ấy.
create or replace function app.member_lock(p_user_id uuid)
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
  if app.allowed('lockMember') is distinct from 'company' then
    return 'forbidden';
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('lockMember') is distinct from 'company' then
    return 'forbidden';
  end if;
  select * into v_row from public.company_members m
   where m.company_id = v_company and m.user_id = p_user_id for update;
  if not found or v_row.removed_at is not null then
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

create or replace function app.member_unlock(p_user_id uuid)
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
  if app.allowed('unlockMember') is distinct from 'company' then
    return 'forbidden';
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('unlockMember') is distinct from 'company' then
    return 'forbidden';
  end if;
  select * into v_row from public.company_members m
   where m.company_id = v_company and m.user_id = p_user_id for update;
  if not found or v_row.removed_at is not null then
    return 'not-member';
  end if;
  if v_row.locked_at is null then
    return 'not-locked';
  end if;
  update public.company_members m set locked_at = null, locked_by = null
   where m.company_id = v_company and m.user_id = p_user_id;
  return 'ok';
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
  if app.allowed('changeMemberRoles') is distinct from 'company' then
    return 'forbidden';
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('changeMemberRoles') is distinct from 'company' then
    return 'forbidden';
  end if;
  select * into v_row from public.company_members m
   where m.company_id = v_company and m.user_id = p_user_id for update;
  if not found or v_row.removed_at is not null then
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

-- 4. Màn Thành viên (038) không trả người đã gỡ (Hỏi-2): dấu vết ở Nhật ký quản trị và trên lịch sử căn.
create or replace function app.member_list()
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
     where m.company_id = v_company and m.removed_at is null
     order by m.invited_at desc nulls last, m.name, m.user_id;
end $$;

-- 5. Mời (006): email của người đã gỡ ở sàn này làm sống lại dòng ấy (Hỏi-3) — vai và tên theo lời mời mới, hai dấu
--    khoá và gỡ về trống, người mời và lúc mời mới. Cùng một người với lịch sử cũ. Căn và khách đã bàn giao không tự về.
--    Người đang trong sàn, kể cả đang khoá, vẫn là «đã là thành viên».
create or replace function app.member_invite(p_email text, p_name text, p_roles text[])
  returns table (status text, user_id uuid)
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
  v_caller  uuid := identity.session_user_id();
  v_email   text := lower(btrim(p_email));
  v_user    uuid;
  v_row     public.company_members;
begin
  if app.allowed('inviteMember') is distinct from 'company' then
    return query select 'forbidden'::text, null::uuid;
    return;
  end if;
  perform pg_advisory_xact_lock(hashtext('dang-nhap:' || v_email));
  select u.id into v_user from identity.users u where u.email = v_email;
  if v_user is not null then
    select * into v_row from public.company_members m
     where m.company_id = v_company and m.user_id = v_user for update;
    if found and v_row.removed_at is null then
      return query select 'already-member'::text, null::uuid;
      return;
    end if;
    if found then
      update public.company_members m
         set name = btrim(p_name), roles = identity.canonical_roles(p_roles), invited_by = v_caller,
             invited_at = now(), locked_at = null, locked_by = null, removed_at = null, removed_by = null
       where m.company_id = v_company and m.user_id = v_user;
      return query select 'ok'::text, v_user;
      return;
    end if;
  end if;
  if v_user is null then
    insert into identity.users (email, name) values (v_email, btrim(p_name)) returning id into v_user;
  end if;
  insert into public.company_members (company_id, user_id, name, roles, invited_by, invited_at)
  values (v_company, v_user, btrim(p_name), identity.canonical_roles(p_roles), v_caller, now());
  return query select 'ok'::text, v_user;
end $$;

-- 6. Màn Bàn giao (048) bỏ người đã gỡ, và hoàn tác một lần bàn giao từ người đã gỡ bị từ chối: hoàn tác sẽ đưa căn về
--    người không còn trong sàn. Thân hai hàm chép nguyên từ 048 ngoài điều kiện ấy.
create or replace function app.handover_list()
  returns table (user_id uuid, name text, listings integer, contacts integer, handover_id uuid,
                 handed_over_at timestamptz, listings_to_name text, contacts_to_name text, undone_at timestamptz)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company uuid := app.current_company_id();
begin
  if v_company is null or app.allowed('listHandovers') is distinct from 'company' then
    return;
  end if;
  return query
    select * from (
      select m.user_id, m.name,
             (select count(*)::integer from public.listings l
               where l.company_id = v_company and l.list_agent_user_id = m.user_id
                 and l.removed_at is null) as listings,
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
       where m.company_id = v_company and m.locked_at is not null and m.removed_at is null) r
     where r.listings > 0 or r.contacts > 0 or r.handover_id is not null
     order by r.name, r.user_id;
end $$;

create or replace function app.member_hand_over_undo(p_handover uuid)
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
  if app.allowed('undoHandover') is distinct from 'company' then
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
  if v_from.removed_at is not null then
    return query select 'removed'::text, 0, 0, 0;
    return;
  end if;

  with back as (
    update public.listings l
       set list_agent_user_id = v_from.user_id, list_agent_full_name = v_from.name, version = l.version + 1,
           updated_at = now()
      from public.member_handover_items i
     where i.handover_id = v_h.id and i.listing_id = l.id and l.company_id = v_company
       and l.list_agent_user_id = v_h.listings_to and l.removed_at is null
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

-- 7. Chốt ở cửa ghi: người giữ căn và người phụ trách khách không được là người đã gỡ của sàn ấy. Một trigger trên mỗi
--    bảng, nên mọi cửa — thêm căn, đổi người giữ, nạp tệp ghép theo email, thêm hay sửa người phụ trách, bàn giao — cùng
--    từ chối, không sửa mã của listings hay contacts. Chỉ xét khi giá trị đổi: căn đã xoá và liên hệ đã gỡ của người đã
--    gỡ ở lại với họ. Chạy bằng quyền vai danh tính: luật đọc của company_members chỉ cho người không quản thành viên
--    thấy dòng của chính mình. Từ chối như khoá ngoại (23503): người đã gỡ không còn là người của sàn.
create function app.member_not_removed_guard() returns trigger
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_member uuid;
begin
  if tg_table_name = 'listings' then
    v_member := new.list_agent_user_id;
    if tg_op = 'UPDATE' and new.list_agent_user_id is not distinct from old.list_agent_user_id then
      return new;
    end if;
  else
    v_member := new.owner_member;
    if tg_op = 'UPDATE' and new.owner_member is not distinct from old.owner_member then
      return new;
    end if;
  end if;
  if v_member is not null and exists (
       select from public.company_members m
        where m.company_id = new.company_id and m.user_id = v_member and m.removed_at is not null) then
    raise exception 'member-removed' using errcode = '23503',
      detail = 'Người được gán đã bị gỡ khỏi sàn.';
  end if;
  return new;
end $f$;

create trigger listing_keeper_not_removed before insert or update of list_agent_user_id on listings
  for each row execute function app.member_not_removed_guard();
-- Sau contact_owner_member_default (028), trigger đặt người phụ trách mặc định: Postgres chạy theo thứ tự tên.
create trigger contact_owner_not_removed before insert or update of owner_member on contacts
  for each row execute function app.member_not_removed_guard();

-- 8. Nhật ký quản trị (038): loại mới member-removed mang người bị gỡ. Mời lại một người đã gỡ ghi đúng một dòng
--    member-invited như mọi lần mời, không thêm dòng đổi vai hay mở khoá cho cùng lần cập nhật ấy.
alter table admin_events
  drop constraint admin_events_kind_check,
  add constraint admin_events_kind_check check (kind in ('member-invited', 'member-roles', 'config', 'phone-reveal',
                                                         'member-locked', 'member-unlocked', 'handover',
                                                         'handover-undone', 'member-removed')),
  drop constraint admin_events_member,
  add constraint admin_events_member check (
    (kind in ('member-invited', 'member-roles', 'member-locked', 'member-unlocked', 'handover', 'handover-undone',
              'member-removed'))
      = (subject_user is not null)
    and (kind in ('member-invited', 'member-roles')) = (roles_after is not null)
    and (kind = 'member-roles') = (roles_before is not null));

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
    if old.removed_at is null and new.removed_at is not null then
      insert into public.admin_events (company_id, actor, actor_roles, kind, subject_user)
      values (new.company_id, v_actor, v_roles, 'member-removed', new.user_id);
      return null;
    end if;
    if old.removed_at is not null and new.removed_at is null then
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
create trigger company_members_admin_event after insert or update of roles, locked_at, removed_at on company_members
  for each row execute function app.admin_event_record();

-- 9. Ô của bảng quyền (sinh từ ontology/actions.yaml): gỡ cho Quản trị sàn, cả sàn.
insert into app.permissions (action, role, scope) values ('removeMember', 'CompanyAdmin', 'company')
on conflict do nothing;

-- 10. Chủ và quyền gọi: vai danh tính làm chủ hai hàm mới; chỉ vai API gọi được hàm gỡ. Hàm chốt chỉ chạy qua trigger.
grant create on schema app to quy_hang_identity;
alter function app.member_remove(uuid) owner to quy_hang_identity;
alter function app.member_not_removed_guard() owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.member_remove(uuid), app.member_not_removed_guard() from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.member_remove(uuid), app.member_not_removed_guard() from %I', r);
    end if;
  end loop;
end $$;
grant execute on function app.member_remove(uuid) to quy_hang_app;
