---
schema_version: 2
feature_slug: bang-hang-keo-gian-cot
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 65d0b0f84f5b04d0fdf645ab1c0b2b9a2682cd18
human_signoff:
---

# Evidence Report: bang-hang-keo-gian-cot

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 5 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

Vòng 2. Mọi eval máy đều xanh. Verdict là PENDING-JUDGMENT vì còn các phát hiện trong review-findings.md (bốn mục trong hợp đồng, hai mục ngoài hợp đồng) mà người phải quyết ở Cổng 2.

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
| E10 | AC-1 | ui-check | PASS |
| E11 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-keo-gian-cot-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T18:40:56Z
  output: |
    đạt: E1 kéo bằng chuột, ngón tay, ít cột; chiều đỏ

- eval: E2
  run_id: minted-bang-hang-keo-gian-cot-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T18:40:56Z
  output: |
    đạt: E2 bàn phím; chiều đỏ

- eval: E3
  run_id: minted-bang-hang-keo-gian-cot-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T18:40:56Z
  output: |
    đạt: E3 trả một cột; chiều đỏ

- eval: E4
  run_id: minted-bang-hang-keo-gian-cot-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T18:40:56Z
  output: |
    đạt: E4 trả mọi cột bằng chuột và bàn phím; chiều đỏ

- eval: E5
  run_id: minted-bang-hang-keo-gian-cot-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T18:40:56Z
  output: |
    đạt: E5 tải lại, thẻ mới, nơi, trạng thái, giá trị hỏng, chặn chỗ nhớ; chiều đỏ

- eval: E6
  run_id: minted-bang-hang-keo-gian-cot-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T18:40:56Z
  output: |
    đạt: E6 tám ca, 640 px, hẹp nhất; chiều đỏ

- eval: E7
  run_id: minted-bang-hang-keo-gian-cot-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T18:40:56Z
  output: |
    đạt: E7 bài cũ inventory-width

- eval: E8
  run_id: minted-bang-hang-keo-gian-cot-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T18:40:56Z
  output: |
    đạt: E8 tám việc, đầu cột thẳng ô, axe; chiều đỏ

- eval: E9
  run_id: minted-bang-hang-keo-gian-cot-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T18:40:56Z
  output: |
    đạt: E9 mốc sai đỏ với «cannot read tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts at 0000000»

- eval: E12
  run_id: minted-bang-hang-keo-gian-cot-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-keo-gian-cot/rang/chay.sh
  verified_at: 2026-12-19T18:40:56Z
  output: |
    đạt: E12 hai bảng thử trên một trang; chiều đỏ

- eval: E11
  run_id: minted-bang-hang-keo-gian-cot-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T18:40:56Z
  output: |
    5 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: minted-bang-hang-keo-gian-cot-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T18:40:56Z
  screenshot: evidence/E10-step1-1-sau-1440-re-mep.png
  observed: |
    Rê mép Dự án / Phân khu thấy vạch xanh; đang kéo có một vạch dọc suốt bảng ở x=865, cột chưa đổi; thả ra thì «Vinhomes Ocean Park 1» đọc trọn, các cột sau dịch phải giữ nguyên bề rộng, đầu cột thẳng với ô.
    Menu «Hiển thị» có «Nhóm theo Toà» và «Trả bề rộng cột về mặc định» cùng nhóm; mép có tiêu điểm phím hiện khung xanh rõ; Căn và Toà kéo hết mức vẫn còn chỗ cuộn; sáng và tối đều đọc được; ở 1024 bảng cuộn ngang, đầu cột thẳng ô. Khung trước: không có vạch, tên dự án cắt «…». Bản thử giống bản sau. Mọi khung khớp Expected.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-keo-gian-cot-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-19T18:40:56Z

- cmd: npm run build
  run_id: minted-bang-hang-keo-gian-cot-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-19T18:40:56Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bang-hang-keo-gian-cot-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-19T18:40:56Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness hơn là feature): E11 (bước chấm khuôn `design-floor-khuon`). Nên viết lại để assert hành vi mới hoặc xác nhận đây là regression-guard có chủ ý.

Baseline round này không đo lại, nên mọi block eval ghi baseline n-a.

## Variance

none — mọi eval chạy một lần, xanh đồng đều.

## Iterations

Round 1: bị trả lại với bốn phát hiện (xem commit docs(acceptance) BH-5 grading round 1).
Round 2: mọi eval máy xanh (E1 đến E12, ba lệnh suite); còn các phát hiện ở review-findings.md để người quyết ở Cổng 2, verdict PENDING-JUDGMENT.
