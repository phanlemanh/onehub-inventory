# NT-D · Tệp này nói về đâu, và máy bổ sung trường tệp không có — thiết kế

> Đọc trên main `d2639df8a`, ngày 2026-12-22. Phần màn **dựng lại từ mô tả của mẫu chốt 09/12, không phải tệp gốc**: tệp gốc
> dựng từ bảng hàng thật của một sàn nên không vào kho công khai này. Mô tả ở issue #243, 01:52Z. Dữ liệu trong ảnh là hư cấu.

## Câu giao

Đầu chủ chốt một lần «Tệp này nói về đâu?» mà máy đã đoán sẵn, và thấy trường chuẩn tệp không có đã được máy bổ sung: ô
trống điền kèm nguồn, ô sàn đã ghi chỉ đề xuất sửa.

## Hiện trạng quyết định thiết kế

- Danh mục thấp tầng chưa có căn: ba tệp trong `db/danh-muc/` chỉ có tên dự án, `rows` rỗng. Vậy hôm nay mã căn thấp tầng
  không nói được dự án; máy đoán được từ tên tệp, tên trang, dòng phía trên tiêu đề và vùng làm việc. Căn hộ cao tầng thì
  mã căn đoán được dự án. Chốt dự án chưa làm căn thấp tầng nào khớp ngay; nó làm căn mang đúng dự án và khớp được khi danh
  mục có căn (`TT3`).
- Căn chờ khớp giữ được dự án, chưa giữ được phân khu, và không ghi ai cho nó dự án ấy.
- Mỗi sàn chỉ có một căn chờ khớp còn dùng cho mỗi mã (`company_pending_units_one_live`, migration 010), không kể dự án. Hai
  dự án trong một tệp cùng có mã `A1-01` hôm nay sẽ dính vào một căn.
- `CompanyWorkArea.propertyType` chỉ có `Residential`, `Land`. Hàng 3i và DT-7 chờ loại hình của từng căn
  (`propertySubType`), nên hai giá trị ấy không đủ.
- Giá trị danh mục được mượn lúc đọc (`effectiveAttributes`), không chép vào tin.

## Phương án

**1. Bối cảnh.** `ImportRun.contexts` là danh sách `ImportContext`: dự án, phân khu, loại hàng, đơn vị giá, kèm tầm áp. NT-F
đã chốt ba tầm: cả tệp, một trang, một cột. Hàng này cần thêm tầm thứ tư, một nhóm dòng, cho dòng tiêu đề nhóm (`BC3`).
Xét từng trường, tầm hẹp thắng: dòng → nhóm dòng → cột → trang → tệp. Danh sách ghim lúc mở lần nhập và vào `table_hash`,
vì mỗi lượt ghi chỉ đọc lát 200 dòng của nó: dòng nhóm ở lượt trước phải còn hiệu lực ở lượt sau.

**2. Đoán.** Một hàm thuần nhận các bằng chứng và trả về đoán kèm lý do. Một bảng duy nhất nói nguồn nào thắng; mọi phép đo đọc
đúng bảng này.

| Hai nguồn nói khác nhau | Kết quả |
|---|---|
| Khác tầm: dòng, nhóm dòng, cột, trang, cả tệp | Tầm hẹp thắng, không hỏi. Tên tệp nói A, trang tên B: trang ấy là B |
| Cùng tầm: tên tệp và dòng trên tiêu đề, hay mã căn và tên tệp | Điền sẵn theo thứ tự mã căn, tên tệp, dòng trên tiêu đề; nêu cả hai và hỏi |
| Tệp và vùng làm việc | Tệp thắng, không hỏi |
| Cột Dự án hay cột Khu, và bối cảnh cả tệp | Cột thắng, không hỏi: tệp nhiều dự án là chuyện thường |
| Ô Loại hình sàn đã ghi, và bối cảnh | Giữ chữ của sàn, đề xuất sửa (luật bổ sung thứ hai) |

