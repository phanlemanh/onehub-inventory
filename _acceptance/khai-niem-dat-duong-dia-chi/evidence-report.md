---
schema_version: 2
feature_slug: khai-niem-dat-duong-dia-chi
verdict: BLOCKED
failed_evals: []
reason: "Script cot-danh-muc.sh (E11) thoat ngay luc khoi dong vi container onehub-inventory-db-r khong chay (script yeu cau make db-up DB_LANE=r). Day la loi moi truong (thieu DB local), khong phai ket qua kiem tra cot danh muc. Khong tu chay make db-up vi nam ngoai phan viec duoc giao. Lenh bi chan: bash _acceptance/khai-niem-dat-duong-dia-chi/rang/cot-danh-muc.sh"
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b642712294e8778b8ea46131578e561dd2fcc9ed
human_signoff:
---

# Evidence Report: khai-niem-dat-duong-dia-chi

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-7 | script | PASS |
| E9 | AC-8 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-11 | script | BLOCKED |
| E12 | AC-1 | script | PASS |
| E13 | AC-10 | judgment | UNCERTAIN |

## Evidence

- eval: E1
  run_id: minted-khai-niem-dat-duong-dia-chi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T09:29:23Z
  output: |
    du-an-cho: PendingSubdivision có ở glossary, nhãn và thực thể, own: true; companyId và name bắt buộc; subdivisionKey trỏ Subdivision, không bắt buộc; luật pending-subdivision-one-spelling nói một cách viết (đoạn cuối bị cắt trong kết quả máy)

- eval: E2
  run_id: minted-khai-niem-dat-duong-dia-chi-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T09:29:23Z
  output: |
    dat: 5/5 thuộc tính đất trên Unit, đều không bắt buộc; reso đúng 2/2 (LotSizeArea, BuildingAreaTotal), own 3/3; hiển thị đúng 5/5 (area, area, none, none, select); nhãn giá trị hình dạng lô 4/4 (đoạn cuối bị cắt)

- eval: E3
  run_id: minted-khai-niem-dat-duong-dia-chi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T09:29:23Z
  output: |
    duong: Building 3/3, Unit 4/4 thuộc tính đường, đều không bắt buộc; streetName mang reso StreetName ở cả hai; hiển thị đúng 7/7; openSides là số nguyên 1–3; nhãn giá trị loại đường 4/4 (đoạn cuối bị cắt)

- eval: E4
  run_id: minted-khai-niem-dat-duong-dia-chi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T09:29:23Z
  output: |
    dia-chi: Unit.streetNumber mang reso StreetNumber, không bắt buộc; UnparsedAddress ở glossary và nhãn, reso UnparsedAddress, định nghĩa nói tên gọi và không là khoá; Unit không có thuộc tính địa chỉ lưu riêng (đoạn cuối bị cắt)

- eval: E5
  run_id: minted-khai-niem-dat-duong-dia-chi-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T09:29:23Z
  output: |
    loai-con: 3/3 loại con của Unit có luật và danh sách trường đúng ma trận; 4/4 giá trị propertySubType thuộc đúng một loại; ontology.ts có isApartment, isLowRise, isLand; display.ts có UNIT_FIELD_SETS khớp ba d (đoạn cuối bị cắt)

- eval: E6
  run_id: minted-khai-niem-dat-duong-dia-chi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T09:29:23Z
  output: |
    reso: 0 khái niệm mới mang tên RESO cấm (FrontageLength, FrontageType, RoadSurfaceType, CrossStreet, LotSizeDimensions); reso đúng 6/6 khái niệm và 2/2 nhãn giá trị; own 7/7 khái niệm và 6/6 nhãn giá trị (đoạn cuối bị cắt)

- eval: E7
  run_id: minted-khai-niem-dat-duong-dia-chi-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T09:29:23Z
  output: |
    kieu-sinh: 3/3 tệp sinh trùng đầu ra; xuất đủ 8/8 kiểu mới

- eval: E8
  run_id: buzf12733
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-18T09:29:23Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E9
  run_id: minted-khai-niem-dat-duong-dia-chi-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T09:29:23Z
  output: |
    khong-cham: 0 tệp đổi trong vùng cấm ngoài 4 ngoại lệ có tên; tools/ontology_codegen.py và tools/wiki_lint.py không đổi; tests/db/danh-muc.db.test.ts chỉ thêm đúng 13 tên cột; mọi mục nhãn cũ giữ nguyên (đoạn cuối bị cắt)

- eval: E10
  run_id: minted-khai-niem-dat-duong-dia-chi-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T09:29:23Z
  output: |
    trang: pending-subdivision.md đúng khuôn entity; unit.md nói 10/10 thuộc tính mới và 3/3 loại con; building.md nói 3/3 (đoạn cuối bị cắt)

