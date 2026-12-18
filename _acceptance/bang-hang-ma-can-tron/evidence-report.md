---
schema_version: 2
feature_slug: bang-hang-ma-can-tron
verdict: PASS
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b5086178e85b540c43a9a1f47bbcbabbb3af2efb
human_signoff:
---

# Evidence Report: bang-hang-ma-can-tron

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E1b | AC-2 | script | PASS |
| E1c | AC-3 | script | PASS |
| E2 | AC-8 | script | PASS |
| E3 | AC-4 | test | PASS |
| E4 | AC-6 | test | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-7 | script | PASS |
| E7 | AC-9 | ui-check | PASS |
| E8 | AC-9 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-ma-can-tron-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E1
    __EXIT=0

- eval: E1b
  run_id: minted-bang-hang-ma-can-tron-E1b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E1 (cung lan chay voi E1)
    __EXIT=0

- eval: E1c
  run_id: minted-bang-hang-ma-can-tron-E1c-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E1 (cung lan chay voi E1)
    __EXIT=0

- eval: E2
  run_id: minted-bang-hang-ma-can-tron-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E2
    __EXIT=0

- eval: E3
  run_id: minted-bang-hang-ma-can-tron-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E3
    __EXIT=0

- eval: E4
  run_id: minted-bang-hang-ma-can-tron-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E4
    __EXIT=0

- eval: E5
  run_id: minted-bang-hang-ma-can-tron-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    2 passed (23.0s)
    __EXIT=0

- eval: E6
  run_id: minted-bang-hang-ma-can-tron-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    1 passed (14.2s)
    __EXIT=0

- eval: E7
  run_id: minted-bang-hang-ma-can-tron-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-18T17:09:37Z
  screenshot: evidence/E7-step1.png
  observed: |
    Step1 (1440 light, Bảng hàng): the Căn column reads the full codes LK01-01, LK01-02, S1.01-0501, S1.01-0905 ... S1.02-1204, with no ellipsis. Only the Dự án column is cut ("Vinhomes Ocean Pa..."). Step2 (filter): the Căn header filter input holds "LK01-01" and the chip reads «Căn: chứa "LK01-01"», with 1 / 64 rows. Step3 (⌘K, light, blurred background): the query "LK01" lists three entries: Căn LK01-01, Căn LK01-02, Toà LK01, one per code. Step4 (360 dark phone cards): each card shows the full code first, then the project on its own line, with no repeated series and no overlap. Step5 (record panel): the title is "LK01-01" only; the panel covers the right side of the grid with no text on text. All legible in light and dark. This matches the expected result.
  network_observed: n-a (driver)

- eval: E8
  run_id: minted-bang-hang-ma-can-tron-E8-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T17:09:37Z
  output: |
    5 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E9
  run_id: minted-bang-hang-ma-can-tron-E9-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-18T17:09:37Z
  output: |
    __EXIT=0

- eval: E10
  run_id: minted-bang-hang-ma-can-tron-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T17:09:37Z
  output: |
    bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E10
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-ma-can-tron-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-18T17:09:37Z

- cmd: npm run build
  run_id: minted-bang-hang-ma-can-tron-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-18T17:09:37Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bang-hang-ma-can-tron-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-18T17:09:37Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh bộ đo chứ không phải tính năng; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E8 (khuôn lưới, config:executors.design.khuon): xanh trên cả hai phía, là regression-guard có chủ ý.
- E9 (sàn thiết kế, config:executors.design.floor): xanh trên cả hai phía, là regression-guard có chủ ý.

Baseline không đo:
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E10: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9e3f87bca3fd6f4dcf4dd1086d717da1fd842070 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: lịch sử xem trong git log của nhánh (không ghi lại ở round này).
Round 2: bằng chứng round 2 nằm ở commit 3cdb49b4; các đo được mở rộng ở commit 541c0b9a (quét mọi chỗ, mã và cách viết, có đối chứng dương) và chỉ mục mã riêng ở 32ab131f.
Round 3: mọi eval và ba lệnh suite xanh trên commit b5086178e85b540c43a9a1f47bbcbabbb3af2efb; verdict PASS.
