-- 081_the_can_hoi_qua_ham.sql · Luật ghi thẻ của 081_hop_thu_the_can_va_anh_chu_gui hỏi «căn của mình» qua app.listing_kept_by_me,
-- như mọi luật ghi khác (hàng 9k, 022): luật tự tra bảng căn thì cứ mỗi thẻ có thể đọc hết căn của sàn. Điều kiện giữ nguyên, không
-- ai ghi thêm hay bớt thẻ nào (hàng ZL-7).
alter policy conversation_cards_insert_by_permission on conversation_cards
  with check (
    exists (select from conversation_entries e
             where e.id = entry_id and e.kind = 'out' and e.wrote_at = now()
               and e.author_user_id::text = current_setting('app.user_id', true))
    and (select app.allowed('attachUnitCard')) = 'own'
    and app.listing_kept_by_me(listing_id));
