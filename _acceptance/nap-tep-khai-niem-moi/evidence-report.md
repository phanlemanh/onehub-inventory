---
schema_version: 2
feature_slug: nap-tep-khai-niem-moi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6e197e6d2fce86e8716fd53a65bfa87c8a0ac723
human_signoff: Phan Le Manh 2026-12-11
---

# Evidence Report: nap-tep-khai-niem-moi

Vòng 3. Mọi eval máy đạt (E1-E7, E9, E11 chạy lại; E8, E12 mang từ vòng 2). Mục judgment E10 còn một phiếu chưa chốt nên cần người quyết ở Cổng 2.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS (mang từ vòng 2) |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | judgment | UNCERTAIN |
| E11 | AC-1 | script | PASS |
| E12 | AC-11 | script | PASS (mang từ vòng 2) |

## Evidence

- eval: E1
  run_id: minted-nap-tep-khai-niem-moi-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:53:14Z
  output: |
    on1: 3/3 khái niệm của lần nhập có ở glossary và nhãn, đều own: true; CompanyWorkArea là thực thể, companyId bắt buộc; ImportContext nói ba tầm áp, ImportRun chưa có contexts (NT-D thêm cùng cột); Supplem

- eval: E2
  run_id: minted-nap-tep-khai-niem-moi-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:53:14Z
  output: |
    on2: 6/6 khái niệm thấp tầng có ở glossary, nhãn và thực thể; reso đúng 2/2 (Stories, ListingContractDate), own 4/4; Unit 4/4 thuộc tính, Listing 6/6 thuộc tính và 4/4 nguồn; 10/10 thuộc tính mới không bắt

- eval: E3
  run_id: minted-nap-tep-khai-niem-moi-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:53:14Z
  output: |
    on3: 0 khái niệm mới mang tên RESO cấm (OriginalListPrice, Furnished, PropertyCondition, Duplex, Quadruplex); LowRiseType không có giá trị Duplex hay Quadruplex

- eval: E4
  run_id: minted-nap-tep-khai-niem-moi-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:53:14Z
  output: |
    day: Building nói dãy ở glossary và nhãn (alt Dãy); Unit.buildingKey bắt buộc; không thực thể dãy riêng

- eval: E5
  run_id: minted-nap-tep-khai-niem-moi-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:53:14Z
  output: |
    kieu-sinh: src/generated/ontology.ts trùng đầu ra của bộ sinh; xuất đủ 11/11 kiểu mới; 5/5 kiểu nguồn cũ có Supplemented

- eval: E6
  run_id: btd6kssmd
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-11T04:53:14Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E7
  run_id: minted-nap-tep-khai-niem-moi-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:53:14Z
  output: |
    khong-cham: 0 tệp đổi trong db/migrations/, src/app/, src/modules/, src/components/, design/screens/, tests/ ngoài ngoại lệ; events.ts chỉ thêm 10/10 dòng xếp loại value; danh-muc.db.test.ts chỉ thêm 4/4 tên cột; mig

- eval: E8
  run_id: minted-nap-tep-khai-niem-moi-E8-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:11:00Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-nap-tep-khai-niem-moi-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:53:14Z
  output: |
    wiki: company-work-area.md có đủ mục bắt buộc của khuôn entity; unit, listing, building, import-run nói 4/4 nhóm thuộc tính mới

- eval: E11
  run_id: bbtixrrl3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-11T04:53:14Z
  output: |
    hai-chieu: 12/12 ca phá đỏ đúng thông điệp ghim; vật lành xanh ở 8/8 phép đo

- eval: E12
  run_id: minted-nap-tep-khai-niem-moi-E12-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/cot-danh-muc.sh
  verified_at: 2026-12-11T04:11:00Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

### Judgment

- eval: E10
  judged_by: hội đồng ba góc nhìn (fresh context); panel giữ nguyên từ round 2 — inputs không đổi, không chấm lại; rationale xem round 2
  proposal: PASS
  votes:
    - domain-correctness: PASS (r2)
    - operational-feasibility: PASS (r2)
    - spec-alignment: UNCERTAIN (r2)
  verdict: UNCERTAIN
  rationale: Một phiếu spec-alignment chưa chốt (mang từ round 2); cần người xác nhận chỗ «Dãy» trong glossary và thẻ «Not to be confused with» của LowRiseType.
  required_evidence:
    - Quyết định của chủ hàng hoặc người duyệt (ghi trong design.md hoặc contract.md) rằng khái niệm «Dãy» được tính là đã có dòng trong glossary.md khi chỉ có dòng `Building` (dòng 25) mang nghĩa dãy. Nếu quyết định này có, mục (a) cho «Dãy» được chấp nhận và phán quyết chuyển PASS.
    - Hoặc dòng `Building` ở ontology/glossary/Building.md (nguồn của dòng 25 trong ontology/glossary.md) được viết lại thành đúng một câu tiếng Việt có nghĩa «toà, và dãy ở thấp tầng». Nếu có, mục (a) cho «Dãy» đạt.
    - Nếu người duyệt coi `StructureType` là bắt buộc phải có trong cột «Not to be confused with» của `LowRiseType`, thì cần dòng `LowRiseType` trong ontology/glossary/LowRiseType.md nêu thêm `StructureType`. Khi đó mục (c) cho khái niệm này mới đạt trọn.
  human_override: Phan Le Manh 2026-12-11 — Đạt

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nap-tep-khai-niem-moi-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-11T04:53:14Z

- cmd: DATABASE_URL= make e2e
  run_id: b337l9jkd
  exit_code: 0
  verified_at: 2026-12-11T04:53:14Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều red trên baseline (có phân biệt). Chú thích: không eval nào được ghi green trên cả hai phía; baseline không đo được cho các lệnh liệt kê dưới đây nên không có kết luận phân biệt nào được rút ra từ chúng.

### Baseline khong do

- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs on1: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs on2: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs on3: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs day: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs kieu-sinh: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs khong-cham: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs wiki: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs hai-chieu: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base 534f18748c83c9a3a9a3ae080b14596401f80ce7 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (không eval nào chạy nhiều hơn một lần).

## Iterations

Round 1: lịch sử nằm trong run-log.jsonl của feature.
Round 2: REJECT — finding mức cao ở AC-3: CompanyWorkArea.subdivisionName gán cho tên RESO SubdivisionName nghĩa của phân khu. Returned to implementation.
Round 3: sửa ở commit 4f9aa5bd (CompanyWorkArea đặt tên trường như danh mục); mọi eval máy đạt, E10 còn một phiếu chưa chốt nên PENDING-JUDGMENT, chờ người quyết ở Cổng 2.

### Re-pin lần 1 — 2026-12-11, do lấy main 1c411a0d sau vòng 3 (G-1112-33), trên Studio
run_id: repin-20261211T074353Z-32384
sha: b4083d4dac208215a315adf0952ed97100d1fe2c · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E10 · AC không có chốt máy: AC-10 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-11, do ghim lần cuối sau khi #251 vào main 24c3d89d
run_id: repin-20261211T111001Z-22387
sha: 6e197e6d2fce86e8716fd53a65bfa87c8a0ac723 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E10 · AC không có chốt máy: AC-10 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
