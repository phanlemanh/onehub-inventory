---
schema_version: 1
feature: Ontology có các khái niệm của lần nhập và của thấp tầng, đối chiếu RESO, để các hàng Nạp tệp và thấp tầng dùng tên và kiểu sinh ra thay vì tự đặt
slug: nap-tep-khai-niem-moi
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config, docs]
status: signed-off
design_doc: _acceptance/nap-tep-khai-niem-moi/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-11
---

# Acceptance Contract: nap-tep-khai-niem-moi

## Context

Hàng NT-F của lộ trình (đợt `nap-tep-1`, mã `ON1`–`ON3`): đưa khái niệm của lần nhập và của thấp tầng vào ontology, đối
chiếu RESO DD 2.1, để NT-C, NT-D và NT-G dùng tên, nhãn và kiểu do `make gen` sinh ra. Chủ kho «Nhận cả hai» và «Mở thấp
tầng trong MVP» ngày 09/12 (quyết định 0076). Hàng chỉ đổi tên, nghĩa, nhãn, kiểu và trang thực thể; không đổi màn
hay hành vi. Bảng chỉ đổi ở danh mục chung: bốn cột thấp tầng của `catalog_units` (AC-11), chủ kho chọn «Thêm migration»
ngày 11/12 khi bài kiểm cột-khớp-ontology của danh mục đỏ.

Source input: `docs/plan/lo-trinh.json` hàng NT-F · `docs/plan/pham-vi-nap-tep-1.md` · `wiki/decisions/0076-thap-tang-vao-mvp.md`

## Criteria

- AC-1: Given nhánh của hàng, When đọc glossary, nhãn và thực thể, Then có đủ khái niệm của lần nhập, mỗi khái niệm ở
  các lớp của nó và ghi là của ta: vùng làm việc của sàn (`CompanyWorkArea`, thực thể có `companyId` bắt buộc), bối cảnh lần nhập
  (`ImportContext`, ở glossary và nhãn; định nghĩa nói hình phần tử, có tầm áp cả tệp, một trang hay một cột; danh sách
  `contexts` của `ImportRun` đến cùng cột của nó ở NT-D, chủ kho đồng ý 10/12), nguồn bổ
  sung (giá trị `Supplemented` của nguồn giá trị, có ở cả chín thuộc tính nguồn của `Listing`: năm cũ và bốn thấp tầng).
- AC-2: Given nhánh của hàng, When đọc glossary, nhãn và thực thể, Then có đủ khái niệm thấp tầng: số tầng (RESO
  `Stories`), hoàn thiện (`FinishLevel`: bốn mức), vị trí lô (`LotPosition`: ba vị trí, mỗi căn một giá trị), loại hình thấp
  tầng (`LowRiseType`: liền kề, song lập, tứ lập, shophouse, đơn lập) — tập giá trị theo câu trả lời Hỏi-5 — trên `Unit`
  và trên `Listing` kèm nguồn giá trị, mọi thuộc tính mới không bắt buộc; mỗi giá trị của ba tập ấy và `Supplemented` có
  một mục nhãn; ngày nhận hàng (RESO `ListingContractDate`)
  và giá gốc hợp đồng (`PurchaseContractPrice`) trên `Listing`; khái niệm có RESO mang `reso:` đúng tên, khái niệm không có
  mang `own: true`; luật `low-rise-type-sub-type` ghép từng loại với `PropertySubType`: liền kề và shophouse với
  `Townhouse`; song lập, tứ lập và đơn lập với `Single Family Residence`.
- AC-3: Given nhánh của hàng, When soát tên RESO của các khái niệm mới, Then giá gốc hợp đồng không mang `OriginalListPrice`,
  hoàn thiện không mang `Furnished` hay `PropertyCondition`, song lập và tứ lập không mang `Duplex` hay `Quadruplex`, và không
  khái niệm mới nào mang tên RESO có nghĩa khác.
- AC-4: Given câu trả lời Hỏi-1 ở Cổng Phạm vi, When đọc khái niệm toà, Then dãy của thấp tầng là cấp toà của danh mục:
  định nghĩa và nhãn của `Building` nói «dãy của thấp tầng», `buildingKey` của căn vẫn bắt buộc, không có thực thể dãy riêng.
