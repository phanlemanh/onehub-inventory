---
schema_version: 1
feature: Đầu chủ gõ mã căn để thêm căn, hoặc tạo căn tay khi danh mục chưa có
slug: them-can
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, config, ui]
screens: [inventory]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-11-29
design_doc: docs/superpowers/specs/2026-11-29-them-can-design.md
---

# Acceptance Contract: them-can

## Context

Hàng 12 của `docs/plan/lo-trinh.json`, ô cơ hội `_acceptance/them-can/opportunity.md` đã quyết «build» bởi Manh Phan
ngày 15/11/2026. Dựng trên hàng 10, 7e (căn chờ khớp), 11 (cửa tạo lần chào ở máy chủ) và 3h (giá trị riêng của tin rao,
cửa «gắn sang căn khác»). Đầu chủ đưa MỘT căn vào Bảng hàng bằng mã căn; Danh mục chưa có căn thì tạo căn tay thành căn
chờ khớp của sàn — Danh mục dùng chung không đổi. Nhận thêm nút «Gắn sang căn khác» mà 3h hoãn sang (chủ kho, 28/11:
«Hoãn sang hàng 12»). Luật chạm: SP-1 (lần chào và căn chờ mới mang khoá sàn, qua một cửa). Không chạm SP-3; SP-4 chỉ có một đối chứng (lần
chào mới «Chưa đủ để rao» không có trong dữ liệu trang khách, E1). Hạng T3 vì chạm `ontology/` (cửa API, glossary, lưới vòng đời).

## Criteria

- AC-1 (cross-layer): Given Đầu chủ trên Bảng hàng khổ 1440 và danh mục mẫu, When bấm «Thêm căn», gõ một mã căn mà Danh
  mục có đúng một căn, điền giá chào và bấm «Lưu căn» ở đáy bản nháp, Then trước khi lưu ngăn hồ sơ ở dạng bản nháp hiện
  đúng căn ấy (tóm tắt «dự án · loại hình» và các dòng đọc toà, tầng, diện tích, Loại hình theo Danh mục ngay dưới ô mã);
  lưu xong có một lần chào mới «Chưa đủ để rao», người giữ là Đầu chủ ấy, giá đúng từng đồng, không gắn lần nhập nào; dòng
  mới hiện trên Bảng hàng và cùng ngăn thành hồ sơ của căn ấy (ngăn không đổi chỗ, tóm tắt đứng yên).
- AC-2 (cross-layer): Given một mã khớp nhiều căn (mã căn có ở ba toà) hoặc một mã riêng của sàn, When gõ mã, Then ô tìm
  trả đúng các căn theo luật tra mã đã có (mã riêng của sàn → mã gốc → bộ đọc toà · tầng · trục), không tự chọn khi nhiều
  hơn một, và kết quả của ô tìm trùng từng căn với kết quả của luật tra mã mà màn nhập tệp dùng trên cùng bảng mã viết trước.
- AC-3 (cross-layer): Given căn (hay căn chờ khớp) đã có lần chào đang mở trong sàn, When chọn căn ấy, Then bản nháp hiện
  «<mã căn> đã có tin đang mở» kèm lối «Mở hồ sơ» ngay dưới ô mã, bấm «Lưu căn» thì không gửi gì và con trỏ tới câu ấy; gọi thẳng cửa thêm cho căn ấy (kể cả hai lời gọi cùng
  lúc) trả 409 với cùng câu, và số lần chào của sàn không đổi.
- AC-4 (cross-layer): Given mã căn Danh mục không có, When chọn «Tạo căn tay», điền toà, căn và bấm «Lưu căn», Then một căn
  chờ khớp của sàn mang mã giữ nguyên văn (cắt khoảng trắng hai đầu), toà và căn đã gõ, cùng một lần chào trên căn chờ ấy,
  ghi trong một giao dịch; Danh mục dùng chung không đổi dòng nào; mã trùng một căn chờ đang dùng của sàn thì dùng lại căn
  chờ ấy; hồ sơ hiện mã đã gõ và nhãn căn chờ khớp.
