# Hình tại điểm quyết định — du-lieu-thu (Cổng Phạm vi)

| Điểm | Đếm | Hình |
|---|---|---|
| Đường nạp bản thử (ai chạy, chốt chỉ-bản-thử, chạy lại) — dòng sổ về chốt và người chạy | 5 bước nối tiếp, 1 nhánh rẽ (dự án khác → từ chối) | `nap-ban-thu` |
| Hỏi-1 — lật vế «không bộ mẫu» của quyết định 16/11 | 2 nhánh rẽ (lật cho một sàn [MAU] · giữ bản thử rỗng) | `nap-ban-thu` (nhánh đầu của hình) |
| Hỏi-2 — đường nền từ CI của main hay chạy trên Studio | 2 nhánh, không bước sau | dưới ngưỡng có nghĩa: không bước nào sau lựa chọn — một dòng trên thẻ |
| Hỏi-3 — không nạp ảnh mẫu | 2 nhánh, không bước sau | như trên |
| Đăng nhập từng vai (chủ kho đã chọn 14/12) | 3 bước nối tiếp (đăng nhập Quản trị sàn → mời ba địa chỉ «+» → đổi vai bằng đăng xuất) | `nap-ban-thu` (đoạn cuối của hình) |

## Đề bài hình `nap-ban-thu`

- Loại: sơ đồ luồng (flowchart), trái sang phải, chữ tiếng Việt.
- Nút: «Chủ kho duyệt Hỏi-1?» (rẽ: không → «Bản thử giữ rỗng, PR đóng») → «PR gộp» → «Chủ kho lấy mã dự án bản thử (SUPABASE_URL của staging)» → «Chủ kho chạy make du-lieu-thu trong terminal của mình (hai chuỗi nối, mã dự án, e-mail)» → «Chuỗi nối thuộc dự án bản thử?» (rẽ: không → «Từ chối trước khi nối — không gì ghi») → «Nạp sàn [MAU] qua withCompany; chạy lại chỉ báo "đã có"» → «Đăng nhập bằng e-mail của mình (Quản trị sàn)» → «Mời ba địa chỉ "+" qua Thành viên» → «Thử từng mục theo trang hướng dẫn».
- AC liên quan: AC-2, AC-3, AC-6, AC-9, AC-10.
