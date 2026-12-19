# DT-5 — Dự án của căn chờ khớp

Hợp đồng: `_acceptance/du-an-cho-khop/contract.md`. Sổ lựa chọn: `_acceptance/du-an-cho-khop/decisions.jsonl`. Hình:
`_acceptance/du-an-cho-khop/phac/`. Bản này theo lối máy khuyên ở sáu câu Hỏi; chủ kho chọn khác thì sửa lại trước khi lập
kế hoạch.

## Ý chính

Căn mà danh mục chưa có hôm nay không nói được nó thuộc dự án nào. Hàng này cho nó một dự án: của danh mục, hoặc một **dự án
chờ khớp** mang đúng chữ sàn gõ. Khi danh mục có dự án ấy, một người khớp một lần thì mọi căn của dự án chuyển theo, và chữ sàn
gõ ở lại làm tên gọi riêng.

## Dữ liệu

- Bảng mới cho `PendingSubdivision` (DT-4 đã khai), theo đúng kiểu bảng tên gọi riêng của sàn: có `company_id`, ép RLS, vai
  ứng dụng không sở hữu bảng, quyền tối thiểu, một ca trong bộ kiểm cách ly. Một dòng sống cho một cách viết đã chuẩn hoá (bỏ
  dấu, gộp khoảng trắng, chữ thường), giữ bằng chỉ mục duy nhất nên hai người lưu cùng lúc vẫn ra một dòng.
- `PendingUnit` thêm một liên kết tuỳ chọn tới dự án chờ khớp, cạnh dự án danh mục đã có. Căn chỉ mang một trong hai, trừ sau
  khi khớp: khi ấy nó mang dự án của danh mục và giữ liên kết để biết nó đã chuyển từ đâu.
- Dự án hiện ra của một căn chờ, theo thứ tự: dự án của căn danh mục đã khớp → dự án của danh mục mà căn mang → tên dự án chờ
  khớp → «—». Một chỗ tính duy nhất ở đường đọc Bảng hàng; hồ sơ, cây Dự án, bộ lọc và bản chép đọc cùng giá trị ấy.
- Không ghi vào danh mục dùng chung.

## Các cửa

- **Nhận ra tên dự án**: nhận một chữ, trả dự án của danh mục, dự án chờ khớp của sàn, các tên gần giống, hoặc không có. Ô Dự
  án và hộp «Gán dự án» dùng nó; NT-D gọi lại đúng cửa này nên không có luật nhận tên thứ hai.
- **Chọn dự án cho căn** (một căn hay nhiều căn): dự án của danh mục hoặc chữ sàn gõ. Chữ mới thì tạo dự án chờ khớp trong
  cùng giao dịch. Chữ trùng tên một dự án của danh mục thì dùng dự án của danh mục.
- **Khớp dự án**: khoá dòng, ghi dự án của danh mục vào dòng và vào mọi căn của nó, rồi chạy phép khớp căn đã có bên trong dự
  án. Phép khớp căn hôm nay hỏi từng mã một; hàng này phải hỏi theo lô, để số câu hỏi không tăng theo số căn.
  Cửa chọn dự án cho căn khoá cùng dòng ấy và đọc lại nó: dự án vừa được khớp thì căn nhận luôn dự án của danh mục, nên không căn
  nào bị bỏ lại.
- **Gỡ tên dự án**: tên chưa khớp thì chỉ khi không căn sống nào mang nó. Tên đã khớp thì gỡ được bất cứ lúc nào, vì căn đã có dự án
  của danh mục; đó là đường chữa một lần khớp nhầm.
- Lưu ở Thêm căn và ở hồ sơ là một giao dịch với lần chào: hoặc cả hai được ghi, hoặc không gì được ghi.

## Chồng vùng