- AC-5 (cross-layer): Given ma trận viết trước mọi giá trị bản nháp nhận (căn đã chọn, căn chờ, mã gõ, toà, căn, người
  giữ, giá chào, trạng thái), When thêm theo từng ca, Then mỗi giá trị được ghi đúng chỗ ma trận nêu, so bằng giá trị đọc
  lại, hoặc được giữ với đúng lý do ma trận nêu; không giá trị nào bản nháp đã nhận mà mất lặng lẽ.
- AC-6 (cross-layer): Given bốn vai và hai sàn, When mở Bảng hàng và gọi cửa thêm, Then Đầu chủ thêm được cho chính mình,
  Trưởng nhóm chọn được Đầu chủ giữ căn ở dòng «Đầu chủ» của bản nháp; Đầu chủ gửi người giữ là người khác bị từ chối; Đầu khách và Quản
  trị sàn không thấy nút «Thêm căn» và cửa trả 403; sàn B không đọc được, không thêm trên, không gắn được căn chờ và lần chào
  sàn A vừa thêm; bộ kiểm cách ly vẫn xanh.
- AC-7 (cross-layer): Given ô mã và bản nháp, When mã rỗng, mã quá 80 ký tự, toà hay căn quá 80 ký tự, giá sai cách viết,
  tìm hay lưu lỗi mạng, Then câu lỗi đúng chỗ (lỗi một giá trị dưới ô, thẳng cột giá trị; giá theo câu của hàng 4; lỗi cả
  lần gửi một dòng ngay trên nút đáy), chữ đã gõ giữ nguyên, «Thử lại» dùng được; mất mạng thì bấm «Lưu căn» hiện «Cần mạng
  để thêm căn»; không lời gọi ghi nào đi khi offline; đóng bản nháp đã gõ thì hộp xác nhận X1 hỏi «Bỏ bản nháp này?», chưa
  gõ gì thì đóng ngay.
- AC-8 (cross-layer): Given hồ sơ căn của một tin đang mở, When chọn «Gắn sang căn khác» trong «…» đầu hồ sơ, Then phép đo
  E10b của hàng 3h, chép nguyên văn: «ở 1440 và 360 trong hồ sơ căn: 'Gắn sang căn khác' mở ô tìm mã căn của hàng 12, chọn
  căn Y → hồ sơ hiện mã căn Y, Diện tích riêng còn, dấu tính theo Y; chọn căn đã có tin mở → câu lỗi nêu mã căn, hồ sơ không
  đổi»; và tin đang trỏ một căn chờ khớp gắn được sang căn của Danh mục (liên kết căn chờ đóng, căn chờ còn nguyên); lưới
  không có lệnh này.
- AC-9: Given khổ 1440 và 360, When dùng bản nháp bằng chuột, bàn phím và cảm ứng, Then mọi trạng thái của bảng trạng
  thái trong design doc hiện đúng chữ, trên trạng thái bản nháp và luật trường mà lát chuẩn hoá «Tạo mới» dựng; ở 360 bản
  nháp mở toàn màn, nút «Lưu căn» không bị bàn phím che; bàn phím: mở, Enter chọn gợi ý, Esc như Đóng, con trỏ về nút
  «Thêm căn» khi bỏ bản nháp; các sàn thiết kế (hex thô, khuôn lưới) xanh.
- AC-10: Given mô hình nghiệp vụ, When `make ontology` và `make check`, Then thao tác thêm lần chào có cửa API mới,
  thuật ngữ Catalog (Danh mục) có mục glossary, lưới vòng đời ghi Căn chờ khớp «thêm» bằng thao tác thêm lớp riêng và ô «thêm»
  của Căn theo lời chủ kho ở câu hỏi về vòng đời của Căn; không chữ hiển thị nào viết cứng trong `src/`.

