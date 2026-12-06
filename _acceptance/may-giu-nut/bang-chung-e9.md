# Bằng chứng bổ sung cho E9 (lượt chấm 2)

Phiếu chấm E9 lượt 1 nêu bốn bằng chứng còn thiếu. Mỗi mục dưới đây trả lời một mục, kèm cách kiểm lại.

## 1. Nút ở đầu mục: viền hay không viền

Sổ thiết kế có hai câu chọi nhau:

- `design/behaviors.md`, bảng «Bộ nút theo quyền», dòng «Việc trên một mục của hồ sơ (báo sai thuộc tính)»: «Nút phụ
  không viền». Câu này vào sổ ngày 2026-11-13, commit «test(hoi-dau-chu-bao-sai)…». Kiểm lại:
  `git log --format='%ad %s' --date=short -S"Nút phụ không viền" -- design/behaviors.md`.
- `design/patterns/ho-so-can.md`, mục luật khuôn: «Một nút chính trong ngăn (chủ kho 27/11: «mỗi khung nhìn một nút chính,
  ngăn là khung nhìn riêng»): nút xanh đặc chỉ ở đáy; mọi nút đầu phần là nút viền, kể cả «Sẵn sàng bán».» Câu này vào sổ
  ngày 2026-11-29, ở Cổng Phạm vi của hồ sơ `khung-luoi-va-ngan-chi-tiet-2`. Kiểm lại:
  `git log --format='%ad %s' --date=short -S"mọi nút đầu phần là nút viền" -- design/patterns/ho-so-can.md`.

Câu mới hơn mang lời chủ kho 27/11, nên bản đồ chỗ đặt kiểu của chỗ `dau-muc` là viền. «Sửa» và «Báo sai thông tin»
hiện không viền: hai nút này nằm trong danh sách lệch, gắn hàng VP10-4. Việc gỡ câu cũ ở `behaviors.md` là của chủ sổ
thiết kế, không thuộc VP12.

## 2. 44 px của hàng công cụ điện thoại

Sổ thiết kế không có câu nào nói thẳng điều này. Câu nằm trong thiết kế của hàng VP12, đã duyệt ở Cổng Phạm vi ngày
2026-12-04, tệp `docs/superpowers/specs/2026-12-04-may-giu-nut-design.md`, dòng 13: «trên điện thoại (360, 414), nút ở chỗ
đã duyệt 44 px — đầu hồ sơ, đầu mục, đáy hồ sơ, thanh công cụ điện thoại, thanh dưới». Mã nguồn cũng đã giữ đúng như vậy:
`src/components/candidate/phone-list.tsx` đặt `[&_button]:h-11` (44 px) cho hàng công cụ. Tệp thiết kế đã vào danh sách đầu
vào của E9.

## 3. «Cột thứ hai»

`design/screens/_shared.yaml` khai cột thứ hai là một phần của App Shell; câu trích trong bản đồ là «the top bar and the
second column». Tệp này đã vào danh sách đầu vào của E9. Nút của cột thứ hai («Gập cột thứ hai» và các mục của cột) được
đo ở 1024 và 1440.

## 4. Nút gập của dòng nhóm và chip lọc ở ngăn Lọc điện thoại

Sổ có kể hai chỗ này: `design/behaviors.md` có «dòng nhóm có nút gập, tên, số dòng»; `design/patterns/luoi.md` có «lọc
đang chạy là chip». Lượt 1 bản đồ thiếu cả hai. Lượt 2 bản đồ thêm hai chỗ, mỗi chỗ có câu trích của mình:

- `dong-nhom` → `[data-slot="group-label"]`
- `chip-loc` → `[data-slot="phone-filter-chips"]`

Bài đo đi màn ở trạng thái lúc mở, chưa bật nhóm, chưa có lọc nào chạy. Vì thế hai chỗ này chưa có nút nào để đo. Khi
chúng hiện, nút của chúng được xếp đúng chỗ, không đỏ «ngoài chỗ».
