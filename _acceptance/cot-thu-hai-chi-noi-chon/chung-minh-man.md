# Chứng minh màn — cot-thu-hai-chi-noi-chon

Lối «màn mẫu mới» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, chính màn này). Hàng IA-3 dời hai lối lọc
của Bảng hàng ra khỏi cột thứ hai: trạng thái lên dải thẻ trên bảng, góc nhìn đã lưu vào nút «Góc nhìn» trên thanh công
cụ; nút gập cột thứ hai làm như mẫu Verve. Không thêm màn.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | Sheet chia mỗi khu một tab và lọc bằng cột; tab Sheet theo khu thành góc nhìn lưu | khu là chỗ đi (cột thứ hai); lọc theo cột (ô lọc Trạng thái) | tab theo khu thành mục cột | lối B chủ kho chọn: cột chỉ nơi chốn, góc nhìn lên thanh công cụ |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng IA-3 đổi chỗ hai lối lọc trong cùng màn, dải thẻ và nút «Góc nhìn» ghép từ `Button`, `Popover` của bộ kit |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại: ba ứng viên và lựa chọn là của hàng 4; hàng IA-3 không đổi khung của màn. Dải thẻ trạng thái ở bậc
`trong-kho` (`Button` của bộ kit, `aria-pressed`); đã tra `c-toggle-group-5` (Filter Control) và `data-grid-filtering-2`
(status tabs) trong danh mục ReUI ghim 2026-11-11 để so dáng — không xuống bậc vì nút của kho làm được việc (quyết định
0023).

### Ma trận trạng thái

Hàng này đo lại các trạng thái của màn mẫu Bảng hàng với ba phần mới: dải thẻ trạng thái, nút «Góc nhìn», tay gập cột thứ
hai. Trạng thái của vùng Lưới cũ giữ căn cứ của 2a và 2c.

| Trạng thái       | Kết quả  | Căn cứ |
| ---------------- | -------- | ------ |
| Chờ tải          | đạt      | tests/second-column-views.test.tsx (views button · comes with the first paint: nút có sẵn trong bản vẽ của máy chủ, không khung chờ); tests/data-region-lead.test.tsx (dải thẻ đứng trên thanh công cụ từ lần đo đầu); tests/e2e/screens/screens.spec.ts (vùng Lưới) |
| Trống            | đạt      | tests/second-column-views.test.tsx (no view yet shows the hint in the list); tests/e2e/screens/screens.spec.ts (vùng Lưới, không đổi) |
| Không có dòng nào khớp | đạt | tests/dia-ly.test.tsx (editing a box … no rows, said so, with the way out: «Xoá lọc» xoá luật gõ, giữ nơi đang chọn); tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts (AC-2: thẻ trạng thái giữ nơi và ô lọc đã gõ, không tải lại trang); tests/e2e/screens/screens.spec.ts (công thức khong-khop) |
| Lỗi              | đạt      | tests/second-column-views.test.tsx (a failed save keeps the typed name, says so and offers «Thử lại»; views that could not be read: the list says so and the rest of the shell still works) |
| Một phần hỏng    | đạt      | tests/second-column-views.test.tsx (góc nhìn không đọc được: nút báo trong danh sách, dải thẻ và cột thứ hai vẫn dùng được); tests/e2e/screens/screens.spec.ts (công thức mot-phan-hong của vùng Lưới) |
| Chữ dài          | đạt      | tests/second-column-views.test.tsx (a long name is cut at 24 characters on the button — Hỏi-1); tests/e2e-db/goc-nhin.spec.ts (tên dài cắt bằng «…», đủ tên khi rê) |
| Không đủ quyền   | đạt      | tests/second-column-views.test.tsx (a refusal (403) shows the sentence of row 9e and nothing to try again) |
| Xung đột khi lưu | không áp | Góc nhìn là của riêng người lưu (hàng 2c, AC-7); thẻ trạng thái và tay gập không ghi gì lên máy chủ |
| Phiên hết hạn    | không áp | Của khung (App Shell), không của vùng |
| Mất mạng khi lưu | đạt      | tests/second-column-views.test.tsx (a failed save keeps the typed name — lời gọi không tới máy chủ và lỗi 500 cùng ra `failed` ở `readOutcome`); độ rộng và nếp gập cột lưu ở cookie trên máy, không cần mạng — tests/column-cookie.test.ts |
| Link hết hạn     | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ. Địa chỉ góc nhìn đã xoá: tests/e2e-db/goc-nhin.spec.ts (remove) |

### Khối

| Khối         | Bậc       | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| ------------ | --------- | ------ | ----------------- | ----------------- | ---- |
| DataRegion   | trong-kho |        |                   |                   |      |
| PageHeader   | trong-kho |        |                   |                   |      |
| TouchTarget  | trong-kho |        |                   |                   |      |
| Button       | trong-kho |        |                   |                   |      |
| Popover      | trong-kho |        |                   |                   |      |
| Tooltip      | trong-kho |        |                   |                   |      |
| Badge        | trong-kho |        |                   |                   |      |

Dải thẻ trạng thái (`src/modules/listings/ui/status-strip.tsx`) là một hàng `Button` của shadcn có `aria-pressed`, bọc
`TouchTarget` để chạm đủ 44 px dưới khổ 768; nó vào vùng qua chỗ `lead` mới của `DataRegion` (chỉ thêm, không lead thì vùng
vẽ và đo như cũ — tests/data-region-lead.test.tsx). Nút «Góc nhìn» (`src/modules/listings/ui/views-button.tsx`) là `Button`
mở `Popover`, dấu «đã đổi» là `Badge` của ReUI. Tay gập cột thứ hai làm như Verve bằng `Tooltip` của shadcn, độ rộng
192–320 px lưu ở cookie `app_shell_cot2_rong` (Hỏi-2). Hai tệp mới nằm trong `src/modules/listings/ui/`, không trong
`src/components`; không khối nào mới vào kho ở hàng này, nên không có dòng sổ khối và mục Vùng.
