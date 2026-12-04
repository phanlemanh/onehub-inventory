# Tám quyết định thiết kế đã áp dụng gọi tên bài kiểm giữ chúng — thiết kế

Hồ sơ: `_acceptance/ledger-checks-0412/`. Ngày 04/12/2026, nhánh `claude/ledger-checks-0412-da80df`, cắt từ `main` ở
`890d1c3f`.

## Vì sao

Bản kiểm của design-assembly 0.112.0 đặt kho ở tầng 2/5. Tầng 3 («patterns-and-content») chưa đạt vì một dòng của sổ
quyết định thiết kế (`design/decisions.yaml`) không có bài kiểm: `paste-login-code`. Bảy dòng khác của cùng đợt quyết
định 03/12 đã có bài kiểm giữ chúng (hồ sơ đã ký `ap-quyet-dinh-thiet-ke-0312`), nhưng sổ chỉ nhắc tên bài trong ô ghi
chú (`note:`); bản kiểm chỉ đọc ô `check:` nên đếm chúng là «đã ghi» (`recorded`), chưa phải «được giữ».

## Cách làm

1. Bảy dòng `submit-not-disabled`, `leave-unsaved-asks`, `button-verbs-by-task`, `form-field-layout`,
   `focus-after-action`, `navigation-in-frame`, `way-back`: thêm ô `check:` trỏ đúng tệp bài kiểm mà ô ghi chú đã nêu.
   Mỗi tệp ấy đã có câu chú thích đầu tệp «ledger row <id>»; câu ấy đổi thành «ledger row decision:<id>», là dấu
   `decision:<id>` mà công cụ kiểm của kho (`tools/design_check.py`) và bản kiểm đòi. Không đổi một dòng kiểm nào.
   Dòng có hai bài kiểm trỏ bài chạy được không cần cơ sở dữ liệu khi có (bài đơn vị trước, bài trình duyệt sau):
   `navigation-in-frame` trỏ `tests/ap-0312/thanh-duoi-vai.test.ts`; `form-field-layout` chỉ có bài trình duyệt
   trên Postgres (`tests/e2e-db/nhap-excel.spec.ts`, ca «nguoi giu trong than») nên trỏ bài ấy.
2. `paste-login-code`: bài chứng hôm nay là `tests/e2e-db/login.spec.ts`, bị ghim băm sha256 ở
   `tests/dang-nhap-giu-loi.test.ts` (hàng 1p: chữ của bài đăng nhập không được đổi). Hai lối:
   - (a) thêm dấu vào `login.spec.ts` và cập nhật băm trong cùng thay đổi — luật của ghim cho phép, nhưng
     `tests/sua-trang-quet.ts` ghi «mở khoá một hồ sơ đã ký là việc của chủ kho».
   - (b) **chọn**: viết bài đơn vị mới `tests/dan-ma-dang-nhap.test.tsx` mang dấu `decision:paste-login-code`: dựng
     màn đăng nhập tới bước nhập mã, dán «123 456» và «123-456», đọc ô thấy «123456»; ô vẫn khai
     `autocomplete="one-time-code"` và `inputmode="numeric"`. Bài trình duyệt cũ giữ nguyên từng byte, ghim không
     đổi. Đây là thêm phép đo, không bớt.
3. Ô ghi chú của các dòng giữ nguyên lời chủ kho; chỉ câu nói «bài nào giữ» của `paste-login-code` đổi vì nó không còn
   đúng («chưa gọi tên được»).

## Ngoài phạm vi

`web-vitals` (tầng 4), 28 cặp cấu trúc thiếu, 7 quyết định chưa có dòng, câu hỏi vai màu plugin hỏi lại (lỗi của plugin),
logo một màu và favicon. Dòng `commit-place-by-container` đã có dấu trong `nhap-excel.spec.ts` mà chưa có `check:` —
không thuộc tám dòng giao.

## Đặc tả UX

Không chạm giao diện: vòng chỉ đổi sổ, chú thích bài kiểm và thêm một bài kiểm. Xem dòng `descope` «bỏ đặc-tả-UX».
