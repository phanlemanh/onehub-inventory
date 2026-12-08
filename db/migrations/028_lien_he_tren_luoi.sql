-- 028_lien_he_tren_luoi.sql · Liên hệ trên Lưới (hàng 13a, hồ sơ lien-he-tren-luoi; _acceptance/lien-he-tren-luoi/design.md §2;
-- số migration do giám sát cấp, G-0712-5). Liên hệ của sàn thành một danh sách có vòng đời: người phụ trách, email, nguồn
-- liên hệ, ghi chú, lần sửa đánh số, gỡ giữ dòng, gộp trỏ liên hệ giữ lại. Không sửa 022.
-- Chủ kho duyệt ở Cổng Phạm vi 07/12 (lien-he-tren-luoi#d-20261207T063929Z-32): Hỏi-1 lối D — vai API thôi đọc thẳng số;
-- số đủ chỉ qua hàm đặc quyền thứ 13 app.contact_phones. Hỏi-2 lối R1 kèm chốt — người sửa được liên hệ và người xem được
-- số chủ nhà của căn gắn liên hệ ấy thấy số; liên hệ đang là chủ nhà căn mà người phụ trách không được xem số chủ nhà thì
-- người ấy thôi thấy, thôi sửa số và tên. Hỏi-4 lối C — chặn gỡ liên hệ đang là chủ nhà (ở cửa ghi).
-- Ô quyền: Hỏi-6 của hàng 9e, chép từ ontology/actions.yaml.
-- Hàm đặc quyền thứ 14 app.contact_members (mã người và tên của thành viên cùng sàn, cho người xem liên hệ): giám sát cho
-- tạm (G-0712-17, lien-he-tren-luoi#d-20261207T072248Z-38), chủ kho phê ở Cổng Bằng chứng; không phê thì một migration bỏ hàm.

-- 1. Cột mới. owner_member là người phụ trách (RESO OwnerMemberKey): dòng cũ của hàng 13 lấy người tạo.
alter table contacts
  add column version      integer not null default 1 check (version >= 1),
  add column updated_at   timestamptz,
  add column updated_by   uuid,
  add column removed_at   timestamptz,
  add column removed_by   uuid,
  add column merged_into  uuid,
  add column phone_tail   text generated always as (right(phone_key, 3)) stored,
  add column phone_count  integer generated always as (cardinality(string_to_array(phones, ', '))) stored,
  add column owner_member uuid,
  add column email        text check (email is null or char_length(email) between 1 and 254),
  add column lead_source  text
                            check (lead_source is null
                                   or lead_source in ('Referral', 'SocialZalo', 'SocialFacebook', 'Portal', 'Canvass', 'Other')),
  add column notes        text check (notes is null or char_length(notes) between 1 and 1000);
update contacts set owner_member = created_by where owner_member is null;
alter table contacts
  alter column owner_member set not null,
  add constraint contacts_removed_with_whom check ((removed_at is null) = (removed_by is null)),
  add constraint contacts_updated_with_whom check ((updated_at is null) = (updated_by is null)),
  add constraint contacts_merged_is_removed check (merged_into is null or removed_at is not null),
  add constraint contacts_merged_not_self check (merged_into is distinct from id),
  add constraint contacts_merged_into foreign key (merged_into, company_id) references contacts (id, company_id),
  add constraint contacts_owner_member foreign key (company_id, owner_member) references company_members (company_id, user_id);
create index contacts_merged_into_idx on contacts (merged_into) where merged_into is not null;

-- 2. Một số một liên hệ đang dùng: số của liên hệ đã gỡ ghi lại được thành liên hệ mới.
alter table contacts drop constraint contacts_one_number_one_contact;
create unique index contacts_one_number_one_contact on contacts (company_id, phone_key) where removed_at is null;

-- 3. Người phụ trách mặc định là người thêm (ghi chủ nhà ở hồ sơ căn không gửi cột này).
create function app.contact_owner_member_default() returns trigger language plpgsql as $f$
begin
  if new.owner_member is null then
    new.owner_member := new.created_by;
  end if;
  return new;
end $f$;
revoke all on function app.contact_owner_member_default() from public;
create trigger contact_owner_member_default before insert on contacts
  for each row execute function app.contact_owner_member_default();

-- 4. Hàm đặc quyền thứ 13: các số của một liên hệ đang dùng ở sàn của phiên, hay mảng rỗng. Trả số khi người gọi được xem
--    số chủ nhà của một căn đang gắn liên hệ ấy (luật của hàng 13: cả sàn, hay căn mình giữ), khi được sửa liên hệ cả sàn,
--    hay khi là người phụ trách được sửa liên hệ của mình mà liên hệ không đang là chủ nhà căn nào (chốt của Hỏi-2).
--    Chủ là vai danh tính như mười hai hàm trước; vai ấy chỉ đọc các cột cần cho phép so.
create function app.contact_phones(contact uuid) returns text[]
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_view    text := app.allowed('viewOwnerPhone');
  v_update  text := app.allowed('updateContact');
  c record;
begin
  if v_company is null or v_user is null then
    return '{}';
  end if;
  select x.owner_member, x.phones into c
    from public.contacts x
   where x.id = contact and x.company_id = v_company and x.removed_at is null;
  if not found then
    return '{}';
  end if;
  if v_view is not null and exists (
       select from public.listing_owners o
         join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
        where o.contact_id = contact and o.company_id = v_company and o.removed_at is null
          and (v_view = 'company' or l.list_agent_user_id = v_user)) then
    return string_to_array(c.phones, ', ');
  end if;
  if v_update = 'company' then
    return string_to_array(c.phones, ', ');
  end if;
  if v_update = 'own' and c.owner_member = v_user
     and not exists (select from public.listing_owners o
                      where o.contact_id = contact and o.company_id = v_company and o.removed_at is null) then
    return string_to_array(c.phones, ', ');
  end if;
  return '{}';
end $$;

-- 5. Hàm của hàng 13 tìm trong mọi số của liên hệ đang dùng; số của liên hệ đã bị gộp trả liên hệ giữ lại. Nay cũng trả
--    lời lệnh tra một người bằng số đủ của màn Liên hệ (AC-11): người được xem liên hệ hay được ghi chủ nhà; chỉ mã.
create or replace function app.contact_for_phone(phone text) returns uuid
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
  v_id uuid;
begin
  if v_company is null
     or (app.allowed('addListingOwner') is null and app.allowed('viewContacts') is null) then
    raise exception 'contact_for_phone: addListingOwner does not allow this' using errcode = '42501';
  end if;
  select c.id into v_id
    from public.contacts c
   where c.company_id = v_company and c.removed_at is null and phone = any (string_to_array(c.phones, ', '))
   limit 1;
  if v_id is null then
    select m.id into v_id
      from public.contacts c
      join public.contacts m on m.id = c.merged_into and m.company_id = c.company_id
     where c.company_id = v_company and c.merged_into is not null and m.removed_at is null
       and phone = any (string_to_array(c.phones, ', '))
     limit 1;
  end if;
  return v_id;
end $$;

grant select (id, company_id, phones, owner_member, removed_at, merged_into) on contacts to quy_hang_identity;
grant select (contact_id, listing_id, company_id, removed_at) on listing_owners to quy_hang_identity;
grant select (id, company_id, list_agent_user_id) on listings to quy_hang_identity;
-- Ngoài siêu vai, Postgres 16+ chỉ cho đổi chủ hàm khi vai mới có quyền CREATE trên schema (quyết định 0052, như 022).
grant create on schema app to quy_hang_identity;
alter function app.contact_phones(uuid) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.contact_phones(uuid) from public;
grant execute on function app.contact_phones(uuid) to quy_hang_app;

-- 5b. Tên thành viên cho màn Liên hệ: cột Người phụ trách, người tạo, người vừa sửa, và ô chọn người phụ trách của Trưởng
--     nhóm. Bảng thành viên chỉ cho đọc dòng của chính mình trừ khi listMembers; hàm này trả đúng mã người và tên của
--     thành viên CÙNG sàn (sàn lấy từ phiên, không nhận tham số), cho người có viewContacts; không vai, email hay số.
--     Cùng khuôn app.import_list_agents (hàng nhập Excel).
create function app.contact_members()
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
     where m.company_id = v_company
     order by m.name, m.user_id;
end $$;
grant create on schema app to quy_hang_identity;
alter function app.contact_members() owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.contact_members() from public;
grant execute on function app.contact_members() to quy_hang_app;

-- 6. Mỗi lần sửa: không đổi mã, sàn, người tạo, lúc tạo; liên hệ đã gỡ không đổi nữa; số lần sửa tăng đúng 1; ghi người và
--    lúc sửa. Loại thay đổi quyết thao tác của bảng quyền: gộp (merged_into) theo mergeContacts, gỡ theo removeContact, sửa
--    theo updateContact («của mình» = người phụ trách). Đổi người phụ trách chỉ khi updateContact cả sàn; đổi tên hay số
--    chỉ khi được sửa cả sàn hay app.contact_phones cho người ấy thấy số (chốt của Hỏi-2). Luật theo dòng không thấy giá
--    trị cũ nên luật này đứng ở trigger. Chạy bằng quyền người gọi.
create function app.contact_change_guard() returns trigger language plpgsql as $f$
declare
  v_user   text := coalesce(current_setting('app.user_id', true), '');
  v_update text := coalesce(app.allowed('updateContact'), '');
  v_remove text := coalesce(app.allowed('removeContact'), '');
  v_merge  text := coalesce(app.allowed('mergeContacts'), '');
begin
  if (new.id, new.company_id, new.created_by, new.created_at) is distinct from
     (old.id, old.company_id, old.created_by, old.created_at) then
    raise exception 'contacts: id, company, creator and creation time never change' using errcode = '42501';
  end if;
  if old.removed_at is not null then
    raise exception 'contacts: a removed contact does not change' using errcode = '42501';
  end if;
  if new.version <> old.version + 1 then
    raise exception 'contacts: version must grow by one' using errcode = '40001';
  end if;
  new.updated_at := now();
  new.updated_by := nullif(v_user, '')::uuid;
  if new.merged_into is not null then
    if v_merge <> 'company' then
      raise exception 'contacts: mergeContacts does not allow this' using errcode = '42501';
    end if;
  elsif new.removed_at is not null then
    if not (v_remove = 'company' or (v_remove = 'own' and (old.owner_member)::text = v_user)) then
      raise exception 'contacts: removeContact does not allow this' using errcode = '42501';
    end if;
  else
    if not (v_update = 'company' or (v_update = 'own' and (old.owner_member)::text = v_user)
            or v_merge = 'company') then
      raise exception 'contacts: updateContact does not allow this' using errcode = '42501';
    end if;
    if new.owner_member is distinct from old.owner_member and v_update <> 'company' then
      raise exception 'contacts: only a company-wide updateContact hands a contact over' using errcode = '42501';
    end if;
    if (new.full_name, new.phones) is distinct from (old.full_name, old.phones)
       and v_update <> 'company' and v_merge <> 'company'
       and cardinality(app.contact_phones(old.id)) = 0 then
      raise exception 'contacts: this person may not change the name or numbers' using errcode = '42501';
    end if;
  end if;
  return new;
end $f$;
revoke all on function app.contact_change_guard() from public;
create trigger contact_change_guard before update on contacts
  for each row execute function app.contact_change_guard();

-- 7. Dấu mở số trên màn Liên hệ (Hỏi-2, lối R1): ai, liên hệ nào, lúc nào. Không cột nào giữ số hay tên.
create table contact_phone_reveals (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references companies (id),
  contact_id  uuid not null,
  user_id     uuid not null,
  revealed_at timestamptz not null default now(),
  constraint contact_phone_reveals_contact foreign key (contact_id, company_id) references contacts (id, company_id)
);
create index contact_phone_reveals_company_idx on contact_phone_reveals (company_id);
create index contact_phone_reveals_contact_idx on contact_phone_reveals (contact_id);

-- 8. Luật theo sàn và luật thu hẹp theo bảng quyền.
alter table contact_phone_reveals enable row level security;
alter table contact_phone_reveals force row level security;
-- Luật đọc theo sàn có cho đủ khuôn của bộ cách ly; vai API không có quyền SELECT trên bảng nên không ai đọc được.
create policy contact_phone_reveals_read on contact_phone_reveals for select
  using (company_id = app.current_company_id());
create policy contact_phone_reveals_insert on contact_phone_reveals for insert
  with check (company_id = app.current_company_id());
create policy contact_phone_reveals_insert_by_permission on contact_phone_reveals as restrictive for insert
  with check ((user_id)::text = current_setting('app.user_id', true)
              and cardinality(app.contact_phones(contact_id)) > 0);

create policy contacts_update on contacts for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());
--    Đọc: người được xem liên hệ (viewContacts), hay luật của hàng 13 (liên hệ gắn một lần chào mà người đọc được chủ nhà).
drop policy contacts_read_by_permission on contacts;
create policy contacts_read_by_permission on contacts as restrictive for select
  using (app.allowed('viewContacts') is not null
         or (app.allowed('viewOwnerPhone') is not null
             and exists (select from listing_owners o where o.contact_id = contacts.id and o.removed_at is null)));
--    Thêm: người được thêm liên hệ hay ghi chủ nhà; người thêm và người phụ trách là người của phiên.
drop policy contacts_insert_by_permission on contacts;
create policy contacts_insert_by_permission on contacts as restrictive for insert
  with check ((created_by)::text = current_setting('app.user_id', true)
              and (owner_member)::text = current_setting('app.user_id', true)
              and (app.allowed('createContact') is not null or app.allowed('addListingOwner') is not null));
--    Sửa, gỡ, gộp: chỉ liên hệ chưa gỡ, người được một trong ba thao tác; người sửa là người của phiên. Trigger ở mục 6
--    quyết thao tác nào và «của mình».
create policy contacts_update_by_permission on contacts as restrictive for update
  using (removed_at is null
         and (app.allowed('updateContact') is not null or app.allowed('removeContact') is not null
              or app.allowed('mergeContacts') is not null))
  with check ((updated_by)::text = current_setting('app.user_id', true)
              and (removed_at is null or (removed_by)::text = current_setting('app.user_id', true)));

-- 9. Vai API: đọc liên hệ trừ hai cột số (số đủ chỉ qua app.contact_phones), thêm và sửa (không xoá); chỉ thêm dấu mở số.
revoke all on contacts, contact_phone_reveals from public;
revoke select on contacts from quy_hang_app;
grant select (id, company_id, full_name, contact_types, created_by, created_at, version, updated_at, updated_by, removed_at,
              removed_by, merged_into, phone_tail, phone_count, owner_member, email, lead_source, notes) on contacts to quy_hang_app;
-- Sửa cả bảng: trigger ở mục 6 chặn mã, sàn, người tạo, lúc tạo; phone_tail là cột sinh.
grant update on contacts to quy_hang_app;
grant insert on contact_phone_reveals to quy_hang_app;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.contact_phones(uuid) from %I', r);
      execute format('revoke all on function app.contact_members() from %I', r);
      execute format('revoke all on function app.contact_owner_member_default() from %I', r);
      execute format('revoke all on function app.contact_change_guard() from %I', r);
      execute format('revoke all on contacts, contact_phone_reveals from %I', r);
    end if;
  end loop;
end $$;

-- 10. Bảng quyền (hàng 9a): năm thao tác liên hệ, ô Hỏi-6 của hàng 9e chép từ ontology/actions.yaml.
insert into app.permissions (action, role, scope) values
  ('viewContacts', 'ListAgent', 'company'),
  ('viewContacts', 'BuyerAgent', 'company'),
  ('viewContacts', 'TeamLead', 'company'),
  ('createContact', 'ListAgent', 'company'),
  ('createContact', 'BuyerAgent', 'company'),
  ('createContact', 'TeamLead', 'company'),
  ('updateContact', 'ListAgent', 'own'),
  ('updateContact', 'BuyerAgent', 'own'),
  ('updateContact', 'TeamLead', 'company'),
  ('removeContact', 'ListAgent', 'own'),
  ('removeContact', 'BuyerAgent', 'own'),
  ('removeContact', 'TeamLead', 'company'),
  ('mergeContacts', 'TeamLead', 'company');