- AC-11 (cross-layer): Given bảng mã viết trước (mã Danh mục và mã căn chờ của sàn, mỗi mã kèm các biến thể cách đúng một
  ký tự: thêm, bớt, thay, đổi chỗ hai ký tự liền nhau, và các biến thể cách hai ký tự trở lên), When gõ một biến thể không
  tra ra căn nào, Then danh sách gợi ý của ô mã có một nhóm «Có phải căn này?» (có tiêu đề nhóm, không hộp riêng) với đúng
  các căn cách một ký tự (tối đa 5, căn của sàn khác không bao
  giờ có mặt), chọn một căn thì đi tiếp như kết quả thường; biến thể cách hai ký tự trở lên không gợi ý căn nào; «Không
  phải — tạo căn tay» vẫn tạo được căn chờ như AC-4.
- AC-12 (cross-layer): Given căn (hay căn chờ) có lần chào đã đóng trong sàn («Đã bán» hoặc «Ngừng hẳn») mang giá, bốn chi
  tiết của 3g, giá trị trường riêng và giá trị riêng 3h, When chọn căn ấy trong bản nháp, Then phần «Các lần
  chào» của bản nháp hiện lần đã đóng («<trạng thái> · <ngày> · <giá>») và ô «Lấy lại thông tin lần chào trước» — bật sẵn
  khi lần ấy là «Ngừng hẳn», tắt sẵn khi là «Đã bán» (chủ kho, Cổng 1.5, 29/11: «Duyệt, tắt sẵn»); khi ô bật, giá điền vào ô
  giá và lưu thì lần chào mới mang đúng từng giá trị ấy so bằng giá trị đọc lại, lần đã đóng không đổi byte nào; tắt ô đánh dấu thì lần chào
  mới không mang giá trị nào của lần trước; nhiều lần đã đóng thì lấy lần gần nhất; lần đã đóng của sàn khác không bao giờ
  được dùng.
- AC-13 (cross-layer): Given hàng 15 «Sẵn sàng bán» đã vào main lúc hàng 12 chấm, When thêm căn xong, Then hồ sơ căn mới
  mở (như AC-1) và phần «Sẵn sàng bán / Còn thiếu» hiện ở đúng chỗ khuôn hồ sơ căn đã duyệt đặt nó (phần thứ tư, sau ảnh
  bìa, tóm tắt, Về tay), liệt đúng các mục luật của hàng 15 trả cho lần chào vừa thêm, kể cả giá trị vừa lấy lại từ lần
  chào trước; bấm một mục dùng hành vi 3h đã có. Hàng 12 không thêm vùng, không dời phần, không viết luật: phần của hàng
  12 chỉ là một bài kiểm nối. Hàng 15 chưa vào main lúc hàng 12 chấm thì AC-13 ghi «chờ nối» và hàng 15 nối khi vào
  (lệ «hàng nào vào sau thì nối», như AC-1 với 3c); hàng 12 không chờ hàng 15.

## Coverage

Quét theo khuôn entity-feature (skill morphological-scan). Chân sản phẩm: `[SUY-TỪ-REPO: docs/plan/lo-trinh.json#12]`
(câu «bắt khi»), `[SUY-TỪ-REPO: ontology/entities/PendingUnit.yaml]`, `[SUY-TỪ-REPO: src/modules/catalog/resolve.ts]`,
`[SUY-TỪ-REPO: _acceptance/tin-rao-giu-gia-tri-rieng/ban-giao-hang-12-them-can.md]`. Chân ngành: `[NGÀNH: Quỹ hàng V2/V3 —
docs/tri-thuc/wiki/chu-de/nhap-excel.md]`.

- Trục A — kết quả tra mã: một căn | nhiều căn | căn chờ của sàn | không có | đã có tin mở. [thước CE: luật tra mã 7d/7e]
- Trục B — đích: căn Danh mục | căn chờ mới | căn chờ dùng lại | gắn sang căn khác (từ căn Danh mục, từ căn chờ).
  [thước CE: bàn giao 3h, PendingUnit]
- Trục C — ai, ở đâu: Đầu chủ | Trưởng nhóm | Đầu khách | Quản trị sàn | sàn khác × 1440 | 360. [thước CE: bảng quyền]
- Trục D — hỏng: dữ liệu sai | mạng | hai người cùng lúc. [thước CE: luật offline MVP, luật một tin mở]

