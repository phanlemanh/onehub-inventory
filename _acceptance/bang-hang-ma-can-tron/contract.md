---
schema_version: 1
feature: Đầu chủ đọc và gõ trọn một mã căn — căn hộ hay thấp tầng, căn danh mục hay căn chờ khớp — ở cột Căn, ô lọc Căn và ô tìm, và ra đúng căn ấy
slug: bang-hang-ma-can-tron
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui, api]
screens: [inventory]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-18
design_doc: _acceptance/bang-hang-ma-can-tron/design.md
---

# Acceptance Contract: bang-hang-ma-can-tron

## Context

Hàng BH-2 của lộ trình (đợt `bo-cuc-bang-hang`, mã MC1–MC4, mốc «Ra mắt 21/12»). Chủ kho 16/12 chốt «cột Căn hiện trọn mã»
và «Chốt như bản thử» (`93fea9bc`, `54234499`). NT-G đo trên nhánh chính: gõ mã đầy đủ không ra căn gắn thẳng vào danh
mục, vì căn danh mục chỉ mang số căn còn căn chờ khớp mang mã của sàn. Hàng chạm tệp của cụm Mac Studio ở hai chỗ, đã mở
phiếu: #351 (danh mục trả mã của căn), #352 (thẻ và đầu hồ sơ gọi hàm bỏ toà lặp).

Source input: `docs/plan/lo-trinh.json` hàng BH-2 · `docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/dau-bai.md` mục 3b,
3b-1 · `docs/tri-thuc/wiki/dot/bo-cuc-bang-hang.md` · `_acceptance/bang-hang-ma-can-tron/opportunity.md`

## Criteria

- AC-1 (cross-layer): Given sàn mẫu trên Postgres có lần chào trên bốn loại căn — căn hộ danh mục, căn thấp tầng danh
  mục, căn chờ chưa khớp, căn chờ đã khớp — trong đó có toà mà tên khác mã toà («[MAU] Toà E1», mã E1), When Đầu chủ
  mở Bảng hàng, Then cột Căn hiện trọn mã của từng căn: «S1.01-0501», «E1-0101», «LK01-01», mã sàn gõ của căn chờ chưa
  khớp, và mã của căn danh mục mà căn chờ đã khớp vào.
- AC-2 (cross-layer): Given một căn danh mục có hai lần chào của cùng sàn — lần cũ trên căn chờ đã khớp vào căn ấy, lần
  mới gắn thẳng vào căn danh mục sau khi nhập lại cùng mã, When đọc Bảng hàng, Then hai dòng hiện cùng một mã, từng ký tự.
- AC-3 (cross-layer): Given sàn đã chọn mã riêng cho một căn danh mục khác mã gốc (ví dụ «A-0501» cho «S1.01-0501»),
  When đọc Bảng hàng và gõ ở ô tìm, Then cột Căn hiện mã riêng của sàn, và gõ mã riêng hay mã gốc ở ô tìm đều gợi ý đúng căn
  ấy (Hỏi-1 ở Cổng Phạm vi).
- AC-4: Given lưới Bảng hàng có căn «S1.01-0501», «S1.02-0501» và «LK01-01», When gõ ở ô lọc cột Căn «S1.01-0501»,
  «s1.01-0501 » hay «0501», hoặc mở đường dẫn `filter=unitNumber:0501`, hoặc mở góc nhìn đã lưu lọc Căn «0501», Then mã
  trọn ra đúng một dòng, chữ thường và khoảng ở hai đầu ra cùng dòng ấy, số trần ra cả hai căn «…-0501», đường dẫn và góc
  nhìn dựng lại đúng lưới ấy, mã không có thì lưới báo không có dòng khớp với «Xoá lọc».
- AC-5: Given cùng lưới, When gõ ở ô tìm thanh trên mã trọn «LK01-01» hay số trần «0501», hoặc mở đường dẫn cũ `?unit=0501`
  và `?unit=LK01-01`, Then mã trọn gợi ý đúng một mục đứng đầu và chọn nó mở hồ sơ căn ấy; số trần gợi ý mỗi mã trọn một
  mục kèm toà; đường dẫn ra một căn thì mở hồ sơ, ra nhiều căn thì chỉ lọc, không mở hồ sơ.