Chữ viết tắt của tên dự án («SM») cũng điền sẵn và hỏi «Đúng» hay «Dự án khác». Dòng còn hỏi mà người bấm «Tiếp» thì không ghi
gì: đoán chưa chắc không bao giờ vào dữ liệu. Không có bằng chứng thì để trống. Phân khu theo cột Khu: khớp danh mục thì lấy
tên danh mục, không khớp thì giữ chữ của sàn. Bấm «Tiếp» là chốt, không thêm nút xác nhận.

**3. Dòng nhóm.** Dòng dưới tiêu đề có đúng một ô mang chữ (tính cả ô gộp), chữ ấy không đọc được là mã căn, và cột mã căn trống
→ bối cảnh của các dòng dưới. Nó không thành căn và không tính vào số căn; chữ của nó giữ nguyên ở bản ghi lần nhập. Dòng nhóm
mới chỉ thay điều nó ghi: «Dự án A» rồi «Khu Bến Thuyền» thì các căn dưới có cả hai; một dự án mới thì bỏ phân khu của dự án
trước. Dòng chữ không khớp điều gì («Giá đã gồm VAT», «Dãy M1») không cắt nhóm đang chạy; cả tệp chỉ một câu hỏi chung cho các
dòng ấy: «Không phải căn» hay «Vẫn là dòng hàng», chưa trả lời thì không thành căn.

**4. Dự án của căn.** Căn chờ khớp mới tạo kèm dự án và phân khu của bối cảnh, mỗi thứ kèm nguồn, để hồ sơ căn nói được «Máy
bổ sung». Ô chọn dự án là đúng `ProjectField` của DT-5 (luật «một khối, một kiểu», 19/12), nên tạo dự án mới cũng ở đó. Căn chờ khớp đã có mà chưa có dự án thì nhận dự
án (`onlyWithout`). Căn đã có dự án khác thì dòng ấy mang dấu «cần người»: không đổi dự án và không gộp hai căn. Nới khoá duy
nhất theo dự án chạm mọi lối tra mã, nên để ngoài hàng này.

**5. Ba luật bổ sung.** Nguồn dùng được: bối cảnh đã chốt, danh mục, chính tệp. Câu của lộ trình thắng hai cách viết khác ở bản
phạm vi và NT-F; vùng làm việc chỉ vào qua bối cảnh người đã chốt.

| Ô | Máy làm gì | Dấu | Nhãn nguồn |
|---|---|---|---|
| Trống, bối cảnh có giá trị | Điền, xoá được | đã sửa giúp | Máy bổ sung |
| Trống, danh mục có giá trị | Không chép; hiện giá trị mượn như hôm nay | giữ | Theo danh mục |
| Sàn đã ghi, trùng nguồn | Giữ | giữ | Nhập từ tệp |
| Sàn đã ghi, trái nguồn | Giữ chữ của sàn, đề xuất sửa | cần người | Nhập từ tệp |

Không chép giá trị danh mục, vì chép là đóng băng: danh mục sửa sau này thì tin không theo. Thứ hạng nguồn: máy bổ sung <
theo danh mục < nhập từ tệp < sàn gõ (theo Hỏi-4). Vậy khi căn khớp danh mục, giá trị danh mục thay giá trị máy điền theo bối
cảnh chung. Điều người đã trả lời riêng thì là của sàn và đứng trên danh mục như luật 27/11: «Đổi thành …» là sàn gõ, «Lấy» số
tầng là nhập từ tệp, vì con số nằm trong chữ của tệp. Giá trị mượn của danh mục không có nút «Để trống»: nó chưa vào tin.

**Số tầng.** Máy đọc số đứng ngay trước chữ «tầng» trong cột hoàn thiện («Thô 5 tầng» → 5) và luôn hỏi «Lấy» hay «Để trống»;
chưa trả lời thì để trống. Hướng, diện tích và giá không bao giờ do máy bổ sung.

