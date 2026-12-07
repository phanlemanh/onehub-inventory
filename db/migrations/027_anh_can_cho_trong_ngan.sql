-- 027_anh_can_cho_trong_ngan.sql · Chỗ của ảnh trong ngăn (hàng 15, hồ sơ anh-va-san-sang-ban, bài chấm E5). Ảnh xếp
-- theo lúc nó vào ngăn, không theo lúc thêm: ảnh chuyển từ Nội bộ về Gửi được đứng cuối ngăn Gửi được, còn ngày thêm
-- giữ nguyên. Bảng đã có company_id, luật theo dòng ép và quyền của vai ứng dụng (026); cột mới theo quyền cả bảng.

alter table listing_photos add column placed_at timestamptz;
update listing_photos set placed_at = added_at;
alter table listing_photos
  alter column placed_at set default clock_timestamp(),
  alter column placed_at set not null;
