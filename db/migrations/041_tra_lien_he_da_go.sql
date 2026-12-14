-- 041_tra_lien_he_da_go.sql · Trưởng nhóm tìm một liên hệ đã gỡ bằng số đủ, để xoá tên và số của người ấy (hàng 18b, hồ sơ
-- sua-go-xoa-du-lieu; lối Hỏi-10, chủ kho duyệt; Hỏi-12 chủ kho chọn lối khuyên 14/12, sua-go-xoa-du-lieu#d-20261214T012149Z-69;
-- số do giám sát cấp, G 14/12: 039 của bản sửa bảo mật 18a, 040 của 18b).
-- Hàm đặc quyền thứ 17, theo năm điều của giám sát như app.contact_for_phone: sàn lấy từ phiên, search_path cố định và tên
-- bảng đủ schema, chỉ vai API gọi được, gọi chéo sàn không thấy gì, một việc hẹp không SQL động. Chỉ chạy cho người có ô
-- eraseContactPersonalData của cả sàn (trưởng nhóm); chỉ trả mã của một liên hệ đã gỡ, chưa xoá, không gộp — không trả tên
-- hay số. Tên, ba số cuối và lần sửa của dòng ấy vai API đọc qua cột và luật đọc sẵn có (028 mục 9).
-- Mục 2–3: bản sửa theo lượt rà bảo mật của 040 (G 14/12 cho sửa trong 18b).

create function app.removed_contact_for_phone(phone text) returns uuid
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
declare v_company uuid := app.current_company_id(); v_id uuid;
begin
  if v_company is null or app.allowed('eraseContactPersonalData') is distinct from 'company' then
    raise exception 'removed_contact_for_phone: eraseContactPersonalData does not allow this' using errcode = '42501';
  end if;
  -- Một số đủ mười chữ số; mọi thứ khác không khớp ai.
  if phone is null or phone !~ '^[0-9]{10}$' then
    return null;
  end if;
  select c.id into v_id from public.contacts c
   where c.company_id = v_company and c.removed_at is not null and c.erased_at is null and c.merged_into is null
     and phone = any (string_to_array(c.phones, ', '))
   order by c.removed_at desc, c.id
   limit 1;
  return v_id;
end $$;

-- Vai danh tính chỉ đọc đúng các cột hàm cần.
grant select (id, company_id, phones, removed_at, erased_at, merged_into) on contacts to quy_hang_identity;
grant create on schema app to quy_hang_identity;
alter function app.removed_contact_for_phone(text) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.removed_contact_for_phone(text) from public;
grant execute on function app.removed_contact_for_phone(text) to quy_hang_app;

-- 1b. Ba vai của Supabase không gọi được hàm mới.
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.removed_contact_for_phone(text) from %I', r);
    end if;
  end loop;
end $$;

-- 2. Bản sửa theo lượt rà bảo mật của 040 (MEDIUM-1): hai luật canh dấu xoá của 040 chỉ chạy khi sửa, nên vai API thêm
--    được một dòng mang sẵn dấu xoá (liên hệ) hay dấu gỡ (căn) với người làm bịa. Hai trigger trước khi thêm từ chối mọi
--    dấu ấy khi người chạy câu lệnh không phải chủ hàm; lời từ chối giống lời của luật khi sửa. Dòng thường thêm như cũ.
create function app.contact_erase_insert_guard() returns trigger language plpgsql as $f$
begin
  if (new.erased_at is not null or new.erased_by is not null or new.erase_requested_on is not null)
     and current_user <> 'quy_hang_identity' then
    raise exception 'contacts: only app.erase_contact erases a contact' using errcode = '42501';
  end if;
  return new;
end $f$;
revoke all on function app.contact_erase_insert_guard() from public;
create trigger contact_erase_insert_guard before insert on contacts
  for each row execute function app.contact_erase_insert_guard();

create function app.listing_remove_insert_guard() returns trigger language plpgsql as $f$
begin
  if (new.removed_at is not null or new.removed_by is not null) and current_user <> 'quy_hang_identity' then
    raise exception 'listings: only app.remove_listing removes a listing' using errcode = '42501';
  end if;
  return new;
end $f$;
revoke all on function app.listing_remove_insert_guard() from public;
create trigger listing_remove_insert_guard before insert on listings
  for each row execute function app.listing_remove_insert_guard();

do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.contact_erase_insert_guard() from %I', r);
      execute format('revoke all on function app.listing_remove_insert_guard() from %I', r);
    end if;
  end loop;
end $$;

-- 2b. Bản sửa theo lượt rà (LOW-4; G 14/12 cho sửa trong 18b, chặn ở tầng cơ sở dữ liệu): một link không nhận căn đã xoá.
--     Lệnh gửi đã kiểm căn qua luật đọc, nhưng gửi và xoá chạy cùng lúc thì khoá ngoài (bỏ qua luật đọc) cho dòng link vào
--     căn vừa xoá. Trigger chạy SAU bước kiểm khoá ngoài (tên trigger của khoá ngoài đứng trước theo thứ tự byte), bước ấy
--     đợi lần xoá đang giữ khoá căn ghi xong; câu đọc trong trigger lấy ảnh mới, đọc căn qua luật đọc của người gửi, nên căn
--     đã xoá không còn thấy và dòng link bị từ chối. Trigger chạy dưới quyền người gửi, không là hàm đặc quyền.
create function app.share_link_listing_not_removed() returns trigger language plpgsql
  set search_path = pg_catalog, pg_temp
as $f$
begin
  if not exists (select from public.listings l where l.id = new.listing_id and l.company_id = new.company_id) then
    raise exception 'share_link_listing: listing removed' using errcode = '23503', detail = new.listing_id::text;
  end if;
  return new;
end $f$;
revoke all on function app.share_link_listing_not_removed() from public;
create trigger share_link_listing_not_removed after insert on share_link_listing
  for each row execute function app.share_link_listing_not_removed();
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.share_link_listing_not_removed() from %I', r);
    end if;
  end loop;
end $$;

-- 3. Bản sửa theo lượt rà (LOW-2): vai danh tính không cần ghi updated_at, updated_by của liên hệ — app.erase_contact không
--    đặt hai cột ấy, trigger đặt chúng không cần quyền cột.
revoke update (updated_at, updated_by) on contacts from quy_hang_identity;
