---
schema_version: 1
feature: Đầu chủ lọc Bảng hàng theo người giữ, hoặc xem cột người giữ, để tìm ngay các căn chưa ai giữ mà không phải mở từng hồ sơ
slug: bang-hang-loc-nguoi-giu
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-20
design_doc: _acceptance/bang-hang-loc-nguoi-giu/design.md
---

# Acceptance Contract: bang-hang-loc-nguoi-giu

## Context

Hàng BH-6 của lộ trình. Hàng nằm ở PR #360 (nhánh `docs/lo-trinh-ba-hang-sau-moc`), chưa có trên main lúc soạn. Thuộc nhóm
`bang-hang`, đợt `bo-cuc-bang-hang`, hạng T2, dựng trên 18d, mốc 21/12. Hàng mở từ Hỏi-7 của 18d: chủ kho trả «duyệt» ngày
18/12, cắt bốn việc ra sau và mở một hàng cho lọc «Chưa ai giữ». 18d cho Đầu chủ nhận căn chưa ai giữ, nhưng chưa có lối tìm
những căn ấy trên bảng.

Hiện trạng trên `main` fe0605834:

- Bảng hàng có tám cột đã duyệt (`INVENTORY_FIELDS`, `src/modules/listings/ui/inventory-rows.ts:80`). Bài
  `tests/inventory.test.tsx:201` ghim đúng tám tiêu đề ấy.
- Lối đọc đã mang người giữ của từng căn: `listAgentKey` và `listAgentFullName`
  (`src/modules/listings/inventory-read.ts:131–132`). Trang tính sẵn `keepers` theo mã tin (`keeperOf`,
  `inventory-data.ts`), nhưng hàng của lưới không có ô người giữ (`inventoryRows`, `inventory-rows.ts:41`).
- Lưới chọn kiểu lọc theo kiểu hiển thị của cột (`filterModeFor`, `src/components/candidate/grid-view.ts:30`):
  - cột `person` lọc theo chữ;
  - cột `select` lọc bằng cách chọn giá trị;
  - danh sách giá trị lấy từ các ô của bảng và bỏ qua ô trống (`data-region.tsx:861`).
- Địa chỉ trang giữ lọc của mọi cột qua `filter=<field>:<value>` (`src/modules/listings/ui/filter-address.ts`, hàng
  VP11-3). Lọc mà lưới người xem không áp được thì được nói ở dải lọc.
- Đã có hai cột tính sẵn đứng ngoài tám cột: `custom.netToSeller` (hàng 19) và `Listing.complexName` (NT-G). Cột người
  giữ đi đúng lối ấy, nên bài ghim tám cột không đổi. Khoá cột là `Listing.listAgentKey` (tên RESO của người giữ), không
  dùng `custom.*`, vì đó là chỗ của trường riêng của sàn (`inventory-rows.ts:72–77`).
- Chủ kho đã chốt ở hồ sơ `chuan-hoa-he-design-3` (L1, `design.md:18`, `:86`; sổ `d-20261206T155417Z-15`): lọc theo người
  dùng mã mờ, không dùng tên; cột kiểu người đầu tiên vào Bảng hàng mang theo mã mờ của nó. Bộ ghi địa chỉ hôm nay không
  ghi cột kiểu `person` (`filter-address.ts:38`). L2: lọc không áp được thì bỏ và hiện chip «không áp được».
- Dán nhiều dòng vào dòng thêm (hàng 12b) đọc cột theo đúng thứ tự cột đang hiện, từ cột mã căn (`add-row-paste.ts:32–46`).
  Một cột chỉ đọc đứng giữa thì giữ một chỗ, và giá trị dán vào chỗ ấy bị bỏ, như cột thực nhận của hàng 19.
- Thẻ căn trên điện thoại có một bộ ba thông tin cố định (`CARD_FACTS`, `listing-record.tsx:46–50`), không theo cột. Cũng
  thẻ ấy là đầu hồ sơ.
- Điều kiện trước: 18d đã gộp (nhãn `NoListAgent`, cửa nhận và đổi người giữ chỉ có trên nhánh 18d lúc soạn).

Nhãn: người giữ căn là `ListAgent`, nhãn «Đầu chủ». «Chưa ai giữ» là `NoListAgent` (18d). «Người giữ» trong
`ontology/labels.yaml` là nhãn của `OwnerMember`, tức người giữ một liên hệ; 18d cũng đã dùng chữ «người giữ» trong «Đổi
người giữ». Câu giao dùng chữ «Người giữ», nên tên cột là Hỏi-1.

