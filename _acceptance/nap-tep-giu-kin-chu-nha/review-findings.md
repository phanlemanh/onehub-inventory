# Review findings: nap-tep-giu-kin-chu-nha (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Phép mới đọc cả tiêu đề đã bỏ dấu ở lượt đọc lại lần nhập cũ, nên cột thường viết đúng dấu («DT chuẩn») bị coi là cột chủ nhà và giá trị bị bỏ im lặng**
  Người dùng thấy gì: Khi chạy lượt đọc lại các lần nhập cũ, vài cột thường như «DT chuẩn» hay «Hướng liền hẻm» có thể bị coi là cột chủ nhà. Diện tích hoặc hướng không vào tin, không có báo lỗi, và chạy lại cũng không lấy được.
  Căn cứ: Không lộ dữ liệu, nhưng là mất giá trị âm thầm do bản sửa này gây ra và người dùng không tự gỡ được, nên đáng một việc riêng, làm trước khi chạy lượt đọc lại.
  file: `src/modules/imports/mark.ts`
  severity: medium
  Đề xuất: new-contract

- **Luật ontology mới khai «tên cột không vào dữ liệu của sàn», nhưng mã vẫn ghi tên cột chủ nhà vào import_runs.signature và mẫu nhập**
  Người dùng thấy gì: Tên cột chủ nhà vẫn được lưu lại trong lịch sử lần nạp và mẫu nhập của sàn, dù tài liệu quy tắc nói là không. Nếu ai đó đặt tên người hay số điện thoại ngay trong tên cột thì chữ ấy còn nằm lại.
  Căn cứ: Giá trị trong ô không vào sàn; chỉ trường hợp tên cột tự chứa thông tin cá nhân mới còn dấu vết, nên ghi hạn chế và nhớ chỉnh lời cam kết cho đúng.
  file: `ontology/entities/ImportRun.yaml`
  severity: medium
  Đề xuất: known-limits

- **Ontology và wiki khai tuyệt đối «tên đọc được hai nghĩa là của chủ nhà», trái với danh sách ngoại lệ chủ kho đã duyệt và mã đang cho qua**
  Người dùng thấy gì: Người dùng không thấy gì khác. Tài liệu quy tắc nói tên cột hai nghĩa luôn bị bỏ, trong khi một danh sách ngoại lệ đã duyệt vẫn cho vào sàn.
  Căn cứ: Không đổi hành vi và không lộ thêm dữ liệu; sửa sau bằng một câu rất rẻ, rủi ro chỉ là người sau hiểu nhầm quy tắc.
  file: `ontology/entities/ImportRun.yaml`
  severity: low
  Đề xuất: known-limits

- **holdsTel bắt «tel» nằm giữa một từ thường: cột «Stella · Giá bán», «Hometel», «Hotels», «Satellite» viết đúng bị tự bỏ như cột chủ nhà**
  Người dùng thấy gì: Cột thường có chữ «tel» bên trong, như «Stella · Giá bán» hay «Hotels», bị tự bỏ như cột chủ nhà: tin được tạo mà thiếu giá, không có câu hỏi nào. Có tệp còn không nạp được nếu không tự đổi tên cột.
  Căn cứ: Không lộ dữ liệu nhưng hậu quả nặng: mất giá âm thầm hoặc kẹt cả tệp với tên dự án hợp lệ, người dùng khó tự nhận ra, nên cần một việc riêng làm sớm.
  file: `src/modules/imports/targets.ts`
  severity: high
  Đề xuất: new-contract

- **«Giá USDT», «USDT/m2» viết đúng bị coi là số điện thoại và tự bỏ cột giá**
  Người dùng thấy gì: Cột giá ghi theo USDT bị tự bỏ như số điện thoại chủ nhà: tin vào sàn mà không có giá, không có câu hỏi nào và người dùng không ghép lại được trên màn.
  Căn cứ: Không lộ dữ liệu nhưng mất cột giá âm thầm và chỉ gỡ được bằng cách đổi tên cột trong tệp; có thể gộp chung việc riêng với các tên thường bị bỏ oan khác.
  file: `src/modules/imports/targets.ts`
  severity: medium
  Đề xuất: new-contract

