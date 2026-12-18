---
schema_version: 1
feature: Ontology và từ điển có khái niệm dự án chờ khớp, đất, đường, địa chỉ và bộ trường theo loại hình, đối chiếu RESO, để các hàng sau dùng tên và kiểu sinh ra thay vì tự đặt
slug: khai-niem-dat-duong-dia-chi
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config, docs]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-18
design_doc: _acceptance/khai-niem-dat-duong-dia-chi/design.md
---

# Acceptance Contract: khai-niem-dat-duong-dia-chi


## Context

Hàng DT-4 của lộ trình (đợt `dung-thu-1512`, mã `MH1`–`MH5`), nối tiếp nếp của NT-F: đưa vào ontology khái niệm dự án chờ
khớp của sàn, đất, đường, địa chỉ và bộ trường theo loại hình, đối chiếu RESO DD 2.1. Các hàng DT-5, DT-7, DT-8, BHH1,
BHH2 và 3i dùng tên, nhãn và kiểu do `make gen` sinh ra. Hàng chỉ đổi tên, nghĩa, nhãn, kiểu và trang thực thể; không đổi
màn hay hành vi.

Bảng đổi hay không là Hỏi-4. Bài kiểm cột khớp ontology của danh mục (`tests/db/danh-muc.db.test.ts`, E13) đòi tập cột
của `catalog_units` và `catalog_buildings` bằng tập thuộc tính của `Unit` và `Building`, và kho không có cách đánh dấu
«trường chưa có cột». Chạy thử ngày 18/12 với mười ba thuộc tính mới: trên Studio không cần cơ sở dữ liệu, rồi trên mini với Postgres thật. Kết
quả: đỏ 13 chỗ, và cả bài đối chứng của E13 cũng đỏ. Thêm migration 055 thì xanh. Hợp đồng này viết theo khuyến nghị (a):
migration 055, tức là sửa vế «không đổi bảng» của `bat_khi`. Nếu chọn (b) thì bỏ AC-11 (xem Notes).

Source input: `docs/plan/lo-trinh.json` hàng DT-4 · issue #327 mục 2–5 ·
`docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/dau-bai.md` · hồ sơ `nap-tep-khai-niem-moi` (NT-F, tiền lệ).

## Criteria

- AC-1: Given nhánh của hàng, When đọc glossary, nhãn và thực thể, Then có dự án chờ khớp của sàn (`PendingSubdivision`,
  của ta). Thực thể có:
  - `companyId` bắt buộc;
  - chữ sàn gõ (`name`) bắt buộc;
  - dự án danh mục đã khớp (`subdivisionKey`, trỏ `Subdivision`, không bắt buộc);
  - `matchedAt`, `createdAt`, `retiredAt`.

  Luật `pending-subdivision-one-spelling` nói ba điều:
  - một sàn chỉ có một dự án chờ khớp cho một cách viết đã chuẩn hoá;
  - khớp một lần thì mọi căn chờ của dự án ấy mang dự án danh mục;
  - chữ của sàn ở lại làm tên gọi riêng của sàn.

  Thao tác của thực thể khai `later` trỏ DT-5. Căn chờ khớp không đổi ở hàng này, vì liên kết căn chờ với dự án chờ là cột
  trên bảng của sàn, do DT-5 làm.
- AC-2: Given nhánh của hàng, When đọc glossary, nhãn và `Unit`, Then căn có năm thuộc tính đất, đều không bắt buộc:
  - diện tích đất (`lotSizeArea`, RESO `LotSizeArea`, hiển thị `area`);
  - diện tích sàn (`buildingAreaTotal`, RESO `BuildingAreaTotal`, hiển thị `area`);
  - mặt tiền (`lotWidth`) và chiều sâu (`lotDepth`): của ta, hiển thị `none` tới khi DT-8 thêm kiểu mét;
  - hình dạng lô (`lotShape`, của ta, hiển thị `select`): bốn giá trị `Regular`, `WidensToBack`, `NarrowsToBack`,
    `Irregular`, mỗi giá trị một mục nhãn.

  `livingArea` giữ nghĩa diện tích ở và không đổi.
