# Số điện thoại và địa chỉ lẫn trong ô khi nạp tệp — thiết kế

Hàng tách từ NT-C (`nap-tep-doc-dung-gia-tri`) sau vòng chấm 3: chủ kho duyệt trước ở Hỏi-2 của NT-C rằng nếu vòng 3 hỏng
vì bộ dò thì bộ dò thành hàng riêng (`_acceptance/nap-tep-doc-dung-gia-tri/tach-bo-do.md`). NT-C đã gộp không có bộ dò
(PR #335). Mã và phép đo của bộ dò còn đủ ở commit `a056343ea`; hàng này đưa chúng về, sửa bốn điều vòng 3 tìm ra, và chấm
lại từ đầu.

## Hôm nay hỏng ở đâu

Nạp tệp hôm nay (sau #335) đọc ô của cột ghi chú, giá, số, mã căn, trường riêng mà không xét số điện thoại hay địa chỉ lẫn
trong đó. Một ô ghi chú «Chủ nhà [Tên] 0900 000 001, gọi sau 5h» thành chữ của tin; một ô giá bị Excel bỏ số 0 đầu
(«900000001») thành giá 900 triệu. Số của chủ nhà đi vào tin, có thể ra trang khách qua «Chép cho khách».

## Cách làm

Bộ dò ở `a056343ea` (`src/modules/imports/personal-cell.ts` và các móc trong `mark.ts`, `table.ts`, `store.ts`,
`column-facts.ts`, `ui/value-questions.tsx`, `ui/copy.ts`, `ui/asked-reasons.tsx`) mang về nguyên khuôn: ba kết quả cho
mỗi ô của cột không bị bỏ — chắc là số (`phone-in-cell`), không chắc (`phone-maybe`), không phải; địa chỉ
(`address-in-cell`). Bảng «cụm quen», luật cột chữ (ngày, giờ, tiền), luật cột giá/số/ngày, luật cột mã căn và cột chọn,
câu trả lời «đưa vào» bằng chữ cố định của máy, máy chủ xét lại: giữ như thiết kế NT-C §3 ở `a056343ea`
(`docs/superpowers/specs/2026-12-17-nap-tep-doc-dung-gia-tri-design.md`), trừ bốn điều dưới.

### 1. Cột đếm và bài biên của G-2811-91 (Hỏi-1)

Vòng 3 hỏng vì `tests/tin-rao-gia-tri-rieng.test.ts` đòi ô phòng ngủ «2147483647» (số lớn nhất cột giữ được) được đọc, mà
luật «cột số: cả ô có dạng số điện thoại không tận cùng 000 thì không chắc» hỏi nó (đó là dạng số bàn 02 mất số 0).

Khuyến nghị (a): ở cột đếm (`display: count` — phòng ngủ, số tầng…), chỉ dạng di động mất số 0 (9 chữ số, đầu 3, 5, 7, 8,
9) và dạng có 84 là không chắc; dạng số bàn mất số 0 đọc như số của cột. Cột giá, diện tích, ngày giữ luật đủ. Giá: số bàn
mất số 0 trong cột đếm lọt — ghi ở Out of scope.

### 2. Che theo mọi cách đọc (lỗi HIGH vòng 3, Ngoài-3)

`keptCell` đọc ô với `amounts: true` còn `markValue` với `amounts: false`, nên ô đã bấm «đưa vào» trên dòng không thành tin,
trông như số tiền tròn trọn ô ở cột chữ («900000000», «84900000000»), không bị che trong bản ghi. Sửa: bản ghi che ô khi
BẤT KỲ cách đọc nào của bộ dò thấy dạng số điện thoại; đo cho cả lớp (mọi cách đọc × mọi loại cột × dòng thành và không
thành tin), không một ca.

### 3. Chữ trên màn (Hỏi-2, Ngoài-1)

Vòng 3 viết «tin» trong câu lý do và hai nút. `ontology/labels.yaml`: Listing có `pref: Hàng`, chữ «Tin» là chữ tránh.
Khuyến nghị (a): dựng mọi chữ ấy bằng `label("Listing")` — «Đưa vào hàng», «Không đưa vào hàng», «… không vào hàng». Câu
cũ của main ở `copy.ts` («đã có tin rao đang mở») thuộc màn này nên sửa cùng.

### 4. Luật chủ kho 18/12 giữ nguyên

«ô đã bấm trên dòng không thành tin: 2» — dòng không thành tin thì bản ghi che phần số, kể cả ô người đã bấm
(`nap-tep-doc-dung-gia-tri#d-20261218T000808Z-60`).

### 5. Địa chỉ (Ngoài-11)

Vòng 3 coi ghi chú thường là địa chỉ và thay cả ô bằng «[địa chỉ]». Luật địa chỉ giữ hai dạng của thiết kế NT-C nhưng đòi
thêm một tên riêng sau chữ loại (phường, quận, đường…) và không nhận chữ loại đứng một mình («gần đường lớn», «quận trung
tâm»). Đo cả hai chiều trên ghi chú mẫu của kho.

### 6. Phép đo (Ngoài-4…8)

Lưới theo lớp ở `a056343ea` sửa: trục «hai số liền nhau» tìm đủ chín chữ số cuối của CẢ HAI số (Ngoài-4, 5); ca «không ai
trả lời → 0 chỗ» dùng lô có ô chưa chắc chưa trả lời (Ngoài-6); mọi vế âm có đối chứng dương cùng fixture (Ngoài-8); lưới
cột giá/số/diện tích quét mọi tiêu đề cột của loại ấy, không chỉ «Giá chào» (Ngoài-7). Lưới độc lập viết lại bởi một người
khác chỉ từ hợp đồng này (cách làm vòng 3 đã bắt được lớp lỗi). Trước lượt chấm, chạy thử trên mini đủ mọi bộ của
`suite_keys`, kể cả `make check`.

## Đặc tả UX

<!-- ux-spec: begin -->
### 1. Luồng

Nạp tệp → bước Giá trị và mã → (câu «có thể là số điện thoại», hai nút) → Xem trước → Áp. Không màn mới; câu hỏi nằm trong
bước Giá trị và mã như vòng 3 (ảnh `figures/vong3-khong-chac-1440-sang.png`, `figures/vong3-khong-chac-1024-toi.png`, chụp ở
`a056343ea`; chữ «tin» trong ảnh đổi theo Hỏi-2).

### 2. Kiểm kê màn

| Màn | Phần đổi |
| --- | --- |
| nhap-tep (bước Giá trị và mã) | một dòng mỗi cột có số chắc; một câu mỗi ô không chắc, hai nút |
| nhap-tep (bước Xem trước) | dòng tổng «Cần người» thêm số ô có số điện thoại, địa chỉ |

### 3. Bảng trạng thái

| Trạng thái | Thấy gì |
| --- | --- |
| tệp không có số | không dòng, không câu mới |
| cột có số chắc | «Cột Ghi chú: 12 ô có số điện thoại — không vào hàng, bản ghi che số» |
| ô không chắc, chưa trả lời | chữ của ô, lý do, nút «Không đưa vào hàng» đang chọn |
| ô không chắc, đã bấm đưa vào | nút «Đưa vào hàng» đang chọn, câu còn trên màn |
| ô địa chỉ | gộp vào dòng của cột, không nút |

### 4. Hành vi

Hai nút là nhóm chọn một (aria-pressed), dùng được bằng Tab và Enter; câu chưa trả lời không chặn Áp; «Quay lại» giữ câu trả
lời.

### 5. Xuất xứ component

Nút và câu dùng lại khuôn câu hỏi của mã trùng (NT-C, đã gộp); không component mới.

### 6. Khuôn IA đã chọn + căn cứ

Câu hỏi tại chỗ trong bước kiểm, như câu mã trùng đã có; không tra mẫu ngoài.

### 7. Thẻ việc

Đầu chủ nạp tệp của mình mà số chủ nhà không lọt vào hàng; ô máy không chắc thì Đầu chủ quyết một chạm.
<!-- ux-spec: end -->

## Rủi ro

- Bộ dò đã hai vòng sai cả hai chiều ở NT-C; vòng 3 đúng về luật, hỏng ở bài biên của hàng khác. Chạy thử đủ `make check`
  trước lượt chấm.
- Mã của `a056343ea` đã cách main một lần gộp (#335, #346, #356…); mang về bằng tay theo từng tệp, không cherry-pick mù.