Luật chạm: SP-1, SP-3, SP-4 không chạm. Hàng không thêm truy vấn, không thêm cửa ghi; trang khách không có cột này. Dữ
liệu cá nhân: `listAgentFullName` mang `pii: true`; theo L1 tên không bao giờ lên địa chỉ trang. Mã mờ của cột là mã người
dùng (uuid) và `nobody`: không đọc ra người nếu không có danh sách thành viên của sàn.

Source input: hàng BH-6 của PR #360 · Hỏi-7 và sổ quyết định mục 19 của `_acceptance/nhan-can-va-doi-nguoi-giu/` ·
`design/patterns/luoi.md` · hồ sơ `loc-loi-thuong` (VP11-3, lọc trên địa chỉ).

Người trong ca: Đầu chủ P và Q; Đầu khách K; Trưởng nhóm T; Quản trị sàn S. Căn X chưa ai giữ, căn Y do P giữ, căn W do Q
giữ, căn V chưa ai giữ và đã bán. Các câu «theo Hỏi-n» ghim lối máy khuyên; chủ kho trả khác thì câu ấy đổi trước khi dựng.

## Criteria

- AC-1: Given P mở Bảng hàng ở khổ 1440, When trang vẽ xong, Then có cột người giữ (tên theo Hỏi-1) đứng ngay sau cột
  Về tay (chủ kho đổi ngày 20/12, sổ dòng 14) và hiện sẵn (theo Hỏi-2). Ô của X ghi «Chưa ai giữ», ô của Y ghi tên P, ô của
  W ghi tên Q; tên dài không bị cắt vì cột vừa chữ như cột kiểu người. Cột chỉ đọc, ẩn hiện được qua «Cột» như mọi cột; góc nhìn đã lưu từ trước thấy cột mới
  (góc nhìn chỉ giữ cột đã ẩn). Tám cột đã duyệt giữ nguyên tên và thứ tự. Trên bảng mẫu (không cơ sở dữ liệu), người giữ
  mẫu có mã mờ cố định, nên cột và lọc chạy như trên dữ liệu thật.
- AC-2: Given Bảng hàng của P, When P mở lọc của cột người giữ, Then lọc là một danh sách để chọn, gồm «Chưa ai giữ» và tên
  mọi người đang giữ ít nhất một căn trong bảng; mỗi tên đúng một lần. When chọn «Chưa ai giữ», Then bảng chỉ còn X và V, và
  số dòng ở dải lọc là 2. When bỏ chọn, Then bảng về như trước.
- AC-3: Given đã có lọc khác (Trạng thái «Đang bán», hay một dự án trên cột thứ hai), When chọn thêm «Chưa ai giữ», Then bảng
  chỉ còn căn thoả cả hai lọc (X còn, V đã bán thì không). When chọn một tên, Then chỉ còn căn người ấy giữ; chọn hai tên thì
  có căn của cả hai.
- AC-4: Given lọc người giữ đang bật và không mở góc nhìn đã lưu, When tải lại trang, hay chép địa chỉ rồi mở ở phiên khác
  của cùng sàn, Then lọc ấy bật lại y như trước, qua lối `filter=` đã có. Mã nhắm một người không còn giữ căn nào trên bảng
  thì bị bỏ và dải lọc hiện chip «không áp được» theo L2: bảng không trống im lặng, chip không hiện mã. Khi một góc nhìn đã
  lưu đang mở, địa chỉ chỉ mang `view=` như luật VP11-3 (OOS-7 của hồ sơ ấy).
- AC-5 (cross-layer): Given lọc theo một người cụ thể, When địa chỉ trang đổi, Then địa chỉ mang mã mờ theo L1: mã người
  dùng, hay `nobody` cho «Chưa ai giữ». Tên đọc từ mã ấy lúc vẽ lọc. Bài quét mọi kiểu cột của bộ ghi địa chỉ thêm điều: không
  giá trị `filter=` nào chứa tên người, bất kể kiểu cột. Đối chứng: không địa chỉ nào trong ca chứa tên của P hay Q.
- AC-6 (cross-layer): Given bốn vai (Đầu chủ P, Đầu khách K, Trưởng nhóm T, Quản trị sàn S) trên cùng sàn, When mỗi vai mở
  Bảng hàng có lọc «Chưa ai giữ», Then cả bốn vai thấy đúng cùng một tập căn viết trước (mọi vai xem căn ở phạm vi sàn,
  migration 013), và ô người giữ của mỗi căn giống nhau ở bốn vai. Trang khách của căn Y không có cột, không có tên người giữ.
  Sàn khác không thấy căn nào của sàn này qua lọc.
