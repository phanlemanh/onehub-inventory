---
schema_version: 1
feature: Đầu chủ thấy dãy và căn thấp tầng của dự án trong danh mục, lọc Bảng hàng theo phân khu và dãy, và căn chờ khớp thấp tầng tự khớp vào danh mục khi danh mục có căn ấy
slug: thap-tang-danh-muc-bang-hang
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: [inventory, company-layer]
status: signed-off
design_doc: _acceptance/thap-tang-danh-muc-bang-hang/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-15
---

# Acceptance Contract: thap-tang-danh-muc-bang-hang

## Context

Hàng NT-G của lộ trình (đợt `nap-tep-1`, mã `TT1`–`TT3`, mốc «Ra mắt 21/12»). Quyết định 0076 đưa thấp tầng vào MVP; NT-F
đã có khái niệm và bốn cột thấp tầng của `catalog_units`. Tệp thật đầu tiên của sàn có khoảng 1.500 căn, toàn thấp tầng:
không có hàng này thì mọi căn ấy là căn chờ khớp và Bảng hàng không lọc được theo phân khu hay dãy. Đường nạp danh mục thật
theo NT-F Hỏi-2 (chủ kho duyệt 10/12): tệp danh mục công khai trong kho, nạp qua `load-sql.ts` ở bước triển khai.

Source input: `docs/plan/lo-trinh.json` hàng NT-G · `docs/plan/pham-vi-nap-tep-1.md` (`TT1`–`TT3`) ·
`wiki/decisions/0076-thap-tang-vao-mvp.md` · `_acceptance/nap-tep-khai-niem-moi/decisions.jsonl` (Hỏi-1, Hỏi-2)

## Criteria

- AC-1: Given một tệp danh mục công khai của một dự án thấp tầng (dự án, phân khu, dãy, căn với số căn, loại thấp tầng, số
  tầng, hoàn thiện, vị trí lô, diện tích; không cột nào về người), When chạy lệnh nạp danh mục dưới vai chủ bảng, Then danh
  mục có dự án, phân khu, mỗi dãy một toà, mỗi căn một căn danh mục với tầng và trục để trống, số căn đúng, bốn cột thấp
  tầng điền đúng, loại nhà (`property_sub_type`) theo luật `low-rise-type-sub-type`, và mã gốc `<dự án>/<DÃY>-<SỐ>`; nạp
  lần hai không thêm dòng nào; vai API vẫn chỉ đọc được danh mục.
- AC-2: Given một tệp danh mục sai — loại thấp tầng lạ, mã căn trùng, dãy không có dự án, căn thấp tầng có tầng, hay một cột
  không thuộc khuôn (vd số điện thoại) —, When chạy lệnh nạp, Then lệnh từ chối cả tệp trước khi nối cơ sở dữ liệu, in dòng
  và lý do, và danh mục không đổi byte nào.
- AC-3: Given bộ mẫu của dev và bài kiểm, When nạp bộ mẫu, Then có một dự án thấp tầng mang nhãn MAU (theo Hỏi-2) với ít nhất
  hai phân khu, nhiều dãy và đủ năm loại thấp tầng; tệp mẫu ấy nằm ngoài `db/danh-muc/`, nên lệnh nạp danh mục trên thư
  mục của kho không tạo dự án MAU nào; bộ mẫu căn hộ giữ nguyên từng căn và từng mã.
- AC-4: Given danh mục có căn thấp tầng `LK05-12` ở hai dự án, When tra mã `LK05-12` trong một dự án đã biết, Then ra đúng
  căn của dự án ấy; When tra mã ấy không kèm dự án, Then không ra căn nào; và mã chỉ có ở một dự án, tra không kèm
  dự án, cũng không ra căn nào; và mọi mã căn hộ của bảng ca cũ
  (`unit-code.test.ts`, `resolve.test.ts`) ra đúng kết cục cũ.