- Trục E — lần trước và dẫn đường (chủ kho 29/11 «Đưa vào hàng 12», sau tìm hiểu cách MLS, CRM và trang rao làm): mã gần
  đúng | lần chào đã đóng của căn | phần «Còn thiếu» của hồ sơ sau khi lưu. [thước CE: Flexmls Auto Assistant, Salesforce
  duplicate rules, điểm độ đủ của Rentsync/Property Finder]

Core: A×B (AC-1, AC-2, AC-3, AC-4), xem trước rồi ghi (AC-5), C (AC-6, AC-9), D (AC-7, AC-3), gắn sang căn khác (AC-8),
mô hình (AC-10), E (AC-11, AC-12, AC-13). Later: sửa căn chờ ở màn thêm; điền thuộc tính căn ngay lúc tạo căn tay. Never: ghi Danh mục chung; thêm
nhiều căn một lần (hàng 11). [GIẢ ĐỊNH] bảng mã viết trước dùng danh mục mẫu 7d (mã ở ba toà có sẵn trong mẫu) — chủ kho
không cần gạch.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — «Thêm căn», người giữ là mình; «Gắn sang căn khác» theo quyền sửa | chặn — không nút, cửa 403 | được — chọn Đầu chủ giữ căn | chặn — không nút, cửa 403 |

## Đường đo

Ngưỡng sống của ô cơ hội là câu «bắt khi» của hàng:

- Thêm bằng mã căn có trong Danh mục → AC-1, AC-2, AC-5.
- Tạo căn tay thành căn chờ khớp của sàn khi Danh mục chưa có → AC-4, AC-5.
- Xem trên Bảng hàng và hồ sơ căn → AC-1, AC-9.
- Sửa giá, trạng thái (hàng 4), thông tin khác (3g), gỡ (18b), đưa lên bán (15): không ở hàng này — AC-1 đo lần chào mới
  là «Chưa đủ để rao» và hồ sơ mở ra với các lệnh sửa của hàng 4 và 3g sẵn có.

## Out of scope

- Ghi vào Danh mục chung và ba kẽ hở cơ sở dữ liệu của Danh mục (d-…-3).
- Thêm nhiều căn một lần (hàng 11); gỡ căn tạo nhầm (18b); đưa lên bán (15); khoá giá trị (3h lát B).
- Sửa hay ngừng dùng căn chờ ở màn thêm (màn lớp riêng của 7e); thuộc tính căn ngay lúc tạo căn tay (sửa trong hồ sơ, 3h).
- Lấy ảnh (hàng 15) và chủ nhà (hàng 13) của lần chào trước; viết luật «Sẵn sàng bán» (hàng 15 làm chủ).
- Dựng trạng thái bản nháp của ngăn hồ sơ, luật trường T1–T10, chọn khối ô có gợi ý (Autocomplete hay Combobox) — ai
  quyết: chủ kho ở lát chuẩn hoá «khuôn Tạo mới và luật trường» (dãy K); hàng 12 dùng chúng.
- Thêm căn kiểu Sheet ở máy tính: dòng trống cuối Bảng hàng và dán nhiều dòng dưới đáy bảng (việc hàng 5 để lại «để hàng 12») —
  ai quyết: chủ kho, 29/11 «Tách hàng mới»; hàng mới gọi cùng cửa thêm và luật tra mã của hàng này.

## Notes

- Nhãn `Catalog` chỉ có trên nhánh của 3h; mục glossary của AC-10 viết sau khi 3h vào main. Chữ gọi danh mục dùng chung
  trên màn sẽ theo đúng nhãn ấy khi 3h vào nhánh chính; bản mẫu đang dùng chữ tạm «danh sách chung» (G-2911-20).
- Ranh giới với hàng 3c `lich-su-cua-can` (G-2911-20): tin thêm bằng bản nháp ghi việc «Tạo lần chào», và «Gắn sang căn
  khác» ghi việc tương ứng, QUA đường ghi sổ lịch sử `listing_events` của 3c — không đường ghi thứ hai. Hàng nào vào
  main sau thì nối phần ấy.
