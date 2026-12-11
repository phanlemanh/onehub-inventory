---
schema_version: 2
feature_slug: nap-tep-khai-niem-moi
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6c25169efa3a103f1295b12a171da4082887ff69
human_signoff:
---

# Evidence Report: nap-tep-khai-niem-moi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | judgment | UNCERTAIN |
| E11 | AC-1 | script | PASS |
| E12 | AC-11 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-khai-niem-moi-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:11:00Z
  output: |
    on1: 3/3 khái niệm của lần nhập có ở glossary và nhãn, đều own: true; CompanyWorkArea là thực thể, companyId bắt buộc; ImportContext nói ba tầm áp, ImportRun chưa có contexts (NT-D thêm cùng cột); Supplem

- eval: E2
  run_id: minted-nap-tep-khai-niem-moi-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:11:00Z
  output: |
    on2: 6/6 khái niệm thấp tầng có ở glossary, nhãn và thực thể; reso đúng 2/2 (Stories, ListingContractDate), own 4/4; Unit 4/4 thuộc tính, Listing 6/6 thuộc tính và 4/4 nguồn; 10/10 thuộc tính mới không bắt

- eval: E3
  run_id: minted-nap-tep-khai-niem-moi-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:11:00Z
  output: |
    on3: 0 khái niệm mới mang tên RESO cấm (OriginalListPrice, Furnished, PropertyCondition, Duplex, Quadruplex); LowRiseType không có giá trị Duplex hay Quadruplex

- eval: E4
  run_id: minted-nap-tep-khai-niem-moi-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:11:00Z
  output: |
    day: Building nói dãy ở glossary và nhãn (alt Dãy); Unit.buildingKey bắt buộc; không thực thể dãy riêng

- eval: E5
  run_id: minted-nap-tep-khai-niem-moi-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:11:00Z
  output: |
    kieu-sinh: src/generated/ontology.ts trùng đầu ra của bộ sinh; xuất đủ 11/11 kiểu mới; 5/5 kiểu nguồn cũ có Supplemented

- eval: E6
  run_id: r2-l6-1-20261211041100
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-11T04:11:00Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E7
  run_id: minted-nap-tep-khai-niem-moi-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:11:00Z
  output: |
    khong-cham: 0 tệp đổi trong db/migrations/, src/app/, src/modules/, src/components/, design/screens/, tests/ ngoài ngoại lệ; events.ts chỉ thêm 10/10 dòng xếp loại value; danh-muc.db.test.ts chỉ thêm 4/4 tên cột; mig

- eval: E8
  run_id: minted-nap-tep-khai-niem-moi-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:11:00Z
  output: |
    nhan-giu: 235/235 mục cũ giữ pref, en, reso, own, kind; alt chỉ thêm; 21 mục mới

- eval: E9
  run_id: minted-nap-tep-khai-niem-moi-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:11:00Z
  output: |
    wiki: company-work-area.md có đủ mục bắt buộc của khuôn entity; unit, listing, building, import-run nói 4/4 nhóm thuộc tính mới

- eval: E11
  run_id: minted-nap-tep-khai-niem-moi-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:11:00Z
  output: |
    hai-chieu: 12/12 ca phá đỏ đúng thông điệp ghim; vật lành xanh ở 8/8 phép đo

- eval: E12
  run_id: minted-nap-tep-khai-niem-moi-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/cot-danh-muc.sh
  verified_at: 2026-12-11T04:11:00Z
  output: |
    cot-danh-muc: 4/4 cột không bắt buộc, 3/3 tập giá trị khớp, vai API đọc 4/4 không ghi 0/4, áp lần hai 0 migration, bài danh mục xanh

### Judgment

Panel đề xuất cho E10: PASS. Ba góc nhìn dưới đây; người quyết ở Cổng 2 điền `human_override`.