- AC-5: Given ontology của nhánh, When chạy bộ sinh kiểu, Then tệp sinh trong kho trùng từng byte với đầu ra của bộ sinh và
  xuất đủ mười một kiểu mới (`CompanyWorkArea`, `UnitFinishLevel`, `UnitLotPosition`, `UnitLowRiseType`,
  `ListingFinishLevel`, `ListingLotPosition`, `ListingLowRiseType`, `ListingStoriesSource`, `ListingFinishLevelSource`,
  `ListingLotPositionSource`, `ListingLowRiseTypeSource`), và năm kiểu nguồn cũ của `Listing` có thêm `Supplemented`.
- AC-6: Given nhánh của hàng, When chạy `make check`, Then xanh, kể cả bước kiểm ontology, ranh giới module và kiểm kiểu.
- AC-7: Given diff của nhánh so với chỗ rời nhánh chính, When liệt kê tệp đổi, Then không tệp nào thuộc
  `db/migrations/`, `src/app/`, `src/modules/`, `src/components/`, `design/screens/` hay `tests/`, trừ đúng ba tệp:
  `src/modules/listings/events.ts`, chỉ thêm dòng xếp loại `value` cho mười thuộc tính mới của `Listing` vào `FIELD_CLASS`
  (bảng ấy phủ đủ mọi thuộc tính, thiếu một là typecheck đỏ); `db/migrations/033_can_thap_tang.sql`, tệp mới của AC-11;
  `tests/db/danh-muc.db.test.ts`, chỉ thêm bốn tên cột mới vào danh sách cột vai API đọc được của `catalog_units`. Không
  dòng cũ nào của ba tệp ấy đổi.
- AC-8: Given `ontology/labels.yaml` ở chỗ rời nhánh chính, When so với nhánh, Then mọi mục cũ giữ nguyên `pref`, `en`,
  `reso`, `own`, `kind`; chỉ có mục mới và chữ `alt` thêm vào.
- AC-9: Given `wiki/entities/`, When đọc trang thực thể, Then có trang `company-work-area.md` đúng khuôn của
  `ontology/page-types.yaml`, và các trang `unit.md`, `listing.md`, `building.md`, `import-run.md` nói các thuộc tính mới.
- AC-10: Given bảng đối chiếu RESO của bản thiết kế, When đọc định nghĩa glossary của các khái niệm mới, Then mỗi định nghĩa
  một câu, nói đúng nghĩa trong thị trường Việt Nam, và cột «không nhầm với» chỉ đúng trường RESO gần mà khác nghĩa.
  (judgment)
- AC-11: Given cơ sở dữ liệu đã áp mọi migration của nhánh, When đọc bảng danh mục chung `catalog_units`, Then có bốn
  cột không bắt buộc ứng với bốn thuộc tính thấp tầng của `Unit`: `stories` (số nguyên từ 1), `finish_level`,
  `lot_position`, `low_rise_type` (mỗi cột chỉ nhận đúng tập giá trị của thuộc tính trong `Unit.yaml`); tập cột của bảng
  bằng tập thuộc tính của `Unit`; vai API đọc được bốn cột mà không thêm hay sửa được; và áp migration lần hai không áp
  gì thêm.

## Coverage

Quét bằng `morphological-scan` (khuôn entity-feature, dựng lại trục cho việc ontology):

- Trục A — khái niệm: vùng làm việc | bối cảnh lần nhập | nguồn bổ sung | số tầng | hoàn thiện | vị trí lô | loại hình thấp
  tầng | ngày nhận hàng | giá gốc hợp đồng | dãy [thước CE: mã `ON1`–`ON3` của `docs/plan/pham-vi-nap-tep-1.md` và
  `bat_khi` của hàng NT-F; quyết định 0076]
- Trục B — lớp tệp: glossary | nhãn | thực thể (thuộc tính, luật) | kiểu sinh | trang thực thể [thước CE: `AGENTS.md`
  «Do not add a new entity… without adding it to `ontology/`», `ontology/README.md`]
