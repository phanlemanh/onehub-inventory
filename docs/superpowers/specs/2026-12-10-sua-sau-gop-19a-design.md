# Sửa sau gộp hàng 19a — ba nợ trên main

Hàng `sua-sau-gop-19a`, dãy I, đợt macbook. Nguồn: LUAT đợt G-0912-80, G-1012-1, G-1012-2 và lời chủ kho 10/12 «Mở dãy I».

## Bối cảnh

PR #256 (hàng 19a, Bảng quyền và Nhật ký quản trị) gộp vào `main` tối 09/12 khi các ô CI chạy trên Postgres
(`e2e-db*`, `cach-ly-bai-db`) bị bỏ qua trên PR nháp. Ba nợ lộ ra khi hàng V-2 (#263) ghim lại và chạy CI:

1. Migration `032` đổi chủ hai hàm sang `quy_hang_identity` mà không cấp tạm quyền tạo trên schema `app`. Áp bằng vai chủ
   không siêu vai (như Supabase) thì dừng «permission denied for schema app» ở dòng 185. `make deploy` sẽ dừng ở 032 (giao
   dịch huỷ, môi trường không đổi). Bản thử và bản chính thức chưa có 032.
2. Bài `tests/e2e-db/mot-cho-cai-dat.spec.ts` liệt các mục nhóm «Sàn» của Cài đặt, thiếu «Bảng quyền» và «Nhật ký quản trị»
   mà #256 thêm. Giao diện đúng, bài lỗi thời.
3. `032` cấp `quy_hang_identity` quyền đọc và thêm dòng trên `admin_events`; hai bài an ninh «vai hẹp»
   (`tests/db/dang-nhap.db.test.ts` «vai-ham-danh-tinh-hep», `tests/db/moi-nguoi.db.test.ts` «vai-api-khong-ghi-thang»)
   chỉ cho vai ấy chạm `companies` và `company_members`.

## Cách sửa

**Nợ 1.** Thêm cặp `grant create on schema app to quy_hang_identity` / `revoke create …` quanh hai dòng
`alter function … owner to quy_hang_identity`, đúng khuôn `028` dòng 129–131 và quyết định 0052. Sửa thẳng tệp 032
(ngoại lệ của luật «migration đã commit không sửa», lời chủ kho 10/12): 032 chưa áp lên môi trường dùng chung nào, sổ
migration ghi theo tên nên hộp đã áp 032 (máy dev) không chạy lại; một migration 033 không cứu được vì 032 dừng trước.
Móc `.claude/hooks/guard-edits.sh` chặn máy sửa tệp này; máy không đi vòng móc — chủ kho tự áp một bản vá máy soạn
(G-1012-4), gom mọi thay đổi của 032 vào một bản vá.

**Nợ 2.** Thêm hai mục vào `COMPANY_ADMIN_ITEMS` đúng thứ tự `COMPANY_LINKS` trong `src/app/(app)/nav.ts` (Thành viên,
Bảng quyền, Nhật ký quản trị, rồi các phần của lớp riêng). Ca AC-3 (Môi giới bên mua) trước chỉ bỏ «Thành viên»; nay bỏ
cả ba mục chỉ Quản trị sàn mở (`listMembers`, `viewPermissionTable`, `viewAdminLog`) — cùng khẳng định, đủ mục.

**Nợ 3 — câu cho chủ kho (Hỏi-1).** Hàm ghi nhật ký chạy bằng quyền chủ của nó; hàm nào chèn dòng thì chủ phải có quyền
chèn. Bài «vai hẹp» lại đòi mọi hàm đặc quyền thuộc `quy_hang_identity`. Hai luật không cùng đúng được, nên một trong hai
phải đổi:

- **Lối A — nới bài theo lời đã ký.** Ở Gate 1.5 của 19a (Hỏi-8, sổ `d-20261209T081725Z-38`) chủ kho duyệt «cho cả hai»
  trên câu: chủ hai hàm là `quy_hang_identity`, «chỉ có quyền được cấp (ở đây: thêm dòng vào `admin_events`, đọc vai
  của người làm)». Hai bài thêm đúng hai ô `admin_events: SELECT, INSERT` vào danh sách cho phép, trỏ dòng sổ ấy; không
  UPDATE, không DELETE, không bảng nào khác; bản phá «vai-ham-doc-them» vẫn đỏ. 032 không đổi gì thêm cho nợ này.
- **Lối B — thu quyền.** Tạo vai mới không đăng nhập (vd `quy_hang_nhat_ky`) làm chủ hai hàm, chỉ có quyền trên
  `admin_events` cùng quyền đọc vai và tên người; `quy_hang_identity` về lại hai bảng. Hệ quả: 032 thêm vai mới và luật
  theo dòng cho nó (vai ấy không vượt luật theo dòng nếu không có siêu vai cấp), bước triển khai và phép kiểm vai
  (`cach-ly-dich.sh`, `db/tests/vai-dang-nhap.sql`) phải biết vai mới, và bài «vai hẹp» VẪN phải sửa (ô «mọi hàm đặc
  quyền thuộc `quy_hang_identity`», ca 19 của `db/tests/cach-ly.sql`) — lật chữ «Chủ: quy_hang_identity» của Hỏi-8.

Máy khuyên **Lối A**: đúng chữ chủ kho đã ký, sửa hai bài ở hai ô, không đụng 032 thêm; Lối B vẫn sửa bài an ninh, thêm
một vai vào hạ tầng, và lật một lời đã ký.

**Mục phụ — câu cho chủ kho (Hỏi-2).** G-0912-78 (a): hàm chép dấu mở số cũ ghi vai HIỆN TẠI của người mở, không phải vai
lúc mở. Hai bảng dấu mở số (`022`, `028`) không lưu vai lúc mở, nên vai đúng không tìm lại được; sửa thật là ghi «vai
không rõ» cho dòng chép, tức đổi ràng buộc `admin_events_actor` và cách màn Nhật ký hiện dòng ấy — chạm `src`, vượt hàng
nhỏ này. Máy khuyên **không nhận** ở đây; việc ấy vào một hàng riêng hoặc gộp vào hàng khác, quyết ở Cổng Phạm vi của
hàng ấy. Hệ quả phải biết: nhật ký chỉ thêm, nên dòng chép sai lên môi trường nào là ở đó mãi. Bản sửa này mở đường cho
`make deploy` áp 032 — lần đưa bản thử kế tiếp sẽ áp nó, và dòng chép ở bản thử mang vai hiện tại. Điều kiện «032 không
lên bản chính thức trước bản sửa vai chép» KHÔNG có máy giữ: chỉ giữ bằng lời dặn ở trang sự cố, mô tả PR và gói G trình
trước khi xin duyệt bản chính thức.

## Ngoài phạm vi

- Ba chỗ nuốt lỗi 500 và ba bài yếu của 19a (G-0912-78 b, c) — hàng `quet-lai-lop-bai-do-tren-main`.
- Đổi móc `guard-edits.sh` hay luật CI về ô `e2e-db*` trên PR nháp — việc của kit và hàng quét lại.
- Mọi thay đổi `src/`.
