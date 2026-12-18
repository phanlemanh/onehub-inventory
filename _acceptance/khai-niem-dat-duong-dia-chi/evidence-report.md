---
schema_version: 2
feature_slug: khai-niem-dat-duong-dia-chi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 0fbeaf7158bbb3ccfd3290ab4a158faed0a93387
human_signoff: Phan Le Manh 2026-12-18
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
| E11 | AC-11 | script | PASS |
| E12 | AC-1 | script | PASS |
| E13 | AC-10 | judgment | PENDING-JUDGMENT (đề xuất PASS, chờ người chốt) |

## Evidence

- eval: E1
  run_id: minted-khai-niem-dat-duong-dia-chi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T10:16:15Z
  output: |
    du-an-cho: PendingSubdivision có ở glossary, nhãn và thực thể, own: true; companyId và name bắt buộc; subdivisionKey trỏ Subdivision, không bắt buộc; luật pending-subdivision-one-spelling nói một cách viết ...

- eval: E2
  run_id: minted-khai-niem-dat-duong-dia-chi-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T10:16:15Z
  output: |
    dat: 5/5 thuộc tính đất trên Unit, đều không bắt buộc; reso đúng 2/2 (LotSizeArea, BuildingAreaTotal), own 3/3; hiển thị đúng 5/5 (area, area, none, none, select); nhãn giá trị hình dạng lô 4/4; ...

- eval: E3
  run_id: minted-khai-niem-dat-duong-dia-chi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T10:16:15Z
  output: |
    duong: Building 3/3, Unit 4/4 thuộc tính đường, đều không bắt buộc; streetName mang reso StreetName ở cả hai; hiển thị đúng 7/7; openSides là số nguyên 1–3; nhãn giá trị loại đường 4/4; ...

- eval: E4
  run_id: minted-khai-niem-dat-duong-dia-chi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T10:16:15Z
  output: |
    dia-chi: Unit.streetNumber mang reso StreetNumber, không bắt buộc; UnparsedAddress ở glossary và nhãn, reso UnparsedAddress, định nghĩa nói tên gọi và không là khoá; Unit không có thuộc tính địa chỉ lưu riêng ...

- eval: E5
  run_id: minted-khai-niem-dat-duong-dia-chi-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T10:16:15Z
  output: |
    loai-con: 3/3 loại con của Unit có luật và danh sách trường đúng ma trận; 4/4 giá trị propertySubType thuộc đúng một loại; ontology.ts có isApartment, isLowRise, isLand; display.ts có UNIT_FIELD_SETS khớp ba ...

- eval: E6
  run_id: minted-khai-niem-dat-duong-dia-chi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T10:16:15Z
  output: |
    reso: 0 khái niệm mới mang tên RESO cấm (FrontageLength, FrontageType, RoadSurfaceType, CrossStreet, LotSizeDimensions); reso đúng 6/6 khái niệm và 2/2 nhãn giá trị; own 7/7 khái niệm và 6/6 nhãn giá trị; ...

- eval: E7
  run_id: minted-khai-niem-dat-duong-dia-chi-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T10:16:15Z
  output: |
    kieu-sinh: 3/3 tệp sinh trùng đầu ra; xuất đủ 8/8 kiểu mới

- eval: E8
  run_id: r1-l8-1-20261218101615
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-18T10:16:15Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E9
  run_id: minted-khai-niem-dat-duong-dia-chi-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T10:16:15Z
  output: |
    khong-cham: 0 tệp đổi trong vùng cấm ngoài 4 ngoại lệ có tên; tools/ontology_codegen.py và tools/wiki_lint.py không đổi; tests/db/danh-muc.db.test.ts chỉ thêm đúng 13 tên cột; mọi mục nhãn cũ giữ nguyên ...

- eval: E10
  run_id: minted-khai-niem-dat-duong-dia-chi-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T10:16:15Z
  output: |
    trang: pending-subdivision.md đúng khuôn entity; unit.md nói 10/10 thuộc tính mới và 3/3 loại con; building.md nói 3/3