- AC-5: Given Bảng hàng của một sàn có căn thấp tầng ở hai phân khu và nhiều dãy, When Đầu chủ gõ ở ô lọc cột Phân khu rồi ô
  lọc cột Toà, Then lưới chỉ còn các căn của dãy ấy trong phân khu ấy, đếm dòng đúng, bộ lọc nằm trong đường dẫn và mở lại
  đường dẫn ra đúng lưới ấy; dưới 768 px ngăn Lọc có Phân khu và lọc đang chạy là chip; cây nơi chốn hiện dự án → phân
  khu → dãy. (cross-layer)
- AC-6: Given phần Căn chờ khớp của màn Tuỳ chỉnh của sàn, When Đầu chủ (hay Trưởng nhóm, Quản trị sàn) chọn nhiều căn chờ rồi «Gán dự án», Then dự án
  ghi vào các căn ấy qua `/api/v1` trong phạm vi sàn, Đầu khách bị từ chối như với «Khớp với danh mục», và sàn khác không đọc hay ghi được
  dự án của căn chờ sàn này. (cross-layer)
- AC-7: Given căn chờ khớp thấp tầng của sàn có dự án, When danh mục có đúng một căn mang mã ấy trong dự án ấy — lúc gán dự
  án, lúc một lần nhập sau mang lại mã của căn chờ đã có dự án, hay sau một lần nạp danh mục —, Then máy tự khớp căn chờ vào căn danh mục mà không ai bấm «Khớp
  với danh mục», dòng của căn ấy trên Bảng hàng có dự án, phân khu, dãy của danh mục và ô lọc Phân khu bắt được nó; không
  ra hay ra nhiều căn thì căn vẫn chờ; căn chờ chưa có dự án không tự khớp ở lúc nào, kể cả qua nút «Khớp với danh
  mục» và kể cả khi mã chỉ có ở một dự án; danh mục không đổi. (cross-layer)
- AC-8: Given cơ sở dữ liệu đã áp mọi migration của nhánh, When chạy bộ kiểm cách ly và bộ bài cơ sở dữ liệu của danh mục, căn
  chờ khớp và Bảng hàng, Then xanh, kể cả ca mới: cột dự án của căn chờ khớp có `company_id` của sàn và luật theo dòng ép;
  không đường nào của sàn ghi được bảng danh mục; căn hộ và căn chờ khớp căn hộ hành xử như trước.
- AC-9: Given ontology của nhánh, When chạy bộ sinh kiểu và bước kiểm ontology, Then `PendingUnit` có `subdivisionKey` (ref
  `Subdivision`, không bắt buộc) và lệnh `assignPendingUnitProject` cùng vai với `matchPendingUnits`, `Listing` có `complexName` (RESO `ComplexName`), luật `pending-unit-matches-once` nói căn thấp
  tầng chỉ khớp trong dự án đã biết, kiểu sinh trùng từng byte, và trang `wiki/entities/pending-unit.md`, `building.md` nói
  điều ấy.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — thấy cột Phân khu, lọc theo phân khu và dãy, cây nơi chốn ba cấp | được — như Đầu chủ | được — như Đầu chủ | chặn — vùng báo không đủ quyền theo bản khai vai; bảng quyền của hàng 9a quyết |
| company-layer | được — phần Căn chờ khớp: chọn nhiều căn, «Gán dự án» | được — chỉ xem cột Dự án của căn chờ, không ô chọn, không nút «Gán dự án» | được — như Đầu chủ | được — như Đầu chủ |

## Coverage

Quét bằng `morphological-scan` (khuôn entity-feature). Chân sản phẩm: `[SUY-TỪ-REPO: wiki/decisions/0076-thap-tang-vao-mvp.md]`,
`[SUY-TỪ-REPO: db/migrations/007_danh_muc_nhu_invest.sql]`, `[SUY-TỪ-REPO: design/patterns/luoi.md]`. Chân ngành: `[NGÀNH: RESO
DD 2.1]` (`SubdivisionName`, `ComplexName`, `BuildingName`, `PropertySubType`).

