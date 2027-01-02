---
schema_version: 1
feature: Tệp sao lưu lành thì khôi phục thử xanh, tệp hỏng thì đỏ đúng chỗ, và mật khẩu cơ sở dữ liệu không hiện trong danh sách tiến trình
slug: khoi-phuc-thu-khong-do-oan
owner: Phan Le Manh
risk_tier: T3
surfaces: [cli, api, docs]
status: approved
approved_by: Manh Phan
approved_at: 2027-01-02
design_doc: docs/superpowers/specs/2027-01-02-khoi-phuc-thu-khong-do-oan-design.md
---

# Acceptance Contract: khoi-phuc-thu-khong-do-oan

## Context

Sổ vận hành dặn sao lưu bản thử với `SAO_LUU_LUOC_DO="public identity app"`, rồi `make khoi-phuc-thu`. Làm đúng như vậy thì
tệp lành vẫn báo đỏ, nên lúc có sự cố không phân biệt được tệp hỏng với lệnh hỏng. Ba nguyên nhân. Hai cái đầu đã dựng lại
trên cơ sở dữ liệu giả ngày 31/12/2026; cái thứ ba tìm ra lúc soát hợp đồng này, chưa dựng lại:

1. Sao lưu theo lược đồ ghi cả mục tạo lược đồ `public`, mà cơ sở nháp mới tạo đã có sẵn lược đồ ấy: «schema "public"
   already exists».
2. Vai chủ của Supabase không phải siêu vai. Khôi phục giao một hàm cho `quy_hang_identity` thì cần vai ấy có quyền tạo
   trong lược đồ chứa hàm; lúc áp migration quyền ấy được cho mượn rồi thu lại, còn `pg_restore` không cho mượn:
   «permission denied for schema app».
3. Supabase đặt sẵn quyền mặc định trên lược đồ `public` bằng vai riêng của họ (`supabase_admin`). Sao lưu theo lược đồ
   mang theo các mục ấy, mà vai chủ của ta không đổi được quyền mặc định của vai đó, nên `pg_restore` dừng: «permission
   denied to change default privileges». Căn cứ: trang hướng dẫn của Supabase nêu trong bản thiết kế, và quyết định 0044
   của kho (mục Consequences). Các mục này không thuộc dữ liệu hay quyền của ta.

Thẻ chủ kho nhận ngày 31/12/2026 chỉ có nguyên nhân 1. Nguyên nhân 2 và 3 là phần thêm, vì thiếu một trong hai thì làm đúng
sổ trên bản thử vẫn đỏ. Dựng lại nguyên nhân 3 là việc đầu tiên sau khi duyệt; nếu nó không đỏ thì bỏ phần ấy và trình lại.

Ba lệnh sao lưu, khôi phục thử và kiểm cách ly đưa trọn địa chỉ, kèm mật khẩu, lên dòng lệnh ở bảy chỗ. Ai xem được danh
sách tiến trình của máy lúc ấy thì thấy mật khẩu.

Chủ kho nhận thẻ (đáng làm, phạm vi, kế hoạch) lúc 17:55:33 ngày 31/12/2026, ở phiên giám sát, bằng câu «Đồng ý cả ba».

## Criteria

- AC-1: Given máy chủ dựng như Supabase (đòi mật khẩu, vai chủ không phải siêu vai, `public` có sẵn quyền mặc định của
  một vai mà vai chủ không đổi được) và bản sao lưu lấy đúng ba lược đồ sổ vận hành dặn; When chạy khôi phục thử bằng
  công cụ thật của máy, qua `docker exec` và qua `docker run`; Then cả ba lần lệnh in tên các vai có quyền mặc định bị
  bỏ qua, thoát 0, dòng cuối có đúng số bảng và số dòng của nguồn và `cach-ly đạt`, không còn cơ sở nháp nào.
- AC-2: Given máy chủ Postgres thường, vai chủ không phải siêu vai, và bản sao lưu trọn cơ sở dữ liệu; When chạy khôi
  phục thử; Then lệnh thoát 0, đúng số bảng, số dòng và `cach-ly đạt`, không còn cơ sở nháp nào.
- AC-3: Given tệp thiếu một bảng, tệp có một bảng lệch một dòng so với tệp đếm, và tệp bị cắt nửa; When khôi phục thử
  từng tệp; Then cả ba thoát khác 0, hai tệp đầu gọi đúng tên bảng, không tệp nào in `cach-ly đạt`, không còn cơ sở
  nháp nào.