- eval: E11
  run_id: minted-khai-niem-dat-duong-dia-chi-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/cot-danh-muc.sh
  verified_at: 2026-12-18T10:16:15Z
  output: |
    cot-danh-muc: 13/13 cột không bắt buộc; 2/2 tập giá trị khớp; số âm bị từ chối 6/6; open_sides 0 và 4 bị từ chối; giá trị biên được nhận 8/8; vai API đọc 13/13 không ghi 0/13; áp lần hai 0 migr ...

- eval: E12
  run_id: minted-khai-niem-dat-duong-dia-chi-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs
  verified_at: 2026-12-18T10:16:15Z
  output: |
    hai-chieu: 9/9 phép đo đỏ đúng thông điệp ghim trên bản chép phá đúng một chỗ (E1–E6, E9, E10); vật lành xanh ở 9/9 phép đo

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-khai-niem-dat-duong-dia-chi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-18T10:16:15Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-khai-niem-dat-duong-dia-chi-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-18T10:16:15Z

### Judgment

- eval: E13
  judged_by: judge panel (fresh context, 3 lens) — đề xuất PASS
  proposal: PASS
  rationale: |
    - domain-correctness: PASS — Cả 13 khái niệm mới trong bảng §2 của design.md đều có mục trong glossary.md, dòng 70 đến 82. Apartment và Land dùng lại khái niệm có sẵn nên không cần mục mới. Mỗi định nghĩa là một câu, dùng đúng chữ thị trường Việt Nam (mặt tiền, nở hậu, tóp hậu, ngõ ô tô, số nhà 12/3, lộ giới). Cột «không nhầm với» khớp các trường RESO design.md nêu. Judge không truy cập được dd.reso.org nên không đối chiếu nghĩa từng trường RESO; phần đó dựa vào lời design.md nói người phản biện đã đọc ngày 18/12.
    - operational-feasibility: PASS — Cả 13 khái niệm có mục trong glossary.md (dòng 70–82), mỗi mục một câu, dù dòng PendingSubdivision dài và ngắt bằng dấu chấm phẩy. Nghĩa khớp thị trường Việt Nam. Căn hộ và Đất nền không bị thêm mục, đúng như design. Judge không tra được dd.reso.org nên tin theo design và hiểu biết của mình.
    - spec-alignment: PASS — Cả 13 khái niệm của bảng §2 có mục ở glossary.md dòng 70-82, mỗi định nghĩa một câu, dùng cách nói thị trường Việt Nam. Cột «không nhầm với» chứa đúng các trường RESO bảng đối chiếu nêu. Lưu ý «diện tích xây dựng» ở Việt Nam hay chỉ diện tích chiếm đất; glossary đã rào lại bằng «khi nói tổng sàn», nên không coi là lỗi.
  human_override: "Đạt — Phan Le Manh 2026-12-18"

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

### Baseline khong do

- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs du-an-cho: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 584c7dce76c5c1a4dc22bcb702f92ddc88aa4aea — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs dat: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 584c7dce76c5c1a4dc22bcb702f92ddc88aa4aea — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs duong: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 584c7dce76c5c1a4dc22bcb702f92ddc88aa4aea — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs dia-chi: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 584c7dce76c5c1a4dc22bcb702f92ddc88aa4aea — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs loai-con: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 584c7dce76c5c1a4dc22bcb702f92ddc88aa4aea — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs reso: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 584c7dce76c5c1a4dc22bcb702f92ddc88aa4aea — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs kieu-sinh: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 584c7dce76c5c1a4dc22bcb702f92ddc88aa4aea — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs khong-cham: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 584c7dce76c5c1a4dc22bcb702f92ddc88aa4aea — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs trang: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 584c7dce76c5c1a4dc22bcb702f92ddc88aa4aea — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khai-niem-dat-duong-dia-chi/rang/cot-danh-muc.sh: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/cot-danh-muc.sh co o cay dang kiem nhung chua co o merge-base 584c7dce76c5c1a4dc22bcb702f92ddc88aa4aea — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs hai-chieu: bo qua baseline: tep _acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 584c7dce76c5c1a4dc22bcb702f92ddc88aa4aea — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy (E1–E12) và hai lệnh suite đều xanh; E13 (judgment) chờ người chốt ở Cổng 2 nên verdict là PENDING-JUDGMENT.
