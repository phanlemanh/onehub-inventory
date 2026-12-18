---
slug: khai-niem-dat-duong-dia-chi
at: 2026-12-18T01:20:00Z
verdict: findings
p0: 4
p1: 6
p2: 3
---

<!-- Người phản biện chỉ đọc bản thiết kế, hợp đồng, phép đo, sổ, tờ Hỏi, migration nháp và tệp chạy thử, cộng các tệp kho
     mà chúng trỏ tới trên origin/main 40b7a75f6. Cả bốn P0 đều được dãy U soát lại trên main trước khi xử. -->

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | `PendingUnit.pendingSubdivisionId` không có cột trên `company_pending_units`. | `tests/lop-rieng-ontology.test.ts` trong `make test` so tập cột với tập thuộc tính và đỏ ngay ở hàng chỉ đổi ontology. | `make test` xanh trên nhánh. | Đã sửa. Bỏ thuộc tính khỏi DT-4; DT-5 thêm cùng cột và luật theo dòng (d-20261218T050417Z-17, AC-1, design §3). |
| P0 | design | Phép kiểm «trường lạ» đặt ở `tools/ontology_checks.py`, tệp không import được và `make` không chạy; `ontology_codegen.py`, `wiki_lint.py` do repo-setup cấp. | Bộ trường khai một trường không có thật mà không gì đỏ; sửa tệp repo-setup cấp thì lần cập nhật sau ghi đè. | E5: bộ sinh dừng với `<Loại>: unknown field <tên>`; AC-8 ghi hai tệp repo-setup cấp không đổi. | Đã sửa. Hằng `UNIT_FIELD_SETS` và phép kiểm chuyển sang `tools/design_codegen.py`, chạy trong `make check` (d-20261218T050416Z-9, AC-5, E5). |
| P0 | contract | Nhãn «Căn hộ» cho `Apartment` trùng `pref` của `SubTypeCondominium`. | `tests/language.test.ts` đỏ vì hai khái niệm chung một nhãn. | E6 thêm vế «0 pref mới trùng». | Đã sửa. `Apartment` và `Land` dùng lại nhãn đã có; chỉ `LowRise` có nhãn mới «Thấp tầng», đã soát không trùng (AC-6). |
| P0 | design | Kiểu hiển thị `length` mới cho mét. | `tests/behavior.test.tsx` (`EDIT_MATRIX`) đỏ, kéo theo `editModeFor`, `filterModeFor` ngoài vùng hàng. | `make test` xanh; ba trường mét khai `display: none`. | Đã sửa. Bỏ kiểu mét khỏi DT-4 (tiêu chí cũ AC-7 bỏ, đánh số lại); DT-8 thêm kiểu (d-20261218T050416Z-11). |
| P1 | evals | Ma trận chưa ghi kiểu hiển thị của mọi thuộc tính mới. | Một thuộc tính mới không có kiểu hiển thị lọt qua mà phép đo không đếm. | E2, E3 đếm kiểu hiển thị theo bảng đầu `evals.yaml`. | Đã sửa. Đầu `evals.yaml` ghi đủ kiểu của từng thuộc tính. |
| P1 | contract | Hỏi-4 (a) đổi vế «không đổi bảng» của `bat_khi` mà thẻ không nói thẳng. | Chủ kho duyệt (a) mà không biết mình đang sửa câu giao của hàng. | Thẻ Cổng 1, Hỏi-4 và mục «Đường đo». | Đã sửa. Hỏi-4 và d-20261218T050416Z-6 nói thẳng là sửa `bat_khi` và mở vùng. |
| P1 | contract | Lối (b) của Hỏi-4 kê thiếu tiêu chí đổi theo. | Chọn (b) thì số nhà vẫn ở `Unit` và AC-6, AC-7, AC-9 đo sai đối tượng. | Notes của hợp đồng. | Đã sửa. Notes kê đủ tiêu chí và phép đo đổi theo (b), kể cả số nhà rời `Unit`. |
| P1 | contract | «Diện tích xây dựng» của câu giao bị đổi thành tổng sàn mà không hỏi. | Chủ kho nhận một khái niệm khác chữ mình viết. | Thẻ Cổng 1, Hỏi-1. | Đã sửa. Đưa vào Hỏi-1, kèm lối «diện tích chiếm đất» và giá của nó. |
| P1 | design | Số nhà ở danh mục chung thì mọi sàn đọc được, trong khi issue nói «chỉ trong sàn». | Sàn khác đọc được số nhà của căn mình chào. | Thẻ Cổng 1, Hỏi-5; E4 trỏ `public-unit.ts`. | Đã sửa. Hỏi-5 thành «Số nhà: ai thấy»; khuyên danh mục chung, không ra trang khách; lối khác là lớp riêng của sàn, kèm giá. |
| P1 | evals | E6 đếm «own 10/10» sai số. | Phép đo xanh trên một con số không khớp ma trận. | E6 ghim 9/9 khái niệm và 8/8 nhãn giá trị của ta. | Đã sửa. Ma trận kê 9 khái niệm và 8 nhãn giá trị của ta. |
| P2 | design | Bảng §2 ghi `LotPosition` là RESO; «Đất nền» và «Đất» là hai nhãn cho cùng một tập. | Người đọc tin `LotPosition` là tên RESO; một tập có hai nhãn. | Bảng §2; E6. | Đã sửa. Bảng §2 sửa dòng ấy; `Land` dùng lại «Đất». |
| P2 | design | Lý do tránh `RoadFrontageType` chỉ ghi «kiểu đường Mỹ». | Hàng sau dùng lại tên ấy vì lý do nghe yếu. | Bảng §2. | Đã sửa. Ghi rõ: nhiều giá trị, tập giá trị Mỹ, `bat_khi` cấm. |
| P2 | contract | Lộ trình ghi 10 tiêu chí, hợp đồng có 11; module chủ của `PendingSubdivision` chưa nêu; luật `street-number-internal` chưa trỏ `public-unit.ts`. | Số tiêu chí lệch lộ trình; thực thể không có module chủ. | Notes, tờ Hỏi, design §3, AC-4. | Đã sửa. Notes và tờ Hỏi ghi 11 tiêu chí; design §3 nêu module `company-config`; AC-4, E4 trỏ `public-unit.ts`. |
