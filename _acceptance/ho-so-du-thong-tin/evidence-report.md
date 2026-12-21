---
schema_version: 2
feature_slug: ho-so-du-thong-tin
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: cc13e641d4615c3976d26b0beaa694ceb8297a4b
human_signoff: Manh Phan 2026-11-14
---

# Evidence Report: ho-so-du-thong-tin

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (carried từ round 2) |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | script | PASS (carried từ round 2) |
| E8 | AC-8 | script | PASS (carried từ round 2) |
| E9 | AC-9 | script | PASS (carried từ round 2) |
| E10 | AC-10 | ui-check | PASS (carried từ round 2) |
| E11 | AC-8 | script | PASS (carried từ round 2) |
| E12 | AC-10 | script | PASS (carried từ round 2) |

## Evidence

- eval: E2
  run_id: minted-ho-so-du-thong-tin-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.unit
  verified_at: 2026-11-13T14:22:08Z
  output: |
    make test hoàn tất, tất cả tệp test xanh (lệnh chung với E3, E4, E5, E6).

- eval: E3
  run_id: minted-ho-so-du-thong-tin-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.unit
  verified_at: 2026-11-13T14:22:08Z
  output: |
    make test hoàn tất, tất cả tệp test xanh (lệnh chung với E2, E4, E5, E6).

- eval: E4
  run_id: minted-ho-so-du-thong-tin-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.unit
  verified_at: 2026-11-13T14:22:08Z
  output: |
    make test hoàn tất, tất cả tệp test xanh (lệnh chung với E2, E3, E5, E6).

- eval: E5
  run_id: minted-ho-so-du-thong-tin-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.unit
  verified_at: 2026-11-13T14:22:08Z
  output: |
    make test hoàn tất, tất cả tệp test xanh (lệnh chung với E2, E3, E4, E6).

- eval: E6
  run_id: minted-ho-so-du-thong-tin-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.unit
  verified_at: 2026-11-13T14:22:08Z
  output: |
    make test hoàn tất, tất cả tệp test xanh (lệnh chung với E2, E3, E4, E5).

- eval: E1
  run_id: b984ked9y
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-11-13T11:57:48Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E7
  run_id: minted-ho-so-du-thong-tin-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-11-13T11:57:48Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E8
  run_id: minted-ho-so-du-thong-tin-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-11-13T11:57:48Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E9
  run_id: minted-ho-so-du-thong-tin-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-11-13T11:57:48Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E10
  run_id: minted-ho-so-du-thong-tin-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-11-13T11:57:48Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E11
  run_id: minted-ho-so-du-thong-tin-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-11-13T11:57:48Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E12
  run_id: minted-ho-so-du-thong-tin-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-11-13T11:57:48Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ho-so-du-thong-tin-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-11-13T14:22:08Z

- cmd: npm run build
  run_id: minted-ho-so-du-thong-tin-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-11-13T14:22:08Z

- cmd: make e2e
  run_id: minted-ho-so-du-thong-tin-SUITE-make_e2e-r3
  exit_code: 0
  verified_at: 2026-11-13T14:22:08Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline ở round 2): E1 (make check), E11 (khuôn thiết kế), E12 (sàn thiết kế). Cần viết lại để khẳng định hành vi mới hoặc xác nhận là lớp chắn hồi quy có chủ ý. Round này baseline không đo lại, trường baseline ghi n-a.

Lệnh suite không gắn eval: không có.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: eval về thứ tự lần chào, giá so với dữ liệu mẫu, giá và ngày trên một dòng, đầu hồ sơ cuộn về tầm nhìn đỏ. Returned to implementation (commit 472bab8).
Round 2: E2, E3, E4, E5, E6 failed — `make test` không hoàn tất: 14 tệp test lỗi, 35 test lỗi, 3 lỗi chưa xử lý; vitest không khởi động được worker cho tests/ho-so-du-thong-tin.test.tsx và tests/label.test.ts (hết thời gian chờ). Nguyên nhân là hạ tầng (máy ngủ). E1, E7, E8, E9, E10, E11, E12 và npm run build xanh. Returned to implementation.
Round 3: make test, make check, npm run build và make e2e (988 test) đều xanh; E2 đến E6 chạy lại xanh, các eval còn lại mang từ round 2 vì delta không chạm paths của chúng. Verdict PASS.

### Re-pin lần 1 — 2026-11-14, do gộp nhánh chính sau 1s (PR #48) trước khi gộp PR #47
run_id: repin-20261114T020730Z-96169
sha: fd194149a38a03f3c31b9ee80e95e01f8c1d3858 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E10 · diff chạm vật đo ngoài làn máy: E10 — đã chứng lại sau gộp (G-1411-24): chụp lại 14 ảnh E10 trên 1f33c05 bằng một tệp bài tạm (ẩn chỉ báo chế độ chạy thử), bộ chấm giao diện xem riêng E10: PASS — thứ tự đọc đúng ở bốn khổ, ảnh tối đọc được, khổ hẹp có thẻ căn và ba thông số, ảnh Lần 1 có dải lần cũ và «Chưa có» nhạt hơn giá trị thật

