-- 077 (tiếp) — Luật của Hộp thư tính mỗi danh sách một lần cho cả câu (hàng ZL-3, trên 073_tinh_chu_nha_mot_lan của ZL-4). Điều kiện
-- giữ nguyên, không ai đọc hay ghi thêm bớt dòng nào. Viết `in (select f())` thì máy chủ có lúc hỏi lại hàm cho từng dòng: 200 chủ nhà
-- thì bảng Liên hệ mất gần 8 giây. Viết `= any (array(select f()))` thì hỏi một lần.
alter policy conversations_read_by_permission on conversations
  using (((select app.allowed('viewConversations')) = 'company'
          or ((select app.allowed('viewConversations')) = 'own' and id = any (array(select app.my_conversations()))))
         and id <> all (array(select app.conversations_of_removed_contacts())));

alter policy conversations_update_by_permission on conversations
  using (((select app.allowed('changeConversationStatus')) = 'company'
          or ((select app.allowed('changeConversationStatus')) = 'own' and id = any (array(select app.my_conversations()))))
         and id <> all (array(select app.conversations_of_removed_contacts())))
  with check (((select app.allowed('changeConversationStatus')) = 'company'
               or ((select app.allowed('changeConversationStatus')) = 'own' and id = any (array(select app.my_conversations()))))
              and id <> all (array(select app.conversations_of_removed_contacts())));

alter policy conversation_entries_insert_by_permission on conversation_entries
  with check (((select app.allowed('addInternalNote')) = 'company'
               or ((select app.allowed('addInternalNote')) = 'own'
                   and conversation_id = any (array(select app.my_conversations()))))
              and kind = 'note' and author_user_id::text = current_setting('app.user_id', true)
              and conversation_id in (select c.id from conversations c));

-- 077_noi_hop_thu_voi_quan_he viết lại luật này sau ZL-4, nên phải nói lại dạng một lần ở đây, kèm nhánh cả sàn của ZL-3.
alter policy messaging_relations_read_by_permission on messaging_relations
  using ((select app.allowed('findOwnerOnZalo')) = 'company'
         or ((select app.allowed('findOwnerOnZalo')) = 'own'
             and (contact_id = any (array(select app.my_owner_contacts()))
                  or conversation_id = any (array(
                       select c.id from conversations c where c.contact_id = any (array(select app.my_owner_contacts())))))));

-- Chính danh sách chủ nhà cũng chậm: ghép căn với chủ thì luật của listing_owners hỏi lại từng căn cho từng cặp, nên ngay sau một lần
-- nhập nhiều căn, khi máy chủ chưa đếm lại bảng, 60 căn đã mất hơn một giây cho mỗi lần hỏi. Lấy các căn mình giữ trước, rồi tìm chủ
-- của chúng: cùng những dòng ấy, mỗi căn hỏi một lần. Vẫn chạy bằng quyền của người gọi (072), quyền gọi giữ nguyên.
create or replace function app.my_owner_contacts() returns setof uuid
language sql stable set search_path = pg_catalog, pg_temp as $f$
  select o.contact_id
    from public.listing_owners o
   where o.company_id = app.current_company_id() and o.removed_at is null
     and o.listing_id = any (array(
           select l.id from public.listings l
            where l.company_id = app.current_company_id()
              and l.list_agent_user_id::text = current_setting('app.user_id', true)));
$f$;
