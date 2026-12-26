-- 085_xong_dung_san_tinh_mot_lan.sql · Hai chỗ sửa ở luật của câu trả lời chủ nhà (hàng ZL-6, hồ sơ tra-loi-thanh-ket-qua-goi, AC-7,
-- AC-8, quyết định 0107). Không ai thấy hay làm được thêm điều gì.
--
-- 1. Tên để che: căn phải thuộc đúng sàn của cuộc trò chuyện. Ghi chú ở 085_xin_ten_theo_cuoc.sql nói khoá ngoại đã giữ điều ấy là
--    sai: conversations.contact_id không có khoá ngoại nào (072_hop_thu_zalo.sql). Một cuộc mang nhầm liên hệ của sàn bên thì người
--    làm ở cả hai sàn qua được điều kiện «đang giữ căn» bằng căn của sàn kia. Nay hàm tự hỏi cả hai chỗ nối. Chỗ thứ hai (căn và dòng
--    chủ nhà cùng sàn) khoá ngoại listing_owners_listing cũng giữ; hàm quyền cao không dựa vào khoá ấy.
-- Bài đo: tests/db/goi-y-tra-loi-bang.db.test.ts.
create or replace function app.reply_names_to_hide(p_conversation uuid) returns table (name text)
  language plpgsql stable security definer
  set search_path = pg_catalog, pg_temp
as $f$
declare
  v_company uuid := app.current_company_id();
  v_user    text := current_setting('app.user_id', true);
begin
  if v_company is null or app.allowed('readOwnerReply') is distinct from 'own' then
    return;
  end if;
  return query
    select distinct m.name from public.company_members m
     where m.company_id = v_company
       and exists (select from public.conversations c
                     join public.listing_owners o on o.contact_id = c.contact_id
                     join public.listings l on l.id = o.listing_id
                    where c.id = p_conversation
                      and c.company_id = v_company
                      and o.company_id = c.company_id
                      and l.company_id = o.company_id
                      and o.removed_at is null
                      and l.removed_at is null
                      and l.list_agent_user_id::text = v_user);
end $f$;

-- 2. Luật của gợi ý và dấu bỏ qua tính danh sách chủ nhà một lần cho cả câu; điều kiện giữ nguyên. Viết `in (select …)` thì máy chủ
--    có lúc tính lại danh sách ấy cho từng cuộc trò chuyện, nên người giữ căn của nhiều chủ nhà phải chờ lâu mới mở được một cuộc.
--    Viết `= any (array(select …))` thì chỉ còn một lần.
-- Bài đo: tests/db/goi-y-tra-loi-tinh-mot-lan.db.test.ts.
alter policy owner_reply_suggestions_read_by_permission on owner_reply_suggestions
  using ((select app.allowed('readOwnerReply')) = 'own'
         and conversation_id = any (array(
              select c.id from conversations c where c.contact_id = any (array(select app.my_owner_contacts())))));
alter policy owner_reply_suggestions_insert_by_permission on owner_reply_suggestions
  with check ((select app.allowed('readOwnerReply')) = 'own'
              and conversation_id = any (array(
                   select c.id from conversations c where c.contact_id = any (array(select app.my_owner_contacts())))));
alter policy owner_reply_suggestions_update_by_permission on owner_reply_suggestions
  using ((select app.allowed('readOwnerReply')) = 'own'
         and conversation_id = any (array(
              select c.id from conversations c where c.contact_id = any (array(select app.my_owner_contacts())))))
  with check ((select app.allowed('readOwnerReply')) = 'own'
              and conversation_id = any (array(
                   select c.id from conversations c where c.contact_id = any (array(select app.my_owner_contacts())))));
alter policy owner_reply_dismissals_insert_by_permission on owner_reply_dismissals
  with check ((select app.allowed('readOwnerReply')) = 'own' and user_id::text = current_setting('app.user_id', true)
              and conversation_id = any (array(
                   select c.id from conversations c where c.contact_id = any (array(select app.my_owner_contacts())))));