### Re-pin lần 2 — 2026-11-17, do hang 3g: luoi 13 cot (loi C), sua-sau-ky bai dem cot
run_id: repin-20261117T045134Z-16554
sha: 8b5e18f36d0e6f31f937a53467c20560fe51a0ef · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E10 · diff chạm vật đo ngoài làn máy: E10 — chưa chứng lại, đi vòng S4 delta

### Re-pin lần 3 — 2026-11-26, do gộp main (App Shell #83, #127) và hàng 3g đổi mã các hồ sơ này đo
run_id: repin-20261126T153348Z-96242
sha: dec74df04c273d49fc81c17b1f7fde95e915a584 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E10 · diff chạm vật đo ngoài làn máy: E10 — chưa chứng lại, đi vòng S4 delta

### Re-pin lần 4 — 2026-11-26, do gộp main #124 và sửa hai bài thử sau CI nặng (G-2611-13)
run_id: repin-20261126T165751Z-54219
sha: 1c0db7a53ead8ac3ca23c20991b2746df50d1e98 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E10

### Re-pin lần 5 — 2026-11-26, do giờ chờ ca quét trợ năng tám lần (G-2611-14)
run_id: repin-20261126T180905Z-49173
sha: 9e5cf640628157d835c23a4cf7060c1bd4299f82 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E10

### Re-pin lần 6 — 2026-11-29, do 3h (PR #137) ghim lại sau lượt 4, làn mới: 4 hồ sơ cổng nêu + 9 hồ sơ có dòng sửa-sau-ký của 3h (G-2811-62, G-2911-16)
run_id: repin-20261129T053900Z-74159
sha: 180f895954d3e81d06662f7ae6c6294b47796462 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E10 · diff chạm vật đo ngoài làn máy: E10 — chưa chứng lại, đi vòng S4 delta · chập chờn (đỏ lần đầu, đạt khi chạy lại): suite 3/3

### Re-pin lần 7 — 2026-12-18, do DT-7 đổi chỗ đếm mức đủ và mốc so E5 của 1024 (chủ kho «Cho dời»), sau khi gộp main 9e3f87bca
run_id: repin-20261218T184326Z-49415
sha: cdeb10cffdaf58fa8ab22c022117a517479aa253 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E10 · diff chạm vật đo ngoài làn máy: E10 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (khoá làn đổi môi trường chạy eval so pin cũ), E2 (khoá làn đổi môi trường chạy eval so pin cũ), E3 (khoá làn đổi môi trường chạy eval so pin cũ), E4 (khoá làn đổi môi trường chạy eval so pin cũ), E5 (khoá làn đổi môi trường chạy eval so pin cũ), E6 (khoá làn đổi môi trường chạy eval so pin cũ), E7 (khoá làn đổi môi trường chạy eval so pin cũ), E8 (khoá làn đổi môi trường chạy eval so pin cũ), E9 (khoá làn đổi môi trường chạy eval so pin cũ), E11 (khoá làn đổi môi trường chạy eval so pin cũ), E12 (khoá làn đổi môi trường chạy eval so pin cũ)

### Re-pin lần 8 — 2026-12-20, do gộp origin/main eb6aa942e trước PR DT-7 (làn mới sau E12 dời dòng)
run_id: repin-20261220T040638Z-94306
sha: bbcfcbc62d796aaaa4d6f261615bbda30fb66b23 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E10 · diff chạm vật đo ngoài làn máy: E10 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (lệnh trùng một suite chung — suite luôn chạy), E2 (vùng bị chạm: src/modules/listings/add-listing-attributes.test.ts), E3 (vùng bị chạm: src/modules/listings/add-listing-attributes.test.ts), E4 (vùng bị chạm: src/modules/listings/add-listing-attributes.test.ts), E5 (vùng bị chạm: src/modules/listings/add-listing-attributes.test.ts), E6 (vùng bị chạm: src/modules/listings/add-listing-attributes.test.ts), E7 (lệnh trùng một suite chung — suite luôn chạy), E8 (lệnh trùng một suite chung — suite luôn chạy), E9 (lệnh trùng một suite chung — suite luôn chạy), E11 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E12 (lệnh mang biến shell — không biết lệnh đọc tệp nào)

### Re-pin lần 9 — 2026-12-20, do ghim lại bằng làn eval
run_id: repin-20261220T120013Z-22762
sha: cc13e641d4615c3976d26b0beaa694ceb8297a4b · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E10 · diff chạm vật đo ngoài làn máy: E10 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (lệnh trùng một suite chung — suite luôn chạy), E2 (vùng bị chạm: src/modules/listings/inventory-read.ts), E3 (vùng bị chạm: src/modules/listings/inventory-read.ts), E4 (vùng bị chạm: src/modules/listings/inventory-read.ts), E5 (vùng bị chạm: src/modules/listings/inventory-read.ts), E6 (vùng bị chạm: src/modules/listings/inventory-read.ts), E7 (lệnh trùng một suite chung — suite luôn chạy), E8 (lệnh trùng một suite chung — suite luôn chạy), E9 (lệnh trùng một suite chung — suite luôn chạy), E11 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E12 (lệnh mang biến shell — không biết lệnh đọc tệp nào)
