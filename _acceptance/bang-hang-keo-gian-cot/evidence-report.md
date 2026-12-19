---
schema_version: 2
feature_slug: bang-hang-keo-gian-cot
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 30dd240c6f20a1ce627cfc310b945024d9c46246
human_signoff:
---

# Evidence Report: bang-hang-keo-gian-cot

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 1. Mọi lệnh máy đều chạy xanh, nhưng vòng này bị trả lại vì có bốn phát hiện trong hợp đồng (AC-3, AC-10, AC-6, AC-9), xem review-findings.md.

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
| E12 | AC-10 | script | PASS |
| E11 | AC-1 | script | PASS |
| E10 | AC-1 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-keo-gian-cot-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T17:18:59Z
  output: |
    đạt: E1 kéo bằng chuột, ngón tay, ít cột; chiều đỏ

- eval: E2
  run_id: minted-bang-hang-keo-gian-cot-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T17:18:59Z
  output: |
    đạt: E2 bàn phím; chiều đỏ

- eval: E3
  run_id: minted-bang-hang-keo-gian-cot-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T17:18:59Z
  output: |
    đạt: E3 trả một cột; chiều đỏ

- eval: E4
  run_id: minted-bang-hang-keo-gian-cot-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T17:18:59Z
  output: |
    đạt: E4 trả mọi cột bằng chuột và bàn phím; chiều đỏ

- eval: E5
  run_id: minted-bang-hang-keo-gian-cot-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T17:18:59Z
  output: |
    đạt: E5 tải lại, thẻ mới, nơi, trạng thái, giá trị hỏng, chặn chỗ nhớ; chiều đỏ

- eval: E6
  run_id: minted-bang-hang-keo-gian-cot-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T17:18:59Z
  output: |
    đạt: E6 tám ca, 640 px, hẹp nhất; chiều đỏ

- eval: E7
  run_id: minted-bang-hang-keo-gian-cot-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T17:18:59Z
  output: |
    đạt: E7 bài cũ inventory-width

- eval: E8
  run_id: minted-bang-hang-keo-gian-cot-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T17:18:59Z
  output: |
    đạt: E8 tám việc, đầu cột thẳng ô, axe; chiều đỏ

- eval: E9
  run_id: minted-bang-hang-keo-gian-cot-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T17:18:59Z
  output: |
    đạt: E9 mốc sai đỏ với «cannot read tests/e2e/screens/inventory-width.spec.ts at 0000000»

- eval: E12
  run_id: minted-bang-hang-keo-gian-cot-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T17:18:59Z
  output: |
    đạt: E12 hai bảng thử trên một trang; chiều đỏ

- eval: E11
  run_id: minted-bang-hang-keo-gian-cot-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T17:18:59Z
  output: |
    5 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: minted-bang-hang-keo-gian-cot-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T17:18:59Z
  screenshot: evidence/E10-step1.png
  observed: |
    step1 (1440-re-mep): table at 1440 wide. A blue bar sits on the left edge of the Phân khu header only. The project name is still cut with "…", as in "Vinhomes Ocean Pa…". step2 (1440-dang-keo): one blue vertical line runs the full table height at x≈865, the stop point. The columns are unchanged, and the name is still cut. step3 (1440-da-keo): Dự án is wider and shows "Vinhomes Ocean Park 1" in full. Căn and Toà keep their widths. The other columns have shifted right. Header filters line up with the cell edges. step4 (1440-hien-thi-mo): the Hiển thị menu lists "Nhóm theo Toà" then "Trả bề rộng cột về mặc định" in one group. Below it, after a divider, is the "Hiện cột" checklist. step5 (1440-tieu-diem-phim): a blue focus ring surrounds the edge between Dự án and Phân khu across the header height. step6 (1440-dung-yen-het-muc): Căn and Toà are about 370 px wide each. Dự án starts near the right edge. The horizontal scrollbar thumb is short but present, and a blue focus ring shows at the right edge of the Dự án header. step7 (1440-da-keo-toi): dark theme. The text is readable and the column edge line is visible. The "Hiển thị" button has a focus ring. Dự án and Phân khu are in the same state as step3. step8 (1024-da-keo): 1024 wide. Dự án is wide and its name reads in full. Phân khu is cut off by the viewport edge, but the horizontal scrollbar is there. truoc 1440-mo-trang: no bar, and "Vinhomes Ocean Pa…" is cut with "…". ban-thu 1440-dang-keo: a blue vertical line at x≈865 over the full table, columns unchanged. The "sau" frame matches it.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-keo-gian-cot-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-19T17:18:59Z

- cmd: npm run build
  run_id: minted-bang-hang-keo-gian-cot-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-19T17:18:59Z

- cmd: DATABASE_URL= make e2e
  run_id: r1-l14-1-20261219171859
  exit_code: 0
  verified_at: 2026-12-19T17:18:59Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên bản chính lẫn baseline, chứng minh harness chứ không phải tính năng; nên viết lại để đòi hành vi mới hoặc xác nhận là lưới hồi quy có chủ ý):
- E11 (config:executors.design.khuon): xanh trên baseline.

Baseline khong do:
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E7: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E8: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E9: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh E12: bo qua baseline: tep _acceptance/bang-hang-keo-gian-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base bc32c803dd68b7bb87061091ab70bc6a75232682 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy và lệnh suite đều xanh, nhưng bốn phát hiện trong hợp đồng (AC-3 Enter ở mép cột mở hồ sơ khi đang có ô được chọn; AC-10 và AC-6 bài đo xanh cả khi kéo không có tác dụng; AC-9 lưới so không thấy expect.poll) chưa được đóng. Returned to implementation. Hai mục ngoài hợp đồng nằm trong review-findings.md cho người quyết ở Cổng 2.
