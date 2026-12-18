-- Hồ sơ gan-can-tra-mot-tin: gắn căn vào lần chào chỉ hỏi về đúng lần chào ấy, dù sàn có bao nhiêu tin. Hai luật thêm
-- của 019 và 025 tự tra bảng listings bằng một câu EXISTS riêng; tuỳ thống kê của bảng, PostgreSQL có lúc trả lời câu ấy
-- bằng cách đọc mọi tin của sàn cho mỗi liên kết, và luật đọc của listings hỏi app.allowed một lần cho mỗi tin. Từ 022
-- đã có app.listing_kept_by_me hỏi đúng điều đó cho một tin, dưới quyền người gọi; mọi luật sau dùng nó. Ai gắn được căn
-- nào không đổi. Chạy hai lần không đổi gì thêm.

drop policy if exists listing_units_insert_by_permission on listing_units;
create policy listing_units_insert_by_permission on listing_units as restrictive for insert
  with check (app.allowed('createListing') = 'company'
              or (app.allowed('createListing') = 'own' and app.listing_kept_by_me(listing_id))
              or (app.allowed('updateListing') = 'company'
                  and exists (select from listing_pending_units p
                               where p.listing_id = listing_units.listing_id and p.moved_at is not null)));

drop policy if exists listing_pending_units_insert_by_permission on listing_pending_units;
create policy listing_pending_units_insert_by_permission on listing_pending_units as restrictive for insert
  with check (app.allowed('createListing') = 'company'
              or (app.allowed('createListing') = 'own' and app.listing_kept_by_me(listing_id)));