- **Luật ontology mới nói tên cột chủ nhà không vào dữ liệu của sàn, nhưng import_runs và mẫu nhập vẫn lưu tên cột ấy**
  Người dùng thấy gì: Tên của cột chủ nhà vẫn nằm trong bản ghi lần nạp và mẫu nhập. Nếu tên cột có kèm tên người hay số điện thoại thì sàn vẫn đang lưu chúng.
  Căn cứ: Chỉ ảnh hưởng khi tên cột tự chứa thông tin cá nhân, còn giá trị trong ô vẫn được giữ kín; ghi hạn chế và chỉnh lời cam kết, gộp với mục cùng nội dung.
  file: `ontology/entities/ImportRun.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): danh sách đóng của cụm không dấu chỉ được quét sau «Ten», không quét sau «So» và «DT»**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này ai sửa phép nhận cột, số điện thoại chủ nhà có thể lọt qua ở vài tên cột mà bài kiểm không báo.
  Căn cứ: Chưa lộ dữ liệu nào và phép nhận đang đúng; đây là chỗ bài kiểm canh chưa kín, bổ sung sau tốn ít.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): E9 khai cột người khác «lẫn ký tự vô hình» không gửi giá trị, nhưng chỉ thử 2 ký tự ở 2 chỗ**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này ai sửa phần này, giá trị của cột khách hàng có tên lẫn ký tự vô hình có thể bị gửi cho Claude mà bài kiểm không phát hiện.
  Căn cứ: Chưa thấy lộ dữ liệu; chỉ là bài kiểm thử ít trường hợp, bổ sung sau rẻ.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: low
  Đề xuất: known-limits

## Chi tiết kỹ thuật của các mục trên

Theo đúng thứ tự ở mục trên.

### 1. src/modules/imports/mark.ts:474 (nguồn: conventions)

`rereadImportValues` (`src/modules/imports/reread.ts:124`, chạy bằng `make tin-rao-doc-lai`) đưa `templateSignature` đã bỏ dấu vào `matchColumns`, không đưa tiêu đề gốc. Phép mới `isOwnerHeader` dựa vào dấu để phân biệt, nên «dt chuan», «dt chuan (m2)», «huong lien hem» ra owner-column / block, trong khi bản đủ dấu được giữ làm cột thường. Ô bị đếm `cellsUnread`, lần nhập vẫn được ghi `file_values_read_at` nên không đọc lại. `reread.test.ts` chỉ dùng tiêu đề như «dt», «pn». Hướng sửa: dùng `kept[].header` còn dấu, hoặc `isOwnerFolded` cho chuỗi đã bỏ dấu, kèm một ca kiểm.

### 2. ontology/entities/ImportRun.yaml:190 (nguồn: conventions)

Luật `owner-column-never-imported` viết «neither its cells nor its name reach the company's data». `src/modules/imports/store.ts:542` ghi mọi tiêu đề vào `import_runs.signature`; `store.ts:1284` và `src/modules/company-config/store.ts:984` lưu chúng vào `company_import_templates.signature`. AC-6 chỉ hứa về giá trị ô và trường riêng; E6 không canh tên cột. Hướng sửa: thu câu về đúng điều mã làm, hoặc không ghi tên cột chủ nhà và thêm bài kiểm.

### 3. ontology/entities/ImportRun.yaml:193 (nguồn: conventions)

Luật viết «A name that can be read both ways is the owner's»; `wiki/entities/import-run.md:124` cùng ý. Mã cố ý cho qua danh sách đóng `ORDINARY_CHU`, `ORDINARY_NHA` (`src/modules/imports/targets.ts:185` trở đi), là ngoại lệ của AC-1 chốt ở `decisions.jsonl` d-20261225T003637Z-33. Hướng sửa: thêm một câu nêu ngoại lệ vào mô tả luật và dòng wiki.

### 4. src/modules/imports/targets.ts:320 (nguồn: bugs)

`holdsTel` coi chuỗi con tel là số điện thoại, trừ một số trường hợp đóng. Đã chạy trên HEAD: «Stella Mega City · Giá bán», «Stella · DT», «Hometel», «Hotels», «Hostels», «Condotels», «Officetels», «Apartel», «Satellite», «Intelligent home», «Castel» bị phép mới giữ, phép cũ không giữ. Ô gộp «Stella Mega City» phía trên làm cả bốn cột Mã căn, Giá bán, DT, Tầng bị bỏ và không Áp được. `paste-add-plan.ts` cũng bỏ trường riêng mang tên như vậy. Hướng sửa: chỉ nhận «tel» ở đầu hoặc cuối từ khi phần còn lại là chữ thật sự dính vào; thêm các từ trên vào tập tuThuong.

### 5. src/modules/imports/targets.ts:289 (nguồn: bugs)

Cụm «sđt» khai `bounded("sđt", never, never)`, chỉ NOT_A_PHONE (dòng 264) được miễn; «USDT» chứa «sdt». «USDT», «Giá USDT», «Giá (USDT)», «Giá thuê USDT», «USDT/m2» đều bị giữ. `gioi-han.md` chỉ nêu «USDtổng» viết dính. Hướng sửa: thêm «usdt» đứng trọn từ vào NOT_A_PHONE.

### 6. ontology/entities/ImportRun.yaml:190 (nguồn: bugs)

Cùng vấn đề với mục 2. Thêm một chỗ lưu: `src/modules/imports/store.ts:556` ghi `JSON.stringify(marked.columns)`, có `header` nguyên chữ, vào `import_runs.columns`. `findInCompany` của E6 chỉ tìm giá trị ô. Hướng sửa: sửa câu luật, hoặc che tên cột chủ nhà trước khi ghi ba chỗ.

### 7. tests/nap-tep-giu-kin-chu-nha.test.ts:332 (nguồn: measurement)

Ca E1 về danh sách đóng chỉ quét sau «Ten », trong khi lớp gồm «Ten», «So», «DT». Đã thử trên bản sao ngoài kho: nới BARE_CHU để «chuyen» lọt sau «So»/«DT» thì tệp bài vẫn xanh 34/34. Mã hiện tại đúng khi chạy cùng phép quét với «So » và «DT ».

### 8. tests/nap-tep-giu-kin-chu-nha.test.ts:596 (nguồn: measurement)

Nửa «ký tự vô hình» của AC-8 chỉ có hai điểm viết tay; tập `kyTuVoHinh` chỉ dùng ở E2 (dòng 369). Đã thử trên bản sao ngoài kho: thay `cleanHeader` trong `isPersonHeader` bằng phép chỉ xoá U+00AD và U+200B thì tệp bài vẫn xanh 34/34. Chưa biết `tests/nap-tep-ai-ro-ri.test.ts` có bắt được không. Mã hiện tại chưa thấy ca lộ nào.

⚠ Cụm ngoài vùng phủ: 3/8 lỗi rơi vào file không bộ đo nào phủ (ontology/entities/ImportRun.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
