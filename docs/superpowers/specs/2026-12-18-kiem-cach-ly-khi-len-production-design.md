# Kiểm cách ly khi lên production — thiết kế

Ngày: 18/12/2026 · Hồ sơ: `_acceptance/kiem-cach-ly-khi-len-production/` · Hạng T3 (`tools/**`)

## Vấn đề

Bước `cach-ly` của `make deploy` (bộ kiểm chỉ đọc `db/scripts/cach-ly-dich.sh`) chỉ có trong `STEPS.staging`. Hàng 22 đặt
`ban-thu-truoc` thay nó ở production, với giả định bản thử chạy cùng commit nên cách ly đã được chứng. Giả định ấy không
phủ phần khác giữa hai dự án Supabase: quyền của `anon`/`authenticated`, Data API, vai đăng nhập và mật khẩu của nó. Chạy
tay trên máy chủ kho cần mật khẩu vai đăng nhập, chỉ GitHub giữ.

## Lựa chọn

Thêm `cach-ly` vào `STEPS.production` ngay sau `vai-dang-nhap`, trước `dung` — cùng chỗ với bản thử.

- Sau `vai-dang-nhap`: bước ấy đặt mật khẩu và dựng `LOGIN_DATABASE_URL`; ca phiên đăng nhập cần nó.
- Trước `dung`: đỏ thì không dựng, không gắn tên miền; bản đang chạy giữ nguyên.
- Đỏ thì chặn lên bản, như ở bản thử (AC-2 hàng 22): một phát hiện cách ly là lỗi SP-1, không phải cảnh báo.
- Bộ kiểm chạy trong `begin transaction read only … rollback`: không ghi dòng, không tạo cơ sở nào trên production.

Không cần đổi workflow: job production đã có `MIGRATE_DATABASE_URL` và `LOGIN_DB_PASSWORD`.

## Đổi kèm

- `tools/deploy/deploy.test.ts`: đường xanh đòi `cach-ly 2 bien` ở cả hai môi trường; ca mới ghim chỗ đứng (sau `psql vai`,
  trước vercel đầu); ma trận bước đỏ có `production · cach-ly`; nhóm lùi sau gắn tên miền tính vị trí theo môi trường.
- `docs/van-hanh/dua-ban-len.md`: bước 5 kể 11 dòng; hàng `cach-ly` nói «dự án môi trường ấy».

## Kiểm trước trên production (18/12, SQL chỉ đọc)

Ba ca danh mục đạt trên 30 bảng công ty; ca phiên đăng nhập chỉ đo trong job. Bước mới khó đỏ ngay lần đầu.

## Đặc tả UX

Không chạm giao diện (bỏ có tên trong sổ).
