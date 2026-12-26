-- 073 (tiếp) — Luật đọc quan hệ Zalo tính danh sách chủ nhà một lần cho cả câu (hàng ZL-4). Điều kiện giữ nguyên, không ai thấy
-- thêm hay bớt dòng nào. Viết `in (select …)` thì máy chủ có lúc tính lại danh sách ấy cho từng cuộc: người giữ căn của 500 chủ
-- nhà phải chờ gần một phút mới mở được bảng Liên hệ. Viết `= any (array(select …))` thì chỉ còn một lần.
alter policy messaging_relations_read_by_permission on messaging_relations
  using ((select app.allowed('findOwnerOnZalo')) = 'own'
         and (contact_id = any (array(select app.my_owner_contacts()))
              or conversation_id = any (array(
                   select c.id from conversations c where c.contact_id = any (array(select app.my_owner_contacts()))))));
