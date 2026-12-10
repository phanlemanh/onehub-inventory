---
type: incident
title: Ba nợ trên main sau khi gộp hàng 19a (Bảng quyền và Nhật ký quản trị)
links:
  [
    db/migrations/032_nhat_ky_quan_tri.sql,
    tests/db/chu-khong-sieu-cap.db.test.ts,
    tests/db/dang-nhap.db.test.ts,
    tests/db/moi-nguoi.db.test.ts,
    tests/e2e-db/mot-cho-cai-dat.spec.ts,
    _acceptance/sua-sau-gop-19a/contract.md,
    _acceptance/bang-quyen-va-nhat-ky/decisions.jsonl,
  ]
sources: [https://github.com/phanlemanh/onehub-inventory/pull/256]
---

# Ba nợ trên main sau khi gộp hàng 19a (Bảng quyền và Nhật ký quản trị)

## Symptoms

Ngày 09/12/2026, sau khi PR #256 (hàng 19a) vào `main`, các PR mở sau đó đỏ ở những ô chạy trên Postgres dù không đụng
tới phần ấy (#263, #249):

- Bài Cài đặt trên Postgres đỏ: nhóm «Sàn» có thêm hai mục «Bảng quyền» và «Nhật ký quản trị», bài vẫn đòi danh sách cũ.
- Hai bài «vai hẹp» đỏ: vai danh tính có thêm quyền đọc và thêm dòng trên sổ nhật ký quản trị, và hai hàm mới, trong
  khi bài chỉ cho hai bảng sàn và 14 hàm.
- Bài «vai chủ không siêu cấp» đỏ: bước nâng cấp 032 dừng ở dòng đổi chủ hàm với «permission denied for schema app». Đây
  là cách Supabase áp nâng cấp, nên lần đưa bản kế tiếp lên bản thử hay bản chính thức cũng sẽ dừng ở đó.

Không môi trường dùng chung nào bị ảnh hưởng: 032 chưa áp lên bản thử hay bản chính thức.

## Root cause

Gốc chung: các ô CI chạy trên Postgres (`e2e-db-phan (…)`, `cach-ly-bai-db`) bị bỏ qua khi PR còn là nháp, và #256 được
gộp trên kết quả ấy. Ba bài đỏ chưa bao giờ chạy trên PR, nên ba nợ đi thẳng vào `main`.

Từng nợ:

- 032 đổi chủ hai hàm sang vai danh tính mà không cấp tạm quyền tạo trong vùng `app` như 028 đã làm (quyết định 0052).
  Từ Postgres 16, vai không siêu cấp chỉ đổi được chủ hàm khi vai mới có quyền ấy.
- Bài Cài đặt không được cập nhật khi thêm hai mục mới vào nhóm «Sàn».
- Hai bài vai hẹp không được cập nhật theo quyền chủ kho đã ký ở Hỏi-8 của hàng 19a.

## Fix

Hàng `sua-sau-gop-19a`, một PR:

- **032 được sửa thẳng.** Đây là ngoại lệ có lý do của luật «migration đã commit không sửa»: chủ kho cho ngày 10/12
  («Mở dãy I»), vì 032 chưa áp lên môi trường dùng chung nào và sổ migration ghi theo tên tệp. Bản vá thêm cặp cấp rồi thu
  quyền tạo quanh hai dòng đổi chủ hàm, đúng như 028. Móc của kho chặn máy sửa migration đã commit, nên **chủ kho tự áp
  bản vá** máy soạn, đã được chứng trên một bản chép ngoài cây: trước vá đỏ, sau vá xanh 4/4.
- **Bài Cài đặt** liệt đủ chín mục của nhóm «Sàn» và thêm ca chặn: Môi giới bên mua không thấy ba mục chỉ Quản trị sàn mở.
- **Hai bài vai hẹp** theo lối A chủ kho chọn ở Cổng Phạm vi (Hỏi-1): vai danh tính được đọc và thêm dòng vào sổ nhật ký
  quản trị, không sửa, không xoá, không bảng nào khác; số hàm của vai lên 16 (hai hàm của 032).
- Một phép so diff (`_acceptance/sua-sau-gop-19a/rang/diff-bai.mjs`) đỏ khi ba bài mất một dòng `expect` hay khi vai danh
  tính có thêm ô ngoài lối A.

**Điều kiện thứ tự, không có máy giữ.** Bản sửa này mở đường cho `make deploy` áp 032: lần đưa bản thử kế tiếp sẽ áp nó,
và các dòng chép dấu mở số cũ vào nhật ký ở bản thử sẽ mang vai **hiện tại** của người mở số, không phải vai lúc mở. 032
không được lên bản chính thức trước bản sửa lỗi chép vai ấy. Bản sửa ấy là một hàng riêng hoặc được gộp vào hàng khác
(ví dụ `bang-quyen-toan-san-360`); việc chọn quyết ở Cổng Phạm vi của hàng ấy. Điều kiện này chỉ được giữ bằng lời dặn ở
trang này, ở mô tả PR, và trong gói giám sát trình chủ kho trước khi xin duyệt bản chính thức.

## Lessons

- Một ô CI bị bỏ qua không phải một ô xanh. PR chạm cơ sở dữ liệu chỉ gộp khi các ô Postgres đã chạy và xanh trên chính
  đầu nhánh; hàng này giữ điều đó bằng `_acceptance/sua-sau-gop-19a/rang/ci-o-db.sh`.
- Thêm hàm đặc quyền hay quyền cho vai danh tính thì sửa hai bài vai hẹp trong cùng PR; con số và tập quyền ấy là chỗ
  chủ kho đọc được ai được làm gì.