**6. Đơn vị giá.** Bối cảnh nói cách đọc số trần trong cột giá: tỷ, triệu hay đồng. «Triệu/m²» thì ô giá mang dấu «cần
người», máy không tự nhân với diện tích, cùng tinh thần `GT4` «không tự chia». Khi chưa ai chọn, máy chỉ tự đặt đơn vị nếu biết hết
mọi từ của tiêu đề (`readPriceHeader`, một luật cho cả khối bối cảnh lẫn cột giá), và số trần chỉ thành giá từ 1 đến 100 tỷ. Đơn vị
đoán từ cột giá chào không dùng cho cột giá chốt.

**7. Vùng làm việc.** Bảng `company_work_areas`, khoá sàn, cách ly theo dòng, qua một cửa `withCompany`. Ghi khi lần nhập xong,
mỗi cặp dự án và phân khu một dòng, kèm lúc dùng gần nhất. Lần sau đoán theo từng điều: các vùng cùng một dự án thì điền dự án
ấy, phân khu chỉ điền khi có một; nhiều dự án thì điền sẵn dự án dùng gần nhất; cả hai đều hỏi (chủ kho chọn 23/12). Hoàn tác thì vùng chỉ gỡ khi không lần
nạp nào còn sống dùng nó; còn thì về theo lần gần nhất còn lại. Giá phải trả: sàn đã chuyển hẳn sang dự án khác vẫn bị hỏi một
chạm ở tệp không ghi dự án, cho tới khi có màn gỡ vùng cũ (để hàng sau).

**8. Khoá khớp căn.** Mỗi sàn một lượt khớp một lúc (`company-config/match-hold.ts`), để hai lần nạp không cùng tạo hai lần chào cho
một căn. Mọi sàn dùng chung mười kết nối, nên người đợi phải có hạn: tối đa hai chỗ đợi mỗi sàn, ba chỗ mỗi máy chủ; ai không có chỗ
thì trả kết nối và thử lại. Nút khớp căn tra mã trước, giữ khoá sau.

## Dữ liệu — migration 066

- `import_runs.contexts jsonb`, cùng thuộc tính `ImportRun.contexts`. Phép đo `on1` của `nap-tep-khai-niem-moi`
  đang đòi nó vắng; câu ấy sửa ở một PR riêng sau hàng này (mục «Phụ thuộc»).
- `company_work_areas` với luật theo dòng như migration 061, một ca A/B trong `db/tests/cach-ly.sql`.
- `Supplemented` trong ràng buộc của cột nguồn mà hàng này ghi (`property_sub_type_source`), không mở sẵn các cột khác.
- `listings.stories` và `stories_source` (theo Hỏi-1); nguồn là nhập từ tệp hay sàn gõ.
- `company_work_areas`: thêm lúc dùng gần nhất, để đoán khi sàn có nhiều dự án.
- `company_pending_units`: chữ phân khu, nguồn của dự án và nguồn của phân khu.
- Chạm luật theo dòng nên chạy trọn `tests/db`.

## Câu ở Cổng Phạm vi

1. **Mười thuộc tính NT-F để lại cho NT-D.** Khuyến nghị: làm số tầng và nguồn của nó ở đây, vì mẫu đã chốt có; tách tám cái
   còn lại (hoàn thiện, vị trí lô, loại hình thấp tầng, ba cột nguồn, ngày nhận hàng, giá gốc hợp đồng) thành hàng riêng. Đã
   tìm trong lộ trình ở #396: ngoài NT-F, nơi đặt tên chúng, không hàng nào còn lại nhắc tới tám cái ấy. Làm cả mười thì hàng
   này thêm khoảng bốn tiêu chí, vượt trần.
2. **Ô máy bổ sung hiện trên Bảng hàng thế nào.** Lộ trình để dành cho cổng này. Hình `figures/hoi-2-bang-hang.png`.
3. **Loại hàng của vùng làm việc.** Khuyến nghị nhớ theo loại hình của căn thay vì chỉ nhà ở hay đất. Đổi ontology
   (`CompanyWorkArea.propertyType` → `propertySubType`); chưa có dữ liệu nào phải chuyển.

