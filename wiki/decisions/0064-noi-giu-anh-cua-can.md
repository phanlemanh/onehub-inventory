---
type: decision
title: Nơi giữ ảnh của căn
links:
  [
    docs/van-hanh/README.md,
    docs/superpowers/plans/2026-12-05-anh-va-san-sang-ban.md,
    _acceptance/anh-va-san-sang-ban/design.md,
  ]
sources:
  [
    _acceptance/anh-va-san-sang-ban/contract.md,
    _acceptance/anh-va-san-sang-ban/decisions.jsonl,
    "https://supabase.com/pricing",
    "https://vercel.com/docs/vercel-blob/usage-and-pricing",
  ]
---

# 0064 Nơi giữ ảnh của căn

## Status

Accepted, 2026-12-05, ở vòng `anh-va-san-sang-ban` (hàng 15). Chủ kho duyệt ở Gate 1.5 cùng kế hoạch thi công,
nguyên văn «Duyệt kế hoạch».

## Context

Hàng 15 cho đầu chủ thêm ảnh vào hồ sơ căn. Mỗi ảnh có hai bản: bản lớn (cạnh dài 2560 px) và bản nhỏ (480 px). Trình
duyệt thu nhỏ ảnh trước khi gửi, nên mỗi bản dưới 4 MB. Hợp đồng hàng 15 đặt bốn ràng buộc lên chỗ giữ byte:

- sàn nào chỉ đọc được ảnh của sàn ấy, cả khi gọi thẳng không qua màn (SP-1, AC-8);
- `/api/v1` là đường ghi duy nhất, nên không có link tải thẳng lên kho tệp;
- byte trả về kèm `Cache-Control: private, no-store`, không để lại bản sao trên máy;
- ảnh đã xoá giữ 30 ngày cho «Hoàn tác», rồi xoá hẳn (Hỏi-8).

Ước lượng khối lượng: một ảnh cả hai bản khoảng 0,65 MB. Một sàn 2.000 căn, mỗi căn 12 ảnh, là khoảng 16 GB. Năm sàn như
thế là khoảng 80 GB. Mỗi lần mở hồ sơ tải chừng 1,1 MB (lưới ảnh nhỏ và một ảnh lớn); 100 người mở 50 hồ sơ mỗi ngày làm
việc là khoảng 120 GB mỗi tháng.

## Decision

Khuyên: giữ byte ảnh ở **kho tệp riêng tư của Supabase** (Storage), trong chính dự án Supabase của mỗi môi trường, sau một
giao diện `PhotoStore` của module `listings`.

- Đường đối tượng `<company_id>/<photo_id>/<full|thumb>`; kho để riêng tư, không đường đọc công khai.
- Mọi lần đọc byte đi qua `/api/v1`: máy chủ đọc dòng ảnh qua `withCompany` (luật theo dòng quyết định sàn và ngăn), rồi
  mới lấy byte từ kho và trả kèm `no-store`. Không trao link ký cho trình duyệt, nên mã đối tượng không bao giờ rời máy
  chủ.
- Máy dev, CI và lượt chấm dùng bản Postgres của cùng giao diện (bảng byte có `company_id` và luật theo dòng ép), không
  cần khoá nào. Bản thử và bản thật bắt buộc có khoá kho tệp; thiếu khoá thì bước kiểm của `make deploy` đỏ.
- Byte của ảnh đã xoá quá 30 ngày được dọn khi sàn ấy ghi ảnh lần kế (tối đa 50 ảnh mỗi lần), không cần lịch chạy riêng.
  Lệnh `make don-anh ENV=...` dọn toàn bộ khi cần.

Giá, theo bảng giá công khai ngày 05/12/2026:

| Lối                               | Giữ 80 GB                                            | Tải ra 120 GB/tháng                  | Khoá mới                       | Ghi chú                                                            |
| --------------------------------- | ---------------------------------------------------- | ------------------------------------ | ------------------------------ | ------------------------------------------------------------------ |
| **A — Kho tệp Supabase (khuyên)** | Gói Pro có sẵn 100 GB, vượt $0,021/GB                | Gói Pro có sẵn 250 GB, vượt $0,09/GB | Một khoá bí mật mỗi môi trường | Cùng nhà cung cấp, cùng vùng Singapore với cơ sở dữ liệu           |
| B — Ngay trong Postgres           | Gói Pro có sẵn 8 GB, vượt $0,125/GB: khoảng $9/tháng | Theo lưu lượng cơ sở dữ liệu         | Không                          | Bản sao lưu và lượt diễn tập khôi phục to gấp nhiều lần            |
| C — Vercel Blob                   | $0,023/GB: khoảng $2/tháng                           | $0,05/GB: khoảng $6/tháng            | Một khoá mỗi môi trường        | Thêm một nhà cung cấp; luật cách ly sàn phải tự giữ hoàn toàn ở mã |

Nếu tổ chức Supabase đang ở gói Free, kho tệp chỉ có 1 GB và sẽ đầy sau khoảng 1.500 ảnh: khi ấy lối A cần gói Pro
($25/tháng cho dự án đầu).

## Consequences

- Chủ kho làm ba việc cần khoá hay đăng nhập: tạo một khoá bí mật («Secret key») ở trang API Keys của mỗi dự án Supabase,
  dán nó vào `make dat-khoa`, và gộp PR đổi tệp CI để bước triển khai mang khoá ấy sang Vercel. Máy làm phần còn lại: tạo
  kho tệp riêng tư bằng migration, biến `SUPABASE_URL` không bí mật, bước kiểm của `make deploy`.
- Bản sao lưu cơ sở dữ liệu không chứa byte ảnh. Lượt diễn tập khôi phục phải kiểm thêm rằng ảnh còn đọc được sau khôi
  phục.
- Đổi sang lối khác về sau là việc chép byte một lần qua giao diện `PhotoStore`; mã gọi không đổi.
- Quyết định `no-store` làm mỗi lần mở hồ sơ tải lại ảnh. Ở khối lượng trên, lưu lượng vẫn nằm trong phần gói Pro có sẵn.
