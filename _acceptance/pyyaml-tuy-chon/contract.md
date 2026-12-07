---
schema_version: 1
feature: PyYAML không còn là phụ thuộc ẩn — test nhập Excel đọc YAML qua bộ đọc chung của kho, và bộ đọc YAML dự phòng đọc khoá trong flow map như PyYAML (khoá không giá trị thành null, khoá trong nháy đọc trọn tới nháy đóng), để make check xanh trên python3 không có PyYAML
slug: pyyaml-tuy-chon
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [tooling, tests]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-07
design_doc: docs/superpowers/specs/2026-12-06-pyyaml-tuy-chon-design.md
---

# Acceptance Contract: pyyaml-tuy-chon

## Context

Ngày 2026-12-06 Homebrew đổi `python3` của Mac Studio từ 3.14 sang 3.15.2, bản không có PyYAML, và `make check` đỏ ở ba
chỗ. Không chỗ nào trong kho khai phụ thuộc ấy: công cụ Python của kho chỉ dùng thư viện chuẩn, và `tools/repo_ontology.py`
có bộ đọc YAML dự phòng. Phụ thuộc ẩn nằm ở hai chỗ: hai bài kiểm nhập Excel gọi thẳng `import yaml`, và bộ đọc dự phòng
ném `bad flow map` trên khoá không giá trị trong flow map, làm ca design-check «rejects a key it does not know» chỉ xanh khi
có PyYAML. Máy thứ hai (MacBook Pro) sắp chạy một đợt, nên sẽ gặp đúng lỗi này.

