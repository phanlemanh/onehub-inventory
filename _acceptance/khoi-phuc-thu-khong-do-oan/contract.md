---
schema_version: 1
feature: Tệp sao lưu lành thì khôi phục thử xanh, tệp hỏng thì đỏ đúng chỗ, và mật khẩu cơ sở dữ liệu không hiện trong danh sách tiến trình
slug: khoi-phuc-thu-khong-do-oan
owner: Phan Le Manh
risk_tier: T3
surfaces: [cli, db, docs]
status: draft
---

# Acceptance Contract: khoi-phuc-thu-khong-do-oan

## Context

Sổ vận hành dặn sao lưu bản thử với `SAO_LUU_LUOC_DO="public identity app"`, rồi `make khoi-phuc-thu`. Làm đúng như vậy thì
tệp lành vẫn báo đỏ, nên lúc có sự cố không phân biệt được tệp hỏng với lệnh hỏng. Hai nguyên nhân, đã dựng lại trên cơ
sở dữ liệu giả ngày 31/12/2026:

1. Sao lưu theo lược đồ ghi cả mục tạo lược đồ `public`, mà cơ sở nháp mới tạo đã có sẵn lược đồ ấy: «schema "public"
   already exists».
2. Vai chủ của Supabase không phải siêu vai. Khôi phục giao một hàm cho `quy_hang_identity` thì cần vai ấy có quyền tạo
   trong lược đồ chứa hàm; lúc áp migration quyền ấy được cho mượn rồi thu lại, còn `pg_restore` không cho mượn:
   «permission denied for schema app». Nguyên nhân này chưa có trong thẻ chủ kho nhận; nó nằm trong cùng lời hứa «tệp
   lành thì xanh», nêu lại ở thẻ ký.

Ba lệnh sao lưu, khôi phục thử và kiểm cách ly đưa trọn địa chỉ, kèm mật khẩu, lên dòng lệnh ở bảy chỗ. Ai xem được danh
sách tiến trình của máy lúc ấy thì thấy mật khẩu.

Chủ kho nhận thẻ (đáng làm, phạm vi, kế hoạch) lúc 17:55:33 ngày 31/12/2026, ở phiên giám sát, bằng câu «Đồng ý cả ba».

## Criteria

- AC-1: Given bản sao lưu lấy đúng ba lược đồ sổ vận hành dặn, bằng vai chủ không phải siêu vai, trên máy chủ đòi mật
  khẩu; When chạy khôi phục thử; Then lệnh thoát 0, dòng cuối có đúng số bảng và số dòng của nguồn và `cach-ly đạt`, không
  còn cơ sở nháp nào.
- AC-2: Given bản sao lưu trọn cơ sở dữ liệu, cùng vai và máy chủ; When chạy khôi phục thử; Then cũng như AC-1.
- AC-3: Given tệp thiếu một bảng, tệp có một bảng lệch một dòng so với tệp đếm, và tệp bị cắt nửa; When khôi phục thử từng
  tệp; Then cả ba thoát khác 0, hai tệp đầu gọi đúng tên bảng, không tệp nào in `cach-ly đạt`, không còn cơ sở nháp nào.
- AC-4: Given bản khôi phục được giữ lại; When so chủ và quyền của mọi bảng, hàm, lược đồ và quyền mặc định với nguồn; Then
  hai bên giống hệt: quyền cho mượn lúc khôi phục đã thu lại đủ.
- AC-5: Given lược đồ `public` của cơ sở nháp có sẵn một vật; When khôi phục thử; Then lệnh dừng với dòng gọi tên lý do,
  không xoá vật ấy, và xoá cơ sở nháp.
- AC-6: Given ba lệnh chạy trọn đường xanh với một mật khẩu ngẫu nhiên; When chụp danh sách tiến trình của máy ở mỗi lần
  lệnh gọi công cụ; Then mật khẩu không có trong dòng nào, cả khi công cụ là `psql` của máy lẫn khi chạy trong container.
- AC-7: Given địa chỉ mà chỗ kết thúc mật khẩu không xác định được; When chạy bất kỳ lệnh nào trong ba; Then lệnh thoát 2
  trước khi gọi công cụ nào, dòng báo gọi tên biến, không in mật khẩu.
- AC-8: Given các dòng dừng mới của lệnh khôi phục thử và dòng «mật khẩu … không tách ra được»; When đọc `docs/van-hanh/khoi-phuc.md`; Then mỗi dòng có trong sổ,
  kèm việc phải làm.
- AC-9: Given nhánh ở bản chấm; When chạy bộ kiểm chung của kho và các bài sẵn có của ba lệnh; Then đều thoát 0.

## Coverage

| Trục | Tiêu chí |
| --- | --- |
| Cách lấy tệp: ba lược đồ · trọn bộ | AC-1 · AC-2 |
| Tệp: lành · thiếu bảng · lệch dòng · bị cắt | AC-1, AC-2 · AC-3 |
| Vai chủ: không siêu vai · siêu vai | AC-1 tới AC-5 · AC-9 (`tests/db/sao-luu.db.test.ts`) |
| Cơ sở nháp: xoá · giữ lại · có vật sẵn | AC-1 · AC-4 · AC-5 |
| Công cụ: của máy · `docker exec` · `docker run` | AC-6 |
| Địa chỉ: tách được mật khẩu · không tách được | AC-6 · AC-7 |

## Out of scope

- Đổi nơi cất tệp sao lưu, lịch sao lưu, hay chạm cơ sở dữ liệu thật.
- `tools/deploy/len-ban.mjs`: lệnh phát hành, không đổi ở hàng này.
- Đổi vai, quyền hay migration của cơ sở dữ liệu nguồn.

## Notes

- Diễn tập trên bản thử (bước 4 của kế hoạch) cần chuỗi kết nối có mật khẩu, nên chủ kho tự gõ lệnh; máy không cầm giá
  trị ấy. Phép đo của vòng chạy trên Postgres riêng, chưa chạy trên Supabase thật.
- Người có quyền quản trị trên máy vẫn đọc được biến môi trường của tiến trình; hàng này chỉ gỡ mật khẩu khỏi dòng lệnh.
