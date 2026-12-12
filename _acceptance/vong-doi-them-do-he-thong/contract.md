---
schema_version: 1
feature: "Bài kiểm vòng đời nhận ô «thêm do hệ thống trong lần lưu của thực thể khác», để một thực thể chỉ sinh ra khi người lưu thực thể khác vẫn khai được vòng đời thay vì phải bỏ khối"
slug: vong-doi-them-do-he-thong
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [cli]
screens: []
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-12
design_doc: _acceptance/vong-doi-them-do-he-thong/design.md
---

# Acceptance Contract: vong-doi-them-do-he-thong

## Context

Hàng nền 1x của `docs/plan/lo-trinh.json` (đợt mvp-dot-1, mốc Bỏ Sheet 14/12), ô `opportunity.md` (build, theo lời chủ kho
«Mở 1x sau 16a» và «Mở 1x», 12/12, G-1212-26). Hàng 19b phải bỏ khối vòng đời của `FeeScheduleVersion` vì phép kiểm vòng
đời của hàng 1t (`tools/coverage_matrix/lifecycle.py`) không có dạng ô cho thứ mà hệ thống thêm trong lần lưu của một thực
thể khác. Hàng này thêm dạng ô ấy cho ô thêm, cho phép kiểm đọc khối của thực thể không màn nào kê, và khai lại khối của
`FeeScheduleVersion`. Hàng không dựng màn. Hạng T3 theo máy (đổi `tools/**` và `ontology/**`); lộ trình ghi T2. Thiết kế:
`design.md` cùng hồ sơ.

## Criteria

- AC-1: Given `ontology/entities/FeeScheduleVersion.yaml` khai `vong_doi` với ô thêm `{luu_cua: FeeItem, ly_do}`, ô xem
  `{co: readFeeSchedule}`, ô sửa và gỡ `{khong, duyet: lich-su-muc-thue-phi#d-20261129T121623Z-48}`, When phép kiểm chạy
  trên kho thật, Then `--check` thoát 0 và in `vong-doi: du o`; `--json` có mục `FeeScheduleVersion` với `man: []` và đúng
  bốn ô ấy; `--report` có nhóm «## Thêm trong lần lưu của thực thể khác» với dòng
  `- FeeScheduleVersion.them: lưu FeeItem qua setFeeSchedule — <ly_do>` và mục thực thể ghi «màn: (không màn nào kê)»;
  ghi chú «carries no vong_doi block» không còn trong tệp mô hình.
- AC-2: Given một bản sao không `.git` của những gì phép kiểm đọc, When ô thêm `luu_cua` trỏ một thực thể không có cửa
  lưu (cửa lưu = thao tác ở ô thêm hoặc ô sửa của thực thể được trỏ, đang chạy, là nút ở một màn hiện chính thực thể
  ấy), Then `--check` thoát 1 và in đúng dòng `<X>.them: luu_cua <Y> khong co cua luu tren man nao` cho từng ca: (a) ô
  thêm và ô sửa của thực thể được trỏ là `hang` hay `khong` (trỏ `ListingOwner`: thêm là nút, nên phá thêm ô thêm của nó
  thành `hang`); (b1) thực thể được trỏ có tệp mô hình mà không có khối `vong_doi` (trỏ `ListingEvent`); (b2) bỏ `FeeItem`
  khỏi `hien` của màn Tuỳ chỉnh của sàn trong bản sao `design/screens.yaml`, giữ nút `setFeeSchedule` — nút còn mà màn
  không hiện `FeeItem`; (c) bỏ `setFeeSchedule` khỏi `nut` của màn ấy trong bản sao `design/screens.yaml`; (e) ô thêm
  và ô sửa của `Member` đổi thành `khong` có `duyet` hợp lệ, trỏ `Member`; và in `<X>.them: luu_cua <Y> khong phai thuc the`
  khi tên được trỏ không có tệp mô hình; đối chứng trên cùng bản sao trước khi phá: trỏ `Member` (ô sửa `changeMemberRoles`
  đang chạy, là nút ở màn Thành viên) thì xanh — công cụ không ghim tên `FeeItem`.
- AC-3: Given bản sao như AC-2, When dạng `luu_cua` bị viết sai, Then `--check` thoát 1 và in đúng dòng: ở ô xem, sửa hay gỡ
  → `<X>.<ô>: luu_cua chi dung o them`; ở một ô riêng → `<X>.<tên ô>: luu_cua chi dung o them`; kèm `co`, `hang`, `khong`,
  `qua_luu` hay `chan` → `<X>.them: luu_cua can dang {luu_cua, ly_do}`; thiếu `ly_do` hay `ly_do` rỗng →
  `<X>.them: luu_cua thieu ly_do`; trỏ chính nó → `<X>.them: luu_cua khong tro chinh no`.
- AC-4: Given một thực thể đã khai `vong_doi` mà không màn nào kê trong `hien`, When phép kiểm chạy, Then khối của nó được
  kiểm như mọi khối: bỏ ô xem của `FeeScheduleVersion` → `FeeScheduleVersion: thieu o xem`; `duyet` của ô sửa trỏ dòng
  không có → `FeeScheduleVersion.sua: duyet <ref> khong co trong so`; ô gỡ trỏ `co: setFeeSchedule` →
  `FeeScheduleVersion.go: setFeeSchedule khong la nut o man nao hien FeeScheduleVersion`; đối chứng: bản sao chưa phá xanh.
