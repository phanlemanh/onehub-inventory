-- 049_xoa_du_lieu_khong_sot.sql · Xoá tên và số theo yêu cầu không sót người đã gỡ cùng số (hàng 18e, hồ sơ
-- xoa-du-lieu-khong-sot; _acceptance/xoa-du-lieu-khong-sot/design.md; số migration do giám sát cấp, G-1712-3).
-- Chủ kho duyệt ở Cổng 1 (xoa-du-lieu-khong-sot#d-20261217T020756Z-18) và Cổng 1.5 (#d-20261217T025025Z-21).
-- Ngay trong lần xoá, trước khi tên và số bị làm rỗng, cơ sở dữ liệu so số đủ của liên hệ sắp xoá (và của mọi dòng đã
-- gộp vào nó) với số đủ của mọi liên hệ đã gỡ, chưa xoá của sàn, rồi đánh dấu người khớp bằng một ngày (erase_due_on):
-- câu trả lời của lần xoá mất trên đường về cũng không làm mất lời nhắc, và hai số trùng ba chữ số cuối không còn bị
-- đếm là một. Dấu chỉ là một ngày, không tên, không số; nó về null khi chính dòng ấy được xoá.
-- SP-1: hai hàm đặc quyền mới theo năm điều của giám sát như 045 (sàn lấy từ phiên, search_path cố định và tên bảng đủ
-- schema, chỉ vai API gọi được, gọi chéo sàn không thấy gì, một việc hẹp không SQL động), chỉ cho ô
-- eraseContactPersonalData của cả sàn (trưởng nhóm), chỉ trả mã. Hàm của 045 (chỉ trả người mới nhất) bị gỡ.

-- 1. Dấu «đến hạn xoá theo yêu cầu ngày …».
alter table contacts add column if not exists erase_due_on date;

-- 2. Luật sửa của 044 (mục 3), thêm một nhánh sau nhánh «đã xoá»: dấu đến hạn chỉ do app.mark_same_number_for_erase đặt
--    (người chạy câu lệnh là chủ hàm); khi chỉ dấu ấy đổi thì không tăng lần sửa, không đổi người sửa — hộp xoá đã mở
--    trước khi dòng bị đánh dấu vẫn xoá được. Mọi lần sửa khác chạm dấu từ vai API bị từ chối. Phần còn lại giữ nguyên.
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
  if new.erase_due_on is distinct from old.erase_due_on then
    if current_user <> 'quy_hang_identity' then
      raise exception 'contacts: only app.mark_same_number_for_erase marks a contact' using errcode = '42501';
    end if;
    if (to_jsonb(new) - 'erase_due_on' - 'phone_tail' - 'phone_count')
       = (to_jsonb(old) - 'erase_due_on' - 'phone_tail' - 'phone_count') then
      return new;
    end if;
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

-- 2b. Luật thêm của 045 (mục 2): một dòng mới không mang sẵn dấu đến hạn.
create or replace function app.contact_erase_insert_guard() returns trigger language plpgsql as $f$
begin
  if (new.erased_at is not null or new.erased_by is not null or new.erase_requested_on is not null)
     and current_user <> 'quy_hang_identity' then
    raise exception 'contacts: only app.erase_contact erases a contact' using errcode = '42501';
  end if;
  if new.erase_due_on is not null and current_user <> 'quy_hang_identity' then
    raise exception 'contacts: only app.mark_same_number_for_erase marks a contact' using errcode = '42501';
  end if;
  return new;
end $f$;

-- 3. Hàm đặc quyền thứ 15 (044), thân giữ nguyên, thêm erase_due_on = null: dòng được xoá thì hết đến hạn.
create or replace function app.erase_contact(p_id uuid, p_version integer, p_requested_on date)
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
         erased_at = now(), erased_by = v_user, erase_requested_on = p_requested_on, erase_due_on = null,
         removed_at = coalesce(x.removed_at, now()), removed_by = coalesce(x.removed_by, v_user),
         version = x.version + 1
    from chain
   where x.id = chain.id and x.company_id = v_company and x.erased_at is null;
  return query select 'ok'::text, v_version + 1;
end $$;

-- 4. Hàm đặc quyền thứ 18: mọi liên hệ đã gỡ, chưa xoá, không bị gộp của sàn trong phiên mang số đủ mười chữ số ấy,
--    người gỡ gần nhất trước. Chỉ trả mã.
create or replace function app.removed_contacts_for_phone(phone text) returns setof uuid
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
declare v_company uuid := app.current_company_id();
begin
  if v_company is null or app.allowed('eraseContactPersonalData') is distinct from 'company' then
    raise exception 'removed_contacts_for_phone: eraseContactPersonalData does not allow this' using errcode = '42501';
  end if;
  -- Một số đủ mười chữ số; mọi thứ khác không khớp ai.
  if phone is null or phone !~ '^[0-9]{10}$' then
    return;
  end if;
  return query
    select c.id from public.contacts c
     where c.company_id = v_company and c.removed_at is not null and c.erased_at is null and c.merged_into is null
       and phone = any (string_to_array(c.phones, ', '))
     order by c.removed_at desc, c.id;
end $$;

-- 5. Hàm đặc quyền thứ 19: trước khi xoá tên và số của một liên hệ, đánh dấu đến hạn mọi liên hệ đã gỡ, chưa xoá, không
--    bị gộp của sàn mà số đủ của chính nó hay của một dòng đã gộp vào nó trùng một số đủ của liên hệ ấy, của một dòng
--    đã gộp vào liên hệ ấy, hay số Trưởng nhóm gõ. So số đủ, không so ba số cuối. Không bao giờ đánh dấu chính liên hệ
--    ấy hay chuỗi gộp của nó. Hai yêu cầu đánh dấu cùng người thì giữ ngày sớm hơn. Ngày trống hay sau hôm nay (giờ Việt
--    Nam) thì không đánh dấu ai. Trả mã những người mang dấu, không tên, không số.
create or replace function app.mark_same_number_for_erase(contact uuid, phone text, requested_on date)
  returns setof uuid
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
  v_numbers text[];
  v_chain   uuid[];
  v_marked  uuid[];
begin
  if v_company is null or app.allowed('eraseContactPersonalData') is distinct from 'company' then
    raise exception 'mark_same_number_for_erase: eraseContactPersonalData does not allow this' using errcode = '42501';
  end if;
  if requested_on is null or requested_on > (now() at time zone 'Asia/Ho_Chi_Minh')::date then
    return;
  end if;
  -- Liên hệ sắp xoá và mọi dòng đã gộp vào nó (mọi tầng), cùng sàn.
  with recursive chain (id) as (
    select c.id from public.contacts c where c.id = contact and c.company_id = v_company
    union
    select m.id
      from public.contacts m
      join chain on m.merged_into = chain.id
     where m.company_id = v_company
  )
  select array_agg(chain.id) into v_chain from chain;
  v_chain := coalesce(v_chain, '{}');
  select coalesce(array_agg(distinct n), '{}') into v_numbers
    from (
      select unnest(string_to_array(c.phones, ', ')) as n
        from public.contacts c
       where c.id = any (v_chain) and c.company_id = v_company and c.phones is not null
      union all
      select phone where phone ~ '^[0-9]{10}$'
    ) s
   where n ~ '^[0-9]{10}$';
  if cardinality(v_numbers) = 0 then
    return;
  end if;
  -- Người đã gỡ khớp số: chính nó hay một dòng trong chuỗi gộp vào nó mang một số trong tập.
  with recursive chain (head, id) as (
    select c.id, c.id
      from public.contacts c
     where c.company_id = v_company and c.removed_at is not null and c.erased_at is null and c.merged_into is null
       and not (c.id = any (v_chain))
    union
    select chain.head, m.id
      from public.contacts m
      join chain on m.merged_into = chain.id
     where m.company_id = v_company
  )
  select coalesce(array_agg(distinct chain.head), '{}') into v_marked
    from chain
    join public.contacts c on c.id = chain.id and c.company_id = v_company
   where c.phones is not null and string_to_array(c.phones, ', ') && v_numbers;
  update public.contacts x
     set erase_due_on = least(coalesce(x.erase_due_on, requested_on), requested_on)
   where x.id = any (v_marked) and x.company_id = v_company
     and x.erase_due_on is distinct from least(coalesce(x.erase_due_on, requested_on), requested_on);
  return query select unnest(v_marked);
end $$;

-- 6. Vai danh tính đọc và ghi đúng các cột hai hàm cần; vai API đọc dấu cho lưới, không ghi nó.
grant select (id, company_id, phones, removed_at, erased_at, merged_into, erase_due_on) on contacts to quy_hang_identity;
grant update (erase_due_on) on contacts to quy_hang_identity;
grant select (erase_due_on) on contacts to quy_hang_app;
grant create on schema app to quy_hang_identity;
alter function app.removed_contacts_for_phone(text) owner to quy_hang_identity;
alter function app.mark_same_number_for_erase(uuid, text, date) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.removed_contacts_for_phone(text) from public;
revoke all on function app.mark_same_number_for_erase(uuid, text, date) from public;
grant execute on function app.removed_contacts_for_phone(text) to quy_hang_app;
grant execute on function app.mark_same_number_for_erase(uuid, text, date) to quy_hang_app;

-- 6b. Ba vai của Supabase không gọi được hai hàm mới.
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.removed_contacts_for_phone(text) from %I', r);
      execute format('revoke all on function app.mark_same_number_for_erase(uuid, text, date) from %I', r);
    end if;
  end loop;
end $$;

-- 7. Hàm của 045 chỉ trả người mới nhất; hàm ở mục 4 thay nó. Một luật một chỗ.
drop function if exists app.removed_contact_for_phone(text);