- Trục C — thế đứng với RESO: trùng tên trùng nghĩa | của ta (RESO không có) | RESO có tên gần mà khác nghĩa (phải tránh)
  [thước CE: NGÀNH RESO DD 2.1, các trang `dd.reso.org/DD2.1/Property/*` đọc ngày 10/12/2026]
- Core: mười khái niệm × ba lớp chữ (AC-1, AC-2, AC-4), lớp kiểu (AC-5), trang (AC-9), thế đứng RESO (AC-2, AC-3, AC-10),
  cột danh mục của bốn thuộc tính thấp tầng của `Unit` (AC-11).
- Later: bảng và cửa ghi của vùng làm việc, bối cảnh và nguồn bổ sung (NT-C, NT-D); cột thấp tầng trên bảng lần chào của
  sàn, lần nạp danh mục điền bốn cột thấp tầng của `catalog_units`, lọc theo dãy (NT-G); mã căn dãy-số (NT-G `TT1`); `StoriesTotal` cho toà căn hộ (chưa hàng nào cần).
- Never: `Duplex`/`Quadruplex` cho song lập/tứ lập; `Furnished` cho hoàn thiện; `OriginalListPrice` cho giá gốc hợp đồng;
  tên `Workspace` cho vùng làm việc (trùng module `workspace`); thuộc tính thấp tầng làm trường riêng của sàn.
- Tập giá trị của loại hình, hoàn thiện và vị trí lô lên thẻ thành Hỏi-5 (chủ kho nêu bốn loại hình, chưa nêu hai tập kia).
- Later thêm: khái niệm nguồn kiểm được mà máy dùng để bổ sung, và thứ hạng của `Supplemented` so với gõ tay hay từ tệp
  (NT-D).

## Đường đo

- Thước: câu «đạt `bat_khi` chưa» (dòng ngưỡng của `opportunity.md`) · số từ: kết quả E1–E12 trên commit của lượt chấm ·
  bảo đảm bởi: AC-1 đến AC-11. Từng vế của ngưỡng và phép đo của nó:
  - vùng làm việc, bối cảnh lần nhập, nguồn bổ sung ở glossary, nhãn, thực thể → E1
  - hoàn thiện, vị trí lô, số tầng (`Stories`), ngày nhận hàng (`ListingContractDate`), năm loại hình đối chiếu
    `PropertySubType` → E2
  - khái niệm RESO không có thì ghi của ta → E2, E10
  - giá gốc hợp đồng không là `OriginalListPrice`, hoàn thiện không là `Furnished` → E3
  - `make gen` sinh kiểu mới → E5; `make ontology` xanh → E6
  - không đổi màn nào, bảng chỉ đổi ở bốn cột thấp tầng của danh mục chung → E7, E12

## Out of scope

- Bảng, migration, cửa ghi hay màn nào cho các khái niệm mới (NT-C, NT-D, NT-G làm), trừ bốn cột thấp tầng của danh mục
  chung `catalog_units` (AC-11).
- Mã căn dạng dãy-số và luật số tầng của mã căn thấp tầng (NT-G, `TT1`).
- Tách `ontology/glossary.md` thành mảnh (`ledgers.py split`): việc riêng của kho.
- Thêm thao tác vào `ontology/actions.yaml`: thực thể và thuộc tính mới khai `later`.
- Đổi chữ `pref` của nhãn đang dùng ở màn (NT-A, NT-B, NT-C thêm chữ song song).

## Notes

- Ba câu chủ kho nêu ở thẻ (Hỏi-1 dãy, Hỏi-2 đường nạp danh mục thật, Hỏi-3 ngày nhận hàng), Hỏi-4 (`Stories` thay
  `StoriesTotal`, đổi lời câu giao đã duyệt) và Hỏi-5 (tập giá trị của loại hình, hoàn thiện, vị trí lô). AC-2, AC-4 và dòng
  ngưỡng của `opportunity.md` viết theo khuyến nghị; câu trả lời khác thì sửa đúng tiêu chí ấy, dòng ngưỡng ấy và ma trận
  của `rang/ma-tran.mjs` trước khi ký.