- Trục A — loại căn: căn hộ (toà-tầng-trục) | thấp tầng có phân khu | thấp tầng không phân khu [thước CE: 0076 «liền kề,
  shophouse, song lập, tứ lập»; luật `low-rise-type-sub-type` của NT-F]
- Trục B — trạng thái gắn danh mục: căn danh mục | căn chờ có dự án | căn chờ không dự án | căn chờ đã khớp [thước CE:
  `company_pending_units` của 010; `inventory-read.ts` đường mượn]
- Trục C — chỗ thấy hay làm: lệnh nạp danh mục | tra mã (gõ, nhập tệp) | Bảng hàng ≥ 768 px (ô lọc cột) | Bảng hàng < 768
  px (ngăn Lọc) | cây nơi chốn | phần Căn chờ khớp [thước CE: `design/patterns/luoi.md`, `design/screens/inventory.yaml`]
- Core: thấp tầng × nạp (AC-1, AC-2, AC-3); thấp tầng × tra mã (AC-4); thấp tầng có phân khu × Bảng hàng cả hai khổ và cây
  nơi chốn (AC-5); căn chờ có dự án × gán, tự khớp, Bảng hàng (AC-6, AC-7); căn hộ × mọi chỗ không đổi (AC-4, AC-8); cách
  ly (AC-8); khái niệm (AC-9).
- Later: nhập tệp ghép cột «Phân khu», «Dãy» vào trường chuẩn thay trường riêng, và dự án của căn chờ điền từ «Tệp này nói về
  đâu?» (NT-C, NT-D); mã căn chờ không trùng theo từng dự án (một sàn bán hai dự án thấp tầng cùng mã dãy); gỡ một lần khớp;
  màn quản trị nạp danh mục; `StoriesTotal` cho toà căn hộ.
- Never: sàn ghi vào danh mục chung hay đẩy căn chờ lên danh mục (luật hàng 7e); khớp căn thấp tầng bằng mã một mình trên cả
  danh mục (gắn nhầm dự án không ai thấy); dãy thành thực thể riêng (NT-F Hỏi-1); thuộc tính thấp tầng làm trường riêng của
  sàn (0076).

## Đường đo

- Thước: câu «đạt `bat_khi` chưa» (dòng ngưỡng của `opportunity.md`) · số từ: kết quả E1–E12 trên commit của lượt chấm ·
  bảo đảm bởi: AC-1 đến AC-9. Từng vế:
  - danh mục dùng chung có dãy và căn thấp tầng, mã dãy-số không có tầng → E1, E2, E3
  - Bảng hàng lọc theo phân khu và dãy → E5, E10, E11
  - căn chờ khớp thấp tầng khớp vào danh mục mà sàn không phải nhập lại → E6, E7, E12
  - căn hộ đang có không đổi → E2, E4, E8
  - bộ kiểm cách ly vẫn xanh → E8

## Out of scope

- Đổi bước ghép cột của màn Nạp tệp (cột «Phân khu», «Dãy» vẫn vào trường riêng như NT-B) và khối «Tệp này nói về đâu?»:
  NT-C, NT-D.
- Mã căn chờ khớp không trùng theo từng dự án: một sàn bán hai dự án thấp tầng có cùng mã dãy vẫn dùng chung một căn chờ.
- Gỡ một lần khớp; màn quản trị nạp danh mục; tệp danh mục thật của dự án đầu tiên (theo Hỏi-2, PR riêng của chủ kho).
- Chữ cột Toà cho dự án thấp tầng ngoài câu trả lời Hỏi-5.

## Notes