- Đường nền: chưa đo vì máy bận (G-2911-15, làn ghim của 3h); sẽ đo trước lượt chấm.
- Không migration (d-…-9). Lượt chấm thấy thiếu quyền thì xin G số từ 022.
- Còn chờ hàng chưa gộp: VP10 lát 2 và lát chuẩn hoá «khuôn Tạo mới và luật trường» (phần màn: bản nháp, ô có gợi ý,
  «…» đầu hồ sơ); hàng 15 nối AC-13. Cùng màn hồ sơ căn với: 3c, 15, 19b, VP10 lát 2, lát Tạo mới — một PR, Cổng Bằng
  chứng sau khi VP10 lát 2 và lát Tạo mới vào main.
- Khung «Thêm căn» theo khuôn bản nháp lối A chủ kho «Nhận» 29/11 (LUAT G-2911-112); bản bấm được `/proto/tao-moi-a`.
- AC-13 theo lệ nối: hàng 15 vào sau thì hàng 15 nối (G-2911-97, sổ đối chiếu màn đã ghi để hàng 15 nhận). Ảnh và chủ nhà của lần chào trước không lấy
  ở hàng này: kho ảnh là hàng 15, chủ nhà là hàng 13; hàng nào vào sau thì nối vào AC-12.
- Mã chạm `src/modules/listings/**` chờ 3h (#137) vào main (G-2911-14). Bản bấm được của Cổng Phạm vi: `/proto/tao-moi-a` (lối A); `/proto/them-can` là bản hộp cũ.
- Vùng khai thêm sau Cổng Phạm vi: `src/app/api/v1/listings`, `src/app/api/v1/catalog`, `src/app/(app)/inventory`,
  `src/app/(app)/proto/[slug]`, `src/modules/listings`, `src/modules/catalog`, `ontology/`, `tests/`, `db/tests` (ca cách ly).
- Sửa lời sau ký (chủ kho, 07/12, sổ d-20261206T221033Z-72 và -73): nút đáy bản nháp là «Lưu căn» (A-2); nút ấy không
  tắt khi căn đã có tin mở, khi mất mạng hay khi chưa chọn Đầu chủ — bấm thì báo câu và không gửi gì (A-7, luật nút gửi
  03/12); lần chào đã đóng «Withdrawn» đọc «Ngừng hẳn» theo nhãn. Phạm vi và luồng không đổi.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-07:
  - Ngoài-3: Khi thêm căn hoặc tìm căn gặp lỗi máy chủ bất ngờ, người dùng chỉ thấy báo lỗi chung và «Thử lại»; máy chủ không ghi dấu vết, và một lần bị từ chối quyền cũng hiện như lỗi chung.
  - Ngoài-5: Thêm căn bị từ chối hay hỏng bên trong thì bản nháp chỉ báo «Thử lại», kể cả khi thử lại sẽ không bao giờ qua.
  - Ngoài-6: Tìm căn gặp lỗi máy chủ thì người dùng chỉ thấy tìm không được; đội kỹ thuật không có dấu vết để tìm nguyên nhân.
  - Ngoài-7: Phép đo phần nối «Sẵn sàng bán» nhận ra hàng 15 đã vào bằng cách tìm một dòng chú thích trong mã, chưa bằng kết quả thật.
  - Ngoài-8: Ý «trang khách không có lần chào mới» của phép đo thêm một căn mới đo bằng tên hàm trong mã, chưa đo dữ liệu trang khách thật.
  - Ngoài-9: Phép đo vị trí nút «…» ở đầu hồ sơ chạy trên một hồ sơ dựng tay, chưa trên màn thật.
  - Ngoài-10: Phép đo «lưu nháp không để lại dữ liệu dở» chỉ kiểm câu lệnh có mặt, chưa kiểm thứ tự trước bước ghi.
  - Ngoài-11: Phép đo «chưa có lần chào thì không có nút Gắn sang căn khác» chỉ kiểm sự vắng mặt, thiếu đối chứng dương.
  - Ngoài-12: Ca phá của phép đo dữ liệu thêm căn không ghim câu báo lỗi riêng của nó.