| Tệp                                                                                       | Hàng đang mở                           | Cách xử                                                                                                |
| ----------------------------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `src/modules/company-config/index.ts`, `rules.ts`, `ui/layer-screen.tsx` và bài của chúng | #362 (NT-C2); `index.ts` còn chạm DT-7 | viết sau khi #362 và DT-7 gộp                                                                          |
| `src/modules/catalog/index.ts`, `server.ts`, `read-units.ts`                              | #281, DT-7                             | hàng này chỉ đọc danh mục; dự tính không sửa                                                           |
| `src/modules/listings/index.ts`, `ui/listing-record-full.tsx`, `src/generated/*`          | DT-7                                   | viết sau khi DT-7 gộp                                                                                  |
| `src/modules/listings/ui/record-parts/draft-unit*.tsx`                                    | BH-5 (cả thư mục `listings/ui`)        | viết sau khi BH-5 gộp                                                                                  |
| `next.config.ts` (thêm một địa chỉ Cài đặt)                                               | không có                               | ngoài vùng DT, cần giám sát cho                                                                        |
| `design/patterns/ho-so-can.md`, `design/behaviors.md` T4                                  | `behaviors.md` là của dãy BH           | câu «Dự án là chữ đọc lúc sửa» phải thêm ngoại lệ căn chờ khớp; giám sát cho hàng này sửa đúng dòng ấy |

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: «Thêm căn» → gõ mã danh mục chưa có → gõ dự án, chọn một dòng → «Lưu căn» → Bảng hàng có căn mang dự án ấy. Về sau: Cài đặt › Dự án chờ khớp → «…» › «Khớp với danh mục» → chọn dự án → «Khớp 214 căn» → mọi căn mang dự án của danh mục.
- Biên: để trống ô Dự án thì lưu được như hôm nay; chữ gõ trùng một dự án đã có thì dùng dự án ấy; căn đã có trong danh mục thì dự án chỉ để đọc.
- Lỗi & quay lại: lưu hỏng thì chữ đã gõ còn nguyên và có câu nói lý do, bấm lưu lại được; dự án vừa được người khác khớp thì căn nhận luôn dự án của danh mục; vừa bị gỡ thì nói đúng điều ấy để chọn lại.

### 2. Kiểm kê màn

| Màn                      | MỘT việc của màn                                                          | Vào từ / ra tới                           |
| ------------------------ | ------------------------------------------------------------------------- | ----------------------------------------- |
| Inventory (inventory)    | Ghi dự án của một căn danh mục chưa có, và thấy nó như mọi dự án khác     | «Thêm căn», bấm một căn / ở lại Bảng hàng |
| Settings (company-layer) | Khớp một dự án sàn đã gõ với danh mục, và gán dự án cho nhiều căn một lần | Cột thứ hai của Cài đặt / ở lại chỗ ấy    |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                     | Màn           | Hiển thị gì                                                                                                                                                                                                                         | Người làm gì tiếp                          |
| ------------------------------ | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| ST-inventory-loading           | inventory     | như hôm nay                                                                                                                                                                                                                         | chờ                                        |
| ST-inventory-empty             | inventory     | như hôm nay                                                                                                                                                                                                                         | như hôm nay                                |
| ST-inventory-error             | inventory     | như hôm nay                                                                                                                                                                                                                         | như hôm nay                                |
| ST-inventory-no-results        | inventory     | như hôm nay; lọc theo tên dự án chờ khớp thì ra đúng căn của nó                                                                                                                                                                     | bỏ bộ lọc                                  |
| ST-inventory-ho-so-ban-nhap    | inventory     | Dòng «Dự án», không bắt buộc. Gõ thì ra: dự án khớp chữ, kèm «Trong danh mục» hay «Dự án chờ khớp»; gần giống thì nhóm «Có phải dự án này?» với dòng cuối «Không phải, dùng «…»»; không có gì gần thì «Dùng «…» làm dự án chờ khớp» | chọn một dòng hoặc để trống, rồi «Lưu căn» |
| ST-inventory-ho-so-khe-da-dien | inventory     | Dự án của căn chờ; dưới tên có «Dự án chờ khớp» khi danh mục chưa có                                                                                                                                                                | bấm «Sửa» nếu sai                          |
| ST-inventory-ho-so-dang-sua    | inventory     | Căn chờ khớp: ô Dự án sửa được. Căn đã có trong danh mục: chữ đọc                                                                                                                                                                   | chọn lại, «Lưu»                            |
| ST-inventory-ho-so-sua-loi     | inventory     | Chữ đã gõ còn nguyên, câu lý do ngay dưới ô                                                                                                                                                                                         | sửa hoặc lưu lại                           |
| ST-company-layer-loading       | company-layer | khung bảng chờ như các chỗ khác                                                                                                                                                                                                     | chờ                                        |
| ST-company-layer-empty         | company-layer | Không có dự án nào chờ; không có nút                                                                                                                                                                                                | không cần làm gì                           |
| ST-company-layer-error         | company-layer | câu lỗi chung của bảng                                                                                                                                                                                                              | tải lại                                    |
| ST-company-layer-no-results    | company-layer | câu «không dòng nào khớp bộ lọc» chung                                                                                                                                                                                              | bỏ bộ lọc                                  |
| ST-company-layer-chon-nhieu    | company-layer | Ở «Căn chờ khớp»: thanh chọn có «Gán dự án», hộp dùng cùng ô Dự án                                                                                                                                                                  | chọn dự án, gán                            |
| ST-company-layer-vua-khop      | company-layer | Một câu: bao nhiêu căn đã chuyển, bao nhiêu căn đã vào đúng căn của danh mục                                                                                                                                                        | đi tiếp                                    |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Tên dự án tối đa 120 ký tự. Phím mũi tên, Enter, Esc như ô Căn. Chọn một dòng chưa ghi gì; chỉ nút lưu mới ghi.
- Hộp khớp chọn sẵn dự án của danh mục khi đúng một dự án trùng tên; không thì để trống và nút khớp chưa bấm được.

