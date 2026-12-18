# Kiểm trước trên production — 18/12/2026 ~05:35Z

Dự án Supabase `onehub-inventory` (production), qua công cụ Supabase, một câu SELECT chỉ đọc trên danh mục (không đọc
dòng dữ liệu nào). Câu hỏi là ba ca danh mục của `db/scripts/cach-ly-dich.sh`, chép nguyên biểu thức `BANG_CONG_TY`:

1. bảng công ty không bật hay không ép luật dòng (`relrowsecurity and relforcerowsecurity`);
2. `anon`, `authenticated` có quyền bảng/cột trên bảng công ty hay bảng `identity`; `PUBLIC` trong ACL bảng;
3. `quy_hang_login` vượt luật dòng (super, bypassrls, createrole, createdb qua vai nó với tới), làm chủ bảng, hay với tới
   một vai chủ bảng; `quy_hang_app` làm chủ bảng.

Kết quả: chỉ hai dòng — `so bang cong ty: 30` và `co vai quy_hang_login: true`. Không dòng phát hiện nào → ba ca đạt.

Ca 4 (`phien-dang-nhap-khong-thay-dong`) cần nối bằng vai đăng nhập: chỉ đo trong job production.