- AC-7: Given một căn vừa được nhận hay đổi người giữ (hàng 18d), When hồ sơ đọc lại trang, Then ô người giữ trên bảng đổi
  theo, và lọc đang bật áp lại trên giá trị mới (X vừa được P nhận thì rời lọc «Chưa ai giữ»).
- AC-8: Bốn khổ 360, 414, 1024, 1440, sáng và tối:
  - cột và lọc không làm trang cuộn ngang ngoài vùng lưới, không chữ bị cắt;
  - trên điện thoại, thẻ căn theo Hỏi-3;
  - axe không có lỗi nặng mới;
  - nhãn lấy từ `ontology/labels.yaml` (bài ngôn ngữ xanh);
  - bài cũ của Bảng hàng xanh; mỗi chỗ đổi kỳ vọng ghi ở Notes, có bước soát kỳ vọng như E15 của 18d.

- AC-9: Given cột người giữ đang hiện, When P dán một khối từ Sheet vào dòng thêm theo đúng thứ tự cột đang hiện, Then cột
  người giữ là một cột chỉ đọc: giá trị dán vào chỗ ấy bị bỏ và hộp xem trước nói bỏ cột ấy, như cột thực nhận; căn mới vẫn
  do người dán giữ như hàng 12b. Một khối theo thứ tự cũ (không có cột người giữ) chỉ lệch một cột ở các cột đứng
  sau cột Về tay; từ mã căn tới Về tay vẫn đúng chỗ. Đó là luật dán theo cột đang hiện.
- AC-10: Given một lưới không khai nhãn theo mã (Bảng hàng với các cột cũ, lưới Liên hệ, cột trường riêng của sàn kiểu
  chọn), When vẽ ô, mở lọc chọn giá trị, chọn, sắp xếp và ghi địa chỉ, Then mọi thứ y như trước hàng này: chữ của ô, danh
  sách giá trị và thứ tự của nó, bề rộng cột, chip và giá trị `filter=`. Thay đổi ở `src/components/candidate/` chỉ có hiệu
  lực khi cột khai `valueLabels`.

## Coverage

Trục quét (preset entity-feature: một cột mới trên một màn có lọc):

| Trục | Ô | AC |
| --- | --- | --- |
| Người giữ của căn | khác · chính mình · chưa ai giữ · có người giữ mà không có tên (hiện «—», sổ dòng 9, đo ở E2) | AC-1 |
| Lối dùng | xem · lọc một giá trị · nhiều giá trị · kết hợp lọc khác · bỏ lọc | AC-2, AC-3 |
| Địa chỉ | tải lại · chép sang phiên khác · giá trị lạ · không mang tên | AC-4, AC-5 |
| Vai | Đầu chủ · Đầu khách · Trưởng nhóm · Quản trị sàn · trang khách · sàn khác | AC-6 |
| Lối ghi khác chạm cột | dán nhiều dòng (12b) · góc nhìn đã lưu | AC-9, AC-1 |
| Lưới khác dùng chung thành phần | cột chọn không nhãn theo mã · lưới Liên hệ · trường riêng của sàn | AC-10 |
| Thời điểm | trước và sau khi người giữ đổi | AC-7 |
| Khổ và giao diện | 360 · 414 · 1024 · 1440 × sáng · tối | AC-8 |

Ngoài vùng quét, có tên: sắp xếp theo người giữ (lối sắp chung của cột), xuất tệp, ⌘K.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — cùng cột, cùng lọc, cùng tập căn (AC-6) | được — cùng cột, cùng lọc, cùng tập căn (AC-6) | được — cùng cột, cùng lọc, cùng tập căn (AC-6) | được — cùng cột, cùng lọc, cùng tập căn (AC-6) |

## Đường đo

Viết lại ngày 20/12 theo lượt phản biện: bản trước nói hàng không có ngưỡng và dẫn một dòng sổ không tồn tại. Các vế của mục SỐNG
trong `opportunity.md`, mỗi vế một phép đo:

| Vế | Đo ở |
| --- | --- |
| Lọc ra căn chưa ai giữ, kết hợp với lọc khác | E2 (AC-2, AC-3) |
| Lọc theo một người giữ | E2, E4 (AC-2, AC-4) |
| Địa chỉ giữ lọc, không mang tên | E3, E4 (AC-4, AC-5) |
| Mọi vai thấy cùng một tập căn | E5 (AC-6) |
| Chữ lấy từ bảng nhãn | E8 (AC-8) |

