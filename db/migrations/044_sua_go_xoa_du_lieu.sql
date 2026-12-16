-- 044_sua_go_xoa_du_lieu.sql · Sửa, gỡ, xoá dữ liệu (hàng 18b, hồ sơ sua-go-xoa-du-lieu; _acceptance/sua-go-xoa-du-lieu/
-- design.md; số migration do giám sát cấp, G 15/12: 18a gộp trước với 038, 039, 042, 043, nên 18b lấy 044). Không sửa 022, 028.
-- Chủ kho duyệt ở Cổng Phạm vi 14/12 (sua-go-xoa-du-lieu#d-20261213T205504Z-37) và duyệt kế hoạch (#d-…-42).
-- Phần liên hệ: xoá tên và số của một người theo yêu cầu của chính người ấy làm rỗng tại chỗ tên, mọi số, email, ghi chú
-- của liên hệ và của mọi liên hệ đã gộp về nó, trong một giao dịch; dòng, mã, loại, nguồn, người phụ trách và mọi dòng trỏ
-- tới nó ở lại, nên lịch sử của căn vẫn đúng (Hỏi-1, Hỏi-8). Chỉ trưởng nhóm xoá (Hỏi-4).
-- Hàm đặc quyền app.erase_contact theo năm điều của giám sát (G 14/12): sàn lấy từ phiên, search_path cố định và tên bảng
-- đủ schema, chỉ vai API gọi được, gọi chéo sàn không đổi gì, một việc hẹp không SQL động. Trigger chỉ cho đặt dấu xoá khi
-- người chạy câu lệnh là chủ hàm, không tin cờ phiên.
-- Phần căn: xoá một căn tạo nhầm giữ dòng, đặt removed_at, removed_by; luật đọc của căn giấu nó khỏi mọi màn, ảnh, lịch
-- sử, chủ nhà ở lại trong bảng (Hỏi-9). Căn đã bán hay đã cho thuê, và căn đã gửi cho khách trong một link, không xoá
-- được (Hỏi-5). Hàm đặc quyền app.remove_listing theo cùng năm điều.

-- 1. Dấu xoá. «Rỗng» là null: dòng đã xoá thì năm cột cá nhân null, dòng chưa xoá thì tên và số không null như trước.
alter table contacts
  add column erased_at          timestamptz,
  add column erased_by          uuid,
  add column erase_requested_on date;
alter table contacts
  alter column full_name drop not null,
  alter column phones drop not null,
  alter column phone_key drop not null,
  add constraint contacts_erased_with_whom
    check ((erased_at is null) = (erased_by is null) and (erased_at is null) = (erase_requested_on is null)),
  add constraint contacts_erased_is_removed check (erased_at is null or removed_at is not null),
  add constraint contacts_erased_empty
    check ((erased_at is null and full_name is not null and phones is not null and phone_key is not null)
           or (erased_at is not null and full_name is null and phones is null and phone_key is null
               and email is null and notes is null));

-- 2. Dấu xoá của căn. Chỉ app.remove_listing đặt nó (người chạy câu lệnh là chủ hàm); căn đã xoá không đổi nữa.
alter table listings
  add column removed_at timestamptz,
  add column removed_by uuid,
  add constraint listings_removed_with_whom check ((removed_at is null) = (removed_by is null));
create function app.listing_remove_guard() returns trigger language plpgsql as $f$
begin
  if old.removed_at is not null then
    raise exception 'listings: listing removed, it does not change' using errcode = '42501';
  end if;
  if (new.removed_at, new.removed_by) is distinct from (old.removed_at, old.removed_by)
     and current_user <> 'quy_hang_identity' then
    raise exception 'listings: only app.remove_listing removes a listing' using errcode = '42501';
  end if;
  return new;
end $f$;
revoke all on function app.listing_remove_guard() from public;
create trigger listing_remove_guard before update on listings
  for each row execute function app.listing_remove_guard();

-- 3. Luật sửa của 028 (mục 6), thêm hai nhánh ở đầu: liên hệ đã xoá không đổi nữa; dấu xoá chỉ do app.erase_contact đặt
--    (người chạy câu lệnh là chủ hàm). Nhánh xoá đi trước khoá dòng đã gỡ, để chuỗi gộp làm rỗng được. Phần còn lại giữ
--    nguyên của 028.
create or replace function app.contact_change_guard() returns trigger language plpgsql as $f$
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
  if old.erased_at is not null then
    raise exception 'contacts: contact erased, it does not change' using errcode = '42501';
  end if;
  if (new.erased_at, new.erased_by, new.erase_requested_on) is distinct from
     (old.erased_at, old.erased_by, old.erase_requested_on) then
    if current_user <> 'quy_hang_identity' then
      raise exception 'contacts: only app.erase_contact erases a contact' using errcode = '42501';
    end if;
    if new.version <> old.version + 1 then
      raise exception 'contacts: version must grow by one' using errcode = '40001';
    end if;
    new.updated_at := now();
    new.updated_by := nullif(v_user, '')::uuid;
    return new;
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

-- 4. Hàm đặc quyền thứ 15: xoá tên và số của một liên hệ ở sàn của phiên, cùng mọi liên hệ đã gộp về nó (mọi tầng).
--    Trả một mã: ok (kèm lần sửa mới) · forbidden · not-found (không có ở sàn của phiên, kể cả mã của sàn khác) · erased
--    · conflict (lần sửa lệch) · invalid (ngày nhận yêu cầu trống hay sau hôm nay giờ Việt Nam). Không đọc, không trả dữ
--    liệu cá nhân. Đặt removed_at, removed_by khi còn trống để luật sẵn có tự áp: rời lưới, không tra ra theo số, chỉ mục
--    số duy nhất trả số lại; dòng đã gỡ hay đã gộp từ trước giữ người gỡ cũ.
create function app.erase_contact(p_id uuid, p_version integer, p_requested_on date)
  returns table (code text, version integer)
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_version integer;
  v_erased  timestamptz;
begin
  if v_company is null or v_user is null
     or app.allowed('eraseContactPersonalData') is distinct from 'company' then
    return query select 'forbidden'::text, null::integer;
    return;
  end if;
  select x.version, x.erased_at into v_version, v_erased
    from public.contacts x
   where x.id = p_id and x.company_id = v_company
     for update;
  if not found then
    return query select 'not-found'::text, null::integer;
    return;
  end if;
  if v_erased is not null then
    return query select 'erased'::text, null::integer;
    return;
  end if;
  if v_version <> p_version then
    return query select 'conflict'::text, null::integer;
    return;
  end if;
  if p_requested_on is null or p_requested_on > (now() at time zone 'Asia/Ho_Chi_Minh')::date then
    return query select 'invalid'::text, null::integer;
    return;
  end if;
  with recursive chain (id) as (
    select p_id
    union
    select m.id
      from public.contacts m
      join chain on m.merged_into = chain.id
     where m.company_id = v_company
  )
  update public.contacts x
     set full_name = null, phones = null, phone_key = null, email = null, notes = null,
         erased_at = now(), erased_by = v_user, erase_requested_on = p_requested_on,
         removed_at = coalesce(x.removed_at, now()), removed_by = coalesce(x.removed_by, v_user),
         version = x.version + 1
    from chain
   where x.id = chain.id and x.company_id = v_company and x.erased_at is null;
  return query select 'ok'::text, v_version + 1;
end $$;
-- Vai danh tính chỉ đọc và ghi đúng các cột hàm cần.
grant select (id, company_id, version, erased_at, merged_into, removed_at, removed_by) on contacts to quy_hang_identity;
grant update (full_name, phones, phone_key, email, notes, erased_at, erased_by, erase_requested_on, removed_at, removed_by,
              version, updated_at, updated_by) on contacts to quy_hang_identity;
grant create on schema app to quy_hang_identity;
alter function app.erase_contact(uuid, integer, date) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.erase_contact(uuid, integer, date) from public;
grant execute on function app.erase_contact(uuid, integer, date) to quy_hang_app;

-- 5. Hàm đặc quyền thứ 16: xoá một căn tạo nhầm ở sàn của phiên. Trả một mã: ok · forbidden (removeListing không cho:
--    «của tôi» là căn mình giữ) · not-found (không có ở sàn của phiên, hay đã xoá) · conflict (lần sửa lệch) · blocked kèm
--    lý do closed (Đã bán, Đã cho thuê) hay shared (đã gửi cho khách trong một link). Đóng chỗ của căn ở hai bảng liên
--    kết căn, để căn ấy chào lại được.
create function app.remove_listing(p_id uuid, p_version integer)
  returns table (code text, reason text)
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_scope   text := app.allowed('removeListing');
  v_version integer;
  v_status  text;
  v_keeper  uuid;
begin
  if v_company is null or v_user is null or v_scope is null then
    return query select 'forbidden'::text, null::text;
    return;
  end if;
  select l.version, l.standard_status, l.list_agent_user_id into v_version, v_status, v_keeper
    from public.listings l
   where l.id = p_id and l.company_id = v_company and l.removed_at is null
     for update;
  if not found then
    return query select 'not-found'::text, null::text;
    return;
  end if;
  if not (v_scope = 'company' or (v_scope = 'own' and v_keeper is not distinct from v_user)) then
    return query select 'forbidden'::text, null::text;
    return;
  end if;
  if v_version <> p_version then
    return query select 'conflict'::text, null::text;
    return;
  end if;
  if v_status = 'Closed' then
    return query select 'blocked'::text, 'closed'::text;
    return;
  end if;
  if exists (select from public.share_link_listing s where s.listing_id = p_id and s.company_id = v_company) then
    return query select 'blocked'::text, 'shared'::text;
    return;
  end if;
  update public.listings l
     set removed_at = now(), removed_by = v_user, version = l.version + 1, updated_at = now()
   where l.id = p_id and l.company_id = v_company;
  update public.listing_units u set open = false where u.listing_id = p_id and u.company_id = v_company and u.open;
  update public.listing_pending_units u set open = false
   where u.listing_id = p_id and u.company_id = v_company and u.open;
  return query select 'ok'::text, null::text;
end $$;
grant select (id, company_id, version, standard_status, list_agent_user_id, removed_at) on listings to quy_hang_identity;
grant update (removed_at, removed_by, version, updated_at) on listings to quy_hang_identity;
grant select (listing_id, company_id, open) on listing_units, listing_pending_units to quy_hang_identity;
grant update (open) on listing_units, listing_pending_units to quy_hang_identity;
grant select (listing_id, company_id) on share_link_listing to quy_hang_identity;
grant create on schema app to quy_hang_identity;
alter function app.remove_listing(uuid, integer) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.remove_listing(uuid, integer) from public;
grant execute on function app.remove_listing(uuid, integer) to quy_hang_app;

-- 6. Luật đọc: căn đã xoá rời mọi lối đọc của vai API (Hỏi-9). Luật thu hẹp đứng cạnh hai luật sẵn có, không thay chúng.
create policy listings_read_not_removed on listings as restrictive for select
  using (removed_at is null);

-- 7. Hai hàm đọc số của 022 và 028 bỏ qua liên hệ đã xoá (số đã null; điều kiện viết ra cho rõ); app.contact_phones
--    cũng không tính căn đã xoá (một liên hệ chỉ là chủ nhà căn đã xoá thì không còn là chủ nhà căn đang dùng). Phần
--    còn lại giữ nguyên của 028.
create or replace function app.contact_phones(contact uuid) returns text[]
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
   where x.id = contact and x.company_id = v_company and x.removed_at is null and x.erased_at is null;
  if not found then
    return '{}';
  end if;
  if v_view is not null and exists (
       select from public.listing_owners o
         join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
        where o.contact_id = contact and o.company_id = v_company and o.removed_at is null
          and l.removed_at is null and (v_view = 'company' or l.list_agent_user_id = v_user)) then
    return string_to_array(c.phones, ', ');
  end if;
  if v_update = 'company' then
    return string_to_array(c.phones, ', ');
  end if;
  if v_update = 'own' and c.owner_member = v_user
     and not exists (select from public.listing_owners o
                       join public.listings l on l.id = o.listing_id and l.company_id = o.company_id
                      where o.contact_id = contact and o.company_id = v_company and o.removed_at is null
                        and l.removed_at is null) then
    return string_to_array(c.phones, ', ');
  end if;
  return '{}';
end $$;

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
   where c.company_id = v_company and c.removed_at is null and c.erased_at is null
     and phone = any (string_to_array(c.phones, ', '))
   limit 1;
  if v_id is null then
    select m.id into v_id
      from public.contacts c
      join public.contacts m on m.id = c.merged_into and m.company_id = c.company_id
     where c.company_id = v_company and c.merged_into is not null and c.erased_at is null
       and m.removed_at is null and m.erased_at is null
       and phone = any (string_to_array(c.phones, ', '))
     limit 1;
  end if;
  return v_id;
end $$;

-- 8. Vai API không đọc ba cột dấu xoá: tên trống là dấu đã xoá (ràng buộc contacts_erased_empty), nên màn hiện «Đã xoá
--    theo yêu cầu» không cần cửa cột mới. Ghi các cột ấy thì trigger ở mục 2 và 3 từ chối. Ba vai của Supabase không gọi
--    được hai hàm mới.
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.erase_contact(uuid, integer, date) from %I', r);
      execute format('revoke all on function app.remove_listing(uuid, integer) from %I', r);
      execute format('revoke all on function app.listing_remove_guard() from %I', r);
    end if;
  end loop;
end $$;

-- 9. Bảng quyền (hàng 9a): ô của hai thao tác, chép từ ontology/actions.yaml (Hỏi-6 của hàng 9e).
insert into app.permissions (action, role, scope) values
  ('removeListing', 'ListAgent', 'own'),
  ('removeListing', 'TeamLead', 'company'),
  ('eraseContactPersonalData', 'TeamLead', 'company');