- Hỏi-2 không đổi tệp nào của hàng này: câu trả lời đi vào hợp đồng của NT-G.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-11 (thay khối của chữ ký 2026-12-10; số mục theo thẻ vòng 3):
  - Ngoài-1: Phép kiểm tên RESO chỉ chặn năm tên đã biết, nên một tên RESO hợp lệ gán sai nghĩa về sau vẫn qua.
  - Ngoài-2: Phép kiểm cột danh mục có thể báo đạt khi không đọc được tập giá trị mong đợi.
  - Ngoài-3: Bốn trường nguồn mới chưa đi kèm thuộc tính của nó trong lịch sử đổi thông tin; NT-D thêm khi bắt đầu ghi.
  - Ngoài-4: Phép kiểm cột danh mục không đòi đủ ba tập giá trị đã được so.
  - Ngoài-5: Phép kiểm «không chạm» in số dòng thêm nhưng không đòi đủ mười và đủ bốn.
  - Ngoài-6: Phép kiểm «không có thực thể dãy riêng» chỉ tìm một tên đoán trước.
  - Ngoài-7: Mô hình đã có nguồn «Máy bổ sung» nhưng mã hiện chỉ nhận gõ tay hoặc từ tệp; hàng ghi giá trị ấy nới ra.
  - Ngoài-8: Luật ghép loại hình thấp tầng với loại nhà mới là dữ liệu mô tả, chưa công cụ nào đọc; NT-G dùng nó từ một chỗ.
  - Ngoài-9: Giá gốc hợp đồng bằng 0 được nhận thay vì bị từ chối; người dùng sửa lại được.
  - Ngoài-10: Dòng tóm tắt các trường RESO của tin chưa có hai trường mới (số tầng, ngày nhận hàng).
  - Ngoài-11: Phép kiểm «không bắt buộc» chỉ soi mười trong mười bốn thuộc tính mới.
  - Ngoài-12: Phép kiểm tên RESO chưa soi các trường nguồn mới và «Vùng làm việc».
  - Ngoài-13: Phép kiểm «không có thực thể dãy riêng» chỉ tìm một tên tệp.
  - Ngoài-14: Phép kiểm «lần nhập chưa có bối cảnh» chưa có ca thử phá.
  - Ngoài-15: Lịch sử đổi thông tin có thể hiện hai dòng cho một lần đổi khi bốn trường nguồn mới bắt đầu được ghi.
  - Ngoài-16: Ghi nguồn «Máy bổ sung» trước khi mã nới ra sẽ bị từ chối, không mất dữ liệu.
  - Ngoài-17: Mô hình mô tả một số thuộc tính thấp tầng của tin mà bảng chưa có cột; các hàng sau thêm.
  - Ngoài-18: Luật ghép loại hình thấp tầng chưa có máy nào kiểm.
  - Ngoài-19: Phép kiểm «dãy» tìm chữ trong cả dòng từ điển của «toà», không riêng ô định nghĩa.
  - Ngoài-20: Phép kiểm mười dòng xếp loại đếm số dòng thêm nhưng không đòi đủ mười.
  - Ngoài-21: Phép kiểm giữ nhãn cũ chỉ so năm thông tin đã nêu trong hợp đồng.
  - Ngoài-22: Phép kiểm «không có thực thể dãy riêng» chỉ tìm một tên tệp «dãy».
- Vùng tệp cần mở thêm (hỏi giám sát trước S3, yêu cầu A-23 và một yêu cầu bổ sung): `ontology/glossary.md`,
  `src/generated/**` (`ontology.ts`, `display.ts`, `labels.ts`), `architecture/modules.yaml`, `wiki/log/*.md`,
  `src/modules/listings/events.ts`.
- Hợp đồng mở lại ngày 11/12 sau chữ ký 10/12: chủ kho gõ «Thêm migration» ở phiên giám sát (09:43, G-1112-3), vì bài
  kiểm cột-khớp-ontology của danh mục (`tests/db/danh-muc.db.test.ts`) đỏ khi `Unit` có bốn thuộc tính không có cột. Thêm
  AC-11 và E12; AC-7 nhận thêm hai ngoại lệ; bỏ Known limit Ngoài-3 (bảng chưa có cột) và vế «migration» của dòng Out of
  scope đầu. Migration 033 không có dòng cấp quyền: vai API đọc bốn cột nhờ quyền đọc cả bảng của 007.
