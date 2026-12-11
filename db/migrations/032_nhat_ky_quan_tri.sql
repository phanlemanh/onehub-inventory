-- 032_nhat_ky_quan_tri.sql · Nhật ký quản trị (hàng 19a, hồ sơ bang-quyen-va-nhat-ky; quyết định 0016, 0075): sổ chỉ
-- thêm `admin_events`, mỗi dòng là một việc quản trị của sàn — mời người, đổi vai, đổi cấu hình (nhãn, trường, cách viết
-- giá trị, khuôn nhập, Thuế phí), mở số — kèm người làm, vai lúc làm và mã đối tượng; không cột nào giữ số điện thoại,
-- tên hay chữ người gõ. Chỉ trigger của cơ sở dữ liệu ghi, trong cùng giao dịch với việc được ghi (Hỏi-5): vai API chỉ
-- đọc, theo ô viewAdminLog (Hỏi-2). Hai hàm đặc quyền — hàm ghi và hàm đọc tên người làm — theo lời chủ kho ở Gate 1.5
-- (Hỏi-8, sổ d-20261209T081725Z-38). Có company_id, luật theo dòng ép buộc (SP-1).
create table admin_events (
  id           bigint generated always as identity primary key,
  company_id   uuid not null references companies (id),
  at           timestamptz not null default now(),
  -- Người làm: trống khi phiên không có người (dựng sàn bằng công cụ vận hành); không khoá ngoài, vì dòng còn lại khi
  -- người ấy rời sàn. Vai lúc làm trống cùng người làm.
  actor        uuid,
  actor_roles  text[] check (actor_roles <@ array['ListAgent', 'BuyerAgent', 'TeamLead', 'CompanyAdmin']::text[]),
  kind         text not null check (kind in ('member-invited', 'member-roles', 'config', 'phone-reveal')),
  subject_user uuid,
  roles_before text[] check (roles_before <@ array['ListAgent', 'BuyerAgent', 'TeamLead', 'CompanyAdmin']::text[]),
  roles_after  text[] check (roles_after <@ array['ListAgent', 'BuyerAgent', 'TeamLead', 'CompanyAdmin']::text[]),
  part         text check (part in ('fees', 'labels', 'fields', 'aliases', 'templates')),
  change       text check (change in ('add', 'edit', 'retire', 'set')),
  -- Mã của mục: mã nhãn, mã trường, mã trường của cách viết, mã khuôn, ngày hiệu lực của bảng Thuế phí. Không chữ tự do.
  item         text check (char_length(item) between 1 and 80),
  reveal_from  text check (reveal_from in ('unit-record', 'contacts')),
  listing_id   uuid,
  contact_id   uuid,
  constraint admin_events_actor check ((actor is null) = (actor_roles is null)),
  constraint admin_events_member check (
    (kind in ('member-invited', 'member-roles')) = (subject_user is not null)
    and (kind in ('member-invited', 'member-roles')) = (roles_after is not null)
    and (kind = 'member-roles') = (roles_before is not null)),
  constraint admin_events_config check (
    (kind = 'config') = (part is not null) and (kind = 'config') = (change is not null)
    and (kind = 'config') = (item is not null) and (part is distinct from 'fees' or change = 'set')),
  constraint admin_events_reveal check (
    (kind = 'phone-reveal') = (reveal_from is not null)
    and (kind <> 'phone-reveal' or actor is not null)
    and (reveal_from is distinct from 'unit-record' or (listing_id is not null and contact_id is null))
    and (reveal_from is distinct from 'contacts' or (contact_id is not null and listing_id is null))
    and (kind = 'phone-reveal' or (listing_id is null and contact_id is null)))
);
create index admin_events_company_idx on admin_events (company_id, at desc, id desc);

-- Chép dấu mở số đã có (đúng người, đúng lúc), chép lại không nhân đôi. Chạy bằng quyền chủ bảng, trước khi bật luật theo
-- dòng; không vai nào khác gọi được. Đổi vai và đổi cấu hình trước 032 không có dấu nào để chép (giới hạn đã biết).
create function app.admin_events_copy_reveals() returns integer language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
declare
  n integer;
begin
  with added as (
    insert into public.admin_events (company_id, at, actor, actor_roles, kind, reveal_from, listing_id, contact_id)
    select r.company_id, r.revealed_at, r.user_id, coalesce(m.roles, '{}'), 'phone-reveal', r.reveal_from,
           r.listing_id, r.contact_id
      from (select o.company_id, o.revealed_at, o.user_id, 'unit-record' as reveal_from, o.listing_id,
                   null::uuid as contact_id
              from public.owner_phone_reveals o
            union all
            select c.company_id, c.revealed_at, c.user_id, 'contacts', null, c.contact_id
              from public.contact_phone_reveals c) r
      left join public.company_members m on m.company_id = r.company_id and m.user_id = r.user_id
     where not exists (
       select from public.admin_events e
        where e.company_id = r.company_id and e.kind = 'phone-reveal' and e.actor = r.user_id
          and e.at = r.revealed_at and e.reveal_from = r.reveal_from
          and e.listing_id is not distinct from r.listing_id and e.contact_id is not distinct from r.contact_id)
     order by r.revealed_at
    returning 1)
  select count(*) into n from added;
  return n;