- AC-6: Given căn danh mục «LK01-01» ở dãy LK01 và căn chờ chưa khớp có toà sàn gõ, When xem thẻ điện thoại ở 360 và đầu
  hồ sơ căn, Then thẻ đọc «LK01-01» rồi «<dự án>» không kèm «LK01», tựa hồ sơ đọc «LK01-01» không kèm « · LK01»; căn chờ
  chưa khớp mà mã không bắt đầu bằng chữ toà, căn có mã riêng của sàn không dựng trên mã toà («A-0501» ở S1.01) và căn
hiện số trần đều vẫn hiện toà.
- AC-7: Given sàn mẫu ở 1440 × 900 với cột mặc định, When mở Bảng hàng, Then mọi mã trọn không quá 14 ký tự đọc trọn trong
  cột Căn (không cắt, không «…»), mã sàn gõ dài hơn trần cắt bằng «…» và đọc trọn ở tựa hồ sơ, và cột Về tay nằm trọn
  trong khung nhìn đầu như hàng Thuế phí đã hứa.
- AC-8 (cross-layer): Given hai sàn cùng dùng danh mục, sàn A có mã riêng «A-0501» cho một căn, When sàn B đọc Bảng hàng
  có lần chào trên chính căn ấy và gõ «A-0501» ở ô tìm, Then sàn B thấy mã gốc «S1.01-0501», không gợi ý nào ra từ mã của
  sàn A; đọc Bảng hàng vẫn đi qua cửa `withCompany` của sàn, và đọc 5.000 lần chào giữ trần thời gian của hàng 10.
- AC-9: Given ảnh Bảng hàng 1440 sáng, 360 tối và đầu hồ sơ của sàn mẫu chụp trên bản đã chấm, When người
  chấm đọc ảnh, Then cột Căn, chip lọc, gợi ý ⌘K, thẻ điện thoại và tựa hồ sơ đọc mã trọn rõ, không chữ đè, không cắt, không
  lặp toà.
- AC-10 (cross-layer): Given một căn có hai mã riêng của sàn đang hiệu lực (nhập hai lần với hai cách viết), một mã riêng
  đã thôi và hai mã gốc từ hai nguồn, When mở Bảng hàng hai lần và gõ ở ô tìm từng mã, «S1.01 – 0501» (gạch dài, có
  khoảng trắng) và «501», Then cả hai lần cột Căn hiện cùng một mã theo thứ tự cố định (mã riêng mới nhất), mọi mã đang
  hiệu lực và mọi cách viết trên đều ra căn ấy, mã đã thôi không ra; gợi ý của căn thấp tầng «LK01-04» có ở hai dự án
  kèm tên dự án để phân biệt.

## Coverage

Quét bốn trục (skill `morphological-scan`, preset entity-feature):

- Loại căn: căn hộ | thấp tầng — [SUY-TỪ-REPO: src/modules/catalog/low-rise.ts] [thước CE: `LOW_RISE_SUB_TYPES` của danh mục]
- Nguồn căn: danh mục | chờ chưa khớp | chờ đã khớp — [SUY-TỪ-REPO: src/modules/listings/inventory-read.ts] [thước CE: ba
  nhánh của `readInventory`]
- Chỗ đọc hay gõ: cột Căn | ô lọc Căn | ô tìm ⌘K | đường dẫn `?unit=` | đường dẫn `filter=` | góc nhìn đã lưu | thẻ điện
  thoại | đầu hồ sơ — [SUY-TỪ-REPO: docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/dau-bai.md] [thước CE: năm điều đạt của
  mục 3b-1 cộng hồ sơ `loi-vao-ho-so` AC-5]
- Thứ gõ: mã trọn | số căn trần | khác hoa thường, khoảng ở đầu | mã riêng của sàn khác mã gốc | cách viết khác
  (gạch dài, khoảng quanh dấu nối, số 0 đầu) — [NGÀNH: Google Sheets
  «Lọc theo điều kiện — Văn bản có chứa», không phân biệt hoa thường] [thước CE: `foldText` của lưới, hàng 2e AC-11]

- Số mã của một căn: một | nhiều mã riêng | nhiều mã gốc | mã đã thôi | không có mã — [SUY-TỪ-REPO:
  ontology/entities/CompanyCatalogAlias.yaml] [thước CE: luật một giá trị một căn, không buộc một căn một mã]

Core: AC-1 tới AC-10. Later: tin nhắn và báo lỗi căn (`messages.ts`) vẫn ghép «mã · toà», chỗ ấy của Mac Studio (ghi giới
hạn); khớp đúng số trần thay vì «chứa» ở ô lọc (đổi luật lọc chung). Never: thêm trường mã căn vào mô hình — chủ kho chốt ở Cổng Phạm vi 18/12: RESO UnitNumber nhận cả mã trọn, không buộc tách.