4. **Căn khớp danh mục mà danh mục nói khác giá trị máy bổ sung.** Khuyến nghị: danh mục thắng giá trị máy điền theo bối cảnh chung;
   điều người đã trả lời riêng thì giữ. Lối khác: giá trị máy bổ sung cũng giữ như giá trị của sàn, kèm dấu khác danh mục như hôm nay.

## Ngoài phạm vi

- Gửi bối cảnh vào lời gọi AI (NT-J).
- Ba cột Loại hình, Tầng, Hướng trên Bảng hàng (3i).
- Hai căn chờ khớp cùng mã ở hai dự án.
- Tự tính giá từ đơn giá mỗi m².
- Xem, sửa, gỡ vùng làm việc ở Cài đặt.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: chọn tệp → khối «Tệp này nói về đâu?» đã điền sẵn → «Tiếp» → bảng ghép, dưới nó khối «Tệp không có, máy bổ sung
  theo chuẩn» → xem trước → áp (điểm ra: Bảng hàng, căn mang đủ dự án, phân khu, loại hình)
- Biên: tệp không nói dự án nào · tệp nhiều trang, mỗi trang một dự án · sàn đã nạp trước đó · dòng tiêu đề nhóm giữa bảng
- Lỗi & quay lại: chọn sai dự án → «Quay lại» về bước 1, đổi, các bước sau tính lại; đã áp rồi → hoàn tác cả lần nhập

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| ImportScreen (nhap-tep) | Đưa tệp hàng vào Bảng hàng, thấy trước mọi ô sẽ ghi | «Nạp tệp» ở Bảng hàng / Bảng hàng |
| Inventory (inventory) | Không đổi việc; hồ sơ căn nói thêm nguồn «Máy bổ sung» dưới Dự án, Phân khu, Loại hình | — |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-nhap-tep-chua-chon | nhap-tep | Vùng thả tệp như hôm nay, chưa có khối bối cảnh | Chọn tệp |
| ST-nhap-tep-dang-doc | nhap-tep | «Đang đọc tệp…» như hôm nay | Chờ |
| ST-nhap-tep-da-doc | nhap-tep | Khối «Tệp này nói về đâu?» bốn dòng, «Còn N câu» hay «Không còn câu nào» | Trả lời dòng vàng, hoặc «Tiếp» |
| ST-nhap-tep-goi-y-gop | nhap-tep | Như hôm nay; gộp trang thì mỗi trang một dòng Dự án khi tên trang nói khác nhau | Gộp hay không, rồi như trên |
| ST-nhap-tep-trang-qua-tran | nhap-tep | Như hôm nay, không có khối bối cảnh | Chọn trang khác |
| ST-nhap-tep-tep-loi | nhap-tep | Như hôm nay, không có khối bối cảnh | Chọn tệp khác |
| ST-nhap-tep-o-loi | nhap-tep | Như hôm nay; ô lỗi công thức không được coi là ô trống để máy điền | Như hôm nay |
| ST-nhap-tep-may-doan | nhap-tep | Bảng ghép có đề xuất của AI như hôm nay; khối bổ sung ở dưới không dùng AI | Như hôm nay |
| ST-nhap-tep-may-doan-hong | nhap-tep | Bảng ghép như không có AI; khối bổ sung vẫn đủ | Như hôm nay |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Chưa trả lời dòng vàng vẫn bấm «Tiếp» được: dự án chưa chắc thì không ghi, ô sàn đã ghi thì giữ chữ của sàn, số tầng thì trống.
- «Đúng» chốt dự án máy đoán. «Dự án khác» xoá chữ trong ô và đưa con trỏ vào ô, danh sách gợi ý mở ra.
- «Để trống» cạnh mỗi giá trị máy điền; bấm rồi thì cả cột ấy không được điền.
- Dưới 768 px màn nói dùng trên máy tính, như hôm nay.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Frame, Stepper, Badge, Button, Select | dùng | Đúng các phần màn Nạp tệp đang dùng |
| ProjectField | dùng | Ô chọn dự án duy nhất của kho (DT-5) |
| Bảng bốn cột của khối bối cảnh và khối bổ sung | ghép | Cùng lưới, dòng vàng và dấu của bảng ghép cột (NT-B) |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: màn đang là luồng năm bước (`design/patterns/luong-nhieu-buoc.md`); hai khối nằm trong bước 1 và bước 2 có sẵn, không
thêm bước. Chỗ đặt theo mẫu chủ kho chốt 09/12.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Đưa tệp hàng đang dùng vào Bảng hàng, xem trước từng ô và hoàn tác được cả lần nhập |
| Tần suất | mỗi tuần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | máy tính |
<!-- UX-SPEC-TEMPLATE>>> -->

