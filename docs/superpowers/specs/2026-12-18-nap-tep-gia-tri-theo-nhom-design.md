# Nạp tệp: hỏi mỗi nhóm giá trị một lần (NT-C2) — thiết kế

Hàng lộ trình NT-C2 (đợt `nap-tep-1`, mã GT1, GT2; mốc Ra mắt 21/12/2026). Hợp đồng:
`_acceptance/nap-tep-gia-tri-theo-nhom/contract.md`. Đứng trên NT-C (#335, đã gộp ở `fe0605834`).

## Bài toán

Trang đợt `nap-tep-1` chốt: «Giá trị được gộp biến thể rồi hỏi một lần cho mỗi nhóm … Lần nhập sau cùng dạng tệp không
còn câu hỏi nào». Hôm nay (đo trên mã NT-C):

- Một câu hỏi giá trị là một chữ đã `fold` (bỏ dấu, hoa thường, dấu cách thừa). «Thô» và «Thô.» là hai câu.
- Ô trả lời là ô gõ tay, trong khi cột tập đóng chỉ nhận một trong vài giá trị.
- Câu trả lời ở Loại căn (`Unit.propertySubType`), Phí (`Listing.feeInclusion`), Nội thất (`Listing.furnished`), Người ở
  (`Listing.occupantType`) không được nhớ: `valueSetOf` không nhận cả bốn, và `learnAtEnd` còn bỏ mọi trường `Unit.*` trừ
  hướng. Tệp dạng thật hỏi 6 câu Loại căn mỗi lần nạp.
- Cột chữ tự do có đích chuẩn (Pháp lý) không hỏi gì: 53 cách viết thành 52 chữ trong tin.

## Phương án

1. **Khoá nhóm.** Một hàm thuần `groupKey(raw)` cạnh `fold` trong `company-config/rules.ts`: `fold`, rồi mọi ký tự dấu câu
   và ký hiệu (Unicode `P`, `S`) thành dấu cách, trừ các dấu mang nghĩa `? < > + ~ ≤ ≥ % =`; gộp dấu cách, cắt hai đầu.
   «Sổ-hồng.» → «so hong»; «LK-XK» → «lk xk», khác «LK»; «Sổ hồng?» giữ nhóm riêng, «> 2 tỷ» khác «< 2 tỷ». Không bỏ từ
   nào (Hỏi-1).
2. **Câu nhóm.** `questionsOf` (`imports/table.ts`) gom các câu `unknown-value` cùng cột theo khoá nhóm thành một câu:
   cách viết nhiều ô nhất đứng đầu (hoà thì gặp trước), tối đa ba cách viết khác, tổng ô, và các giá trị của cột. Câu
   nghi ngờ của NT-C (`isAskedReason`) không vào nhóm.
3. **Trả lời bằng nút.** `ValueBox` (`imports/ui/value-questions.tsx`) vẽ câu nhóm bằng một nút mỗi giá trị cộng
   «Giữ chữ gốc». Bấm một nút ghi cùng câu trả lời vào khoá `valueKey` của mọi cách viết trong nhóm, `remember: true`;
   «Giữ chữ gốc» ghi `value: null, remember: false`. Câu nghi ngờ giữ ô nhập như nay.
4. **Nhớ.** `STANDARD_VALUE_SETS` thêm bốn trường tập đóng ấy (Hỏi-3); bộ lọc `Unit.*` trong `learnAtEnd`
   (`imports/store.ts`, chỉ hàm này) thôi loại `Unit.propertySubType`. Từ điển vẫn lưu từng cách viết (≤ 40 ký tự),
   không migration. Lần nạp đọc từ điển theo khoá nhóm: `closedValue` (`imports/mark.ts`) so `groupKey` của chữ trong ô với
   `groupKey` của chữ đã nhớ, nên «LK.» ở lần sau khớp «LK» đã nhớ. Màn lớp riêng 7e không đổi.
5. **Trường riêng chọn một mới tạo.** Lựa chọn dựng theo nhóm: mỗi nhóm một lựa chọn mang cách viết nhiều ô nhất; sau Áp
   các cách viết khác vào từ điển như mục 4.
6. **Chữ tự do có đích chuẩn** (Pháp lý, Tài chính): ô của một nhóm nhiều cách viết ghi cách viết nhiều ô nhất, dấu
   «Máy sửa», không hỏi (Hỏi-2).

Lối bỏ: lưu một dòng từ điển cho cả nhóm. Nó đổi cột `rawFold` và luật «một cặp cho mỗi chữ đã gập» của
`CompanyValueAlias`, đòi migration và đổi màn 7e; lưu từng cách viết và đọc theo khoá nhóm cho cùng kết quả ở nạp tệp.

## Đường đo

Bảng ngưỡng ở mục «Đường đo» của hợp đồng (Hỏi-4). Số đo bằng E4 trên `dang-that.xlsx` và một tệp mới dựng tay.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->

### 1. Luồng

- Suôn sẻ: Nạp tệp → Ghép cột → bước Giá trị và mã: mỗi nhóm một câu, bấm một nút → Xem trước → Áp. Lần nạp sau cùng
  dạng tệp: bước Giá trị và mã không còn câu nhóm nào.
- Biên: nhóm chỉ một cách viết vẫn là một câu như hôm nay, nhưng bằng nút. Cột có hơn tám giá trị (trường riêng chọn
  một): nút xuống dòng, không cuộn ngang.
- Lỗi & quay lại: không trả lời thì ô giữ chữ gốc như hôm nay. «Quay lại» giữ câu trả lời; đổi đích của cột thì câu trả
  lời của cột ấy bỏ, như hôm nay.

### 2. Kiểm kê màn

| Màn                     | MỘT việc của màn                              | Vào từ / ra tới       |
| ----------------------- | --------------------------------------------- | --------------------- |
| ImportScreen (nhap-tep) | Đưa tệp hàng vào Bảng hàng, thấy trước từng ô | Thanh bên / Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                 | Màn      | Hiển thị gì                                           | Người làm gì tiếp     |
| -------------------------- | -------- | ----------------------------------------------------- | --------------------- |
| ST-nhap-tep-chua-chon      | nhap-tep | như hôm nay                                           | chọn tệp              |
| ST-nhap-tep-dang-doc       | nhap-tep | như hôm nay                                           | chờ                   |
| ST-nhap-tep-da-doc         | nhap-tep | câu nhóm: cách viết, số ô, nút giá trị, «Giữ chữ gốc» | bấm một nút hoặc Tiếp |
| ST-nhap-tep-goi-y-gop      | nhap-tep | như hôm nay                                           | gộp hay không         |
| ST-nhap-tep-trang-qua-tran | nhap-tep | như hôm nay                                           | chọn trang khác       |
| ST-nhap-tep-tep-loi        | nhap-tep | như hôm nay                                           | chọn tệp khác         |
| ST-nhap-tep-o-loi          | nhap-tep | như hôm nay                                           | đọc lý do             |
| ST-nhap-tep-may-doan       | nhap-tep | như hôm nay                                           | xác nhận              |
| ST-nhap-tep-may-doan-hong  | nhap-tep | như hôm nay                                           | đi tiếp               |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Tiêu đề câu nhóm: «"LK" · cột Loại căn · 12 ô», dòng dưới «Cũng viết: lk, Lk., LK » khi nhóm có hơn một cách viết.
- Nút đang chọn đổi kiểu (`secondary`) và mang `aria-pressed`; bấm lại nút khác đổi câu trả lời.
- Bàn phím: Tab tới từng nút, Enter hay Space chọn. Không bẫy focus.
- Khổ 1024 và 1440: nút xuống dòng trong khung câu; dưới 768 màn nói thẳng là dùng trên máy tính (như nay).

### 5. Xuất xứ component

| Component     | Nấc     | Vì sao                                                           |
| ------------- | ------- | ---------------------------------------------------------------- |
| `Button` (ui) | dùng    | đã dùng cho câu mã trùng ngay cạnh, cùng kiểu chọn một           |
| `ValueBox`    | mở rộng | cùng khung `fieldset` và dòng lý do; thêm nhánh nút cho câu nhóm |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: màn Nạp tệp đã là luồng nhiều bước (nhóm khuôn `luong-nhieu-buoc`, màn mẫu `src/app/(app)/nhap-tep/page.tsx`);
hàng này chỉ đổi thân bước «Giá trị và mã», không thêm bước.

### 7. Thẻ việc

| Trường     | Giá trị                                                                |
| ---------- | ---------------------------------------------------------------------- |
| Ai dùng    | Đầu chủ, Trưởng nhóm                                                   |
| Việc chính | Đưa tệp hàng đang dùng vào Bảng hàng, trả lời mỗi nhóm giá trị một lần |
| Tần suất   | mỗi tuần                                                               |
| Số bản ghi | hàng trăm trở lên                                                      |
| Thiết bị   | máy tính                                                               |

<!-- UX-SPEC-TEMPLATE>>> -->