## Đường đo

- Ngưỡng «cột Căn hiện trọn mã với cả bốn loại căn» — số từ E1 trên Postgres của dãy · AC-1.
- «gõ mã đầy đủ ở ô lọc Căn và ở ô tìm đều ra đúng căn» — E3, E5 · AC-4, AC-5.
- «gõ số căn trần vẫn ra, đường dẫn và góc nhìn cũ vẫn chạy» — E3, E5 · AC-4, AC-5.
- «thẻ điện thoại và hồ sơ căn không lặp toà» — E4, E5 · AC-6.
- «nhập lại cùng mã thì tin cũ và tin mới hiện một kiểu» — E1 · AC-2.
- «ở 1440 cột Về tay vẫn nằm trong khung nhìn đầu» — E6 · AC-7.

## Vai × Màn

Hàng chỉ đổi chữ hiện ở cột Căn và cách tìm, không đổi quyền ai: ai đọc Bảng hàng hôm nay thì thấy mã trọn và tìm được
bằng nó; sàn này không thấy, không tìm ra mã riêng của sàn khác (AC-8). Ô Quản trị sàn theo hàng `bang-hang-du-lieu-that`
(xem chỉ đọc). Sửa sau Cổng Phạm vi: bảng chép lại cho bộ kiểm vai × màn đọc được, không đổi nghĩa; trình ở Cổng Bằng chứng.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — đọc và tìm mọi căn của sàn bằng mã trọn, mã gốc hay số căn | được — như Đầu chủ | được — như Đầu chủ | được — như Đầu chủ, chỉ đọc |

## Out of scope

- Cột Đường của căn thấp tầng (mục chờ BHH1; khái niệm tên đường ở hàng DT-4).
- Ô tìm thanh trên tìm thêm phân khu (việc chờ sau BH-1).
- Thẻ loại hình và bộ cột theo loại (BHH2).
- Tin nhắn, báo lỗi căn và lịch sử ghép «mã · toà» ngoài thẻ và đầu hồ sơ.
- Mọi phần `TRIAL` của bản thử (`inventory-trial-data.ts`, `trial-layout.tsx`, `trial-columns.ts`, `next.config.ts`).

## Notes

- Nhánh theo câu trả lời ở Cổng Phạm vi (kỳ vọng thay thế đã viết sẵn, ký cùng câu trả lời):
  - Hỏi-1 lối khác (mã gốc): AC-3 đọc «S1.03-0501» thay «A-0501» ở cột Căn; E1 dòng mã riêng → «S1.03-0501»; E3 «A-0501»
    vẫn tìm ra; E4 dòng mã riêng bỏ đi.
  - Hỏi-2 lối khác (như bản thử): AC-1 căn hộ hiện số trần «0501», cột Toà «S1.01»; E1 căn hộ → «0501»; E5 và E7 cột Căn
    căn hộ đọc «0501»; E4 căn hộ số trần giữ toà; ô tìm vẫn nhận «S1.01-0501».
  - Hỏi-3 lối khác (lọc khớp cả số trần lẫn mã): AC-4 ô lọc Căn với chữ chỉ có số khớp đuôi số căn chứ không «chứa»; E3
    «01» → LK01-01, LK02-01 (không S1.01-0501).
- Mã hiện ở cột Căn là mã đã lưu nguyên như nguồn ghi (chủ kho chốt 18/12), không ghép từ toà và số căn; tách mã chỉ làm
  lúc đọc. Việc danh mục tự lưu mã trọn làm gốc (thay vì lưu dãy và số rồi ghép mã gốc) là hàng riêng, không thuộc BH-2.
- Hai lối dự phòng nếu Mac Studio không nhường tệp: #351 → căn danh mục giữ số trần ở cột Căn, AC-1 phần căn danh mục,
  AC-2, AC-3 thành giới hạn có tên; #352 → AC-6 thành giới hạn có tên.