## Out of scope

- OOS-1: lối tắt «Chưa ai giữ» ở thanh trên hay trong ⌘K (ô tìm ở thanh trên là việc của BH-2).
- OOS-2: ba mục chờ của Hỏi-7 ở 18d: Đầu chủ tự trả căn; nhận hay đổi người giữ nhiều căn một lần; ghi lần nhận và lần đổi
  người giữ vào Nhật ký quản trị.
- OOS-3: lọc theo người giữ ở các màn khác (Hôm nay, Liên hệ).
- OOS-4: thứ tự riêng cho danh sách giá trị của lọc. Danh sách theo thứ tự lưới gặp, như mọi cột chọn giá trị hôm nay.
- OOS-5: cột người giữ ở trang khách. Không bao giờ có (SP-4).

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-21:
  - Ngoài-1: luật ghi lần nhận và đổi người giữ vào Lịch sử của căn nằm ở hai chỗ; người dùng chưa thấy lỗi, nhưng sửa một chỗ mà quên chỗ kia thì Lịch sử có thể ghi lệch.
  - Ngoài-2: tài liệu nghiệp vụ chưa nói rõ lần đổi người giữ ghi những gì; người dùng không thấy khác biệt.
- Kỳ vọng cũ có thể đổi (soát ở S3, ghi từng dòng; bài ghim tám cột `tests/inventory.test.tsx:201` không đổi):
  - `tests/loc-loi-thuong.test.ts:451`, `:633`: FIELD_PIN phải có bằng số cột của danh sách đầy đủ;
  - `tests/e2e-db/them-can-tren-luoi.spec.ts:191–199` (CODE_TO_PRICE): Trạng thái đứng sát Giá;
  - `tests/e2e/chuan-hoa-mau.spec.ts:338`: chỉ đọc `custom.*` là trường của sàn; khoá `Listing.listAgentKey` không chạm;
  - `tests/e2e-db/them-can-tren-luoi.spec.ts:620–660`: dán theo cột đang hiện (AC-9).
- Đổi thật ở S3 (mỗi dòng có mục khớp trong `rang/mien-ky-vong.json`, E8 soát từng dòng mã; không `expect` nào bị bỏ):
  - `tests/loc-loi-thuong.test.ts`: danh sách đầy đủ thêm cột người giữ, FIELD_PIN thêm một dòng;
  - `tests/e2e-db/them-can-tren-luoi.spec.ts`: không đổi nữa, vì cột đứng sau Giá (CODE_TO_PRICE và ca `cot dan` như cũ);
  - `tests/e2e/dan-tu-excel.spec.ts`: hai ca `dong-ngan-khong-chu-la`, `dong-ngan-cot-an` ẩn cột người giữ trước khi dán, như
    chúng đã ẩn «Về tay», để ô thứ ba vẫn rơi vào Diện tích;
  - `tests/e2e/screens/inventory-width.spec.ts`: hai ca ở 1440 đếm 14 thành 15 cột;
  - `tests/e2e/sheet.spec.ts`: cột có mã căn đủ chữ 13 thành 14; ô lọc 14 thành 15 (điện thoại 15 thành 16);
  - `tests/e2e/bang-hang-keo-gian-cot.spec.ts` và `tests/e2e/ho-so-du-thong-tin.spec.ts`: danh sách tiêu đề viết trước
    thêm «Đầu chủ»;
  - `tests/e2e-db/lop-rieng.spec.ts`: danh sách cột viết trước thêm «Đầu chủ» ngay sau «Về tay», đếm 16 thành 17 cột.
- Đổi thật sau lượt chấm 2 (cùng bảng, E8 soát; không `expect` nào bị bỏ hay nới):
  - `tests/e2e/phone-list.ts`: `regionHydrated` trên điện thoại đợi còn đúng một nút «Lọc» rồi mới đọc nút ấy;
  - `tests/e2e/vung-da-hydrate.spec.ts`: thêm hai ca của hàm chờ ấy, nên dòng nhập có thêm `rowsShown`.
- Ngoại lệ có tên của AC-10: mã căn ở Liên hệ và Đã gửi dịch trái 11 px như ở Bảng hàng (sổ dòng 11, đo ở E12). Chữ, thứ tự, bề
  rộng và địa chỉ của hai lưới ấy không đổi (E11).