- eval: E11
  run_id: minted-khai-niem-dat-duong-dia-chi-E11-r1
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/cot-danh-muc.sh
  verified_at: 2026-12-18T09:29:23Z
  status: BLOCKED (không chạy được — hạ tầng)
  output: |
    container onehub-inventory-db-r không chạy — make db-up DB_LANE=r
    Script thoát ngay lúc khởi động; đây là lỗi môi trường (thiếu DB cục bộ), chưa có kết quả kiểm cột danh mục.

- eval: E12
  run_id: r1-l12-1-20261218092923
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T09:29:23Z
  output: |
    hai-chieu: 9/9 phép đo đỏ đúng thông điệp ghim trên bản chép phá đúng một chỗ (E1–E6, E9, E10); vật lành xanh ở 9/9 phép đo

- eval: E13
  judged_by: judge panel (fresh context) — đề xuất UNCERTAIN
  verdict: UNCERTAIN
  rationale: Ba hội đồng chia: hai UNCERTAIN, một PASS. Dòng «Căn hộ, Thấp tầng, Đất nền» của bảng design.md §2 có loại con Apartment và Land nhưng glossary không có mục cho hai loại này; chưa rõ điều kiện «một câu» có cho phép câu ghi nguồn RESO.
  required_evidence:
    - Dòng glossary cho `Apartment` (Căn hộ) và `Land` (Đất nền) trong ontology/glossary.md, hoặc dòng nói rõ hai loại này dùng lại SubTypeCondominium và SubTypeLand nên không tạo khái niệm mới.
    - Xác nhận của chủ kho hay hợp đồng (phần AC-10 của contract.md) rằng «một câu» cho phép thêm câu ghi nguồn «RESO …» sau câu định nghĩa.
  human_override:  # chi nguoi ghi

Phiếu từng hội đồng (đề xuất, không thay quyết định người):

- domain-correctness: UNCERTAIN — Mười hai khái niệm có dòng trong glossary đều đúng nghĩa thị trường Việt Nam, cột «không nhầm với» khớp bảng RESO ở design.md §2. Loại con Apartment và Land không có định nghĩa riêng trong glossary; nhiều dòng có hai câu (nghĩa và «RESO …») nên chưa chắc điều kiện «một câu» có tính câu ghi nguồn.
- operational-feasibility: UNCERTAIN — 12 trong 13 dòng khái niệm của bảng §2 có định nghĩa một câu, đúng nghĩa VN, cột «không nhầm với» khớp. Không có mục Apartment và Land trong ontology/glossary.md; không đủ input để biết hai loại con có phải khái niệm mới của bảng hay không.
- spec-alignment: PASS — Cả 13 khái niệm trong bảng §2 đều có dòng ở glossary.md; mỗi dòng một câu, nghĩa đúng thị trường Việt Nam; cột «không nhầm với» khớp design.md. Một số dòng thêm trường phụ (CommonWalls, LowRiseType) nhưng không mâu thuẫn bảng.

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-khai-niem-dat-duong-dia-chi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-18T09:29:23Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-khai-niem-dat-duong-dia-chi-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-18T09:29:23Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào đo được là xanh-cả-hai-phía (không có eval không-phân-biệt đã xác nhận); mọi eval feature đều có baseline n-a nên chưa chứng minh được bằng A/B, nhưng E12 (hai chiều) đã chứng minh 9/9 phép đo đỏ trên bản chép phá.

### Baseline khong do

- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs du-an-cho: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base ee851b8d63dc7cac0947afa0550243565ce303a7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs dat: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base ee851b8d63dc7cac0947afa0550243565ce303a7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs duong: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base ee851b8d63dc7cac0947afa0550243565ce303a7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs dia-chi: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base ee851b8d63dc7cac0947afa0550243565ce303a7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs loai-con: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base ee851b8d63dc7cac0947afa0550243565ce303a7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs reso: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base ee851b8d63dc7cac0947afa0550243565ce303a7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs kieu-sinh: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base ee851b8d63dc7cac0947afa0550243565ce303a7 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs khong-cham: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base ee851b8d63dc7cac0947afa0550243565ce303a7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs trang: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base ee851b8d63dc7cac0947afa0550243565ce303a7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khai-niem-dat-duong-dia-chi/rang/cot-danh-muc.sh: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/cot-danh-muc.sh co o cay dang kiem nhung chua co o merge-base ee851b8d63dc7cac0947afa0550243565ce303a7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs hai-chieu: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base ee851b8d63dc7cac0947afa0550243565ce303a7 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, xác định; không có eval nhiều lần.

## Iterations

Round 1: E11 BLOCKED — container onehub-inventory-db-r không chạy (cần make db-up DB_LANE=r), lỗi môi trường; E13 chờ người (UNCERTAIN). Các eval còn lại xanh.