- AC-3: Given câu trả lời Hỏi-3, When đọc glossary, nhãn, `Building` và `Unit`, Then:
  - Dãy (`Building`) có tên đường (`streetName`, RESO `StreetName`, `text`), loại đường (`roadFrontageType`, RESO `RoadFrontageType`, `select`) và
    độ rộng đường (`roadWidth`, của ta, `none`).
  - Căn có cùng ba thuộc tính, không bắt buộc, và số mặt thoáng (`openSides`, của ta, số nguyên 1–3, `count`).
  - Loại đường có bốn giá trị `City Street` (RESO), `Private Road` (RESO), `Car Alley`, `Motorbike Alley` (hai giá trị địa phương, RESO cho thêm vì trường là «open with enumerations»), mỗi giá trị một mục nhãn. Mỗi căn và mỗi dãy giữ một giá trị; RESO cho nhiều
    giá trị, ta xuất thành danh sách một phần tử.
  - Luật `street-of-row` nói đường của dãy áp cho mọi căn trong dãy, căn chỉ ghi khi khác dãy.
- AC-4: Given câu trả lời Hỏi-5, When đọc glossary, nhãn và `Unit`, Then:
  - Căn có số nhà (`streetNumber`, RESO `StreetNumber`, `text`, không bắt buộc).
  - Glossary có địa chỉ của căn (`UnparsedAddress`, RESO `UnparsedAddress`). Định nghĩa nói địa chỉ là một tên gọi ghép từ số nhà và tên
    đường, có thể đổi, không bao giờ là khoá.
  - Luật `address-is-a-name` nói khoá của căn không đổi khi địa chỉ đổi.
  - Luật `street-number-internal` nói trang khách không bao giờ hiện số nhà, và trỏ danh sách cho phép của
    `src/modules/sharing/public-unit.ts`.
- AC-5: Given câu trả lời Hỏi-2, When đọc `Unit` và tệp sinh, Then:
  - Căn có ba loại con: căn hộ (`Apartment`), thấp tầng (`LowRise`), đất nền (`Land`). Mỗi loại khai một luật trên
    `propertySubType` và một danh sách trường (`fields`).
  - Ba loại con phủ cả bốn giá trị của `propertySubType`, không giá trị nào thuộc hai loại.
  - Bộ sinh kiểu xuất `isApartment`, `isLowRise`, `isLand` mà không phải sửa nó.
  - `tools/design_codegen.py` xuất hằng `UNIT_FIELD_SETS` vào `src/generated/display.ts`. Khi một trường không là thuộc
    tính của `Unit`, nó dừng và in `<Loại>: unknown field <tên>`.
- AC-6: Given nhánh của hàng, When soát tên RESO của các khái niệm mới, Then:
  - Không khái niệm mới nào mang `FrontageLength`, `FrontageType`, `RoadSurfaceType`, `CrossStreet` hay `LotSizeDimensions`.
  - Sáu khái niệm có RESO mang đúng tên: `LotSizeArea`, `BuildingAreaTotal`, `StreetName`, `StreetNumber`,
    `RoadFrontageType`, `UnparsedAddress`; hai nhãn giá trị `City Street`, `Private Road` mang `reso` của `RoadFrontageType`.
  - Bảy khái niệm và sáu nhãn giá trị còn lại mang `own: true`.
  - Không nhãn mới nào trùng `pref` với nhãn đã có.
- AC-7: Given ontology của nhánh, When chạy hai bộ sinh và `make check`, Then:
  - Ba tệp sinh trùng từng byte với đầu ra.
  - Tệp sinh xuất đủ các kiểu mới của ma trận: `PendingSubdivision`, `UnitLotShape`, `UnitRoadFrontageType`, `BuildingRoadFrontageType`,
    ba hàm loại con, `UNIT_FIELD_SETS`.
  - `make check` xanh, kể cả kiểm ontology, ranh giới module, nhãn và kiểu.
- AC-8: Given diff của nhánh so với chỗ rời nhánh chính, When liệt kê tệp đổi và so `ontology/labels.yaml`, Then:
  - Không tệp nào thuộc `src/app/`, `src/modules/`, `src/components/`, `src/lib/`, `design/` hay `tools/`, trừ các ngoại lệ
    có tên ở ma trận:
    - `tools/design_codegen.py` và `tests/design-check.test.ts`, chỉ phần bộ trường;
    - `db/migrations/055_*.sql` và `tests/db/danh-muc.db.test.ts` của AC-11.
  - Hai tệp repo-setup cấp (`tools/ontology_codegen.py`, `tools/wiki_lint.py`) không đổi.
  - Mọi mục nhãn cũ giữ nguyên `pref`, `en`, `reso`, `own`, `kind`; chỉ có mục mới và chữ `alt` thêm vào.
- AC-9: Given `wiki/entities/`, When đọc trang thực thể, Then có trang `pending-subdivision.md` đúng khuôn của
  `ontology/page-types.yaml`, và hai trang `unit.md`, `building.md` nói các thuộc tính, loại con và luật mới.