- Ngoại lệ có tên của AC-10: phím ở đầu cột, trên mọi lưới có mở hồ sơ. Trước hàng này, khi một ô đang chọn thì Enter hay Space bấm
  ở nút lọc, nút sắp xếp, ô lọc của đầu cột và ở danh sách nó mở ra đều mở hồ sơ căn (có trên nhánh chính từ `e11f034d`, 28/11; lượt
  chấm 3 đỏ E10 vì vậy). Nay phím ấy thuộc về nút hay ô đang đứng; Enter và Space ở ô dữ liệu vẫn mở hồ sơ (sổ dòng 25, đo ở E6, E10).
- Đổi thật sau lượt chấm 3: `tests/e2e/vung-da-hydrate.spec.ts` sửa trang qua `sua-trang.ts` (luật của `tests/sua-trang.test.ts`). E10 có
  bài đi phím nằm sẵn trong kho nên người chấm không phải viết tệp tạm vào `tests/` lúc E8 đang quét (sổ dòng 26). E11 đọc cột từ
  chính hàm của từng màn và thêm sáu cột của «Đã gửi» (sổ dòng 27).
- E13 thêm ngày 20/12 theo lượt phản biện: ca dán trên cột người giữ, ca tên dài và mười một ca cũ có cơ sở dữ liệu của Bảng hàng.
- Tên dài (AC-1): cột «Đầu chủ» rộng theo tên dài nhất, trần 24 thay vì 20 của cột kiểu người (sổ dòng 24).
  Ở trần 20, tên 31 ký tự bị cắt 11 px. Tên từ 20 ký tự trở xuống giữ đúng bề rộng cũ; tên 31 ký tự làm cột từ 205 lên 241 px
  (`evidence/ten-dai-1440-truoc-sau.png`); tên dài hơn mức vừa của trần vẫn bị cắt.
- Mốc so của E8: chỗ nhánh rời nhánh chính, gộp thêm các hàng BH-6 đứng trên khi chúng chưa vào nhánh chính: 18d `28f165dd`,
  DT-8 `4383634d` (thêm kiểu cột độ dài, nên E3 quét mười hai kiểu), DT-7 `f8bfc740` (mang cả BH-5 và nhánh chính `b16139c5`) và 20a `a6fed122`; cùng các tệp với `thu/18d-goc` + 18d. Hai hằng số đếm ô quyền bị
  hai hàng cùng đổi thì lấy tổng, ghi ở `cung_dong` của cùng bảng.
- Mã căn ngắn hết bị cắt (G giao vào hàng này ngày 20/12, thuộc «không chữ bị cắt» của AC-8): bỏ lề ngang của liên kết mã ở
  mọi lưới có mở hồ sơ. Mã dịch trái 11 px, thẳng lề chữ các cột khác; cột không rộng thêm. Đo ở E12.
- Ô lọc của cột «Đầu chủ» khi đã chọn hiện số giá trị («Chọn 1»), vì cột vừa chữ không đủ chỗ cho một tên cạnh «Chọn» (AC-8, sổ
  dòng 15); tên đầy đủ ở dải «Đang lọc». Chỉ cột khai `valueLabels` đổi. Cột Trạng thái bị cắt chữ ở cùng chỗ từ trước hàng này và
  giữ nguyên theo AC-10.
- Thẻ căn trên điện thoại (Hỏi-3 a) có bốn dòng mà màn đầu vẫn thấy trọn 6 căn ở 360 và 7 ở 414, tính tới mép thanh dưới (AC-1 của
  `bang-hang-the-dien-thoai`): bốn dòng sát nhau, thẻ cao 82 px (sổ dòng 16). Đo thêm ở E6.
- Khi hai người cùng đụng một căn, ô vừa ghi hụt làm mới các ô sửa được trên bảng; ô «Đầu chủ» và ô «Về tay» giữ giá trị cũ tới khi
  tải lại trang. «Về tay» như vậy từ trước hàng này. Để ở mục Ngoài, không sửa ở đây.
- AC-6 ở E5: cây này chưa có trang khách (hàng 17), nên ca đọc thứ rời khỏi sàn hôm nay: hộp «Gửi cho khách» và đoạn chữ nó chép.
- Hàng chạm `src/components/candidate/` (lọc chọn giá trị nhận nhãn riêng cho từng giá trị, cột vừa chữ, lối sắp theo nhãn).
  Đó là thành phần chung của mọi lưới, nên cần G cho phép trước khi chạm (luật 31).