- AC-5: Given cây của nhánh, When chạy bản công cụ ở gốc nhánh (`git merge-base origin/main HEAD`) và bản mới `--json` trên
  cùng cây, Then `screens` giống hệt, `entities` giống hệt trừ đúng một khoá thêm là `FeeScheduleVersion`, `errors` của cả
  hai rỗng; và `git diff --name-only <gốc nhánh>` dưới `ontology/entities/` chỉ có `FeeScheduleVersion.yaml`; phá thử: bản
  công cụ mới bị sửa để bỏ `Member` khỏi bảng → kịch bản in `khoi cu doi: Member` và thoát khác 0.
- AC-6: Given nhánh, When `make check` chạy, Then thoát 0 — bài `tests/vong-doi-thao-tac.test.ts` (kể cả bảng ô đã duyệt
  nay có `FeeScheduleVersion`: 76 ô, 15 dòng cổng) và phép kiểm mô hình chạy trong đó.

## Coverage

Quét tay theo khuôn test-matrix (Zwicky), trục và ô:

- Trục 1 — ô mang `luu_cua`: thêm (AC-1, AC-2) · xem · sửa · gỡ · ô riêng (AC-3).
- Trục 2 — hình của ô: đúng dạng (AC-1) · kèm `co` / `hang` / `khong` / `qua_luu` / `chan` (AC-3) · thiếu hay rỗng `ly_do`
  (AC-3).
- Trục 3 — thực thể được trỏ: chính nó (AC-3) · không phải thực thể (AC-2) · có tệp mà không khối (AC-2b1) · nút còn mà
  màn không hiện nó (AC-2b2) · ô thêm, sửa là `hang` (AC-2a) · là `khong` (AC-2e) · thao tác không là nút (AC-2c) · có cửa
  lưu qua ô sửa (AC-1, đối chứng `Member` ở AC-2).
- Trục 4 — thực thể mang khối: có màn kê (16 thực thể cũ, AC-5) · không màn nào kê (`FeeScheduleVersion`, AC-1, AC-4).
- Trục 5 — đầu ra: `--check` (AC-1…AC-4) · `--json` (AC-1, AC-5) · `--report` (AC-1).
- Trục 6 — môi trường: kho thật (AC-1, AC-6) · bản sao không `.git` (AC-2…AC-4) · cây so với gốc nhánh (AC-5).
- Ô gạch có lý do: ô thêm, sửa của thực thể được trỏ là `co` một thao tác dự kiến (`hang` kèm) — không thực thể nào trong
  kho mang ô như thế để làm ca thật; câu đỏ chung với AC-2a. Cửa lưu chỉ qua ô thêm (ô sửa không có) — không thực thể nào
  trong kho như thế; theo Hỏi-1.

## Đường đo

Ô cơ hội khai ngưỡng sống là câu «Bật khi» của hàng (đề xuất, chủ kho phê ở cổng này). Mỗi vế một thước:

- «khai được ô thêm là "thêm do hệ thống trong lần lưu của" một thực thể khác, trỏ tới thực thể ấy; công cụ đọc dạng này»
  → AC-1 (E1), AC-3 (E3).
- «đỏ khi thực thể được trỏ tới không có cửa lưu trên màn nào; một ca phá ghim dòng công cụ in ra» → AC-2 (E2).
- «`FeeScheduleVersion` khai lại khối vòng đời bằng dạng mới và bài xanh» → AC-1 (E1), AC-4 (E4), AC-6 (E6).
- «các khối vòng đời đang có không đổi» → AC-5 (E5).

## Vai × Màn

Hàng nền, không dựng hay đổi màn nào (`screens: []`): nó đổi một phép kiểm trong `make check` và một khối khai trong mô hình
nghiệp vụ.

## Out of scope

- Kê `FeeScheduleVersion` vào `hien` của màn Tuỳ chỉnh của sàn — sổ màn ngoài vùng của hàng; ghi chú 19b của sổ màn nói màn
  ấy thấy mức qua `FeeItem`; ai quyết: chủ kho, nếu muốn sổ màn kê nó thì một hàng sau làm.
- Dạng «gỡ do hệ thống» cho ô gỡ — chưa thực thể nào cần; ai quyết: máy (rule đáng-log: không có thực thể đòi).
- Ghi dạng mới vào khuôn `ontology/entities/_template.yaml` và trang wiki của thuế phí — ngoài vùng; tài liệu của dạng nằm ở
  đầu tệp công cụ; ai quyết: G (vùng tệp của đợt).

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-13:
  - Ngoài-1: khối vòng đời khai trống hoặc thụt sai, ở một thực thể không màn nào hiện, thì bài kiểm không báo.
  - Ngoài-2: thẻ Cổng Phạm vi nói không đụng trang tài liệu thuế phí, nhưng hàng đã thêm một đoạn lịch sử vào trang ấy.
  - Ngoài-4: khoá khai thừa `duyet` chưa có ca kiểm riêng; khoá mới thêm sau này cũng không tự có ca.
