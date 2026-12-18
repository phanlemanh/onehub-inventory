---
schema_version: 2
feature_slug: bang-hang-cot-trai-gap
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4992113b0c98b9796e14482e199a1d1d3a9131df
human_signoff:
---

# Evidence Report: bang-hang-cot-trai-gap

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 2. Mọi eval gắn AC đều xanh, nhưng lệnh suite `DATABASE_URL= make e2e` đỏ (không gắn eval nào) nên verdict tổng là REJECT. Chi tiết ở mục Lệnh suite và Iterations.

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
| E10 | AC-9 | script | PASS |
| E11 | AC-2 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-cot-trai-gap-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T09:21:05Z
  output: |
    1 passed (12.2s)

- eval: E2
  run_id: minted-bang-hang-cot-trai-gap-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T09:21:05Z
  output: |
    2 passed (14.9s)

- eval: E3
  run_id: minted-bang-hang-cot-trai-gap-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T09:21:05Z
  output: |
    1 passed (12.5s)

- eval: E4
  run_id: minted-bang-hang-cot-trai-gap-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T09:21:05Z
  output: |
    1 passed (16.9s)

- eval: E5
  run_id: minted-bang-hang-cot-trai-gap-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T09:21:05Z
  output: |
    1 passed (17.8s)

- eval: E6
  run_id: minted-bang-hang-cot-trai-gap-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T09:21:05Z
  output: |
    18 passed (44.7s)

- eval: E7
  run_id: minted-bang-hang-cot-trai-gap-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T09:21:05Z
  output: |
    2 passed (13.5s)

- eval: E8
  run_id: minted-bang-hang-cot-trai-gap-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T09:21:05Z
  output: |
    (không in dòng tóm tắt; lệnh kết thúc sạch)

- eval: E9
  run_id: minted-bang-hang-cot-trai-gap-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T09:21:05Z
  output: |
    6 passed (22.0s)

- eval: E10
  run_id: minted-bang-hang-cot-trai-gap-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T09:21:05Z
  output: |
    6 tệp giao diện ngoài bản đồ

- eval: E11
  run_id: 20261218092105
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-18T09:21:05Z
  screenshot: evidence/E11-step1.png
  observed: |
    So với ban-thu-cot-trai.jpg: nhóm «Bảng hàng» với «Tất cả hàng» trên cùng, nhãn «Dự án», mỗi dự án một dòng có biểu tượng toà nhà và mũi tên bên phải; mở trang không nơi thì mọi dự án gập, không số, không ô tìm. Các khung mở dự án, mở từ đường dẫn dãy (D25.07 sáng), kéo vạch (tên dài cắt bằng «…»), ngăn 360 px và sàn trống đều khớp; khung tối đọc được; các khung «trước» bày thẳng mọi toà không mũi tên.
  network_observed: n-a (driver)
  ghi chú: khung ảnh còn ở chỗ tạm .acceptance-runs/bang-hang-cot-trai-gap/s4-ui/20261218092105 khi chấm; bản chép vào evidence/ của hồ sơ có đủ E11-step1..7 và E11-truoc-1..7.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-cot-trai-gap-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-18T09:21:05Z

- cmd: npm run build
  run_id: minted-bang-hang-cot-trai-gap-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-18T09:21:05Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bang-hang-cot-trai-gap-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 2
  verified_at: 2026-12-18T09:21:05Z
  note: lệnh không gắn eval nào. 8 ca đỏ, cùng một bài tests/e2e/may-giu-nut.spec.ts:149 («may giu nut: lan khong phien»), ở 1024 và 1440, cho cả bốn vai ListAgent, BuyerAgent, TeamLead, CompanyAdmin (sàn inventory). Kết quả tổng 2354 passed, 2586 skipped, 8 failed. Ca đỏ ở dòng 181, khi so danh sách dòng «do» và «so» với mảng rỗng.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Baseline khong do: evals.yaml không đổi từ lần đo baseline cuối (round 1) nên round này không đo lại; mọi block eval ghi baseline n-a.

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, carried từ round 1): E10 (lệnh chấm khuôn design-floor-khuon). Cần viết lại để khẳng định hành vi mới, hoặc xác nhận là regression-guard có chủ ý.

Lệnh suite xanh-cả-hai-phía là regression-guard bình thường, không liệt kê.

Lệnh fail không gắn eval: `DATABASE_URL= make e2e` (xem mục Lệnh suite). Đây là lý do verdict tổng là REJECT dù failed_evals rỗng.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: bị từ chối ở E8 và một ca AC-5 (theo lịch sử nhánh) — đã sửa và quay lại triển khai.
Round 2: E1-E11 xanh; make check và build xanh; lệnh suite `DATABASE_URL= make e2e` đỏ ở 8 ca của may-giu-nut.spec.ts (1024 và 1440, bốn vai) — trả về triển khai.