### 5. Xuất xứ component

| Component                  | Nấc (dùng / ghép / mở rộng / tạo)                     | Vì sao (1 dòng)              |
| -------------------------- | ----------------------------------------------------- | ---------------------------- |
| Ô Dự án                    | dùng Autocomplete của ReUI, theo cách ô Căn đang ghép | luật T5: khối gợi ý duy nhất |
| Danh sách «Dự án chờ khớp» | dùng lưới chung của Cài đặt                           | cùng kiểu với «Căn chờ khớp» |
| Hộp khớp, hộp gán          | dùng hộp biểu mẫu chung của Cài đặt                   | đã có ở «Gán dự án»          |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: hai màn đã có và giữ khuôn của chúng (`ho-so-can`, `luoi`). Đã tìm trong ReUI: không có mẫu ô gợi ý có nhóm kèm dòng «tạo mới»; hai mẫu gần nhất dùng khối khác với luật T5.

### 7. Thẻ việc

| Trường     | Giá trị                                                   |
| ---------- | --------------------------------------------------------- |
| Ai dùng    | Đầu chủ                                                   |
| Việc chính | Ghi một căn mà danh mục chưa có vào đúng dự án của nó     |
| Tần suất   | mỗi ngày nhiều lần; khớp dự án thì hiếm                   |
| Số bản ghi | dự án chờ: vài chục; căn của một dự án: hàng trăm trở lên |
| Thiết bị   | cả hai                                                    |

<!-- UX-SPEC-TEMPLATE>>> -->

## Ngày xong

Tính ngày 19/12, trả lời «hàng này có kịp 21/12 không».

- Mẫu: mọi PR gộp vào main từ 05/12 tới 19/12 có hợp đồng hạng T3, có migration mới và có tệp màn. Đo từ commit mã đầu tiên của nhánh
  tới lúc gộp, giờ đồng hồ, tính cả đêm và lúc chờ người. Được 15 hàng: 7,9 · 7,9 · 23,1 · 24,9 · 27,6 · 29,4 · 31,6 · 31,9 · 38,9 ·
  42,4 · 58,4 · 58,5 · 61,7 · 71,9 · 72,7 giờ. Giữa 31,9; một phần tư chậm nhất từ 58,5.
- Chỉ viết mã được sau khi BH-5 vào main. Ba hàng Bảng hàng trước (BH-1, BH-2, BH-4) mất 21,5 · 26,0 · 14,0 giờ. BH-5 mở tối 19/12.
- BH-5 nhanh nhất (trưa 20/12) rồi hàng này ở nhịp giữa: tối 21/12. BH-5 chậm nhất (khuya 20/12) rồi nhịp giữa: sáng 22/12. Cộng nhịp
  chậm: sáng 23/12. Chưa tính lượt đưa bản lên chính thức.
- Nhịp nhanh nhất từng có (7,9 giờ) thì xong tối 20/12. Không lấy làm mốc, vì chỉ 2 trong 15 hàng đạt.
- DT-6 đứng trên hàng này nên trễ theo. Dự báo cả mốc của máy, tính ngày 17/12, là 27/12 (`du-bao.json`).

Nạp danh mục trước ngày ra mắt (quyết định 0085): `make deploy` nạp mọi tệp của `db/danh-muc/`, thư mục ấy trên main đang trống. Bộ đọc
nhận tệp chỉ có tên dự án, hai mảng `complexes` và `rows` rỗng (đã chạy thử bộ đọc, không ghi cơ sở dữ liệu nào). Vậy chỉ cần tên các dự
án, một PR thêm tệp, rồi lượt đưa bản lên.