- Ngoài-1 (máy định tuyến 2026-12-18, đề xuất S4 known-limits): Cùng một mã căn viết khác kiểu (ví dụ gạch dài, khoảng trắng quanh dấu nối) có thể ra căn ở ô tìm trên Bảng hàng nhưng không ra ở chỗ tra mã khác của sản phẩm. Người dùng thấy hai nơi trả kết quả không giống nhau với cùng một mã. — `src/components/candidate/grid-view.ts`
- Ngoài-2 (máy định tuyến 2026-12-18, đề xuất S4 known-limits): Khi chuyển một căn bị từ chối, dòng báo lỗi gọi căn bằng số trần như «0501», trong khi lưới và hồ sơ hiện mã trọn như «S1.01-0501». Với nhiều toà, số trần có thể gây nhầm căn nào. — `src/modules/listings/listings-http.ts`
- Ngoài-5 (máy định tuyến 2026-12-18, đề xuất S4 known-limits): Một bài kiểm có thể vẫn xanh dù cách chọn mã của căn bị đổi nghĩa, nên lỗi hiếm có thể lọt mà không ai báo. Người dùng chưa gặp lỗi nào từ chuyện này. — `src/modules/catalog/read-units.test.ts`
- Ngoài-6 (máy định tuyến 2026-12-18, đề xuất S4 known-limits): Nếu cách đọc căn đổi hình dạng, bài kiểm gợi ý ⌘K có thể vẫn xanh trong khi gợi ý thật hỏng. Người dùng có thể gặp gợi ý sai mà không có cảnh báo sớm. — `tests/bang-hang-ma-can-tron-goi-y.test.tsx`
- Ngoài-7 (máy định tuyến 2026-12-18, đề xuất S4 known-limits): Phép đo tốc độ cho sàn 5.000 căn chưa tính hết các mã gốc thật, nên sàn lớn có thể chậm hơn con số đã đo. Người dùng có thể thấy Bảng hàng mở chậm hơn dự kiến. — `tests/db/bang-hang-that.db.test.ts`
- Ngoài-1 (máy định tuyến 2026-12-19, đề xuất S4 known-limits): Hôm nay gợi ý tìm căn không lộ mã riêng của sàn khác. Nhưng nếu sau này phần đọc danh mục có thêm trường mới, trường đó có thể lọt ra ngoài mà không ai được báo trước. — `src/modules/listings/unit-search.ts`
- Ngoài-2 (máy định tuyến 2026-12-19, đề xuất S4 known-limits): Chưa có bằng chứng người dùng thấy sai. Nhưng bài kiểm chưa thật sự đo căn chờ đã khớp, nên toà của loại căn này trên thẻ và tựa hồ sơ có thể hiện lệch mà không ai báo sớm. — `tests/bang-hang-ma-can-tron.test.ts`
- Ngoài-3 (máy định tuyến 2026-12-19, đề xuất S4 known-limits): Một bài kiểm có thể vẫn xanh dù cách chọn mã của căn bị đổi nghĩa, nên lỗi hiếm có thể lọt mà không ai báo. Người dùng chưa gặp lỗi nào từ chuyện này. — `src/modules/catalog/read-units.test.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-19:
  - Ngoài-1: Chỗ vá ô tìm căn bỏ hai trường theo tên; trường mới của phần đọc danh mục sau này có thể lọt ra mà không ai được báo, và lời chú thích ở chỗ vá còn nói sai rằng máy kiểm kiểu sẽ chặn — sửa sau gộp.
  - Ngoài-2: Bài kiểm «căn chờ đã khớp» ở tên toà trên thẻ chỉ lặp lại dòng căn danh mục, nên toà của loại căn này chưa được đo thật.
  - Ngoài-3: Một bài kiểm cách chọn mã so chữ câu truy vấn chứ không so kết quả, nên có thể vẫn xanh khi luật bị đổi nghĩa.
  - Ngoài-4: Cùng một mã viết lạ (gạch dài, khoảng trắng quanh dấu nối) ra căn ở ô tìm của Bảng hàng nhưng có thể không ra ở chỗ tra mã khác.
  - Ngoài-5: Khi chuyển căn bị từ chối, lời báo gọi căn bằng số trần «0501» thay vì mã trọn «S1.01-0501».
  - Ngoài-8: Bài kiểm bộ đọc mã so chữ câu truy vấn và dùng dòng viết tay, có thể vẫn xanh khi luật bị đổi nghĩa.
  - Ngoài-9: Bài kiểm gợi ý ⌘K dùng dữ liệu viết tay, có thể vẫn xanh nếu cách đọc căn đổi hình dạng.
  - Ngoài-10: Phép đo 5.000 căn chưa có mã gốc thật, nên sàn lớn có thể chậm hơn số đã đo một chút.