end $f$;
revoke all on function app.admin_events_copy_reveals() from public;
select app.admin_events_copy_reveals();

-- Chỉ thêm: từ chối sửa, xoá, xoá sạch luôn luôn, kể cả chủ bảng (Hỏi-5). Chạy bằng quyền người gọi.
create function app.admin_events_append_only() returns trigger language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
begin
  raise exception 'admin_events_append_only: % is refused', lower(tg_op) using errcode = '42501';
end $f$;
revoke all on function app.admin_events_append_only() from public;
create trigger admin_events_append_only before update or delete on admin_events
  for each row execute function app.admin_events_append_only();
create trigger admin_events_no_truncate before truncate on admin_events
  for each statement execute function app.admin_events_append_only();

-- Luật theo sàn, như mọi bảng của sàn; luật thu hẹp đọc theo ô viewAdminLog. Không luật thêm, sửa hay xoá nào: luật
-- theo dòng ép buộc nên mọi vai không vượt luật (vai API, chủ bảng) đều bị từ chối thêm dòng. Chỉ vai danh tính, chủ hàm
-- ghi, thêm được — vai ấy vượt luật theo dòng (001), và chỉ có quyền thêm dòng.
alter table admin_events enable row level security;
alter table admin_events force row level security;
create policy admin_events_read on admin_events for select
  using (company_id = app.current_company_id());
create policy admin_events_read_by_permission on admin_events as restrictive for select
  using (app.allowed('viewAdminLog') is not null);

revoke all on admin_events from public;
grant select on admin_events to quy_hang_app;
grant select, insert on admin_events to quy_hang_identity;

-- Hàm ghi (Hỏi-8): đường duy nhất thêm dòng. Sàn của dòng lấy từ chính dòng vừa đổi (NEW), không từ biến phiên; người
-- làm là người của phiên, trừ dấu mở số mang sẵn người mở. Chạy bằng quyền vai danh tính: vai ấy chỉ được thêm dòng vào
-- nhật ký và đọc vai của người làm; chủ bảng (vai chạy migration) rộng hơn nhiều.
create function app.admin_event_record() returns trigger language plpgsql security definer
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
    elsif not (old.roles @> new.roles and old.roles <@ new.roles) then
      insert into public.admin_events (company_id, actor, actor_roles, kind, subject_user, roles_before, roles_after)
      values (new.company_id, v_actor, v_roles, 'member-roles', new.user_id, old.roles, new.roles);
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
-- Ngoài siêu vai, Postgres 16+ chỉ cho đổi chủ hàm khi vai mới có quyền CREATE trên schema (quyết định 0052, như 028).
grant create on schema app to quy_hang_identity;
alter function app.admin_event_record() owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.admin_event_record() from public;

create trigger company_members_admin_event after insert or update of roles on company_members
  for each row execute function app.admin_event_record();
create trigger company_labels_admin_event after insert or update on company_labels
  for each row execute function app.admin_event_record();
create trigger company_fields_admin_event after insert or update on company_fields
  for each row execute function app.admin_event_record();
create trigger company_value_aliases_admin_event after insert or update on company_value_aliases
  for each row execute function app.admin_event_record();
create trigger company_import_templates_admin_event after insert or update on company_import_templates
  for each row execute function app.admin_event_record();
create trigger company_fee_schedule_versions_admin_event after insert on company_fee_schedule_versions
  for each row execute function app.admin_event_record();
create trigger owner_phone_reveals_admin_event after insert on owner_phone_reveals
  for each row execute function app.admin_event_record();
create trigger contact_phone_reveals_admin_event after insert on contact_phone_reveals
  for each row execute function app.admin_event_record();

-- Hàm đọc tên (Hỏi-6, Hỏi-8): tên trong danh sách thành viên của sàn đang mở; người đã rời sàn thì tên trong hồ sơ
-- người. Chỉ những người có trong nhật ký của sàn ấy; chỉ mã và tên, không email, không số. Người không có ô viewAdminLog nhận rỗng; mã của người không có trong nhật ký
-- của sàn này (người chỉ thuộc sàn khác) không ra.
create function app.admin_log_people(p_ids uuid[])
  returns table (user_id uuid, name text)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
begin
  if v_company is null or app.allowed('viewAdminLog') is null then
    return;
  end if;
  return query
    select u.id, coalesce(m.name, u.name)
      from identity.users u
      left join public.company_members m on m.company_id = v_company and m.user_id = u.id
     where u.id = any (p_ids)
       and exists (select from public.admin_events e
                    where e.company_id = v_company and (e.actor = u.id or e.subject_user = u.id));
end $f$;
-- Ngoài siêu vai, Postgres 16+ chỉ cho đổi chủ hàm khi vai mới có quyền CREATE trên schema (quyết định 0052, như 028).
grant create on schema app to quy_hang_identity;
alter function app.admin_log_people(uuid[]) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.admin_log_people(uuid[]) from public;
grant execute on function app.admin_log_people(uuid[]) to quy_hang_app;

-- Ô của hai thao tác mới (Hỏi-1, Hỏi-2): chỉ Quản trị sàn, toàn sàn.
insert into app.permissions (action, role, scope) values
  ('viewPermissionTable', 'CompanyAdmin', 'company'),
  ('viewAdminLog', 'CompanyAdmin', 'company');
