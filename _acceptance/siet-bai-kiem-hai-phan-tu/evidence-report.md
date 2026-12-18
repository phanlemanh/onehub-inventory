---
schema_version: 2
feature_slug: siet-bai-kiem-hai-phan-tu
verdict: BLOCKED
failed_evals: []
reason: "E6 (bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E6) vượt thời lượng khai (long_running): lệnh chờ trả __QUA_HAN, chưa có dòng kết thúc của bàn chấm. Cách gỡ là chạy lại với hạn công cụ dài hơn, không phải sửa mã."
blocked:
  - cmd: "bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E6"
    reason: "vượt thời lượng khai (long_running) — lệnh chờ trả __QUA_HAN, chưa có dòng kết thúc"
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c801a4708efa7d7f62f13e5822d24e3ca036a569
human_signoff:
---

# Evidence Report: siet-bai-kiem-hai-phan-tu

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | BLOCKED |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: r1-l1-1-20261218144914
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-18T14:49:14Z
  output: |
    bản cũ xanh oan 22/30 lần đổi ngăn khi không giữ ngăn (mỗi lần một lượt bài «E7 năm vai»; số báo, không phải điều kiện)

- eval: E2
  run_id: blj6rmv4w
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-18T14:49:14Z
  output: |
    đạt: ca «thiếu một trong hai chỗ» đỏ — thiếu chỗ chỉ đọc đã khai — tests/e2e-db/anh-can-quyen.spec.ts internal

- eval: E3
  run_id: minted-siet-bai-kiem-hai-phan-tu-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-18T14:49:14Z
  output: |
    đạt: openTab đỏ với «two photo tabs shown at once» sau 9.0 giây, không sau 60

- eval: E4
  run_id: bc3ny7u3o
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-18T14:49:14Z
  output: |
    đạt: bản mới 0 đỏ trên 241 ở 19b86fe53 (bản cũ 19 trên 145)

- eval: E5
  run_id: minted-siet-bai-kiem-hai-phan-tu-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-18T14:49:14Z
  output: |
    đạt: bản mới, ba bài khung chờ, khối 7 s đỏ 3 bài với «trang chua thay xong»

- eval: E6
  run_id: bvuvjh2mk
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-18T14:49:14Z
  output: |
    [1/1] [1440] › tests/e2e/frame.spec.ts:286:3 › frame › slow screen shows no indicator before 1s and a skeleton after
      1 passed (1.1m)
    đạt: bản mới, «slow screen shows no indicator before 1s», khoi-h1-muon (xanh)
    lệnh chờ trả __QUA_HAN: bị công cụ cắt trước dòng tóm tắt, chưa có dòng kết thúc

- eval: E7
  run_id: minted-siet-bai-kiem-hai-phan-tu-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh
  verified_at: 2026-12-18T14:49:14Z
  output: |
    đạt: diff giữ mọi điều các bài đang kiểm

- eval: E8
  run_id: minted-siet-bai-kiem-hai-phan-tu-E8-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-18T14:49:14Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-siet-bai-kiem-hai-phan-tu-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-18T14:49:14Z

- cmd: npm run build
  run_id: minted-siet-bai-kiem-hai-phan-tu-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-18T14:49:14Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều không có baseline để so, trừ E8 đỏ trên bản cũ (có phân biệt). Không eval nào xanh trên cả hai phía.

### Baseline khong do

- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E1: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fe0605834201754f27984d9637524b73ff0fe59e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E2: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fe0605834201754f27984d9637524b73ff0fe59e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E3: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fe0605834201754f27984d9637524b73ff0fe59e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E4: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fe0605834201754f27984d9637524b73ff0fe59e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E5: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fe0605834201754f27984d9637524b73ff0fe59e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E6: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fe0605834201754f27984d9637524b73ff0fe59e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh E7: bo qua baseline: tep _acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fe0605834201754f27984d9637524b73ff0fe59e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, không có eval nhiều lần chạy.

## Iterations

Round 1: E6 bị chặn — lệnh vượt thời lượng khai (long_running) và công cụ cắt trước dòng tóm tắt; cần chạy lại E6 với hạn công cụ dài hơn. Các eval còn lại xanh.
