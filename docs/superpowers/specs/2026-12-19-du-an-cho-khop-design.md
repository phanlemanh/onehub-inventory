# DT-5 — Dự án của căn chờ khớp

Hợp đồng: `_acceptance/du-an-cho-khop/contract.md`. Sổ lựa chọn: `_acceptance/du-an-cho-khop/decisions.jsonl`. Hình:
`_acceptance/du-an-cho-khop/phac/`. Bản này viết lại theo lời chủ kho ngày 19/12 ở Cổng Phạm vi, và theo lối máy khuyên ở bốn câu Hỏi.

## Ý chính

Căn mà danh mục chưa có hôm nay không nói được nó thuộc dự án nào. Hàng này cho nó một ô Dự án kiểu chọn liên hệ: **chọn trước,
chưa có mới tạo**. Dự án có sẵn là dự án của danh mục và dự án sàn đã tạo. Dự án sàn tạo là một mục riêng của sàn, nhiều căn cùng
trỏ tới; nhờ vậy về sau nối một mục với danh mục thì mọi căn chuyển theo.

## Các nơi khác làm thế nào

| Nơi                                                                                                   | Khi tên dự án chưa có                                                                                 |
| ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [RESO 2.1](https://dd.reso.org/DD2.1/Property/SubdivisionName)                                        | tên dự án là một trường chữ, không bắt chọn từ danh sách                                              |
| [Bright MLS](https://dullesarea.com/?p=78469)                                                         | chọn «None Available» rồi gửi yêu cầu thêm tên; từng phải dọn cách viết khác nhau của hơn 138.000 tên |
| [Canopy MLS](https://support.canopymls.com/kb/article/96-how-to-list-new-construction-in-canopy-mls/) | gửi yêu cầu thêm tên kèm giấy tờ                                                                      |
| [Airtable](https://support.airtable.com/v1/docs/linking-records-in-airtable)                          | tự tạo mục mới; viết lệch là thành mục khác                                                           |

Hàng này lấy chỗ tốt của hai phía: tạo được ngay như bảng tính, và hỏi «Có phải dự án này?» trước khi tạo để không sinh cách viết
thứ hai.

## Dữ liệu

- Bảng mới cho `PendingSubdivision` (DT-4 đã khai), theo đúng kiểu bảng tên gọi riêng của sàn: có `company_id`, ép RLS, vai
  ứng dụng không sở hữu bảng, quyền tối thiểu, một ca trong bộ kiểm cách ly. Một dòng cho một tên đã chuẩn hoá (bỏ dấu, gộp khoảng
  trắng, chữ thường), giữ bằng chỉ mục duy nhất nên hai người lưu cùng lúc vẫn ra một dòng.
- `PendingUnit` thêm một liên kết tuỳ chọn tới dự án sàn tự tạo, cạnh dự án danh mục đã có. Căn chỉ mang một trong hai, cơ sở dữ
  liệu giữ luật ấy: đổi sang cái này thì bỏ cái kia. Liên kết đi theo cặp sàn và dự án, nên không trỏ được sang dự án của sàn
  khác.
- Cột nối dự án sàn tự tạo với dự án của danh mục có sẵn trong bảng như DT-4 đã khai, và để trống: hàng này không cửa nào ghi nó.
- Dự án hiện ra của một căn chờ, theo thứ tự: dự án của căn danh mục đã khớp → dự án của danh mục mà căn mang → tên dự án sàn tự
  tạo → «—». Một chỗ tính duy nhất ở đường đọc Bảng hàng; hồ sơ, cây Dự án, bộ lọc và bản chép đọc cùng giá trị ấy. Cột Dự án ở
  «Căn chờ khớp» là đường đọc thứ hai, cũng phải thấy dự án sàn tự tạo. Cây Dự án hôm nay bỏ căn không có tên toà; hàng này đếm cả
  căn ấy ở mục dự án.
- Không ghi vào danh mục dùng chung.

## Các cửa

- **Tìm dự án**: nhận một chữ, trả dự án của danh mục trước, dự án sàn tự tạo sau, các tên gần giống, và có cho tạo hay không. Mỗi
  dòng nói nguồn của nó. Dự án tự tạo không còn căn nào mang, hoặc trùng tên với danh mục, thì không trả. Ô Dự án ở ba chỗ (Thêm căn,
  hồ sơ, hộp «Gán dự án») đều dùng cửa này; NT-D gọi lại đúng cửa này nên không có luật nhận tên thứ hai.
- **Chọn dự án cho căn** (một căn hay nhiều căn): dự án của danh mục, dự án sàn tự tạo, hoặc tên mới. Tên mới thì tạo trong cùng
  giao dịch. Tên trùng một dự án của danh mục thì dùng dự án của danh mục; trùng hai dự án của danh mục thì từ chối và đưa cả hai
  ra để người chọn.
- **Chọn dự án của danh mục** ở ô nào cũng vậy: tìm mã căn trong dự án ấy trước, rồi mới xét căn đang có lần chào mở hay không.
  Thêm căn: có đúng một căn thì lần chào vào thẳng căn danh mục, không sinh căn chờ. Hồ sơ: căn chờ được khớp như ở hộp gán. Căn
  danh mục ấy đang có lần chào mở thì từ chối, không gì được ghi.
- **Căn mang dự án sàn tự tạo thì không đường khớp nào đụng tới**: nút «Khớp với danh mục», hộp gán và lượt sau nạp đều bỏ qua.
  Phép khớp hôm nay tìm mã trên mọi dự án khi căn chưa có dự án danh mục, nên không bỏ qua thì căn của dự án này có thể vào nhầm
  căn trùng mã của dự án khác, và không đổi lại được.
- **Thêm lần chào cho một căn chờ đã có**: cửa tìm căn trả luôn dự án của nó, ô Dự án chỉ để đọc; muốn đổi thì đổi trong hồ sơ.
  Căn ấy chưa có dự án thì nhận dự án vừa chọn.
- Lưu ở Thêm căn và ở hồ sơ là một giao dịch với lần chào: hoặc cả hai được ghi, hoặc không gì được ghi.

## Ô mẫu và màn cùng khối

Chủ kho nói «tương tự như Contact». Kho chưa có ô nào chọn liên hệ có sẵn: phần Chủ nhà trong hồ sơ là hai ô gõ tay (`owner-part.tsx`), máy
nhận ra liên hệ cũ theo số sau khi lưu. Ô «chọn trước, chưa có thì tạo» duy nhất đang có là ô Mã căn (`draft-unit-code.tsx`), nên ô Dự
án dùng lại đúng khối ấy: mỗi gợi ý một dòng, có sẵn trước, dòng tạo ở cuối, cùng cách phím. Khác hai chỗ: dòng phụ nói nguồn («Trong
danh mục», «Sàn tự tạo») thay cho toà và dự án; dòng tạo mang chữ vừa gõ, vì chữ ấy thành tên dự án. Bảng màn cùng khối: mục
Notes của hợp đồng.

## Lối cho VNRE

Đọc [tài liệu VNRE](https://vnre.io/docs) và `openapi.json` ngày 19/12, bản 0.2.0:

- Chưa có cửa nào liệt kê hay tìm dự án. Danh bạ nhà (`/v1/properties`) buộc phải đưa sẵn mã hay tên dự án; tên trùng nhiều dự án thì
  trả lỗi `AMBIGUOUS_PROJECT`.
- Dự án có mã số riêng (`projectId`, số nguyên), tên ở `subdivisionName`, cùng tên trường với kho này.
- Mỗi tổ chức có hạn mức lượt gọi theo ngày. Trang điều khoản không nói có được lưu bản sao trong sản phẩm hay không.

Vì vậy lối nối là **nạp dự án của VNRE vào danh mục dùng chung**, không gọi VNRE mỗi lần gõ. Ô Dự án đọc danh mục như hôm nay nên không
đổi gì. Hàng nối VNRE, tách riêng, sẽ: thêm mã VNRE cho dự án trong danh mục, nạp theo lịch, và nối các dự án sàn đã tự tạo (khớp
một lần, mọi căn chuyển theo). Hàng ấy cần từ VNRE:

1. một cửa trả danh sách dự án, có phân trang và tìm theo tên;
2. mã dự án không đổi, tên chính, các tên gọi khác, tỉnh hay khu vực để phân biệt hai dự án trùng tên;
3. mốc cập nhật để chỉ lấy phần đổi, và dự án bị gộp thì trỏ tới mã mới như toà và căn đang làm (`mergedInto`);
4. lời cho phép lưu danh sách ấy trong sản phẩm và hiện tên dự án ở trang gửi khách.

## Chồng vùng

| Tệp                                                                                       | Hàng đang mở                           | Cách xử                                                                                                |
| ----------------------------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `src/modules/company-config/index.ts`, `rules.ts`, `ui/layer-screen.tsx` và bài của chúng | #362 (NT-C2); `index.ts` còn chạm DT-7 | viết sau cùng, khi #362 và DT-7 gộp                                                                    |
| `src/modules/catalog/index.ts`, `server.ts`, `read-units.ts`                              | #281, DT-7                             | hàng này chỉ đọc danh mục; dự tính không sửa                                                           |
| `src/modules/listings/index.ts`, `ui/listing-record-full.tsx`, `src/generated/*`          | DT-7                                   | viết sau khi DT-7 gộp                                                                                  |
| `src/modules/listings/ui/record-parts/draft-unit*.tsx`                                    | BH-5 (cả thư mục `listings/ui`)        | viết sau khi BH-5 gộp                                                                                  |
| `src/modules/listings/ui/geo-tree.ts` và bài của nó                                       | dãy BH (cả thư mục `listings/ui`)      | viết sau khi BH-5 gộp; chỉ thêm phần đếm căn không có tên toà                                          |
| `design/patterns/ho-so-can.md`, `design/behaviors.md` T4                                  | `behaviors.md` là của dãy BH           | câu «Dự án là chữ đọc lúc sửa» phải thêm ngoại lệ căn chờ khớp; giám sát cho hàng này sửa đúng dòng ấy |

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: «Thêm căn» → gõ mã danh mục chưa có → bấm ô Dự án, gõ vài chữ, chọn một dòng → «Lưu căn» → Bảng hàng có căn mang dự án
  ấy. Chưa có dự án ấy thì chọn dòng cuối «Tạo dự án «…»».
- Biên: để trống ô Dự án thì lưu được như hôm nay; chữ gõ trùng một dự án đã có thì dùng dự án ấy; căn đã có trong danh mục thì dự
  án chỉ để đọc.
- Lỗi & quay lại: lưu hỏng thì chữ đã gõ còn nguyên và có câu nói lý do, bấm lưu lại được; người khác vừa tạo đúng tên ấy thì dùng
  chung dự án đó, không báo lỗi. Cửa tìm hỏng thì ô nói chưa tìm được, và vẫn lưu căn với ô trống được.

### 2. Kiểm kê màn

| Màn                      | MỘT việc của màn                                                                | Vào từ / ra tới                           |
| ------------------------ | ------------------------------------------------------------------------------- | ----------------------------------------- |
| Inventory (inventory)    | Chọn hoặc tạo dự án của một căn danh mục chưa có, và thấy nó như mọi dự án khác | «Thêm căn», bấm một căn / ở lại Bảng hàng |
| Settings (company-layer) | Gán một dự án cho nhiều căn một lần                                             | Cột thứ hai của Cài đặt / ở lại chỗ ấy    |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                     | Màn           | Hiển thị gì                                                                                                                                                                                                                                            | Người làm gì tiếp                          |
| ------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------ |
| ST-inventory-loading           | inventory     | như hôm nay                                                                                                                                                                                                                                            | chờ                                        |
| ST-inventory-empty             | inventory     | như hôm nay                                                                                                                                                                                                                                            | như hôm nay                                |
| ST-inventory-error             | inventory     | như hôm nay                                                                                                                                                                                                                                            | như hôm nay                                |
| ST-inventory-no-results        | inventory     | như hôm nay; lọc theo tên dự án sàn tự tạo thì ra đúng căn của nó                                                                                                                                                                                      | bỏ bộ lọc                                  |
| ST-inventory-ho-so-ban-nhap    | inventory     | Dòng «Dự án», không bắt buộc. Bấm vào thì ra danh sách có sẵn, danh mục trước; mỗi dòng kèm «Trong danh mục» hay «Sàn tự tạo»; gần giống thì nhóm «Có phải dự án này?» với dòng cuối «Không phải — tạo dự án «…»»; không có gì gần thì «Tạo dự án «…»» | chọn một dòng hoặc để trống, rồi «Lưu căn» |
| ST-inventory-ho-so-khe-da-dien | inventory     | Dự án của căn chờ; dưới tên có «Sàn tự tạo» khi danh mục chưa có                                                                                                                                                                                       | bấm «Sửa» nếu sai                          |
| ST-inventory-ho-so-dang-sua    | inventory     | Căn chờ khớp: ô Dự án sửa được. Căn đã có trong danh mục: chữ đọc                                                                                                                                                                                      | chọn lại, «Lưu»                            |
| ST-inventory-ho-so-sua-loi     | inventory     | Chữ đã gõ còn nguyên, câu lý do ngay dưới ô                                                                                                                                                                                                            | sửa hoặc lưu lại                           |
| ST-company-layer-loading       | company-layer | khung bảng chờ như các chỗ khác                                                                                                                                                                                                                        | chờ                                        |
| ST-company-layer-empty         | company-layer | như hôm nay                                                                                                                                                                                                                                            | như hôm nay                                |
| ST-company-layer-error         | company-layer | câu lỗi chung của bảng                                                                                                                                                                                                                                 | tải lại                                    |
| ST-company-layer-no-results    | company-layer | câu «không dòng nào khớp bộ lọc» chung                                                                                                                                                                                                                 | bỏ bộ lọc                                  |
| ST-company-layer-chon-nhieu    | company-layer | Ở «Căn chờ khớp»: thanh chọn có «Gán dự án», hộp dùng đúng ô Dự án của Thêm căn; câu «Máy khớp ngay…» chỉ hiện khi đang chọn dự án của danh mục                                                                                                        | chọn dự án, gán                            |
| ST-company-layer-vua-khop      | company-layer | Một câu như hôm nay: bao nhiêu căn đã khớp, bao nhiêu căn còn chờ                                                                                                                                                                                      | đi tiếp                                    |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Tên dự án tối đa 120 ký tự. Phím mũi tên, Enter, Esc như ô Căn. Chọn một dòng chưa ghi gì; chỉ nút lưu mới ghi.
- Dòng tạo luôn ở cuối, không tự được chọn khi bấm Enter lúc còn dòng có sẵn khớp chữ.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo)                             | Vì sao (1 dòng)              |
| --------- | ------------------------------------------------------------- | ---------------------------- |
| Ô Dự án   | dùng Autocomplete của ReUI, theo cách ô Căn đang ghép         | luật T5: khối gợi ý duy nhất |
| Hộp gán   | dùng hộp biểu mẫu chung của Cài đặt, thay ô chọn bằng ô Dự án | đã có ở «Gán dự án»          |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: hai màn đã có và giữ khuôn của chúng (`ho-so-can`, `luoi`). Đã tìm trong ReUI: không có mẫu ô gợi ý có nhóm kèm dòng «tạo mới»; hai mẫu gần nhất dùng khối khác với luật T5.

### 7. Thẻ việc

| Trường     | Giá trị                                                          |
| ---------- | ---------------------------------------------------------------- |
| Ai dùng    | Đầu chủ                                                          |
| Việc chính | Ghi một căn mà danh mục chưa có vào đúng dự án của nó            |
| Tần suất   | mỗi ngày nhiều lần; tạo dự án mới thì hiếm                       |
| Số bản ghi | dự án sàn tự tạo: vài chục; căn của một dự án: hàng trăm trở lên |
| Thiết bị   | cả hai                                                           |

<!-- UX-SPEC-TEMPLATE>>> -->

## Ngày xong

Tính ngày 19/12, trả lời «hàng này có kịp 21/12 không».

- Mẫu: mọi PR gộp vào main từ 05/12 tới 19/12 có hợp đồng hạng T3, có migration mới và có tệp màn. Đo từ commit mã đầu tiên của nhánh
  tới lúc gộp, giờ đồng hồ, tính cả đêm và lúc chờ người. Được 15 hàng: 7,9 · 7,9 · 23,1 · 24,9 · 27,6 · 29,4 · 31,6 · 31,9 · 38,9 ·
  42,4 · 58,4 · 58,5 · 61,7 · 71,9 · 72,7 giờ. Giữa 31,9; một phần tư chậm nhất từ 58,5.
- Thứ tự (giám sát phân 19/12 tối): phần nền viết được ngay khi có chữ ký và qua lượt duyệt kế hoạch, không chờ BH-5. Phần trong
  `listings/ui` chờ BH-5; phần `company-config` chung tệp với #362 và DT-7 làm sau cùng.
- Mốc bắt đầu lấy từ 01:00 (ký và duyệt kế hoạch ngay trong đêm) tới 08:00 ngày 20/12. Nhịp giữa 31,9 giờ: từ 09:00 tới 16:00 ngày
  21/12. Nhịp chậm 58,5 giờ: từ 11:30 tới 18:30 ngày 22/12. Ký muộn bao nhiêu thì lùi bấy nhiêu.
- BH-5 không còn là mốc bắt đầu, nhưng vẫn chặn phần màn. Ba hàng Bảng hàng trước mất 21,5 · 26,0 · 14,0 giờ, tức BH-5 vào trong
  khoảng trưa tới khuya 20/12.
- Chưa tính được: giờ vào của #362 (còn là bản nháp) và DT-7 (chưa có PR), hai việc phải gộp trước; và lượt đưa bản lên chính thức.
- Nhịp nhanh nhất từng có (7,9 giờ) không lấy làm mốc, vì chỉ 2 trong 15 hàng đạt.
- Phạm vi ngày 19/12 tối nhỏ hơn (chín tiêu chí thay vì mười, bớt một màn), nhưng vẫn có bảng mới và màn, nên vẫn cùng loại với
  mẫu. Không có số đo nào để rút ngày.
- DT-6 đứng trên hàng này nên trễ theo. Dự báo cả mốc của máy, tính ngày 17/12, là 27/12 (`du-bao.json`).

Nạp danh mục trước ngày ra mắt (quyết định 0085): `make deploy` nạp mọi tệp của `db/danh-muc/`, thư mục ấy trên main đang trống. Bộ đọc
nhận tệp chỉ có tên dự án, hai mảng `complexes` và `rows` rỗng (đã chạy thử bộ đọc, không ghi cơ sở dữ liệu nào). Vậy chỉ cần tên các dự
án, một PR thêm tệp, rồi lượt đưa bản lên.
