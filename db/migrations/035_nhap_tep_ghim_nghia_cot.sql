-- 035_nhap_tep_ghim_nghia_cot.sql · Nghĩa của từng cột máy quyết trên cả tệp lúc mở lần nhập được ghim vào lần nhập, để
-- mỗi gói 200 dòng ghi theo đúng nghĩa ấy thay vì đoán lại trên phần dữ liệu của gói (hàng NT-B, hồ sơ
-- nap-tep-ghep-cot-theo-chuan, lượt chấm S4-r1 phát hiện t1/t3: trường riêng tạo theo lô cuối làm mất giá trị lô trước).
-- Chỉ thêm một cột; quyền và luật theo dòng của import_runs giữ nguyên (migration 015). Chạy hai lần không đổi gì.
alter table import_runs add column if not exists columns jsonb check (columns is null or jsonb_typeof(columns) = 'array');
