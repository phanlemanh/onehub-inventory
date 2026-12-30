-- 084_tinh_mot_lan_khi_co_khach.sql · Trả lại cách hỏi một lần của 077_tinh_mot_lan_luat_doc, mà 083 viết trên thân cũ nên bỏ mất (hàng
-- ZL-8a, quyết định 0105). Không ai đọc thêm hay bớt dòng nào so với 083.

-- Thân của 077_tinh_mot_lan_luat_doc, thêm điều kiện vai của 083: chỉ trả lời cho người xem Hộp thư qua một vai khác Đầu khách.
create or replace function app.my_owner_contacts() returns setof uuid
language sql stable set search_path = pg_catalog, pg_temp as $f$
  select o.contact_id
    from public.listing_owners o
   where o.company_id = app.current_company_id() and o.removed_at is null
     and (select exists (select from app.permissions p
                          where p.action = 'viewConversations' and p.role = any (app.member_roles()) and p.role <> 'BuyerAgent'))
     and o.listing_id = any (array(
           select l.id from public.listings l
            where l.company_id = app.current_company_id()
              and l.list_agent_user_id::text = current_setting('app.user_id', true)));
$f$;

-- Luật của 083, chủ nhà mình giữ và khách mình phụ trách, mỗi danh sách hỏi một lần cho cả câu.
alter policy messaging_relations_read_by_permission on messaging_relations
  using ((select app.allowed('findOwnerOnZalo')) = 'company'
         or ((select app.allowed('findOwnerOnZalo')) = 'own'
             and (contact_id = any (array(select app.my_owner_contacts() union select app.my_buyer_contacts()))
                  or conversation_id = any (array(
                       select c.id from conversations c
                        where c.contact_id = any (array(select app.my_owner_contacts() union select app.my_buyer_contacts())))))));