## Tệp sẽ chạm

Danh sách gửi giám sát trước khi viết mã (luật 28). Tệp mới đứng trước.

- Mới: `src/modules/imports/{file-context,group-rows,supplement}.ts`, `src/modules/imports/ui/{file-context,supplement}.tsx`,
  `src/modules/company-config/work-areas.ts`, `db/migrations/066_boi_canh_va_vung_lam_viec.sql`, bài trong `tests/`,
  `tests/db/`, `tests/e2e-db/`, tệp mẫu `tests/fixtures/nhap-excel/boi-canh/`, trang quyết định
  `wiki/decisions/0092-…`, `wiki/entities/company-work-area.md`.
- Sửa trong `imports`: `store.ts`, `table.ts`, `column-facts.ts`, `shape.ts`, `imports-http.ts`, `index.ts`,
  `ui/{import-wizard,read-from-file,column-mapping,copy}`.
- Sửa ngoài `imports`: `company-config/{import-learn,store,server}.ts`; `listings/{unit-attributes,inventory-read,record}.ts`,
  `listings/ui/{listing-record-full,unit-fields}`; `src/app/(app)/unit-attribute-words.ts`.
- Khai báo: `ontology/entities/{ImportRun,CompanyWorkArea,PendingUnit,Listing}.yaml`, `ontology/labels.yaml`,
  `design/patterns/luong-nhieu-buoc.md` (hai ngoại lệ), `design/screens/nhap-tep.yaml`, `architecture/modules.yaml`,
  `db/tests/cach-ly.sql`.

## Phụ thuộc

Thứ tự viết mã, theo giám sát 22/12:

1. Viết trước: các tệp mới, migration 066, bài đơn vị, phần `company-config` và `listings`.
2. Sau khi #394 (NT-P) và `nap-tep-co-khong-giu-chu` của dãy A vào nhánh chính: `import-wizard.tsx`, `read-from-file.tsx`,
   `luong-nhieu-buoc.md`, `store.ts`, `table.ts`, `column-facts.ts`.
3. `db/tests/cach-ly.sql` thêm ca sau khi #393 vào nhánh chính.

Phép đo `on1` của hồ sơ đã ký `nap-tep-khai-niem-moi` đang đòi `ImportRun` chưa có `contexts`. Đã thử trên một bản sao: sửa tệp phép đo ấy
trong PR này thì lưới trước gộp đòi ghim lại hồ sơ cũ, mà lượt ghim không xanh được, vì phép đo E7 của nó cấm mọi thay đổi ở `db/migrations/`,
`src/modules/` và `tests/`. Không chạm tệp ấy thì lưới yên. Vậy hàng này không chạm nó; câu ấy sửa ở một PR riêng ngay sau hàng này, kèm một
lượt ghim lại. Giá: từ lúc hàng này vào nhánh chính tới PR riêng ấy, ai ghim lại hồ sơ cũ sẽ gặp `on1` đỏ.
