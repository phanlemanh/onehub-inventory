-- 071_chi_muc_can_cho_cua_tin.sql · Tìm tin theo căn chờ bằng chỉ mục (hồ sơ do-hoan-tac-lon-het-may-rui). Hoàn tác một lần
-- nhập gỡ những căn chờ không còn tin nào, nên hỏi listing_pending_units theo pending_unit_id cho từng căn. Chỉ mục duy
-- nhất trên cột ấy (listing_pending_units_one_open, 015) chỉ phủ dòng đang mở nên câu ấy không dùng được, và Postgres đọc
-- lại mọi tin trên căn chờ của sàn cho mỗi căn: sàn có 5.000 tin thì hoàn tác 5.000 căn mất hơn một phút. Chỉ mục này phủ
-- mọi dòng. Không cần company_id: mỗi căn chờ thuộc đúng một sàn, và luật theo dòng vẫn lọc sàn như cũ (SP-1). Bảng, quyền
-- và luật không đổi. Bài đo: tests/db/hoan-tac-lan-nhap-lon.db.test.ts. Chạy hai lần không đổi gì thêm. Số 071 do giám sát
-- đợt cấp 22/12.
create index if not exists listing_pending_units_unit_idx on listing_pending_units (pending_unit_id);
