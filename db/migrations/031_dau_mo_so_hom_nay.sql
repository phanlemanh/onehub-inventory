-- 031_dau_mo_so_hom_nay.sql · Dấu «Đã mở số hôm nay» của Hôm nay (hàng 14, hồ sơ hom-nay, AC-11): một hàm đặc quyền đọc,
-- thứ 15 (chủ kho duyệt kế hoạch có hàm này ở Gate 1.5, hom-nay#d-20261209T014624Z-45; giám sát cấp số 031, G-0912-75).
-- Cho những lần chào được hỏi, hàm trả lần mở số muộn nhất trong ngày hôm nay theo lịch Việt Nam của CHÍNH người của phiên
-- ở sàn của phiên; không số, không tên, không liên hệ. Không bảng, cột hay luật theo dòng nào đổi: vai API vẫn không đọc
-- được bảng owner_phone_reveals (022; so-chu-nha#d-20261205T000538Z-19).

-- 1. Hàm. Chủ là vai danh tính như mười bốn hàm trước (ca 19 của bộ cách ly); vai ấy chỉ đọc bốn cột của bảng dấu, và luật
--    đọc theo sàn của 022 vẫn áp lên nó. Sàn và người lấy từ phiên, không từ tham số: người gọi chỉ chọn lần chào. Như
--    các hàm đặc quyền khác, hàm hỏi bảng quyền: người không có việc xem Bảng hàng (viewListings, ontology/actions.yaml) ở
--    sàn của phiên — kể cả người đã rời sàn — không nhận dấu nào.
create function app.my_reveals_today(listing_ids uuid[])
  returns table (listing_id uuid, revealed_at timestamptz)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
  select r.listing_id, max(r.revealed_at)
    from public.owner_phone_reveals r
   where r.company_id = app.current_company_id()
     and r.user_id = identity.session_user_id()
     and r.listing_id = any (listing_ids)
     and app.allowed('viewListings') is not null
     and (r.revealed_at at time zone 'Asia/Ho_Chi_Minh')::date = (now() at time zone 'Asia/Ho_Chi_Minh')::date
   group by r.listing_id
$$;

-- 2. Chỉ vai API gọi được; mọi hàm mới mặc định cho PUBLIC gọi, nên thu lại trước.
revoke all on function app.my_reveals_today(uuid[]) from public;
grant execute on function app.my_reveals_today(uuid[]) to quy_hang_app;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.my_reveals_today(uuid[]) from %I', r);
    end if;
  end loop;
end $$;

-- 3. Vai danh tính đọc đúng bốn cột hàm cần; ngoài siêu vai, Postgres 16+ chỉ cho đổi chủ hàm khi vai mới có quyền CREATE
--    trên schema (quyết định 0052, như 015, 020, 022): cấp tạm, đổi chủ, thu lại trong cùng giao dịch.
grant select (company_id, listing_id, user_id, revealed_at) on owner_phone_reveals to quy_hang_identity;
grant create on schema app to quy_hang_identity;
alter function app.my_reveals_today(uuid[]) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
