---
schema_version: 1
feature: Nạp tệp giữ số điện thoại và địa chỉ lẫn trong ô của cột không nói về người ra khỏi hàng, trường riêng, căn chờ, từ điển và bản ghi, trừ ô người đã đưa vào trên dòng thành hàng
slug: nap-tep-so-dien-thoai-trong-o
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: [nhap-tep]
status: draft
approved_by:
approved_at:
design_doc: _acceptance/nap-tep-so-dien-thoai-trong-o/design.md
---

# Acceptance Contract: nap-tep-so-dien-thoai-trong-o

## Context

Hàng tách từ NT-C sau vòng chấm 3 (AC-5 cũ của NT-C), theo lời chủ kho đã duyệt trước ở Hỏi-2 của NT-C
(`_acceptance/nap-tep-doc-dung-gia-tri/tach-bo-do.md`). NT-C đã gộp không có bộ dò (#335): hôm nay số điện thoại của chủ nhà
nằm trong ô ghi chú, hay ô giá bị Excel bỏ số 0 đầu, đi thẳng vào hàng. Mã và phép đo của bộ dò ở commit `a056343ea`.
Chữ «hàng» trong hợp đồng này là nhãn của Listing (`ontology/labels.yaml`); chữ hiện trên nút theo Hỏi-2.

Source input: AC-5 và Out of scope của NT-C nguyên văn ở `_acceptance/nap-tep-doc-dung-gia-tri/tach-bo-do.md`; bốn điều
vòng 3 tìm ra (`_acceptance/nap-tep-doc-dung-gia-tri/review-findings.md` ở `3adaa593e`, Ngoài-1…8, Ngoài-11); lời chủ kho
17/12 và 18/12 trong sổ NT-C.

## Criteria

- AC-1 (cross-layer): Given ô của cột không nói về người (ghi chú, giá, số, diện tích, ngày, mã căn, trường riêng) chắc có
  số điện thoại — đủ số 0 đầu, +84 hay 0084, viết liền hoặc chia cụm theo bảng «cụm quen» của thiết kế, ngăn bằng đúng một
  loại dấu cách, chấm hay gạch — hoặc có địa chỉ, When người xem trước rồi Áp, Then ô mang dấu «Cần người», không có nút
  đưa vào, không vào hàng; bước Giá trị và mã hiện một dòng cho mỗi cột với đúng số ô, không mang chữ của ô.
- AC-2: Given ô khác mà còn có thể chứa số điện thoại từ 9 chữ số — ở cột chữ là cụm từ 9 chữ số không nhận chắc là ngày, giờ
  hay tiền; ở cột giá, diện tích và ngày là ô có dạng số điện thoại không tận cùng 000; ở cột đếm theo Hỏi-1; ở cột mã căn là
  mã không tra ra căn mà có cụm dạng số điện thoại, When xem trước, Then ô mang dấu «Cần người» với lý do «có thể là số điện
  thoại»; ở cột chữ, giá, số và ngày là một câu có chữ của ô và hai nút, nút không đưa vào chọn sẵn; ở cột mã căn và cột chọn
  trong danh sách không có nút.
- AC-3 (cross-layer): Given một ô của AC-2 có hai nút, When người bấm nút đưa vào rồi Áp, Then ô được đọc như khi không có
  luật này (cột chữ nhận nguyên chữ của tệp, cột giá và số nhận giá trị hay câu hỏi của chính cột) và vào đúng hàng của
  dòng; máy chủ xét lại chữ của tệp và bỏ qua lựa chọn ấy ở ô của AC-1, ở cột mã căn và cột chọn, và khi giá trị gửi lên là
  rỗng; lựa chọn không bao giờ được nhớ cho lần nạp sau.
- AC-4 (cross-layer): Given chưa ai bấm nút đưa vào, When Áp xong, Then không số điện thoại nào từ 9 chữ số — viết liền hay cắt
  cụm kiểu nào, kể cả mất số 0 đầu, chỉ có 84, hai số liền nhau hay đứng sát chữ khác, trừ các dạng ghi ở Out of scope — có ở
  hàng, trường riêng, lựa chọn của trường riêng, căn chờ khớp, từ điển của sàn hay bản ghi lần nhập; phép quét đọc mọi cột
  chữ, số, tiền và json của mọi bảng có `company_id`.
- AC-5 (cross-layer): Given ô có số điện thoại hay địa chỉ, ở dòng thành hàng hay không thành hàng (mã trùng không lấy, mã bị
  Excel đổi thành ngày, căn đã có hàng đang mở), When Áp, Then bản ghi lần nhập giữ ô ấy với đúng vị trí và lý do, chữ đã che;
  ô người đã bấm đưa vào mà dòng không thành hàng vẫn bị che phần số (luật chủ kho 18/12); che đúng khi BẤT KỲ cách đọc nào của
  bộ dò thấy dạng số điện thoại, kể cả ô trông như số tiền tròn trọn ô ở cột chữ.
- AC-6: Given ô thường không có số điện thoại hay địa chỉ — tiền tận cùng 000 viết nhóm nghìn hay có đơn vị, một ngày, hai ngày
  đủ năm, giờ, mã căn kèm tầng, ghi chú có chữ đường, phường, quận mà không có tên riêng theo sau, và số lớn nhất cột đếm giữ
  được («2147483647» ở phòng ngủ), When xem trước, Then không ô nào bị hỏi hay chặn vì số điện thoại hay địa chỉ; trên các tệp
  mẫu của kho không quá 2 trên 1.000 ô ở cột chữ bị hỏi hay chặn vì số điện thoại; bài biên của `tests/tin-rao-gia-tri-rieng.test.ts`
  xanh không sửa.
- AC-7: Given bước Giá trị và mã và bước Xem trước có câu và dòng của hàng này, When Đầu chủ dùng chuột hay bàn phím ở 1024 và
  1440, nền sáng và tối, Then mỗi câu có lý do bằng chữ thường, hai nút là một nhóm chọn một (aria-pressed) dùng được bằng Tab
  và Enter, chữ của câu và nút dựng từ nhãn theo Hỏi-2, không chữ nào tràn hay bị cắt, axe không lỗi nặng mới, không nhãn nào
  viết cứng trong `src/`.
- AC-8: Given các đường đã có của Nạp tệp sau NT-C (đọc giá, ngày, số kiểu Việt, giá lệch xa, ô Excel đổi thành ngày, mã căn
  trùng) và hộp dán vào Bảng hàng, When hàng này xong, Then chúng làm như trước trên tệp không có số điện thoại hay địa chỉ
  (bảng trả về giống từng byte bản trước hàng này); hộp dán để lại dòng có ô bị hỏi với đúng lý do; mọi bài cũ của NT-C, NT-B
  và hộp dán xanh, bài cũ chỉ đổi ở ca có số điện thoại, mỗi ca đổi ghi ở `evidence/bai-cu-da-doi.md`.

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — trả lời câu «có thể là số điện thoại» (AC-2, AC-3, AC-7) | chặn — không có mục Nạp tệp | được — như Đầu chủ | chặn — không có mục Nạp tệp |

## Coverage

Quét Zwicky bằng tay từ AC-5 của NT-C và bốn điều vòng 3; ô «sau» và «không» ở Out of scope.

- Trục loại cột: chữ (ghi chú, trường riêng chữ) · giá · diện tích · đếm · ngày · mã căn · chọn trong danh sách · cột đã bỏ
  [thước CE: loại cột của `src/modules/imports/column-facts.ts`] → AC-1, AC-2, AC-3, AC-6.
- Trục cách viết số: đủ số 0 · mất số 0 · 84 trần · +84 · 0084 · di động · bàn · chín dấu ngăn · mọi cách cắt cụm · chữ đứng
  trước và sau · hai số liền nhau → AC-1, AC-2, AC-4.
- Trục câu trả lời: chưa ai trả lời · bấm đưa vào · bấm rồi đổi ý · giá trị rỗng · trả lời cho ô không có nút · đòi «nhớ» →
  AC-3, AC-4.
- Trục số phận dòng: thành hàng · mã trùng không lấy · mã bị Excel đổi thành ngày · căn đã có hàng · căn chờ khớp mới → AC-4,
  AC-5.
- Trục cách đọc của bộ dò: đọc tiền bật · tắt · cột đổi đích sau câu trả lời → AC-5.
- Trục nơi lưu: hàng · trường riêng · lựa chọn trường riêng · căn chờ khớp · từ điển của sàn · bản ghi lần nhập → AC-4, AC-5.
- Trục ô thường dễ nhầm: tiền, ngày, giờ, mã căn kèm tầng, chữ đường/phường không tên riêng, biên cột đếm → AC-6.
- Trục màn: bước Giá trị và mã · Xem trước × 1024, 1440 × sáng, tối × chuột, bàn phím → AC-7.
- Trục đường cũ: tệp sạch · hộp dán · bài cũ của NT-B, NT-C → AC-8.

## Đường đo

bỏ đường-đo — hàng tách từ NT-C, không có ô cơ hội riêng; ngưỡng «không số nào lọt» là chính AC-4, đo bởi E4 và E5.

## Out of scope

- Gộp biến thể viết và hỏi một lần cho mỗi nhóm giá trị — NT-C2.
- Số điện thoại viết bằng chữ, chẻ qua hai ô, có chữ cái chen giữa các chữ số, hay dưới 9 chữ số: máy không dò.
- Số mất số 0 đầu hay chỉ có 84 mà tận cùng 000 và viết như tiền («900.000.000»), số mà các chữ số đọc ra một ngày đủ năm có
  thật: máy coi là tiền, là ngày.
- Số bàn mất số 0 đầu trong cột đếm (phòng ngủ, số tầng): máy đọc là số của cột (theo Hỏi-1 a).
- Mã 10 chữ số viết liền có dạng di động, như một mã số thuế 03…: máy coi là số điện thoại, không có nút đưa vào.
- Số điện thoại trong tên cột và tên tệp: không dò.
- Hộp dán vào Bảng hàng không có bước trả lời: dòng có ô bị hỏi không được thêm, hộp nêu lý do; người sửa chữ rồi dán lại,
  hoặc dùng Nạp tệp.
- Tách ô nhiều nghĩa, đưa phần chữ còn lại vào ghi chú của hàng — NT-C3; ở hàng này ô có số điện thoại không vào hàng cả ô.
- Đoán số gốc của ô Excel đã đổi thành ngày; dò ngày bị Excel kiểu Mỹ đảo ngày và tháng.
- Dò lại số điện thoại trong các lần nhập đã ghi trước hàng này.
- Nạp lại tệp để cập nhật căn đã có hàng — một trong bảy việc để sau của đợt.

## Notes

- Hạng T3: hàng đổi luật «personal-data-stays-out» của `ontology/entities/ImportRun.yaml` (mang lại từ `a056343ea`), nên có
  thêm Cổng 1.5 duyệt kế hoạch.
- Luật sản phẩm: chạm SP-4 (phần nội bộ không ra trang khách) theo chiều giữ — số chủ nhà không vào hàng thì không thể ra
  trang khách qua «Chép cho khách».
- Phát hiện cũ ngoài hợp đồng của NT-C chuyển sang hàng này: Ngoài-1 (chữ «tin», Hỏi-2) · Ngoài-2 (`isRowMade` và tham số
  trùng tên — sửa ở S3) · Ngoài-3 (che theo mọi cách đọc, AC-5) · Ngoài-4, 5, 6, 7, 8 (phép đo, E2, E4) · Ngoài-11 (ghi chú
  thường bị coi là địa chỉ, AC-6).
- Trước lượt chấm: chạy thử trên mini đủ mọi bộ của `suite_keys`, kể cả `make check` (bài học vòng 3 của NT-C).