Code đã viết và đẩy trước khi mở vòng (PR #199, gộp cả #197 theo lời chủ kho «Một vòng chung»); vòng này lập hồ sơ cho
cổng `gate`. Gốc so: `47e7d1d6` (main trước vòng).

Lượt chấm 1 (PASS, 2026-12-06) tìm thấy bản sửa làm khoá trong nháy có dấu phẩy bị tách đôi âm thầm, và khoá trong nháy
có `}` hay `:` vốn đã đọc sai từ trước vòng. Chủ kho quyết ở Cổng Bằng chứng «Nâng phạm vi sửa ngay Ngoài-1, 3, 4»
(sổ d-20261206T205002Z-16..18): hợp đồng mở lại, thêm AC-9 phủ cả lớp dạng khoá trong flow map, so với PyYAML.

Source input: phiên điều phối giao việc 2026-12-06 (chọn cách 1 «bỏ phụ thuộc ẩn» nếu nhỏ và giữ mọi assertion).

## Criteria

- AC-1: Given `python3 -S` (không nạp site-packages, tức không có PyYAML) và bộ đọc ở HEAD, When `parse_yaml("{ a: 1, b, c }")`,
  Then kết quả là `{a: 1, b: null, c: null}`; cùng lệnh với bộ đọc của `47e7d1d6` thì lỗi `bad flow map`.
- AC-2: Given `python3 -S` và một sổ `design/decisions.yaml` tạm có dòng `{ id: a, layer: x, kind: closed, source: index,
  server, ui }`, When chạy `tools/design_check.py --root <tạm>`, Then thoát 1, stdout có `unknown key 'server'`, stderr
  rỗng; với bộ đọc của `47e7d1d6` thì chương trình chết với `bad flow map` và không báo `unknown key`.
- AC-3: Given mọi tệp `*.yaml`/`*.yml` git theo dõi và `python3 -S`, When đọc từng tệp bằng bộ đọc ở HEAD và bộ đọc của
  `47e7d1d6`, Then mọi tệp bộ đọc cũ đọc được thì bộ đọc mới đọc ra đúng cùng dữ liệu (so JSON có sắp khoá); một bản sao
  bộ đọc bị phá (mọi giá trị thành chuỗi) thì bị bắt.
- AC-4: Given mọi tệp bài kiểm git theo dõi dưới `tests/` (gồm `tests/db/**`), When quét cách dùng PyYAML — `yaml` ở bất kỳ
  vị trí nào trong một câu `import` (vd `import json,sys,yaml`), `from yaml`, hoặc gọi một hàm load/dump của PyYAML —, Then
  không tệp nào khớp; cùng phép quét ở `47e7d1d6` tìm đúng hai bài kiểm nhập Excel, và một dòng cài vào có
  `import json,sys,yaml; yaml.load(` thì bị bắt.
- AC-5: Given ba tệp bài kiểm vòng này sửa, When so với `47e7d1d6`, Then không dòng `expect(`/`it(`/`toBe`/`toEqual`/
  `toContain` nào bị xoá hay đổi (chỉ thêm); một bản sao bỏ một dòng `expect` thì bị bắt.
- AC-6: Given một `python3` không import được `yaml` đứng đầu `PATH` (lớp vỏ đếm số lần được gọi), When chạy Vitest trên
  `tests/nhap-excel-ontology.test.ts` và `tests/design-check.test.ts`, Then mọi ca đạt và lớp vỏ được gọi ít nhất một lần.
- AC-7: Given cùng `python3` không có PyYAML đứng đầu `PATH` (lớp vỏ đếm), When chạy `make check`, Then thoát 0 và lớp vỏ
  được gọi ít nhất một lần.
- AC-8: Given một `python3` có PyYAML làm chuẩn, When đọc từng tệp YAML mà hai bài kiểm nhập Excel đọc (danh sách rút từ
  mã của hai bài, không gõ tay) bằng `load_yaml_file` dưới `python3 -S` và bằng `yaml.safe_load`, Then hai kết quả bằng nhau
  (JSON có sắp khoá); một bản sao bộ đọc bị phá thì bị bắt.
- AC-9: Given `python3 -S` và ma trận dạng khoá trong flow map sinh bằng mã — khoá (trần, nháy đơn, nháy kép; trong nháy có
  `,` · `}` · `:` · `{` · `]` · `#` · nháy thoát `''`/`\"` · cả cụm `, b: c`) × phần sau khoá (không giá trị, giá trị trần,
  chuỗi trong nháy có dấu phẩy, flow map lồng, flow list) × vị trí (đầu, cuối, duy nhất) —, When đọc mỗi dạng bằng bộ đọc
  ở HEAD và bằng PyYAML, Then mọi dạng ra cùng dữ liệu (JSON có sắp khoá); bộ đọc của `7a98643b` (bản lượt chấm 1) đọc sai
  không báo lỗi ít nhất một dạng khoá trong nháy có dấu phẩy, và một bản sao bộ đọc bị phá thì bị bắt.

## Coverage

Bỏ quét bằng skill (sổ: «bỏ coverage-scan»); không gian kê thẳng, ba trục:

| Trục | Giá trị | AC |
|---|---|---|
| Python của máy | có PyYAML · không có PyYAML | AC-8 (có, làm chuẩn so) · AC-6, AC-7 (không có) |
| Chỗ đọc YAML cần PyYAML trước vòng | `tests/nhap-excel-ontology.test.ts` · `tests/db/nhap-excel.db.test.ts` · ca design-check «unknown key» | AC-4, AC-6, AC-8 · AC-4, AC-8 · AC-1, AC-2, AC-6 |
| Dạng YAML bộ đọc dự phòng gặp | khoá không giá trị trong flow map (mới) · mọi dạng các tệp của kho đang dùng (cũ) · khoá trong nháy chứa ký tự cú pháp flow | AC-1, AC-2 · AC-3 · AC-9 |
| Dạng khoá trong flow map | 15 dạng khoá × 5 phần sau khoá × 3 vị trí = 225 ca, chuẩn so là PyYAML | AC-9 |
| Lời hứa không nới bài kiểm | assertion của ba tệp sửa | AC-5 |

[GIẢ ĐỊNH] Bài kiểm DB `tests/db/nhap-excel.db.test.ts` không có eval chạy riêng khi thiếu PyYAML (cần Postgres), và
`make check` (AC-7) không chạy bài DB: AC-4 chứng nó không còn dùng PyYAML, AC-8 chứng tệp nó đọc (`ImportRun.yaml`) ra đúng
dữ liệu PyYAML cho. Đã chạy tay một lần trên lane Postgres
riêng với python3 không có PyYAML: xanh (Notes).

## Out of scope

- Khai PyYAML trong `make setup` hay tài liệu cài đặt (cách 2 của đề bài): sau vòng này PyYAML là tuỳ chọn, không cần khai.
- Đưa bản sửa bộ đọc lên upstream repo-setup (tệp do repo-setup 0.11.1 vendor): việc ngoài kho, câu hỏi cho chủ kho.
- Viết lại bộ đọc dự phòng cho đủ YAML (anchor, ngày tháng, nhiều tài liệu): ngoài nhu cầu của các tệp kho đang có.
- Chạy bài kiểm DB nhập Excel không có PyYAML trong lượt chấm: cần dựng Postgres; xem [GIẢ ĐỊNH] ở Coverage.

## Notes

- Đã đo trước vòng: `make check` xanh (223 tệp bài kiểm, 3443 ca) cả với python3 có và không có PyYAML; ca DB
  «mo hinh khop bang that (VP11 r1)» xanh trên lane Postgres riêng với python3 không có PyYAML.
- `tools/repo_ontology.py` thuộc tầng `high` của `governance/autonomy.yaml`: code owner gộp.
- Sau khi gộp, hash của `tools/repo_ontology.py` lệch với `.repo-setup.json`; lần `upgrade` repo-setup kế có thể báo xung đột ở tệp này.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-07:
  - Ngoài-2: Mô tả PR #199 phải được giữ khớp với thay đổi; bản hiện tại đã viết lại trước khi ký.
  - Ngoài-3: Khi máy không có PyYAML, một khoá trong nháy có chữ thừa trước dấu hai chấm bị đọc lệch lặng lẽ thay vì báo lỗi.
  - Ngoài-5: Phép kiểm E5 chỉ soi các dòng có từ khoá, nên có thể sót một bài kiểm nhiều dòng bị làm yếu.