- Câu chờ chủ kho ở Cổng Phạm vi (số theo thẻ; Hỏi-1 là câu bỏ design-pass): Hỏi-2 dữ liệu danh mục thật và bộ mẫu MAU (AC-3, E4), Hỏi-3
  cách khớp căn chờ thấp tầng (AC-4, AC-6, AC-7, E2, E6, E7, E12), Hỏi-4 thêm cột Phân khu (AC-5, AC-9, E5, E10, E11),
  Hỏi-5 chữ cột Toà (AC-5), Hỏi-6 đường nền, Hỏi-7 lệnh nạp và lượt khớp ở bước triển khai trên bản thật (AC-1, AC-7,
  E3, E7). Mọi tiêu chí viết theo khuyến nghị; câu trả lời khác thì sửa đúng tiêu chí ấy trước khi
  duyệt.
- Migration 046 (giám sát đợt cấp 14/12, đổi từ 045 vì 18a giữ 043 và 18b giữ 044/045), với điều kiện hàng gộp sau 18b (#316); 18b chưa vào main lúc gộp
  thì báo giám sát để giữ hàng lại hoặc lấy số mới.
- Migration 047 (giám sát đợt cấp 15/12) đi sau 046: khoá dự án của căn chờ thành khoá ngoại đơn và bỏ cột tính
  `subdivision_type` của 046; lệnh `assignPendingUnitProject` giữ luật «chỉ nút loại dự án». Chủ kho nhận ngày 15/12 (sổ
  quyết định, dòng 50).
- Vùng mã (giám sát đợt cho phép 14/12, khai bằng `hang vung` khi hàng vào dãy): `src/modules/catalog/**`,
  `src/modules/listings/**`, `src/modules/company-config/**`, `src/app/(app)/inventory/**`,
  `src/app/(app)/settings/company-layer/**`, `src/app/api/v1/company-layer/**`, `ontology/**`, `src/generated/**`,
  `db/migrations/**`, `db/scripts/**`, `db/danh-muc/**`, `mk/**`, `design/screens/inventory.yaml`,
  `design/screens/company-layer.yaml`, `tests/**`, `wiki/**`. Khớp lúc áp nhập (AC-7 (b)) đi qua hàm tra mã của
  `company-config` mà bước áp đã gọi (`lookupManyInCompany`); nếu phải sửa `src/modules/imports/**` thì hỏi giám sát
  trước (PR #310 đang sửa module ấy).
- Chồng PR mở: #306, #315, #316 sửa cùng tệp (`ontology/labels.yaml`, `glossary.md`, `src/generated/ontology.ts`,
  `design/screens/inventory.yaml`, `src/modules/listings/server.ts`…). Hàng gộp sau cả ba, gộp main vào nhánh và gỡ xung
  đột ở phía hàng này; `labels.yaml`, `glossary.md` chỉ thêm mục; `src/generated/**` sinh lại bằng `make gen`.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-18:
  - SP-1 (chấp nhận có tên): Lệnh nạp danh mục dùng quyền chủ bảng để ghi danh mục chung và để đọc sàn nào có căn chờ; mọi lần ghi vào dữ liệu của sàn vẫn đi qua cửa cách ly.
  - Ngoài-1: Nếu người dùng đóng hộp «Gán dự án» đúng lúc đang gửi mà lần gửi hỏng, họ không thấy báo lỗi nào dù chưa căn nào được gán.
  - Ngoài-3: Đóng hộp «Gán dự án» khi đang gửi mà gửi hỏng thì không có báo lỗi, và nếu người dùng vừa mất quyền thì nút gán vẫn hiện trên màn.
  - Ngoài-4: Nếu một sàn gặp lỗi lúc máy tự khớp sau khi nạp danh mục, các sàn sau đó không được khớp và báo cáo ghi sai là khớp 0.
  - Ngoài-5: Nếu người vận hành sửa tệp danh mục để chuyển một dãy sang khu phức hợp khác và thêm căn mới cùng lúc, lần nạp báo lỗi khó hiểu và chặn triển khai cho đến khi hoàn lại tệp.
  - Ngoài-6: Bài kiểm canh cột của lớp riêng có thể bỏ sót một cột thêm sai nếu migration viết nhiều dòng, nên một lỗi như vậy có thể lọt qua mà bài kiểm vẫn xanh.