- AC-4: Given bản khôi phục được giữ lại; When so chủ và quyền của mọi bảng, hàm, lược đồ và quyền mặc định với nguồn;
  Then hai bên giống hệt, kể cả quyền cấp chung cho mọi vai và quyền mặc định của chính vai chủ, chỉ trừ quyền mặc
  định của đúng một vai lạ viết trước trong bài; quyền cho mượn lúc khôi phục đã thu lại đủ.
- AC-5: Given lược đồ `public` của cơ sở nháp có sẵn một vật; When khôi phục thử; Then lệnh dừng với dòng gọi tên lý
  do, không xoá vật ấy, và xoá cơ sở nháp.
- AC-6: Given ba lệnh chạy trọn đường xanh với một mật khẩu ngẫu nhiên có ký tự phải mã hoá trong địa chỉ (`@ : / %
  #`); When xem dòng lệnh của mọi tiến trình con ở cả bảy chỗ gọi công cụ, với công cụ của máy, `docker exec` và
  `docker run`; Then công cụ nhận đúng mật khẩu, và không dòng nào có mật khẩu, dạng gốc hay dạng mã hoá.
- AC-7: Given địa chỉ có mật khẩu chưa mã hoá chứa `@`, `/` hay `%` hỏng, hoặc mật khẩu nằm ngoài phần `người dùng:mật
  khẩu@` (trong tham số sau dấu `?`, hay địa chỉ dạng `tên=giá trị`); When chạy bất kỳ lệnh nào trong ba; Then lệnh
  thoát 2 trước khi gọi công cụ nào, dòng báo gọi tên biến, không in mật khẩu. Mật khẩu chưa mã hoá chứa `?` hay `#`
  thì tách đúng hoặc dừng như trên, không bao giờ bị coi là «không có mật khẩu»; tham số vô hại như `?sslmode=require`
  vẫn tới công cụ.
- AC-8: Given các dòng dừng mới của lệnh khôi phục thử và dòng «mật khẩu … không tách ra được»; When đọc
  `docs/van-hanh/khoi-phuc.md`; Then mỗi dòng có trong sổ, kèm việc phải làm của riêng nó.
- AC-9: Given nhánh ở bản chấm; When chạy các bài sẵn có của ba lệnh, ba tệp bài giống hệt bản ở điểm rẽ khỏi nhánh
  chính, kể cả với địa chỉ không có mật khẩu; Then đều thoát 0. (Bộ kiểm chung của kho chạy riêng ở mọi lượt chấm.)

## Coverage

| Trục | Tiêu chí |
| --- | --- |
| Cách lấy tệp: ba lược đồ · trọn bộ | AC-1 · AC-2 |
| Máy chủ: dựng như Supabase · Postgres thường | AC-1, AC-4 · AC-2, AC-9 |
| Tệp: lành · thiếu bảng · lệch dòng · bị cắt | AC-1, AC-2 · AC-3 |
| Vai chủ: không siêu vai · siêu vai | AC-1 tới AC-5 · AC-9 (`tests/db/sao-luu.db.test.ts`) |
| Cơ sở nháp: xoá · giữ lại · có vật sẵn | AC-1 · AC-4 · AC-5 |
| Công cụ: của máy · `docker exec` · `docker run` | AC-1, AC-6 |
| Địa chỉ: tách được mật khẩu · không tách chắc được · mật khẩu nằm chỗ khác · không có mật khẩu | AC-6 · AC-7 · AC-7 · AC-9 |

## Out of scope

- Đổi nơi cất tệp sao lưu, lịch sao lưu, hay chạm bản thật.
- `tools/deploy/len-ban.mjs`: lệnh phát hành, không đổi ở hàng này.
- Đổi vai, quyền hay migration của cơ sở dữ liệu nguồn.
- Sao lưu trọn cơ sở dữ liệu của bản thử hay bản thật rồi khôi phục bằng vai chủ: lược đồ riêng của Supabase không thuộc
  vai ấy. Sổ vận hành chỉ dặn ba lược đồ của ta, và hàng này chỉ hứa trên ba lược đồ ấy.
- So nội dung từng dòng: lệnh so số bảng và số dòng. Tệp đủ dòng mà sai chữ bên trong không bị bắt.

## Notes

- Diễn tập trên bản thử cần chuỗi kết nối có mật khẩu, nên chủ kho tự gõ lệnh; máy không cầm giá trị ấy. Phép đo của vòng
  chạy trên Postgres riêng bản 16 dựng giống Supabase, chưa chạy trên Supabase (bản 17): chỉ lần diễn tập mới chứng điều đó.
- Người có quyền quản trị trên máy vẫn đọc được biến môi trường của tiến trình; hàng này chỉ gỡ mật khẩu khỏi dòng lệnh.
