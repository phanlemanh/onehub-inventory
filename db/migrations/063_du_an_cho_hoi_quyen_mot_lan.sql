-- 063_du_an_cho_hoi_quyen_mot_lan.sql · Dự án sàn tự tạo: hỏi quyền một lần cho cả câu, và vai API chỉ thêm đúng ba cột
-- (hàng DT-5, hồ sơ du-an-cho-khop, quyết định 0091). Hai luật quyền của 061 gọi app.allowed cho từng dòng; hàm ấy chỉ nhận
-- tên việc, nên bọc trong một câu select con thì PostgreSQL tính một lần ở đầu mỗi câu lệnh, như 062 làm cho căn chờ khớp.
-- Ai đọc, ai thêm được gì không đổi. 061 cho vai API thêm mọi cột, kể cả cột nối sang danh mục còn trống tới hàng DT-11; mã
-- chỉ ghi sàn, tên và khoá tên, nên quyền thu về đúng ba cột ấy. Không sửa 061 vì migration đã commit thì không sửa. Quay
-- lại: một migration mới viết lại hai biểu thức và quyền của 061. Bài đo: tests/db/du-an-cho-hoi-quyen-mot-lan.db.test.ts.
-- Chạy hai lần không đổi gì thêm.
alter policy company_pending_subdivisions_read_by_permission on company_pending_subdivisions
  using ((select app.allowed('readCompanyLayer')) = 'company');
alter policy company_pending_subdivisions_insert_by_permission on company_pending_subdivisions
  with check ((select app.allowed('assignPendingUnitProject')) = 'company');
revoke insert on company_pending_subdivisions from quy_hang_app;
grant insert (company_id, name, name_key) on company_pending_subdivisions to quy_hang_app;