- AC-10: Given bảng đối chiếu RESO của bản thiết kế, When đọc định nghĩa glossary của các khái niệm mới, Then mỗi định
  nghĩa một câu, nói đúng nghĩa trong thị trường Việt Nam, và cột «không nhầm với» chỉ đúng trường RESO gần mà khác nghĩa.
  (judgment)
- AC-11: Given cơ sở dữ liệu đã áp mọi migration của nhánh, When đọc hai bảng danh mục chung, Then:
  - `catalog_units` có mười cột không bắt buộc ứng với mười thuộc tính mới của `Unit`.
  - `catalog_buildings` có ba cột ứng với ba thuộc tính mới của `Building`.
  - Mỗi cột liệt kê chỉ nhận đúng tập giá trị của `Unit.yaml` hay `Building.yaml`; cột số không nhận số âm; `open_sides`
    chỉ nhận 1–3.
  - Cả hai bài E13 cot-khop-ontology xanh.
  - Vai API đọc được cột mới mà không thêm hay sửa được.
  - Áp migration lần hai không áp gì thêm.

## Coverage

Quét bằng `morphological-scan` (khuôn entity-feature, dựng lại trục cho việc ontology, như NT-F):

- Trục A — khái niệm: dự án chờ khớp | diện tích đất | diện tích sàn | mặt tiền | chiều sâu | hình dạng lô | tên đường |
  loại đường | độ rộng đường | số mặt thoáng | số nhà | địa chỉ | loại con và bộ trường [thước CE: `bat_khi` hàng DT-4;
  issue #327 mục 2–5]
- Trục B — lớp tệp: glossary | nhãn | thực thể (thuộc tính, loại con, luật) | tệp sinh | trang thực thể | cột danh mục
  [thước CE: `AGENTS.md` «Do not add a new entity… without adding it to `ontology/`»; E13 của `tests/db/danh-muc.db.test.ts`;
  `tests/language.test.ts` «one unique preferred label»]
- Trục C — thế đứng với RESO: trùng tên trùng nghĩa | của ta | RESO có tên gần mà khác nghĩa (phải tránh) [thước CE: RESO DD
  2.1; `RoadFrontageType`, `BuildingAreaTotal`, `CrossStreet`, `RoadSurfaceType` đã đọc trên dd.reso.org ngày 18/12; sáu
  tên còn lại `[CE chưa kiểm chứng]` tới khi mở hàng]
- Trục D — cấp mang đường: dãy | căn ghi đè [thước CE: issue #327 mục 4; `bat_khi` DT-8]
- Core: mười ba khái niệm × ba lớp chữ (AC-1 tới AC-4), loại con (AC-5), thế đứng RESO và nhãn không trùng (AC-6, AC-10),
  tệp sinh (AC-7), ranh giới (AC-8), trang (AC-9), cột danh mục (AC-11).
- Later:
  - các thuộc tính ấy trên `Listing` kèm nguồn, và kiểu hiển thị mét (DT-8);
  - liên kết căn chờ với dự án chờ, bảng và cửa ghi của dự án chờ khớp (DT-5);
  - màn đọc bộ trường (DT-7);
  - phường, xã và tỉnh, thành của dự án cùng tìm bằng địa chỉ (mục chờ DTH1);
  - đường thứ hai của căn góc;
  - số thửa và tờ bản đồ (issue để sau);
  - lần nạp danh mục điền đất và đường (nạp bổ sung sau NT-G).
- Never:
  - `FrontageLength` cho mặt tiền;
    - địa chỉ làm khoá hay làm trường lưu riêng;
  - bộ trường thành luật cho sàn tự viết (ADR-0018);
  - `PendingComplex` cho dự án chờ khớp (`Complex` là phân khu);
  - sửa tệp repo-setup cấp để có bộ trường.

## Đường đo

- Thước: câu «đạt `bat_khi` chưa» · số từ: kết quả E1–E13 trên commit của lượt chấm · bảo đảm bởi AC-1 tới AC-11. Từng vế:
  - dự án chờ khớp của sàn → E1;
  - đất (LotSizeArea, diện tích sàn, mặt tiền, chiều sâu, hình dạng lô) → E2;
  - đường (StreetName, loại đường, độ rộng, số mặt thoáng) → E3;
  - địa chỉ là một tên gọi của căn → E4;
  - bộ trường của từng loại hình khai một lần → E5;
  - RESO không có thì ghi của ta, không dùng lại tên RESO cho nghĩa khác → E6, E13;
  - `make gen` sinh kiểu mới → E7; `make ontology` xanh → E8;
  - không đổi màn nào → E9; vế «không đổi bảng» sửa theo Hỏi-4 (a), bảng chỉ đổi ở cột danh mục → E11.

## Out of scope

- Thuộc tính đất, đường, số nhà trên `Listing` và nguồn của chúng: DT-8 thêm, dùng đúng tên của hàng này.
- Kiểu hiển thị mét cho mặt tiền, chiều sâu, độ rộng đường: DT-8, màn đầu tiên hiện chúng.
- Liên kết căn chờ khớp với dự án chờ khớp, bảng, cửa ghi hay màn của dự án chờ khớp (DT-5); màn đọc bộ trường (DT-7);
  màn nhập đất và đường (DT-8).
- Phường, xã và tỉnh, thành của dự án; tìm căn bằng địa chỉ (mục chờ DTH1).
- Đường thứ hai của căn góc; số thửa và tờ bản đồ.
- Lần nạp danh mục điền đất và đường cho căn thấp tầng đã nạp ở NT-G.
- Mã căn và tên gọi riêng của sàn cho toà và căn (`CompanyCatalogAlias` không đổi).
- Dự án thấp tầng không có cấp dãy và mã căn ngoài khuôn dãy-số (như `ThoiDai-LK-5M-155` của King Park): hàng riêng cho
  bộ đọc mã và lần nạp danh mục.

## Notes

- Nguyên tắc chủ kho chốt ở Cổng Phạm vi 18/12: khái niệm RESO có thì dùng đúng tên RESO, khác chữ thì chỉnh nhãn (mỗi sàn
  chỉnh nhãn riêng trong Cài đặt); RESO thiếu mà mọi sàn cần thì mô hình thêm trường của ta; chỉ một sàn cần thì sàn thêm
  trường riêng trong Cài đặt. Theo đó loại đường dùng `RoadFrontageType` và địa chỉ dùng `UnparsedAddress`; câu giao của
  hàng nêu `RoadFrontageType` như tên cấm, nay dùng nó đúng nghĩa của RESO.

- Năm câu lên thẻ:
  - Hỏi-1: tên hiển thị, gồm nghĩa của «diện tích xây dựng»;
  - Hỏi-2: bộ trường theo loại hình;
  - Hỏi-3: đường ghi theo dãy hay theo căn;
  - Hỏi-4: cột danh mục, tức là sửa vế «không đổi bảng» của `bat_khi`;
  - Hỏi-5: số nhà, ai thấy.

  Tiêu chí viết theo khuyến nghị. Câu trả lời khác thì sửa đúng tiêu chí ấy và ma trận của `rang/ma-tran.mjs` trước khi ký.
- Hỏi-4 lối (b) đổi các mục sau:
  - bỏ AC-11 và E11;
  - AC-2, AC-3, AC-4 chỉ còn glossary và nhãn: `Unit` và `Building` không có thuộc tính đất, đường hay số nhà;
  - AC-5: thấp tầng và đất nền chưa có trường đất, đường, số nhà;
  - AC-6 và E6: số khái niệm mang RESO và `own` đếm lại;
  - AC-7 và E7: bỏ `UnitLotShape`, `UnitRoadFrontageType`, `BuildingRoadFrontageType`;
  - AC-9 và E10: trang `unit.md`, `building.md` không nói thuộc tính mới;
  - DT-8 được mở vùng `ontology/**`.
- Tiêu chí 11 chỉ có khi chủ kho chọn Hỏi-4 (a). Số 10 của lộ trình là ước lượng.
- Vùng giám sát đã thêm ngày 18/12 (mục `PendingComplex.yaml` còn trong vùng, không tạo tệp ấy):
  - `tools/design_codegen.py`, `tests/design-check.test.ts`;
  - `wiki/log/*-dt-4-*.md` (`make log` mở đầu câu bằng «dt-4 …»);
  - của AC-11: `db/migrations/055_*.sql`, `tests/db/danh-muc.db.test.ts`.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-18:
  - Ngoài-1: E11 có thể báo xanh mà không kiểm cột nào nếu bước đọc ma trận cột hỏng.
  - Ngoài-2: phép đo số nhà chỉ đọc danh sách trường được phép, không đọc thứ trang khách thật sự hiện.
  - Ngoài-3: giới hạn «chỉ phần bộ trường» của hai tệp được phép sửa một phần chưa được đo.
  - Ngoài-5: migration 055 dùng `add column if not exists`, nên một cột trùng tên thêm tay từ trước sẽ bị bỏ qua lặng lẽ.
  - Ngoài-6: dòng ghim của E12 từng ngắn hơn dòng kịch bản in ra (đã sửa trong lượt chấm lại).
  - Ngoài-8: E11 từng chỉ thử giá trị bị từ chối (đã thêm vế nhận trong lượt chấm lại).
