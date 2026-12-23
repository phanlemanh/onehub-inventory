-- 067_boi_canh_cua_lan_nhap.sql · Bối cảnh đã chốt của một lần nhập (hàng NT-D, quyết định 0092).
-- Ghim lúc mở lần nhập, như cột columns của 036: mọi lượt ghi đọc cùng một bối cảnh, kể cả nhóm dòng vắt qua hai lượt.
-- Lần nhập mở trước migration này, hay tệp không chốt gì, mang mảng rỗng và ghi y như trước.

alter table import_runs add column if not exists contexts jsonb not null default '[]'::jsonb;