- eval: E10
  judged_by: judge panel (fresh context) — domain-correctness, operational-feasibility, spec-alignment
  verdict: UNCERTAIN
  votes:
    - domain-correctness: PASS — Cả mười khái niệm đều có dòng glossary khớp bảng đối chiếu. Sáu khái niệm của ta (FinishLevel, LotPosition, LowRiseType, PurchaseContractPrice, CompanyWorkArea, ImportContext) ghi «Riêng của ta». Stories và ListingContractDate ghi đúng tên RESO. Cột «Not to be confused with» nêu đúng trường RESO gần mà khác nghĩa (StoriesTotal, Furnished/PropertyCondition, LotFeatures/CommonWalls, Duplex/Quadruplex, OriginalEntryTimestamp, OriginalListPrice). Dãy nằm ở dòng Building, ghi «RESO không có dãy» (BuildingName là tên toà). Nguồn bổ sung nằm ở dòng AttributeSource, ghi «Riêng của ta» (Supplemented). Có hai điểm lệch nhẹ nhưng không đủ để trượt. Dòng Building có thêm một câu về thấp tầng, nên định nghĩa dài hơn một câu. Dòng ListingContractDate đã chọn nghĩa «ngày sàn nhận căn để chào», trong khi design.md để câu đó là Hỏi-3 và nêu nó dưới dạng điều kiện.
    - operational-feasibility: PASS — Cả 10 khái niệm đều có dòng glossary khớp bảng RESO. Số tầng, ngày nhận hàng và dãy dùng tên RESO đúng (`Stories`, `ListingContractDate`, `Building`). Hoàn thiện, vị trí lô, loại thấp tầng, giá gốc hợp đồng, vùng làm việc, bối cảnh lần nhập và nguồn bổ sung (`Supplemented` trong `AttributeSource`) ghi «Riêng của ta». Cột «Not to be confused with» nêu đúng các trường RESO gần mà bảng đã nêu. Có hai điểm lệch nhỏ nhưng không làm sai nghĩa. Dòng `Building` dài hơn một câu vì thêm vế «Ở thấp tầng… là dãy». Dòng `AttributeSource` nêu thêm `LivingAreaSource`, trong khi bảng ghi «RESO không có».
    - spec-alignment: UNCERTAIN — Chín trong mười khái niệm đạt cả (a), (b), (c): Số tầng, Hoàn thiện, Vị trí lô, Loại hình thấp tầng, Ngày nhận hàng, Giá gốc hợp đồng, Vùng làm việc, Bối cảnh lần nhập và Nguồn bổ sung. Riêng «Dãy» không có dòng riêng trong glossary.md. Nó chỉ là một câu thêm vào dòng `Building` (dòng 25), và dòng này có nhiều câu chứ không phải đúng một câu. Có hai điểm lệch nhỏ khác. Dòng `LowRiseType` thiếu `StructureType` mà bảng có nêu. Dòng `AttributeSource` nêu `LivingAreaSource` trong khi bảng ghi «RESO không có».
  rationale: Hai góc nhìn PASS, một góc nhìn không chắc về khái niệm «Dãy» (không có dòng glossary riêng, dòng Building nhiều hơn một câu) và về StructureType ở LowRiseType.
  required_evidence:
    - Quyết định của chủ hàng hoặc người duyệt (ghi trong design.md hoặc contract.md) rằng khái niệm «Dãy» được tính là đã có dòng trong glossary.md khi chỉ có dòng `Building` (dòng 25) mang nghĩa dãy. Nếu quyết định này có, mục (a) cho «Dãy» được chấp nhận và kết luận chuyển PASS.
    - Hoặc dòng `Building` ở ontology/glossary/Building.md (nguồn của dòng 25 trong ontology/glossary.md) được viết lại thành đúng một câu tiếng Việt có nghĩa «toà, và dãy ở thấp tầng». Nếu có, mục (a) cho «Dãy» đạt.
    - Nếu người duyệt coi `StructureType` là bắt buộc phải có trong cột «Not to be confused with» của `LowRiseType`, thì cần dòng `LowRiseType` trong ontology/glossary/LowRiseType.md nêu thêm `StructureType`. Khi đó mục (c) cho khái niệm này mới đạt trọn.
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nap-tep-khai-niem-moi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-11T04:11:00Z

- cmd: DATABASE_URL= make e2e
  run_id: b4v7yu6ls
  exit_code: 0
  verified_at: 2026-12-11T04:11:00Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval feature nào được đo green ở cả hai phía (baseline không đo được ở mọi eval, xem dưới).

Baseline khong do:
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs on1: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs on2: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs on3: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs day: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs kieu-sinh: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs khong-cham: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs nhan-giu: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs wiki: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs hai-chieu: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-khai-niem-moi/rang/cot-danh-muc.sh: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/cot-danh-muc.sh co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 2: không eval máy nào đỏ; E10 chưa chốt (một góc nhìn không chắc về «Dãy») và review-findings.md có một phát hiện trong hợp đồng mức high (CompanyWorkArea.subdivisionName dùng tên RESO SubdivisionName cho nghĩa phân khu, trong khi repo dùng tên đó cho dự án; AC-3). Trả về triển khai. Lịch sử round 1 xem các dòng cũ của mục này nếu còn.
